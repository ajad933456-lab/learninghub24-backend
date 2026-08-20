'use strict';

const express = require('express');
const router = express.Router();

const planController = require('../controllers/plan.controller');

/**
 * @swagger
 * tags:
 *   name: Plans
 *   description: Enquiry credit purchase plans
 */

/**
 * @swagger
 * /api/plans:
 *   get:
 *     summary: Get all active enquiry credit plans (public)
 *     tags: [Plans]
 *     responses:
 *       200:
 *         description: List of active plans
 */
router.get('/', planController.getActivePlans);

module.exports = router;
