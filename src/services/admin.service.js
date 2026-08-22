'use strict';

const User = require('../models/User');
const TeacherProfile = require('../models/TeacherProfile');
const Query = require('../models/Query');
const Course = require('../models/Course');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Review = require('../models/Review');
const ActivityLog = require('../models/ActivityLog');
const EnquiryTransaction = require('../models/EnquiryTransaction');
const AppError = require('../utils/AppError');


// ----------------------
// Teacher Management
// ----------------------

const getPendingTeachers = async () => {
  const filter = { role: 'teacher', profileStatus: 'pending_approval' };

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();

  // Populate teacher profiles
  const userIds = users.map((u) => u._id);
  const profiles = await TeacherProfile.find({ user: { $in: userIds } }).lean();
  const profileMap = Object.fromEntries(profiles.map((p) => [p.user.toString(), p]));

  const result = users.map((u) => ({
    ...u,
    teacherProfile: profileMap[u._id.toString()] || null,
  }));

  return { teachers: result };
};

const approveTeacher = async (teacherUserId) => {
  // Validate first — before making any writes
  const existing = await User.findById(teacherUserId);
  if (!existing) throw new AppError('User not found', 404);
  if (existing.role !== 'teacher') throw new AppError('User is not a teacher', 400);

  // Update User: mark profile active and ensure account is enabled
  const user = await User.findByIdAndUpdate(
    teacherUserId,
    { profileStatus: 'active', isActive: true },
    { new: true }
  );

  // Update TeacherProfile: approve and clear any stale rejection reason
  await TeacherProfile.findOneAndUpdate(
    { user: teacherUserId },
    { isApproved: true, rejectionReason: '' }
  );

  await Notification.create({
    user: teacherUserId,
    type: 'teacher_approved',
    title: 'Profile Approved!',
    message: 'Congratulations! Your teacher profile has been approved. You can now browse student queries.',
  });

  await ActivityLog.create({
    type: 'user',
    message: `Admin approved teacher profile for user: ${teacherUserId}`,
    actorType: 'admin',
    metadata: { teacherId: teacherUserId },
  });

  return user;
};

const rejectTeacher = async (teacherUserId, rejectionReason) => {
  const user = await User.findByIdAndUpdate(
    teacherUserId,
    { profileStatus: 'rejected' },
    { new: true }
  );
  if (!user) throw new AppError('User not found', 404);
  if (user.role !== 'teacher') throw new AppError('User is not a teacher', 400);

  await TeacherProfile.findOneAndUpdate(
    { user: teacherUserId },
    { isApproved: false, rejectionReason }
  );

  await Notification.create({
    user: teacherUserId,
    type: 'teacher_rejected',
    title: 'Profile Not Approved',
    message: `Your teacher profile was not approved. Reason: ${rejectionReason}`,
    metadata: { rejectionReason },
  });

  return user;
};

const adjustTeacherCredits = async (userId, delta, reason) => {
  const teacherProfile = await TeacherProfile.findOne({ user: userId });
  if (!teacherProfile) {
    throw new AppError('Teacher profile not found', 404);
  }

  teacherProfile.enquiryCreditsBalance += delta;
  if (teacherProfile.enquiryCreditsBalance < 0) {
    teacherProfile.enquiryCreditsBalance = 0;
  }

  await teacherProfile.save();

  let transaction = null;
  if (delta !== 0) {
    transaction = await EnquiryTransaction.create({
      teacher: userId,
      type: delta > 0 ? 'credit' : 'debit',
      credits: Math.abs(delta),
      description: reason,
      balanceAfter: teacherProfile.enquiryCreditsBalance
    });
  }

  // Create an activity log
  await ActivityLog.create({
    type: 'user',
    message: `Admin adjusted credits for teacher: ${teacherProfile.user}`,
    actorType: 'admin',
    metadata: {
      teacherId: userId,
      delta,
      reason,
      newBalance: teacherProfile.enquiryCreditsBalance,
    }
  });

  return { credits: teacherProfile.enquiryCreditsBalance, transaction };
};

// ----------------------
// User Management
// ----------------------

const getAllUsers = async (reqQuery) => {
  const { role, profileStatus, isActive, search } = reqQuery;

  const filter = {};
  if (role) filter.role = role;
  if (profileStatus) filter.profileStatus = profileStatus;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();

  return { users };
};

const getUserById = async (userId) => {
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const toggleUserStatus = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Cannot toggle status of an admin', 403);

  user.isActive = !user.isActive;
  await user.save();
  return user;
};

// ----------------------
// Dashboard Statistics
// ----------------------

const getDashboardStats = async () => {
  const [
    totalUsers,
    totalStudents,
    totalTeachers,
    pendingTeachers,
    activeTeachers,
    totalQueries,
    openQueries,
    totalCourses,
    publishedCourses,
    totalReviews,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'teacher', profileStatus: 'pending_approval' }),
    User.countDocuments({ role: 'teacher', profileStatus: 'active' }),
    Query.countDocuments(),
    Query.countDocuments({ status: 'open' }),
    Course.countDocuments(),
    Course.countDocuments({ isPublished: true }),
    Review.countDocuments(),
    Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
    ]),
  ]);

  const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

  return {
    users: { total: totalUsers, students: totalStudents, teachers: totalTeachers },
    teachers: { pending: pendingTeachers, active: activeTeachers },
    queries: { total: totalQueries, open: openQueries },
    courses: { total: totalCourses, published: publishedCourses },
    reviews: { total: totalReviews },
    revenue: { totalPaise: totalRevenue, totalINR: totalRevenue / 100 },
  };
};

const getDashboardActivity = async () => {
  const activities = await ActivityLog.find().sort({ createdAt: -1 }).lean();
  return { activities };
};

// ----------------------
// Admin Payments
// ----------------------

const getAllPayments = async (reqQuery) => {
  const { status } = reqQuery;

  const filter = {};
  if (status) filter.status = status;

  const payments = await Payment.find(filter)
    .populate('teacher', 'fullName email')
    .populate('plan', 'name credits price')
    .sort({ createdAt: -1 })
    .lean();

  return { payments };
};

// ----------------------
// Admin Queries (moderation)
// ----------------------

const getAllQueries = async (reqQuery) => {
  const { status, subject } = reqQuery;

  const filter = {};
  if (status) filter.status = status;
  if (subject) filter.subject = { $regex: subject, $options: 'i' };

  const queries = await Query.find(filter)
    .populate('student', 'fullName email')
    .sort({ createdAt: -1 })
    .lean();

  return { queries };
};

const moderateQuery = async (queryId, data) => {
  const query = await Query.findByIdAndUpdate(queryId, data, { new: true });
  if (!query) throw new AppError('Query not found', 404);
  return query;
};

// ----------------------
// Admin Courses CRUD
// ----------------------

const adminCreateCourse = async (data) => {
  if (!data.teacher) throw new AppError('teacher (userId) is required to create a course', 400);
  const course = await Course.create(data);
  return course;
};

const adminGetAllCourses = async () => {
  const courses = await Course.find()
    .populate('teacher', 'fullName email')
    .sort({ createdAt: -1 })
    .lean();

  return { courses };
};

const adminUpdateCourse = async (courseId, data) => {
  const course = await Course.findByIdAndUpdate(courseId, data, { new: true, runValidators: true });
  if (!course) throw new AppError('Course not found', 404);
  return course;
};

const adminDeleteCourse = async (courseId) => {
  const course = await Course.findByIdAndDelete(courseId);
  if (!course) throw new AppError('Course not found', 404);
  return course;
};

module.exports = {
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  adjustTeacherCredits,
  getAllUsers,
  getUserById,
  toggleUserStatus,
  getDashboardStats,
  getDashboardActivity,
  getAllPayments,
  getAllQueries,
  moderateQuery,
  adminCreateCourse,
  adminGetAllCourses,
  adminUpdateCourse,
  adminDeleteCourse,
};
