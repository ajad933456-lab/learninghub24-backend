'use strict';

const AppError = require('../utils/AppError');
const logger = require('../config/logger');
const { sendError } = require('../utils/apiResponse');

// ---- Error type handlers ----

const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const value = err.keyValue ? err.keyValue[field] : '';
  return new AppError(`Duplicate value for '${field}': "${value}". Please use a different value.`, 409);
};

const handleValidationErrorDB = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation error: ${messages.join('. ')}`, 400);
};

const handleJWTError = () => new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = () =>
  new AppError('Your token has expired. Please log in again.', 401);

// ---- Response senders ----

const sendErrorDev = (err, res) => {
  return sendError(res, err.statusCode, err.message, {
    status: err.status,
    stack: err.stack,
    error: err,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    return sendError(res, err.statusCode, err.message, null);
  }
  // Programming or unknown error: don't leak details
  logger.error('NON-OPERATIONAL ERROR:', err);
  return sendError(res, 500, 'Something went wrong. Please try again later.', null);
};

// ---- Global Error Handler ----

/**
 * Express global error handling middleware.
 * Must be registered LAST in app.js.
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  logger.error(`[${req.method}] ${req.originalUrl} — ${err.message}`, {
    statusCode: err.statusCode,
    stack: err.stack,
  });

  if (process.env.NODE_ENV === 'development') {
    return sendErrorDev(err, res);
  }

  // Transform known Mongoose/Mongo errors into AppErrors
  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);

  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
  if (error.name === 'JsonWebTokenError') error = handleJWTError();
  if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

  return sendErrorProd(error, res);
};

module.exports = globalErrorHandler;
