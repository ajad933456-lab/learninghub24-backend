'use strict';

const crypto = require('crypto');
const getRazorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');
const TeacherProfile = require('../models/TeacherProfile');
const EnquiryTransaction = require('../models/EnquiryTransaction');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { logActivity } = require('./activity.service');

/**
 * Create a Razorpay order for a plan purchase or custom payment.
 *
 * @param {string} teacherUserId - MongoDB User _id
 * @param {object} data - Order data { planId, paymentType, customAmount, email, number, fullName }
 * @returns {Promise<{ payment: Payment, order: object }>}
 */
const createOrder = async (teacherUserId, data) => {
  const { planId, paymentType = 'plan', customAmount, email, number, fullName } = data;
  const razorpay = getRazorpay();
  if (!razorpay) throw new AppError('Payment service is currently unavailable', 503);

  let baseAmount; // in paise, pre-GST
  let amount;     // in paise, post-GST (what Razorpay charges)
  let notes = { userId: teacherUserId.toString(), paymentType };
  let plan = null;

  const GST_RATE = 0.18;

  if (paymentType === 'plan') {
    if (!planId) throw new AppError('planId is required for plan payments', 400);
    plan = await Plan.findById(planId);
    if (!plan) throw new AppError('Plan not found', 404);
    if (!plan.isActive) throw new AppError('This plan is no longer available', 400);
    baseAmount = plan.price; // already in paise
    amount = Math.round(baseAmount * (1 + GST_RATE));
    notes.planId = plan._id.toString();
    notes.planName = plan.name;
  } else if (paymentType === 'custom') {
    if (!customAmount || customAmount <= 0) throw new AppError('Valid customAmount is required', 400);
    baseAmount = Math.round(customAmount * 100); // rupees → paise
    amount = Math.round(baseAmount * (1 + GST_RATE));
    notes.email = email;
    notes.number = number;
    notes.fullName = fullName;
  } else {
    throw new AppError('Invalid paymentType', 400);
  }

  // Receipt must be <= 40 chars. 
  // Date.now() is 13 chars. We'll use the last 10 chars of teacherUserId (23 chars total).
  const shortUserId = teacherUserId.toString().slice(-10);
  const receipt = `rcpt_${Date.now()}_${shortUserId}`;

  // Create Razorpay order
  const order = await razorpay.orders.create({
    amount,
    currency: 'INR',
    receipt,
    notes,
    payment_capture: 1, // Required for UPI to show up, as UPI doesn't typically support manual capture
  });

  // Save payment record
  const gstAmount = amount - baseAmount;
  const payment = await Payment.create({
    teacher: teacherUserId,
    plan: plan ? plan._id : undefined,
    paymentType,
    customDetails: paymentType === 'custom' ? { email, number, fullName } : undefined,
    razorpayOrderId: order.id,
    razorpayPaymentId: '',
    razorpaySignature: '',
    baseAmount,
    gstAmount,
    amount,
    currency: 'INR',
    status: 'created',
    notes: order.notes,
  });

  return { payment, order };
};

/**
 * Verify Razorpay payment signature and credit teacher.
 * Uses atomic findOneAndUpdate to prevent race conditions with webhook.
 *
 * @param {string} razorpayOrderId
 * @param {string} razorpayPaymentId
 * @param {string} razorpaySignature
 * @returns {Promise<Payment>}
 */
const fulfillPayment = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const existingPayment = await Payment.findOne({ razorpayOrderId }).populate('plan');
  if (!existingPayment) return null;

  // Idempotency check: if it's already paid, just return it
  if (existingPayment.status === 'paid') {
    // If the frontend provided a signature but the webhook processed it first, save the signature
    if (razorpaySignature && !existingPayment.razorpaySignature) {
      existingPayment.razorpaySignature = razorpaySignature;
      await existingPayment.save();
    }
    return existingPayment;
  }

  const creditsToGrant = (existingPayment.paymentType === 'plan' && existingPayment.plan)
    ? existingPayment.plan.credits
    : 0;

  // Atomically mark as paid (only succeeds if it was NOT paid)
  const payment = await Payment.findOneAndUpdate(
    {
      razorpayOrderId,
      status: { $ne: 'paid' },
    },
    {
      $set: {
        razorpayPaymentId,
        ...(razorpaySignature ? { razorpaySignature } : {}),
        status: 'paid',
        creditsGranted: creditsToGrant,
        paidAt: new Date(),
      },
    },
    { new: true }
  ).populate('plan');

  if (!payment) {
    return existingPayment;
  }

  // Post-verification side effects
  if (payment.paymentType === 'plan' && payment.plan) {
    const teacherProfile = await TeacherProfile.findOne({ user: payment.teacher });
    if (teacherProfile) {
      teacherProfile.enquiryCreditsBalance += payment.plan.credits;
      await teacherProfile.save();

      await EnquiryTransaction.create({
        teacher: payment.teacher,
        type: 'credit',
        credits: payment.plan.credits,
        description: `Purchased plan: ${payment.plan.name} (${payment.plan.credits} credits)`,
        payment: payment._id,
        balanceAfter: teacherProfile.enquiryCreditsBalance,
      });

      await Notification.create({
        user: payment.teacher,
        type: 'payment_success',
        title: 'Payment Successful!',
        message: `${payment.plan.credits} enquiry credits have been added to your account.`,
        metadata: { paymentId: payment._id, credits: payment.plan.credits },
      });
    }
  } else {
    await Notification.create({
      user: payment.teacher,
      type: 'payment_success',
      title: 'Custom Payment Successful!',
      message: `Your custom payment of ₹${payment.amount / 100} has been received. Admin will process your request.`,
      metadata: { paymentId: payment._id },
    });
  }

  await logActivity('payment_made', `Payment of ₹${payment.amount / 100} was successful`, { paymentId: payment._id, teacherUserId: payment.teacher });

  return payment;
};

/**
 * Verify Razorpay payment signature and credit teacher.
 */
const verifyPayment = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const existingPayment = await Payment.findOne({ razorpayOrderId });
  if (!existingPayment) throw new AppError('Payment record not found', 404);

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (expectedSignature !== razorpaySignature) {
    await Payment.findOneAndUpdate({ razorpayOrderId }, { status: 'failed' });
    throw new AppError('Payment signature verification failed', 400);
  }

  return fulfillPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
};

/**
 * Handle Razorpay webhook (signature verified using webhook secret).
 *
 * @param {string} rawBody - Raw request body string
 * @param {string} signature - X-Razorpay-Signature header
 */
const handleWebhook = async (rawBody, signature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (webhookSecret) {
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      throw new AppError('Invalid webhook signature', 400);
    }
  }

  const event = JSON.parse(rawBody);

  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    const { order_id, id: paymentId } = event.payload.payment.entity;
    await fulfillPayment(order_id, paymentId, null);
  }

  if (event.event === 'payment.failed') {
    const { order_id } = event.payload.payment.entity;
    const payment = await Payment.findOne({ razorpayOrderId: order_id });
    if (payment) {
      payment.status = 'failed';
      await payment.save();

      await Notification.create({
        user: payment.teacher,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: 'Your recent payment attempt failed. Please try again.',
        metadata: { paymentId: payment._id },
      });
    }
  }
};

/**
 * Get teacher's own payment history.
 */
const getMyPayments = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);

  const [total, payments] = await Promise.all([
    Payment.countDocuments({ teacher: teacherUserId }),
    Payment.find({ teacher: teacherUserId })
      .populate('plan', 'name credits price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { payments, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Get teacher's credit transaction history.
 */
const getCreditHistory = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);

  const [total, transactions] = await Promise.all([
    EnquiryTransaction.countDocuments({ teacher: teacherUserId }),
    EnquiryTransaction.find({ teacher: teacherUserId })
      .populate('payment', 'razorpayPaymentId amount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { transactions, pagination: buildPaginationMeta(total, page, limit) };
};

module.exports = {
  createOrder,
  verifyPayment,
  handleWebhook,
  getMyPayments,
  getCreditHistory,
};
