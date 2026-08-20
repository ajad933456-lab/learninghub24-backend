'use strict';

const reviewService = require('../services/review.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/reviews
 * Student creates a review for a teacher (optionally on a course).
 */
const createReview = catchAsync(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.body);
  return sendSuccess(res, 201, 'Review submitted successfully', { review });
});

/**
 * GET /api/reviews?teacher=:teacherId
 * Get reviews for a teacher.
 */
const getTeacherReviews = catchAsync(async (req, res) => {
  const { teacher } = req.query;
  const result = await reviewService.getTeacherReviews(teacher, req.query);
  return sendSuccess(res, 200, 'Reviews fetched successfully', result);
});

module.exports = { createReview, getTeacherReviews };
