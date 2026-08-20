'use strict';

const Joi = require('joi');

const BOARDS = ['CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge', 'Other'];
const MODES = ['online', 'offline', 'both'];

/**
 * POST /api/students/profile — create/update student profile
 */
const studentProfileSchema = Joi.object({
  class: Joi.string().trim().required().messages({
    'any.required': 'Class is required',
    'string.empty': 'Class cannot be empty',
  }),
  board: Joi.string()
    .valid(...BOARDS)
    .required()
    .messages({
      'any.only': `Board must be one of: ${BOARDS.join(', ')}`,
      'any.required': 'Board is required',
    }),
  city: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'City is required',
    'string.min': 'City must be at least 2 characters',
  }),
  subjectsInterested: Joi.array()
    .items(Joi.string().trim())
    .min(1)
    .required()
    .messages({
      'any.required': 'Subjects interested is required',
      'array.min': 'At least one subject must be specified',
    }),
  preferredMode: Joi.string()
    .valid(...MODES)
    .required()
    .messages({
      'any.only': `Preferred mode must be one of: ${MODES.join(', ')}`,
      'any.required': 'Preferred mode is required',
    }),
  budgetRange: Joi.object({
    min: Joi.number().min(0).default(0),
    max: Joi.number().min(0).default(0),
  }).optional(),
  preferredLanguage: Joi.array().items(Joi.string().trim()).optional().default(['English']),
  learningGoal: Joi.string().trim().max(500).optional().allow(''),
});

module.exports = {
  studentProfileSchema,
};
