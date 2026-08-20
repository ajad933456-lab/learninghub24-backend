'use strict';

const express = require('express');
const router = express.Router();

const courseController = require('../controllers/course.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const requireActiveProfile = require('../middlewares/requireActiveProfile');
const validate = require('../middlewares/validate');
const {
  createCourseSchema,
  updateCourseSchema,
  courseFiltersSchema,
} = require('../validators/course.validator');
const { mongoIdParamSchema } = require('../validators/query.validator');

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course management for teachers and public listing
 */

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: List all published courses (public, with filters)
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: subject
 *         schema:
 *           type: string
 *       - in: query
 *         name: mode
 *         schema:
 *           type: string
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 */
router.get('/', validate({ query: courseFiltersSchema }), courseController.getPublishedCourses);

/**
 * @swagger
 * /api/courses/my:
 *   get:
 *     summary: Get teacher's own courses (published + unpublished)
 *     tags: [Courses]
 *     security:
 *       - BearerAuth: []
 */
router.get('/my', verifyFirebaseToken, restrictTo('teacher'), courseController.getMyCourses);

/**
 * @swagger
 * /api/courses:
 *   post:
 *     summary: Create a new course (teacher only)
 *     tags: [Courses]
 *     security:
 *       - BearerAuth: []
 */
router.post(
  '/',
  verifyFirebaseToken,
  restrictTo('teacher'),
  requireActiveProfile,
  validate({ body: createCourseSchema }),
  courseController.createCourse
);

/**
 * @swagger
 * /api/courses/{id}:
 *   get:
 *     summary: Get a single course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/:id', validate({ params: mongoIdParamSchema }), courseController.getCourseById);

/**
 * @swagger
 * /api/courses/{id}:
 *   patch:
 *     summary: "Update a course (teacher: own only)"
 *     tags: [Courses]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/:id',
  verifyFirebaseToken,
  restrictTo('teacher'),
  validate({ params: mongoIdParamSchema, body: updateCourseSchema }),
  courseController.updateCourse
);

/**
 * @swagger
 * /api/courses/{id}:
 *   delete:
 *     summary: "Delete a course (teacher: own only)"
 *     tags: [Courses]
 *     security:
 *       - BearerAuth: []
 */
router.delete(
  '/:id',
  verifyFirebaseToken,
  restrictTo('teacher'),
  validate({ params: mongoIdParamSchema }),
  courseController.deleteCourse
);

module.exports = router;
