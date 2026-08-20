'use strict';

const User = require('../models/User');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activity.service');

/**
 * Sync Firebase user with MongoDB.
 * Creates a new User document if not found, otherwise returns existing.
 *
 * @param {string} uid - Firebase UID
 * @param {string} email - Firebase email
 * @param {object} body - { role, fullName, phone }
 * @returns {Promise<{ user: User, isNew: boolean }>}
 */
const syncUser = async (uid, email, body) => {
  const { role, fullName, phone } = body;

  // Check if user already exists
  let user = await User.findOne({ uid });

  if (user) {
    // Update lastLoginAt and optional fields if provided
    user.lastLoginAt = new Date();
    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    await user.save();
    return { user, isNew: false };
  }

  // Create new user
  user = await User.create({
    uid,
    email,
    role,
    fullName: fullName || '',
    phone: phone || '',
    profileStatus: 'pending_details',
    lastLoginAt: new Date(),
  });

  await logActivity('user_signup', `New ${role} signed up: ${fullName || email}`, { userId: user._id, role, email });

  return { user, isNew: true };
};

/**
 * Get full user profile including populated profile data.
 *
 * @param {string} userId - MongoDB User _id
 * @returns {Promise<User>}
 */
const getMe = async (userId) => {
  const user = await User.findById(userId).lean();
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

/**
 * Verify user email and update the status in the database.
 *
 * @param {string} userId - MongoDB User _id
 * @returns {Promise<User>}
 */
const verifyEmail = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.isEmailVerified) {
    user.isEmailVerified = true;
    await user.save();
    await logActivity('email_verified', 'User verified their email address', { userId: user._id, email: user.email });
  }

  return getMe(userId);
};

module.exports = { syncUser, getMe, verifyEmail };
