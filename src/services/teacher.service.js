'use strict';

const TeacherProfile = require('../models/TeacherProfile');
const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Create or update teacher profile.
 * Sets profileStatus to 'pending_approval'.
 *
 * @param {string} userId - MongoDB User _id
 * @param {object} profileData - Validated teacher profile fields
 * @returns {Promise<TeacherProfile>}
 */
const upsertTeacherProfile = async (userId, profileData) => {
  const profile = await TeacherProfile.findOneAndUpdate(
    { user: userId },
    { ...profileData, user: userId },
    { new: true, upsert: true, runValidators: true }
  );

  // Set status to pending_approval (admin must approve)
  await User.findByIdAndUpdate(userId, { profileStatus: 'pending_approval' });

  return profile;
};

/**
 * Get own teacher profile.
 *
 * @param {string} userId
 * @returns {Promise<TeacherProfile>}
 */
const getTeacherProfile = async (userId) => {
  const profile = await TeacherProfile.findOne({ user: userId })
    .populate('user', 'fullName email phone avatarUrl profileStatus')
    .lean();

  if (!profile) {
    throw new AppError('Teacher profile not found. Please complete your profile.', 404);
  }

  return profile;
};

/**
 * Get public teacher profile by user ID.
 *
 * @param {string} userId
 * @returns {Promise<TeacherProfile>}
 */
const getTeacherProfileById = async (userId) => {
  const profile = await TeacherProfile.findOne({ user: userId, isApproved: true })
    .populate('user', 'fullName avatarUrl')
    .lean();

  if (!profile) {
    throw new AppError('Teacher not found or not yet approved', 404);
  }

  return profile;
};

/**
 * Get enquiry credit balance for a teacher.
 *
 * @param {string} userId
 * @returns {Promise<number>}
 */
const getCreditBalance = async (userId) => {
  const profile = await TeacherProfile.findOne({ user: userId }).select('enquiryCreditsBalance').lean();
  if (!profile) throw new AppError('Teacher profile not found', 404);
  return profile.enquiryCreditsBalance || 0;
};

module.exports = {
  upsertTeacherProfile,
  getTeacherProfile,
  getTeacherProfileById,
  getCreditBalance,
};
