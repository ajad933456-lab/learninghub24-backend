'use strict';

const Joi = require('joi');

const MODES = ['online', 'offline', 'both'];

/**
 * POST /api/teachers/profile — create/update teacher profile
 */
const teacherProfileSchema = Joi.object({
  subjectsTaught: Joi.object()
    .pattern(
      Joi.string().trim().required(),
      Joi.array()
        .items(Joi.string().trim().required())
        .min(1)
        .required()
        .messages({
          'array.min': 'At least one subject must be selected for each class category',
        })
    )
    .min(1)
    .required()
    .messages({
      'any.required': 'Subjects taught is required',
      'object.base': 'Subjects taught must be an object grouping classes to subjects',
      'object.min': 'At least one class category must be specified',
    }),

  qualifications: Joi.array().items(Joi.string().trim()).optional().default([]),

  experienceYears: Joi.number().min(0).max(60).required().messages({
    'any.required': 'Experience years is required',
    'number.min': 'Experience years cannot be negative',
    'number.max': 'Experience years cannot exceed 60',
  }),

  teachingMode: Joi.string()
    .valid(...MODES)
    .required()
    .messages({
      'any.only': `Teaching mode must be one of: ${MODES.join(', ')}`,
      'any.required': 'Teaching mode is required',
    }),

  city: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'City is required',
    'string.min': 'City must be at least 2 characters',
  }),

  bio: Joi.string().trim().max(1000).optional().allow(''),

  hourlyRate: Joi.number().min(0).required().messages({
    'any.required': 'Hourly rate is required',
    'number.min': 'Hourly rate cannot be negative',
  }),
});

module.exports = {
  teacherProfileSchema,
};
