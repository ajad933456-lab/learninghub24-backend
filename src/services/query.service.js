'use strict';

const Query = require('../models/Query');
const ContactUnlock = require('../models/ContactUnlock');
const TeacherProfile = require('../models/TeacherProfile');
const EnquiryTransaction = require('../models/EnquiryTransaction');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { logActivity } = require('./activity.service');

/**
 * Create a new learning query (student only).
 */
const createQuery = async (studentId, data) => {
  const query = await Query.create({ ...data, student: studentId });
  
  await logActivity('query_created', `New query posted in ${data.subject}`, { queryId: query._id, studentId });
  
  return query;
};

/**
 * Get all queries by the logged-in student.
 */
const getMyQueries = async (studentId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);
  const filter = { student: studentId };

  const [total, queries] = await Promise.all([
    Query.countDocuments(filter),
    Query.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
  ]);

  return { queries, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Get a single query by ID (student: own query; teacher: any open query).
 */
const getQueryById = async (queryId, userId, role) => {
  const query = await Query.findById(queryId)
    .populate('student', 'fullName avatarUrl city')
    .lean();

  if (!query) throw new AppError('Query not found', 404);

  // Students can only see their own queries
  if (role === 'student' && query.student._id.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to view this query', 403);
  }

  return query;
};

/**
 * Update a query (student: own only; cannot update if closed/moderated).
 */
const updateQuery = async (queryId, studentId, data) => {
  const query = await Query.findOne({ _id: queryId, student: studentId });
  if (!query) throw new AppError('Query not found or you do not own it', 404);

  if (query.status === 'moderated') {
    throw new AppError('Cannot update a moderated query', 403);
  }

  Object.assign(query, data);
  await query.save();
  return query;
};

/**
 * Delete a query (student: own only).
 */
const deleteQuery = async (queryId, studentId) => {
  const query = await Query.findOneAndDelete({ _id: queryId, student: studentId });
  if (!query) throw new AppError('Query not found or you do not own it', 404);
  return query;
};

/**
 * Browse open queries (teacher view).
 * Excludes queries already contacted by this teacher.
 * Supports: subject, city, board, preferredMode, budgetMax filters.
 */
const browseQueries = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);
  const {
    subject, city, board, preferredMode, budgetMax,
    sortBy = 'createdAt', sortOrder = 'desc',
  } = reqQuery;

  const filter = {
    status: 'open',
    contactedBy: { $nin: [teacherUserId] }, // Exclude already-contacted queries
  };

  if (subject) filter.subject = { $regex: subject, $options: 'i' };
  if (city) filter.city = { $regex: city, $options: 'i' };
  if (board) filter.board = board;
  if (preferredMode) filter.preferredMode = preferredMode;
  if (budgetMax) filter.budget = { $lte: Number(budgetMax) };

  const sortDir = sortOrder === 'asc' ? 1 : -1;
  const sortObj = { [sortBy]: sortDir };

  const [total, queries] = await Promise.all([
    Query.countDocuments(filter),
    Query.find(filter)
      .populate('student', 'fullName avatarUrl city')
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { queries, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Unlock student contact info (teacher spends 1 credit).
 */
const unlockContact = async (teacherUserId, queryId) => {
  // Check query exists and is open
  const query = await Query.findById(queryId);
  if (!query) throw new AppError('Query not found', 404);
  if (query.status !== 'open') throw new AppError('This query is no longer open', 400);

  // Check already unlocked
  const existing = await ContactUnlock.findOne({ teacher: teacherUserId, query: queryId });
  if (existing) throw new AppError('You have already unlocked this query', 409);

  // Check credit balance
  const teacherProfile = await TeacherProfile.findOne({ user: teacherUserId });
  if (!teacherProfile) throw new AppError('Teacher profile not found', 404);
  if (teacherProfile.enquiryCreditsBalance < 1) {
    throw new AppError('Insufficient enquiry credits. Please purchase a plan.', 402);
  }

  // Deduct 1 credit
  teacherProfile.enquiryCreditsBalance -= 1;
  await teacherProfile.save();

  // Create ContactUnlock record
  const unlock = await ContactUnlock.create({
    teacher: teacherUserId,
    query: queryId,
    student: query.student,
    creditsSpent: 1,
  });

  // Add teacher to query's contactedBy array
  await Query.findByIdAndUpdate(queryId, {
    $addToSet: { contactedBy: teacherUserId },
  });

  // Log debit transaction
  const transaction = await EnquiryTransaction.create({
    teacher: teacherUserId,
    type: 'debit',
    credits: 1,
    description: `Unlocked student contact for query: ${query.title}`,
    contactUnlock: unlock._id,
    balanceAfter: teacherProfile.enquiryCreditsBalance,
  });

  // Notify student
  await Notification.create({
    user: query.student,
    type: 'query_contacted',
    title: 'A teacher is interested in your query!',
    message: `A teacher has shown interest in your query: "${query.title}"`,
    metadata: { queryId: query._id },
  });

  // Return query with full student contact info
  const fullQuery = await Query.findById(queryId)
    .populate('student', 'fullName email phone avatarUrl city')
    .lean();

  return { query: fullQuery, creditsRemaining: teacherProfile.enquiryCreditsBalance };
};

/**
 * Get all queries unlocked by a specific teacher.
 */
const getUnlockedQueries = async (teacherUserId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);
  const filter = { contactedBy: teacherUserId };

  const [total, queries] = await Promise.all([
    Query.countDocuments(filter),
    Query.find(filter)
      .populate('student', 'fullName email phone avatarUrl city')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  return { queries, pagination: buildPaginationMeta(total, page, limit) };
};

module.exports = {
  createQuery,
  getMyQueries,
  getQueryById,
  updateQuery,
  deleteQuery,
  browseQueries,
  getUnlockedQueries,
  unlockContact,
};
