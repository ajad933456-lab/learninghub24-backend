'use strict';

const adminService = require('../services/admin.service');
const planService = require('../services/plan.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

// ---- Teachers ----

const getPendingTeachers = catchAsync(async (req, res) => {
  const result = await adminService.getPendingTeachers(req.query);
  return sendSuccess(res, 200, 'Pending teachers fetched', result);
});

const approveTeacher = catchAsync(async (req, res) => {
  const user = await adminService.approveTeacher(req.params.id);
  return sendSuccess(res, 200, 'Teacher approved successfully', { user });
});

const rejectTeacher = catchAsync(async (req, res) => {
  const user = await adminService.rejectTeacher(req.params.id, req.body.rejectionReason);
  return sendSuccess(res, 200, 'Teacher rejected', { user });
});

const adjustTeacherCredits = catchAsync(async (req, res) => {
  const result = await adminService.adjustTeacherCredits(req.params.id, req.body.delta, req.body.reason);
  return sendSuccess(res, 200, 'Teacher credits adjusted', result);
});

// ---- Users ----

const getAllUsers = catchAsync(async (req, res) => {
  const result = await adminService.getAllUsers(req.query);
  return sendSuccess(res, 200, 'Users fetched', result);
});

const getUserById = catchAsync(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  return sendSuccess(res, 200, 'User fetched', { user });
});

const toggleUserStatus = catchAsync(async (req, res) => {
  const user = await adminService.toggleUserStatus(req.params.id);
  return sendSuccess(res, 200, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, { user });
});

// ---- Dashboard ----

const getDashboardStats = catchAsync(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  return sendSuccess(res, 200, 'Dashboard statistics fetched', stats);
});

const getDashboardActivity = catchAsync(async (req, res) => {
  const activity = await adminService.getDashboardActivity();
  return sendSuccess(res, 200, 'Dashboard activity fetched', { activity });
});

// ---- Payments ----

const getAllPayments = catchAsync(async (req, res) => {
  const result = await adminService.getAllPayments(req.query);
  return sendSuccess(res, 200, 'Payments fetched', result);
});

// ---- Plans CRUD ----

const getAllPlans = catchAsync(async (req, res) => {
  const plans = await planService.getAllPlans();
  return sendSuccess(res, 200, 'Plans fetched', { plans });
});

const createPlan = catchAsync(async (req, res) => {
  const plan = await planService.createPlan(req.body);
  return sendSuccess(res, 201, 'Plan created', { plan });
});

const updatePlan = catchAsync(async (req, res) => {
  const plan = await planService.updatePlan(req.params.id, req.body);
  return sendSuccess(res, 200, 'Plan updated', { plan });
});

const deletePlan = catchAsync(async (req, res) => {
  await planService.deletePlan(req.params.id);
  return sendSuccess(res, 200, 'Plan deleted', null);
});

// ---- Queries ----

const getAllQueries = catchAsync(async (req, res) => {
  const result = await adminService.getAllQueries(req.query);
  return sendSuccess(res, 200, 'Queries fetched', result);
});

const moderateQuery = catchAsync(async (req, res) => {
  const query = await adminService.moderateQuery(req.params.id, req.body);
  return sendSuccess(res, 200, 'Query moderated', { query });
});

// ---- Courses ----

const createCourse = catchAsync(async (req, res) => {
  const course = await adminService.adminCreateCourse(req.body);
  return sendSuccess(res, 201, 'Course created', { course });
});

const getAllCourses = catchAsync(async (req, res) => {
  const result = await adminService.adminGetAllCourses(req.query);
  return sendSuccess(res, 200, 'Courses fetched', result);
});

const updateCourse = catchAsync(async (req, res) => {
  const course = await adminService.adminUpdateCourse(req.params.id, req.body);
  return sendSuccess(res, 200, 'Course updated', { course });
});

const deleteCourse = catchAsync(async (req, res) => {
  await adminService.adminDeleteCourse(req.params.id);
  return sendSuccess(res, 200, 'Course deleted', null);
});

module.exports = {
  getPendingTeachers, approveTeacher, rejectTeacher, adjustTeacherCredits,
  getAllUsers, getUserById, toggleUserStatus,
  getDashboardStats, getDashboardActivity,
  getAllPayments,
  getAllPlans, createPlan, updatePlan, deletePlan,
  getAllQueries, moderateQuery,
  createCourse, getAllCourses, updateCourse, deleteCourse,
};
