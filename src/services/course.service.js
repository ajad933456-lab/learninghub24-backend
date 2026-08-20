'use strict';

const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { logActivity } = require('./activity.service');

/**
 * Create a new course (teacher only).
 */
const createCourse = async (teacherUserId, data) => {
  const course = await Course.create({ ...data, teacher: teacherUserId });
  
  await logActivity('course_created', `Course "${course.title}" was created`, { courseId: course._id, teacherUserId });
  
  return course;
};

/**
 * Get all published courses (public) with filters and pagination.
 */
const getPublishedCourses = async (reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);
  const {
    subject, mode, board, class: cls, language,
    minPrice, maxPrice, teacher,
    sortBy = 'createdAt', sortOrder = 'desc',
  } = reqQuery;

  const filter = { isPublished: true };
  if (subject) filter.subject = { $regex: subject, $options: 'i' };
  if (mode) filter.mode = mode;
  if (board) filter.board = board;
  if (cls) filter.class = cls;
  if (language) filter.language = { $regex: language, $options: 'i' };
  if (teacher) filter.teacher = teacher;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter)
      .populate('teacher', 'fullName avatarUrl')
      .sort({ [sortBy]: sortDir })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { courses, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Get a teacher's own courses (all, including unpublished).
 */
const getMyCourses = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);

  const [total, courses] = await Promise.all([
    Course.countDocuments({ teacher: teacherUserId }),
    Course.find({ teacher: teacherUserId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { courses, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Get a single course by ID.
 */
const getCourseById = async (courseId) => {
  const course = await Course.findById(courseId)
    .populate('teacher', 'fullName avatarUrl city')
    .lean();
  if (!course) throw new AppError('Course not found', 404);
  return course;
};

/**
 * Update a course (teacher: must own it).
 */
const updateCourse = async (courseId, teacherUserId, data) => {
  const course = await Course.findOneAndUpdate(
    { _id: courseId, teacher: teacherUserId },
    data,
    { new: true, runValidators: true }
  );
  if (!course) throw new AppError('Course not found or you do not own it', 404);
  return course;
};

/**
 * Delete a course (teacher: must own it).
 */
const deleteCourse = async (courseId, teacherUserId) => {
  const course = await Course.findOneAndDelete({ _id: courseId, teacher: teacherUserId });
  if (!course) throw new AppError('Course not found or you do not own it', 404);
  return course;
};

module.exports = {
  createCourse,
  getPublishedCourses,
  getMyCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};
