'use strict';

const Joi = require('joi');

const MODES = ['online', 'offline', 'both'];
const BOARDS = ['CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge', 'Other'];
const STATUSES = ['open', 'closed'];

/**
 * POST /api/queries — create a new learning query
 */
const createQuerySchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required().messages({
    'any.required': 'Title is required',
    'string.min': 'Title must be at least 5 characters',
    'string.max': 'Title cannot exceed 200 characters',
  }),
  subject: Joi.string().trim().required().messages({
    'any.required': 'Subject is required',
  }),
  description: Joi.string().trim().min(10).max(2000).required().messages({
    'any.required': 'Description is required',
    'string.min': 'Description must be at least 10 characters',
  }),
  board: Joi.string().valid(...BOARDS, '').optional().allow(''),
  class: Joi.string().trim().optional().allow(''),
  city: Joi.string().trim().optional().allow(''),
  preferredMode: Joi.string().valid(...MODES).optional().default('both'),
  budget: Joi.number().min(0).optional().default(0),
});

/**
 * PATCH /api/queries/:id — update an existing query
 */
const updateQuerySchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).optional(),
  subject: Joi.string().trim().optional(),
  description: Joi.string().trim().min(10).max(2000).optional(),
  board: Joi.string().valid(...BOARDS, '').optional().allow(''),
  class: Joi.string().trim().optional().allow(''),
  city: Joi.string().trim().optional().allow(''),
  preferredMode: Joi.string().valid(...MODES).optional(),
  budget: Joi.number().min(0).optional(),
  status: Joi.string().valid(...STATUSES).optional(),
}).min(1);

/**
 * GET /api/queries — query list filters
 */
const queryFiltersSchema = Joi.object({
  subject: Joi.string().trim().optional(),
  city: Joi.string().trim().optional(),
  board: Joi.string().valid(...BOARDS).optional(),
  preferredMode: Joi.string().valid(...MODES).optional(),
  budgetMax: Joi.number().min(0).optional(),
  status: Joi.string().valid(...STATUSES).optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  sortBy: Joi.string().valid('createdAt', 'budget').optional(),
  sortOrder: Joi.string().valid('asc', 'desc').optional(),
});

/**
 * Params: :id must be a valid Mongo ObjectId
 */
const mongoIdParamSchema = Joi.object({
  id: Joi.string()
    .pattern(/^[a-fA-F0-9]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Invalid ID format',
    }),
});

module.exports = {
  createQuerySchema,
  updateQuerySchema,
  queryFiltersSchema,
  mongoIdParamSchema,
};
