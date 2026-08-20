'use strict';

const courseService = require('../services/course.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/courses
 * Teacher creates a course.
 */
const createCourse = catchAsync(async (req, res) => {
  const course = await courseService.createCourse(req.user._id, req.body);
  return sendSuccess(res, 201, 'Course created successfully', { course });
});

/**
 * GET /api/courses
 * Public: list published courses with filters.
 */
const getPublishedCourses = catchAsync(async (req, res) => {
  const result = await courseService.getPublishedCourses(req.query);
  return sendSuccess(res, 200, 'Courses fetched successfully', result);
});

/**
 * GET /api/courses/my
 * Teacher: get own courses (published + unpublished).
 */
const getMyCourses = catchAsync(async (req, res) => {
  const result = await courseService.getMyCourses(req.user._id, req.query);
  return sendSuccess(res, 200, 'Courses fetched successfully', result);
});

/**
 * GET /api/courses/:id
 * Get a single course by ID.
 */
const getCourseById = catchAsync(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id);
  return sendSuccess(res, 200, 'Course fetched successfully', { course });
});

/**
 * PATCH /api/courses/:id
 * Teacher updates their own course.
 */
const updateCourse = catchAsync(async (req, res) => {
  const course = await courseService.updateCourse(req.params.id, req.user._id, req.body);
  return sendSuccess(res, 200, 'Course updated successfully', { course });
});

/**
 * DELETE /api/courses/:id
 * Teacher deletes their own course.
 */
const deleteCourse = catchAsync(async (req, res) => {
  await courseService.deleteCourse(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Course deleted successfully', null);
});

module.exports = { createCourse, getPublishedCourses, getMyCourses, getCourseById, updateCourse, deleteCourse };
