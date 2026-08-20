'use strict';

const crypto = require('crypto');
const getRazorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activity.service');

/**
 * Create a Razorpay order for a *custom* payment (authenticated teacher flow).
 * Requires a logged-in teacher — do NOT use this for public/guest payments.
 *
 * @param {string} teacherId  - MongoDB User _id of the teacher
 * @param {object} data       - { customAmount, email, number, fullName }
 * @returns {Promise<{ payment: Payment, order: object }>}
 */
const createPublicCustomOrder = async (teacherId, data) => {
  const { customAmount, email, number, fullName } = data;

  const razorpay = getRazorpay();
  if (!razorpay) throw new AppError('Payment service is currently unavailable', 503);

  const teacher = await User.findById(teacherId);
  if (!teacher) throw new AppError('Teacher not found', 404);
  if (teacher.role !== 'teacher') throw new AppError('Provided teacherId does not belong to a teacher account', 400);

  if (!customAmount || customAmount <= 0) {
    throw new AppError('Valid customAmount is required', 400);
  }

  const GST_RATE = 0.18;
  const baseAmount = Math.round(customAmount * 100); // rupees → paise
  const gstAmount = Math.round(baseAmount * GST_RATE);
  const amount = baseAmount + gstAmount;

  const notes = {
    userId: teacherId.toString(),
    paymentType: 'custom',
    email,
    number,
    fullName,
  };

  const shortUserId = teacherId.toString().slice(-10);
  const receipt = `rcpt_${Date.now()}_${shortUserId}`;

  const order = await razorpay.orders.create({
    amount,
    currency: 'INR',
    receipt,
    notes,
    payment_capture: 1,
  });

  const payment = await Payment.create({
    teacher: teacherId,
    paymentType: 'custom',
    customDetails: { email, number, fullName },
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
 * Create a Razorpay order for a fully public/guest payment.
 * No auth token or teacherId required — anyone can use this.
 *
 * @param {object} data - { amount, fullName, email, phone }
 * @returns {Promise<{ payment: Payment, order: object }>}
 */
const createGuestOrder = async (data) => {
  const { amount: rawAmount, fullName, email, phone } = data;

  const razorpay = getRazorpay();
  if (!razorpay) throw new AppError('Payment service is currently unavailable', 503);

  if (!rawAmount || rawAmount <= 0) throw new AppError('Valid amount is required', 400);
  if (!fullName || !String(fullName).trim()) throw new AppError('fullName is required', 400);
  if (!email || !String(email).trim()) throw new AppError('email is required', 400);
  if (!phone || !String(phone).trim()) throw new AppError('phone is required', 400);

  const GST_RATE = 0.18;
  const baseAmount = Math.round(Number(rawAmount) * 100); // rupees → paise
  const gstAmount = Math.round(baseAmount * GST_RATE);
  const amount = baseAmount + gstAmount;

  const notes = {
    paymentType: 'guest',
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
  };

  // Receipt must be <= 40 chars; "pub_" (4) + timestamp (13) = 17 chars ✓
  const receipt = `pub_${Date.now()}`;

  const order = await razorpay.orders.create({
    amount,
    currency: 'INR',
    receipt,
    notes,
    payment_capture: 1,
  });

  // teacher is intentionally omitted — this is a guest/public payment
  const payment = await Payment.create({
    paymentType: 'guest',
    customDetails: {
      fullName: String(fullName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
    },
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
 * Internal helper — atomically marks a guest payment as paid.
 * No Notification is created (no linked user).
 * Activity is logged for admin visibility.
 */
const fulfillGuestPayment = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const existingPayment = await Payment.findOne({ razorpayOrderId });
  if (!existingPayment) return null;

  // Idempotency: already paid
  if (existingPayment.status === 'paid') {
    if (razorpaySignature && !existingPayment.razorpaySignature) {
      existingPayment.razorpaySignature = razorpaySignature;
      await existingPayment.save();
    }
    return existingPayment;
  }

  const payment = await Payment.findOneAndUpdate(
    { razorpayOrderId, status: { $ne: 'paid' } },
    {
      $set: {
        razorpayPaymentId,
        ...(razorpaySignature ? { razorpaySignature } : {}),
        status: 'paid',
        creditsGranted: 0,
        paidAt: new Date(),
      },
    },
    { new: true }
  );

  if (!payment) return existingPayment;

  await logActivity(
    'guest_payment_made',
    `Guest payment of \u20b9${payment.amount / 100} received from ${payment.customDetails?.fullName ?? 'unknown'} (${payment.customDetails?.email ?? ''})`,
    {
      paymentId: payment._id,
      razorpayOrderId: payment.razorpayOrderId,
      razorpayPaymentId: payment.razorpayPaymentId,
      amount: payment.amount / 100,      // stored in rupees for readability
      currency: payment.currency,
      payer: {
        fullName: payment.customDetails?.fullName ?? null,
        email:    payment.customDetails?.email    ?? null,
        phone:    payment.customDetails?.phone    ?? null,
      },
    }
  );

  return payment;
};

/**
 * Verify Razorpay signature for a guest/public payment.
 * Security is enforced by Razorpay's HMAC-SHA256 — no auth token needed.
 *
 * @param {string} razorpayOrderId
 * @param {string} razorpayPaymentId
 * @param {string} razorpaySignature
 * @returns {Promise<Payment>}
 */
const verifyGuestPayment = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const existingPayment = await Payment.findOne({ razorpayOrderId });
  if (!existingPayment) throw new AppError('Payment record not found', 404);

  if (existingPayment.paymentType !== 'guest') {
    throw new AppError('This endpoint only handles guest/public payments', 400);
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (expectedSignature !== razorpaySignature) {
    await Payment.findOneAndUpdate({ razorpayOrderId }, { status: 'failed' });
    throw new AppError('Payment signature verification failed', 400);
  }

  return fulfillGuestPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
};

module.exports = {
  createPublicCustomOrder,        // kept — used by the authenticated custom payment flow
  verifyPublicCustomPayment: verifyGuestPayment, // alias so any old import still works
  createGuestOrder,
  verifyGuestPayment,
};
