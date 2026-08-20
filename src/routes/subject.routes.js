'use strict';

const express = require('express');
const router = express.Router();

const subjectController = require('../controllers/subject.controller');

/**
 * @swagger
 * tags:
 *   name: Subjects
 *   description: Subject catalog (public read, admin write)
 */

/**
 * @swagger
 * /api/subjects:
 *   get:
 *     summary: Get full subject catalog
 *     description: Returns the complete class-to-subjects mapping so frontend forms can populate dropdowns.
 *     tags: [Subjects]
 *     responses:
 *       200:
 *         description: Subject catalog fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     catalog:
 *                       type: object
 *                       additionalProperties:
 *                         type: array
 *                         items:
 *                           type: string
 *                       example:
 *                         "Class 1": ["English", "Math", "EVS"]
 *                         "Class 10": ["Physics", "Chemistry", "Math", "English", "SST"]
 */
router.get('/', subjectController.getCatalog);

module.exports = router;
