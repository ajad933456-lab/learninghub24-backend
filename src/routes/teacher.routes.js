'use strict';

const express = require('express');
const router = express.Router();

const teacherController = require('../controllers/teacher.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const validate = require('../middlewares/validate');
const { teacherProfileSchema } = require('../validators/teacher.validator');

/**
 * @swagger
 * tags:
 *   name: Teachers
 *   description: Teacher profile and credit management
 */

/**
 * @swagger
 * /api/teachers/profile:
 *   post:
 *     summary: Create or update teacher profile
 *     description: Sets profileStatus to pending_approval. Admin must approve before the teacher can access student queries.
 *     tags: [Teachers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subjectsTaught, experienceYears, teachingMode, city, hourlyRate]
 *             properties:
 *               subjectsTaught:
 *                 type: array
 *                 items:
 *                   type: string
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               experienceYears:
 *                 type: number
 *               teachingMode:
 *                 type: string
 *                 enum: [online, offline, both]
 *               city:
 *                 type: string
 *               bio:
 *                 type: string
 *               hourlyRate:
 *                 type: number
 *     responses:
 *       200:
 *         description: Profile saved; pending admin approval
 */
router.post(
  '/profile',
  verifyFirebaseToken,
  restrictTo('teacher'),
  validate({ body: teacherProfileSchema }),
  teacherController.upsertProfile
);

/**
 * @swagger
 * /api/teachers/profile:
 *   get:
 *     summary: Get own teacher profile
 *     tags: [Teachers]
 *     security:
 *       - BearerAuth: []
 */
router.get('/profile', verifyFirebaseToken, restrictTo('teacher'), teacherController.getMyProfile);

/**
 * @swagger
 * /api/teachers/credits:
 *   get:
 *     summary: Get own enquiry credit balance
 *     tags: [Teachers]
 *     security:
 *       - BearerAuth: []
 */
router.get('/credits', verifyFirebaseToken, restrictTo('teacher'), teacherController.getCreditBalance);

/**
 * @swagger
 * /api/teachers/{userId}/profile:
 *   get:
 *     summary: Get a teacher's public approved profile
 *     tags: [Teachers]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/:userId/profile', teacherController.getProfileById);

module.exports = router;
