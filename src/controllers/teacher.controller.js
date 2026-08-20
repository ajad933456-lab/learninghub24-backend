'use strict';

const teacherService = require('../services/teacher.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/teachers/profile
 * Create or update teacher profile.
 */
const upsertProfile = catchAsync(async (req, res) => {
  const profile = await teacherService.upsertTeacherProfile(req.user._id, req.body);
  return sendSuccess(res, 200, 'Teacher profile saved successfully. Pending admin approval.', { profile });
});

/**
 * GET /api/teachers/profile
 * Get own teacher profile.
 */
const getMyProfile = catchAsync(async (req, res) => {
  const profile = await teacherService.getTeacherProfile(req.user._id);
  return sendSuccess(res, 200, 'Teacher profile fetched successfully', { profile });
});

/**
 * GET /api/teachers/:userId/profile
 * Get a teacher's public (approved) profile.
 */
const getProfileById = catchAsync(async (req, res) => {
  const profile = await teacherService.getTeacherProfileById(req.params.userId);
  return sendSuccess(res, 200, 'Teacher profile fetched successfully', { profile });
});

/**
 * GET /api/teachers/credits
 * Get own credit balance.
 */
const getCreditBalance = catchAsync(async (req, res) => {
  const balance = await teacherService.getCreditBalance(req.user._id);
  return sendSuccess(res, 200, 'Credit balance fetched successfully', { balance });
});

module.exports = { upsertProfile, getMyProfile, getProfileById, getCreditBalance };
