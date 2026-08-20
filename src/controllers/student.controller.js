'use strict';

const studentService = require('../services/student.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/students/profile
 * Create or update student profile.
 */
const upsertProfile = catchAsync(async (req, res) => {
  const profile = await studentService.upsertStudentProfile(req.user._id, req.body);
  return sendSuccess(res, 200, 'Student profile saved successfully', { profile });
});

/**
 * GET /api/students/profile
 * Get own student profile.
 */
const getMyProfile = catchAsync(async (req, res) => {
  const profile = await studentService.getStudentProfile(req.user._id);
  return sendSuccess(res, 200, 'Student profile fetched successfully', { profile });
});

/**
 * GET /api/students/:userId/profile
 * Get a student's public profile (for teachers with unlocked access).
 */
const getProfileById = catchAsync(async (req, res) => {
  const profile = await studentService.getStudentProfileById(req.params.userId);
  return sendSuccess(res, 200, 'Student profile fetched successfully', { profile });
});

module.exports = { upsertProfile, getMyProfile, getProfileById };
