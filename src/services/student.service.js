'use strict';

const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Create or update student profile.
 * Sets profileStatus to 'active' on completion.
 *
 * @param {string} userId - MongoDB User _id
 * @param {object} profileData - Validated student profile fields
 * @returns {Promise<StudentProfile>}
 */
const upsertStudentProfile = async (userId, profileData) => {
  const profile = await StudentProfile.findOneAndUpdate(
    { user: userId },
    { ...profileData, user: userId },
    { new: true, upsert: true, runValidators: true }
  );

  // Update profileStatus to active
  await User.findByIdAndUpdate(userId, { profileStatus: 'active' });

  return profile;
};

/**
 * Get a student's own profile.
 *
 * @param {string} userId - MongoDB User _id
 * @returns {Promise<StudentProfile>}
 */
const getStudentProfile = async (userId) => {
  const profile = await StudentProfile.findOne({ user: userId })
    .populate('user', 'fullName email phone avatarUrl profileStatus')
    .lean();

  if (!profile) {
    throw new AppError('Student profile not found. Please complete your profile.', 404);
  }

  return profile;
};

/**
 * Get a student profile by userId (public — for teachers viewing student).
 *
 * @param {string} userId
 * @returns {Promise<StudentProfile>}
 */
const getStudentProfileById = async (userId) => {
  const profile = await StudentProfile.findOne({ user: userId })
    .populate('user', 'fullName avatarUrl')
    .lean();

  if (!profile) {
    throw new AppError('Student profile not found', 404);
  }

  return profile;
};

module.exports = { upsertStudentProfile, getStudentProfile, getStudentProfileById };
