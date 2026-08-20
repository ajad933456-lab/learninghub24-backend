'use strict';

const AppError = require('../utils/AppError');

/**
 * Middleware: Require the authenticated user to have an active profile.
 * Used to gate access to features that require a completed profile.
 */
const requireActiveProfile = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }

  if (req.user.profileStatus !== 'active') {
    return next(
      new AppError(
        `Your profile is not yet active. Current status: ${req.user.profileStatus}. Please complete your profile first.`,
        403
      )
    );
  }

  next();
};

module.exports = requireActiveProfile;
