'use strict';

const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const validate = require('../middlewares/validate');
const { syncBodySchema } = require('../validators/auth.validator');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Firebase authentication sync and user profile
 */

/**
 * @swagger
 * /api/auth/sync:
 *   post:
 *     summary: Sync Firebase user with MongoDB
 *     description: Creates a new user document if not found, or updates lastLoginAt if exists. Must be called after every Firebase sign-in.
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [teacher, student]
 *               fullName:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created and synced
 *       200:
 *         description: Existing user synced
 *       401:
 *         description: Invalid or missing Firebase token
 */
router.post('/sync', verifyFirebaseToken, validate({ body: syncBodySchema }), authController.sync);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found — sync first
 */
router.get('/me', verifyFirebaseToken, authController.getMe);

/**
 * @swagger
 * /api/auth/verify-email:
 *   post:
 *     summary: Verify email manually
 *     description: After user verifies email via Firebase, this endpoint checks the fresh token and updates the DB.
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Email is not verified on Firebase yet
 */
router.post('/verify-email', verifyFirebaseToken, authController.verifyEmail);

module.exports = router;
