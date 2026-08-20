'use strict';

const paymentService = require('../services/payment.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/payments/create-order
 * Teacher creates a Razorpay order to purchase a plan.
 */
const createOrder = catchAsync(async (req, res) => {
  const { planId, paymentType, customAmount, email, number, fullName } = req.body;
  const result = await paymentService.createOrder(req.user._id, { planId, paymentType, customAmount, email, number, fullName });
  return sendSuccess(res, 201, 'Order created successfully', result);
});

/**
 * POST /api/payments/verify
 * Verify Razorpay payment signature and credit teacher.
 */
const verifyPayment = catchAsync(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const payment = await paymentService.verifyPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  return sendSuccess(res, 200, 'Payment verified and credits added successfully', { payment });
});

/**
 * POST /api/payments/webhook
 * Razorpay webhook handler (no auth — uses signature verification).
 */
const handleWebhook = catchAsync(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  await paymentService.handleWebhook(req.rawBody, signature);
  return res.status(200).json({ received: true });
});

/**
 * GET /api/payments/my
 * Get teacher's own payment history.
 */
const getMyPayments = catchAsync(async (req, res) => {
  const result = await paymentService.getMyPayments(req.user._id, req.query);
  return sendSuccess(res, 200, 'Payment history fetched successfully', result);
});

/**
 * GET /api/payments/credits/history
 * Get teacher's credit transaction history.
 */
const getCreditHistory = catchAsync(async (req, res) => {
  const result = await paymentService.getCreditHistory(req.user._id, req.query);
  return sendSuccess(res, 200, 'Credit history fetched successfully', result);
});

module.exports = { createOrder, verifyPayment, handleWebhook, getMyPayments, getCreditHistory };
