'use strict';

const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/review.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const validate = require('../middlewares/validate');
const { createReviewSchema } = require('../validators/review.validator');

/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Teacher reviews by students
 */

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a review for a teacher (student only)
 *     tags: [Reviews]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [teacher, rating]
 *             properties:
 *               teacher:
 *                 type: string
 *               course:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 */
router.post(
  '/',
  verifyFirebaseToken,
  restrictTo('student'),
  validate({ body: createReviewSchema }),
  reviewController.createReview
);

/**
 * @swagger
 * /api/reviews:
 *   get:
 *     summary: Get reviews for a teacher
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: teacher
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 */
router.get('/', reviewController.getTeacherReviews);

module.exports = router;
