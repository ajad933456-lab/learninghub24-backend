'use strict';

const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');
const AppError = require('../utils/AppError');

/**
 * POST /api/auth/sync
 * Sync Firebase user with MongoDB. Creates user if not exists.
 */
const sync = catchAsync(async (req, res) => {
  const { uid, email } = req.firebaseUser;
  const { user, isNew } = await authService.syncUser(uid, email, req.body);

  const statusCode = isNew ? 201 : 200;
  const message = isNew ? 'User created and synced successfully' : 'User synced successfully';

  return sendSuccess(res, statusCode, message, { user });
});

/**
 * GET /api/auth/me
 * Return the authenticated user's profile.
 */
const getMe = catchAsync(async (req, res) => {
  if (!req.user) {
    throw new AppError('User not found. Please sync your account first via POST /api/auth/sync', 404);
  }

  const user = await authService.getMe(req.user._id);
  return sendSuccess(res, 200, 'Profile fetched successfully', { user });
});

/**
 * POST /api/auth/verify-email
 * Verifies the user's email based on the Firebase token and updates the profile.
 */
const verifyEmail = catchAsync(async (req, res) => {
  if (!req.user) {
    throw new AppError('User not found. Please sync your account first via POST /api/auth/sync', 404);
  }

  // The middleware req.firebaseUser has email_verified
  if (!req.firebaseUser.email_verified) {
    throw new AppError('Email is not verified on Firebase yet. Please verify and get a fresh token.', 400);
  }

  const user = await authService.verifyEmail(req.user._id);
  return sendSuccess(res, 200, 'Email verified successfully', { user });
});

module.exports = { sync, getMe, verifyEmail };
