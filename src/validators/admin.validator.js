'use strict';

const Joi = require('joi');

/**
 * PATCH /api/admin/teachers/:id/reject — reject a teacher
 */
const rejectTeacherSchema = Joi.object({
  rejectionReason: Joi.string().trim().min(10).max(500).required().messages({
    'any.required': 'Rejection reason is required',
    'string.min': 'Rejection reason must be at least 10 characters',
  }),
});

/**
 * PATCH /api/admin/queries/:id/moderate — moderate a query
 */
const moderateQuerySchema = Joi.object({
  status: Joi.string().valid('open', 'closed', 'moderated').required().messages({
    'any.required': 'Status is required',
    'any.only': 'Status must be one of: open, closed, moderated',
  }),
  moderationNote: Joi.string().trim().max(500).optional().allow(''),
});

/**
 * GET /api/admin/users — list filters
 */
const adminUserFiltersSchema = Joi.object({
  role: Joi.string().valid('admin', 'teacher', 'student').optional(),
  profileStatus: Joi.string()
    .valid('pending_details', 'pending_approval', 'active', 'rejected', 'suspended')
    .optional(),
  isActive: Joi.boolean().optional(),
  search: Joi.string().trim().optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

/**
 * PATCH /api/admin/teachers/:id/credits — adjust teacher credits
 */
const adjustCreditsSchema = Joi.object({
  delta: Joi.number().integer().required().messages({
    'any.required': 'Delta is required',
    'number.base': 'Delta must be a number'
  }),
  reason: Joi.string().trim().required().messages({
    'any.required': 'Reason is required'
  })
});

module.exports = {
  rejectTeacherSchema,
  moderateQuerySchema,
  adminUserFiltersSchema,
  adjustCreditsSchema,
};
