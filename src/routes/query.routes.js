'use strict';

const express = require('express');
const router = express.Router();

const queryController = require('../controllers/query.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const restrictTo = require('../middlewares/restrictTo');
const requireActiveProfile = require('../middlewares/requireActiveProfile');
const validate = require('../middlewares/validate');
const {
  createQuerySchema,
  updateQuerySchema,
  queryFiltersSchema,
  mongoIdParamSchema,
} = require('../validators/query.validator');

/**
 * @swagger
 * tags:
 *   name: Queries
 *   description: Student learning queries and teacher browse/unlock
 */

/**
 * @swagger
 * /api/queries:
 *   post:
 *     summary: Create a learning query (student only)
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, subject, description]
 *             properties:
 *               title:
 *                 type: string
 *               subject:
 *                 type: string
 *               description:
 *                 type: string
 *               board:
 *                 type: string
 *               city:
 *                 type: string
 *               preferredMode:
 *                 type: string
 *               budget:
 *                 type: number
 */
router.post(
  '/',
  verifyFirebaseToken,
  restrictTo('student'),
  requireActiveProfile,
  validate({ body: createQuerySchema }),
  queryController.createQuery
);

/**
 * @swagger
 * /api/queries/my:
 *   get:
 *     summary: Get own queries (student only)
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 */
router.get('/my', verifyFirebaseToken, restrictTo('student'), queryController.getMyQueries);

/**
 * @swagger
 * /api/queries/browse:
 *   get:
 *     summary: Browse open queries (teacher only, excludes already-contacted)
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: subject
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 */
router.get(
  '/browse',
  verifyFirebaseToken,
  restrictTo('teacher'),
  requireActiveProfile,
  validate({ query: queryFiltersSchema }),
  queryController.browseQueries
);

/**
 * @swagger
 * /api/queries/unlocked:
 *   get:
 *     summary: Get queries unlocked by teacher
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 */
router.get(
  '/unlocked',
  verifyFirebaseToken,
  restrictTo('teacher'),
  queryController.getUnlockedQueries
);

/**
 * @swagger
 * /api/queries/{id}:
 *   get:
 *     summary: Get a single query by ID
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.get(
  '/:id',
  verifyFirebaseToken,
  validate({ params: mongoIdParamSchema }),
  queryController.getQueryById
);

/**
 * @swagger
 * /api/queries/{id}:
 *   patch:
 *     summary: "Update a query (student: own only)"
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 */
router.patch(
  '/:id',
  verifyFirebaseToken,
  restrictTo('student'),
  validate({ params: mongoIdParamSchema, body: updateQuerySchema }),
  queryController.updateQuery
);

/**
 * @swagger
 * /api/queries/{id}:
 *   delete:
 *     summary: "Delete a query (student: own only)"
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 */
router.delete(
  '/:id',
  verifyFirebaseToken,
  restrictTo('student'),
  validate({ params: mongoIdParamSchema }),
  queryController.deleteQuery
);

/**
 * @swagger
 * /api/queries/{id}/unlock:
 *   post:
 *     summary: Unlock student contact info (teacher spends 1 credit)
 *     tags: [Queries]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.post(
  '/:id/unlock',
  verifyFirebaseToken,
  restrictTo('teacher'),
  requireActiveProfile,
  validate({ params: mongoIdParamSchema }),
  queryController.unlockContact
);

module.exports = router;
