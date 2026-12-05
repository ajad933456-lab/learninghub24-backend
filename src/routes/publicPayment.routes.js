'use strict';

const express = require('express');
const router = express.Router();

const publicPaymentController = require('../controllers/publicPayment.controller');

/**
 * @swagger
 * tags:
 *   name: PublicPayments
 *   description: Guest/public payment flow — no Authorization header required
 */

/**
 * @swagger
 * /api/public/payments/create-order:
 *   post:
 *     summary: Create a Razorpay order (no auth required)
 *     description: >
 *       Allows anyone (logged in or not) to initiate a custom payment.
 *       No Firebase auth token is needed. The caller supplies their contact
 *       details and desired amount; the resulting order can be completed via
 *       Razorpay checkout and verified with /api/public/payments/verify.
 *     tags: [PublicPayments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, fullName, email, phone]
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Amount in INR (rupees)
 *                 example: 500
 *               fullName:
 *                 type: string
 *                 example: Anshul Singh
 *               email:
 *                 type: string
 *                 example: anshul@example.com
 *               phone:
 *                 type: string
 *                 example: "9999999999"
 *               includeGst:
 *                 type: boolean
 *                 default: true
 *                 description: >
 *                   When true (default), 18% GST is added on top of `amount`.
 *                   Send false to charge exactly `amount` with no GST — used by
 *                   the shareable /pay-now page.
 *                 example: false
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Validation error (missing/invalid fields)
 *       503:
 *         description: Payment service unavailable
 */
router.post('/create-order', publicPaymentController.createPublicOrder);

/**
 * @swagger
 * /api/public/payments/verify:
 *   post:
 *     summary: Verify a guest Razorpay payment (no auth required)
 *     description: >
 *       Verifies the Razorpay HMAC signature and marks the guest payment as paid.
 *       Security is enforced through Razorpay's cryptographic signature.
 *     tags: [PublicPayments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [razorpayOrderId, razorpayPaymentId, razorpaySignature]
 *             properties:
 *               razorpayOrderId:
 *                 type: string
 *               razorpayPaymentId:
 *                 type: string
 *               razorpaySignature:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *       400:
 *         description: Signature verification failed or wrong payment type
 *       404:
 *         description: Payment record not found
 */
router.post('/verify', publicPaymentController.verifyPublicPayment);

module.exports = router;
