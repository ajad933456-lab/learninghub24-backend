'use strict';

const Joi = require('joi');

/**
 * POST /api/reviews — create a review
 */
const createReviewSchema = Joi.object({
  teacher: Joi.string()
    .pattern(/^[a-fA-F0-9]{24}$/)
    .required()
    .messages({
      'any.required': 'Teacher ID is required',
      'string.pattern.base': 'Invalid teacher ID format',
    }),
  course: Joi.string()
    .pattern(/^[a-fA-F0-9]{24}$/)
    .optional()
    .allow('', null),
  rating: Joi.number().integer().min(1).max(5).required().messages({
    'any.required': 'Rating is required',
    'number.min': 'Rating must be at least 1',
    'number.max': 'Rating cannot exceed 5',
  }),
  comment: Joi.string().trim().max(1000).optional().allow(''),
});

module.exports = {
  createReviewSchema,
};
