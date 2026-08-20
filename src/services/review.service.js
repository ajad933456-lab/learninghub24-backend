'use strict';

const Review = require('../models/Review');
const TeacherProfile = require('../models/TeacherProfile');
const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

/**
 * Create a review (student only).
 */
const createReview = async (reviewerId, data) => {
  const { teacher, course, rating, comment } = data;

  // Check for duplicate review
  const existing = await Review.findOne({ reviewer: reviewerId, teacher, course: course || null });
  if (existing) throw new AppError('You have already reviewed this teacher/course', 409);

  const review = await Review.create({
    reviewer: reviewerId,
    teacher,
    course: course || null,
    rating,
    comment,
  });

  // Update teacher average rating
  await updateTeacherRating(teacher);

  // Update course rating if applicable
  if (course) {
    await updateCourseRating(course);
  }

  return review.populate('reviewer', 'fullName avatarUrl');
};

/**
 * Get all reviews for a teacher.
 */
const getTeacherReviews = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);

  const filter = { teacher: teacherUserId, isPublished: true };

  const [total, reviews] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter)
      .populate('reviewer', 'fullName avatarUrl')
      .populate('course', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { reviews, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Update the average rating fields on TeacherProfile.
 * @private
 */
const updateTeacherRating = async (teacherUserId) => {
  const stats = await Review.aggregate([
    { $match: { teacher: teacherUserId, isPublished: true } },
    { $group: { _id: '$teacher', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await TeacherProfile.findOneAndUpdate(
      { user: teacherUserId },
      { averageRating: Math.round(stats[0].avgRating * 10) / 10, totalReviews: stats[0].count }
    );
  }
};

/**
 * Update the average rating fields on Course.
 * @private
 */
const updateCourseRating = async (courseId) => {
  const stats = await Review.aggregate([
    { $match: { course: courseId, isPublished: true } },
    { $group: { _id: '$course', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Course.findByIdAndUpdate(courseId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].count,
    });
  }
};

module.exports = { createReview, getTeacherReviews };
