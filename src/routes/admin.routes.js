'use strict';

const express = require('express');
const router = express.Router();

const adminController = require('../controllers/admin.controller');
const subjectController = require('../controllers/subject.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const validate = require('../middlewares/validate');
const { rejectTeacherSchema, moderateQuerySchema, adminUserFiltersSchema, adjustCreditsSchema } = require('../validators/admin.validator');
const { replaceCatalogSchema, updateClassSubjectsSchema } = require('../validators/subject.validator');
const { createPlanSchema, updatePlanSchema } = require('../validators/plan.validator');
const { createCourseSchema, updateCourseSchema } = require('../validators/course.validator');
const { mongoIdParamSchema } = require('../validators/query.validator');

// All admin routes require authentication and admin role
router.use(verifyFirebaseToken, restrictTo('admin'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only operations
 */

// ---- Dashboard ----
/**
 * @swagger
 * /api/admin/dashboard/stats:
 *   get:
 *     summary: Get platform statistics
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/dashboard/stats', adminController.getDashboardStats);

/**
 * @swagger
 * /api/admin/dashboard/activity:
 *   get:
 *     summary: Get recent activity feed
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/dashboard/activity', adminController.getDashboardActivity);

// ---- Teachers ----
/**
 * @swagger
 * /api/admin/teachers/pending:
 *   get:
 *     summary: Get pending teacher approval requests
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/teachers/pending', adminController.getPendingTeachers);

/**
 * @swagger
 * /api/admin/teachers/{id}/approve:
 *   patch:
 *     summary: Approve a teacher
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/teachers/:id/approve',
  validate({ params: mongoIdParamSchema }),
  adminController.approveTeacher
);

/**
 * @swagger
 * /api/admin/teachers/{id}/reject:
 *   patch:
 *     summary: Reject a teacher with a reason
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/teachers/:id/reject',
  validate({ params: mongoIdParamSchema, body: rejectTeacherSchema }),
  adminController.rejectTeacher
);

// ---- Users ----
/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users with filters
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/users', validate({ query: adminUserFiltersSchema }), adminController.getAllUsers);

router.get('/users/:id', validate({ params: mongoIdParamSchema }), adminController.getUserById);

/**
 * @swagger
 * /api/admin/users/{id}/toggle-status:
 *   patch:
 *     summary: Activate or deactivate a user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/users/:id/toggle-status',
  validate({ params: mongoIdParamSchema }),
  adminController.toggleUserStatus
);

router.patch(
  '/teachers/:id/credits',
  validate({ params: mongoIdParamSchema, body: adjustCreditsSchema }),
  adminController.adjustTeacherCredits
);

// ---- Plans ----
/**
 * @swagger
 * /api/admin/plans:
 *   get:
 *     summary: Get all plans (including inactive)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/plans', adminController.getAllPlans);
router.post('/plans', validate({ body: createPlanSchema }), adminController.createPlan);
router.patch('/plans/:id', validate({ params: mongoIdParamSchema, body: updatePlanSchema }), adminController.updatePlan);
router.delete('/plans/:id', validate({ params: mongoIdParamSchema }), adminController.deletePlan);

// ---- Payments ----
/**
 * @swagger
 * /api/admin/payments:
 *   get:
 *     summary: Get all payments
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/payments', adminController.getAllPayments);

// ---- Queries (moderation) ----
/**
 * @swagger
 * /api/admin/queries:
 *   get:
 *     summary: Get all queries
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/queries', adminController.getAllQueries);

/**
 * @swagger
 * /api/admin/queries/{id}/moderate:
 *   patch:
 *     summary: Moderate a query (change status or add note)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/queries/:id/moderate',
  validate({ params: mongoIdParamSchema, body: moderateQuerySchema }),
  adminController.moderateQuery
);

// ---- Courses ----
/**
 * @swagger
 * /api/admin/courses:
 *   get:
 *     summary: Get all courses (all teachers, all statuses)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/courses', adminController.getAllCourses);

/**
 * @swagger
 * /api/admin/courses:
 *   post:
 *     summary: Create a course on behalf of a teacher
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [teacher, title, subject, price]
 *             properties:
 *               teacher:
 *                 type: string
 *                 description: MongoDB User _id of the teacher who owns the course
 *               title:
 *                 type: string
 *               subject:
 *                 type: string
 *               price:
 *                 type: number
 *               isPublished:
 *                 type: boolean
 */
router.post(
  '/courses',
  validate({ body: createCourseSchema.keys({ teacher: require('joi').string().pattern(/^[a-fA-F0-9]{24}$/).required() }) }),
  adminController.createCourse
);

router.patch(
  '/courses/:id',
  validate({ params: mongoIdParamSchema, body: updateCourseSchema }),
  adminController.updateCourse
);
router.delete('/courses/:id', validate({ params: mongoIdParamSchema }), adminController.deleteCourse);

// ---- Subject Catalog ----
/**
 * @swagger
 * /api/admin/subjects:
 *   get:
 *     summary: Get subject catalog with audit info
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get('/subjects', subjectController.getAdminCatalog);

/**
 * @swagger
 * /api/admin/subjects:
 *   put:
 *     summary: Replace the entire subject catalog
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [catalog]
 *             properties:
 *               catalog:
 *                 type: object
 *                 additionalProperties:
 *                   type: array
 *                   items:
 *                     type: string
 *                 example:
 *                   "Class 1": ["English", "Math", "EVS"]
 */
router.put('/subjects', validate({ body: replaceCatalogSchema }), subjectController.replaceCatalog);

/**
 * @swagger
 * /api/admin/subjects/{className}:
 *   patch:
 *     summary: Update subjects for a single class
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: className
 *         required: true
 *         schema:
 *           type: string
 *         description: URL-encoded class name (e.g. "Class%2010")
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subjects]
 *             properties:
 *               subjects:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["English", "Math", "EVS", "Art"]
 */
router.patch('/subjects/:className', validate({ body: updateClassSubjectsSchema }), subjectController.updateClassSubjects);

/**
 * @swagger
 * /api/admin/subjects/{className}:
 *   delete:
 *     summary: Remove a class from the catalog
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: className
 *         required: true
 *         schema:
 *           type: string
 *         description: URL-encoded class name (e.g. "Class%2010")
 */
router.delete('/subjects/:className', subjectController.deleteClass);

module.exports = router;
