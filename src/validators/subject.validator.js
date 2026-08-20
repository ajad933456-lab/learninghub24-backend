'use strict';

const Joi = require('joi');

/**
 * PUT /api/admin/subjects
 * Body: { "catalog": { "Class 1": ["English", "Math"], ... } }
 */
const replaceCatalogSchema = Joi.object({
  catalog: Joi.object()
    .pattern(
      Joi.string().trim().min(1), // key  — class name
      Joi.array()
        .items(Joi.string().trim().min(1))
        .min(1)
        .required()              // value — at least one subject
    )
    .min(1)
    .required()
    .messages({
      'object.min': 'Catalog must contain at least one class',
      'any.required': 'catalog is required',
    }),
});

/**
 * PATCH /api/admin/subjects/:className
 * Body: { "subjects": ["English", "Math", "EVS"] }
 */
const updateClassSubjectsSchema = Joi.object({
  subjects: Joi.array()
    .items(Joi.string().trim().min(1))
    .min(1)
    .required()
    .messages({
      'array.min': 'subjects must contain at least one item',
      'any.required': 'subjects is required',
    }),
});

module.exports = {
  replaceCatalogSchema,
  updateClassSubjectsSchema,
};
