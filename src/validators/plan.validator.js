'use strict';

const Joi = require('joi');

/**
 * POST /api/admin/plans — create a plan
 */
const createPlanSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Plan name is required',
  }),
  description: Joi.string().trim().max(500).optional().allow(''),
  credits: Joi.number().integer().min(1).required().messages({
    'any.required': 'Credits is required',
    'number.min': 'Credits must be at least 1',
  }),
  // Price in paise
  price: Joi.number().integer().min(0).required().messages({
    'any.required': 'Price is required',
  }),
  isActive: Joi.boolean().optional().default(true),
  displayOrder: Joi.number().integer().optional().default(0),
});

/**
 * PATCH /api/admin/plans/:id — update a plan
 */
const updatePlanSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).optional().allow(''),
  credits: Joi.number().integer().min(1).optional(),
  price: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional(),
  displayOrder: Joi.number().integer().optional(),
}).min(1);

module.exports = {
  createPlanSchema,
  updatePlanSchema,
};
