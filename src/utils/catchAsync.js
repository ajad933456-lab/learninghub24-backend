'use strict';

/**
 * Wraps an async route handler to catch any rejected promises
 * and forward errors to Express's next() error handler.
 *
 * @param {Function} fn - Async Express route handler
 * @returns {Function} Express middleware
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;
