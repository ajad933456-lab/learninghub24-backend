'use strict';

const publicPaymentService = require('../services/publicPayment.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/public/payments/create-order
 *
 * Creates a Razorpay order for anyone (no auth required).
 *
 * Required body fields:
 *   - amount   {number}  Amount in INR (rupees)
 *   - fullName {string}
 *   - email    {string}
 *   - phone    {string}
 *
 * Optional body fields:
 *   - includeGst {boolean} Defaults to true (18% GST added on top).
 *                          The shareable /pay-now page sends false so the
 *                          payer is charged exactly `amount`.
 */
const createPublicOrder = catchAsync(async (req, res) => {
  const { amount, fullName, email, phone, includeGst } = req.body;

  const result = await publicPaymentService.createGuestOrder({
    amount,
    fullName,
    email,
    phone,
    includeGst,
  });

  return sendSuccess(res, 201, 'Order created successfully', result);
});

/**
 * POST /api/public/payments/verify
 *
 * Verifies a Razorpay payment signature for a public/guest payment.
 * No auth token needed — security is provided by Razorpay's HMAC signature.
 *
 * Required body fields:
 *   - razorpayOrderId   {string}
 *   - razorpayPaymentId {string}
 *   - razorpaySignature {string}
 */
const verifyPublicPayment = catchAsync(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const payment = await publicPaymentService.verifyGuestPayment(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  );

  return sendSuccess(res, 200, 'Payment verified successfully', { payment });
});

module.exports = { createPublicOrder, verifyPublicPayment };
