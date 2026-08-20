'use strict';

const express = require('express');
const router = express.Router();

const studentController = require('../controllers/student.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const validate = require('../middlewares/validate');
const { studentProfileSchema } = require('../validators/student.validator');

/**
 * @swagger
 * tags:
 *   name: Students
 *   description: Student profile management
 */

/**
 * @swagger
 * /api/students/profile:
 *   post:
 *     summary: Create or update student profile
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [class, board, city, subjectsInterested, preferredMode]
 *             properties:
 *               class:
 *                 type: string
 *               board:
 *                 type: string
 *                 enum: [CBSE, ICSE, State Board, IB, Cambridge, Other]
 *               city:
 *                 type: string
 *               subjectsInterested:
 *                 type: array
 *                 items:
 *                   type: string
 *               preferredMode:
 *                 type: string
 *                 enum: [online, offline, both]
 *               budgetRange:
 *                 type: object
 *                 properties:
 *                   min:
 *                     type: number
 *                   max:
 *                     type: number
 *               preferredLanguage:
 *                 type: array
 *                 items:
 *                   type: string
 *               learningGoal:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile saved; profileStatus set to active
 *       422:
 *         description: Validation error
 */
router.post(
  '/profile',
  verifyFirebaseToken,
  restrictTo('student'),
  validate({ body: studentProfileSchema }),
  studentController.upsertProfile
);

/**
 * @swagger
 * /api/students/profile:
 *   get:
 *     summary: Get own student profile
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile returned
 */
router.get('/profile', verifyFirebaseToken, restrictTo('student'), studentController.getMyProfile);

/**
 * @swagger
 * /api/students/{userId}/profile:
 *   get:
 *     summary: Get a student's public profile
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student profile returned
 */
router.get('/:userId/profile', verifyFirebaseToken, studentController.getProfileById);

module.exports = router;
