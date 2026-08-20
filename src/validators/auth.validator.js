'use strict';

const Joi = require('joi');

/**
 * POST /api/auth/sync
 * Body validation schema
 */
const syncBodySchema = Joi.object({
  role: Joi.string().valid('teacher', 'student').required().messages({
    'any.only': 'Role must be either "teacher" or "student"',
    'any.required': 'Role is required',
  }),
  fullName: Joi.string().trim().min(2).max(100).optional().allow('').messages({
    'string.min': 'Full name must be at least 2 characters',
    'string.max': 'Full name cannot exceed 100 characters',
  }),
  phone: Joi.string()
    .trim()
    .pattern(/^[6-9]\d{9}$/)
    .optional()
    .allow('')
    .messages({
      'string.pattern.base': 'Phone must be a valid 10-digit Indian mobile number',
    }),
});

module.exports = {
  syncBodySchema,
};
