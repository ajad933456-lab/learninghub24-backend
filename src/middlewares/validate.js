'use strict';

const { sendError } = require('../utils/apiResponse');

/**
 * Middleware factory: Validate request data using a Joi schema.
 *
 * @param {object} schema - Joi schema with optional keys: body, params, query
 * @returns {Function} Express middleware
 *
 * @example
 * const { syncSchema } = require('../validators/auth.validator');
 * router.post('/sync', verifyFirebaseToken, validate({ body: syncSchema }), controller);
 */
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    if (schema.body) {
      const { error } = schema.body.validate(req.body, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
      }
    }

    if (schema.params) {
      const { error } = schema.params.validate(req.params, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
      }
    }

    if (schema.query) {
      const { error } = schema.query.validate(req.query, { abortEarly: false, allowUnknown: true });
      if (error) {
        errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
      }
    }

    if (errors.length > 0) {
      return sendError(res, 422, 'Validation failed', errors);
    }

    next();
  };
};

module.exports = validate;
