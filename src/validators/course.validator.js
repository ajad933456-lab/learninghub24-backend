'use strict';

const Joi = require('joi');

const MODES = ['online', 'offline', 'both'];

/**
 * POST /api/courses — create course
 */
const createCourseSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required().messages({
    'any.required': 'Title is required',
  }),
  subject: Joi.string().trim().required().messages({
    'any.required': 'Subject is required',
  }),
  description: Joi.string().trim().max(3000).optional().allow(''),
  price: Joi.number().min(0).required().messages({
    'any.required': 'Price is required',
  }),
  mode: Joi.string().valid(...MODES).optional().default('online'),
  thumbnailUrl: Joi.string().uri().optional().allow('').messages({
    'string.uri': 'Thumbnail URL must be a valid URL',
  }),
  board: Joi.string().trim().optional().allow(''),
  class: Joi.string().trim().optional().allow(''),
  language: Joi.string().trim().optional().default('English'),
  isPublished: Joi.boolean().optional().default(false),
});

/**
 * PATCH /api/courses/:id — update course
 */
const updateCourseSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).optional(),
  subject: Joi.string().trim().optional(),
  description: Joi.string().trim().max(3000).optional().allow(''),
  price: Joi.number().min(0).optional(),
  mode: Joi.string().valid(...MODES).optional(),
  thumbnailUrl: Joi.string().uri().optional().allow(''),
  board: Joi.string().trim().optional().allow(''),
  class: Joi.string().trim().optional().allow(''),
  language: Joi.string().trim().optional(),
  isPublished: Joi.boolean().optional(),
}).min(1);

/**
 * GET /api/courses — list filters
 */
const courseFiltersSchema = Joi.object({
  subject: Joi.string().trim().optional(),
  mode: Joi.string().valid(...MODES).optional(),
  board: Joi.string().trim().optional(),
  class: Joi.string().trim().optional(),
  language: Joi.string().trim().optional(),
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  teacher: Joi.string().pattern(/^[a-fA-F0-9]{24}$/).optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  sortBy: Joi.string().valid('createdAt', 'price', 'averageRating').optional(),
  sortOrder: Joi.string().valid('asc', 'desc').optional(),
});

module.exports = {
  createCourseSchema,
  updateCourseSchema,
  courseFiltersSchema,
};
