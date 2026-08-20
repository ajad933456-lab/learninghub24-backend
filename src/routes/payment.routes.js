'use strict';

const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Razorpay payment flow and credit history
 */

/**
 * @swagger
 * /api/payments/create-order:
 *   post:
 *     summary: Create a Razorpay order to purchase a plan
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [planId]
 *             properties:
 *               planId:
 *                 type: string
 *               paymentType:
 *                 type: string
 *                 enum: [plan, custom]
 *               customAmount:
 *                 type: number
 *               email:
 *                 type: string
 *               number:
 *                 type: string
 *               fullName:
 *                 type: string
 */
router.post('/create-order', verifyFirebaseToken, restrictTo('teacher'), paymentController.createOrder);

/**
 * @swagger
 * /api/payments/verify:
 *   post:
 *     summary: Verify Razorpay payment and credit teacher account
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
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
 */
router.post('/verify', verifyFirebaseToken, restrictTo('teacher'), paymentController.verifyPayment);

/**
 * @swagger
 * /api/payments/webhook:
 *   post:
 *     summary: Razorpay webhook endpoint (no auth — uses X-Razorpay-Signature header)
 *     tags: [Payments]
 */
// Webhook needs raw body — handled in app.js with express.raw()
router.post('/webhook', paymentController.handleWebhook);

/**
 * @swagger
 * /api/payments/my:
 *   get:
 *     summary: Get own payment history
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 */
router.get('/my', verifyFirebaseToken, restrictTo('teacher'), paymentController.getMyPayments);

/**
 * @swagger
 * /api/payments/credits/history:
 *   get:
 *     summary: Get enquiry credit transaction history
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 */
router.get('/credits/history', verifyFirebaseToken, restrictTo('teacher'), paymentController.getCreditHistory);

module.exports = router;
