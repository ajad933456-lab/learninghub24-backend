'use strict';

const AppError = require('../utils/AppError');

/**
 * Middleware factory: Restrict access to specific roles.
 *
 * @param {...string} roles - Allowed roles (e.g., 'admin', 'teacher', 'student')
 * @returns {Function} Express middleware
 *
 * @example
 * router.get('/admin/users', verifyFirebaseToken, restrictTo('admin'), handler)
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('You must be logged in to access this resource.', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This route is restricted to: ${roles.join(', ')}.`,
          403
        )
      );
    }

    next();
  };
};

module.exports = restrictTo;
