'use strict';

const queryService = require('../services/query.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * POST /api/queries
 * Student creates a query.
 */
const createQuery = catchAsync(async (req, res) => {
  const query = await queryService.createQuery(req.user._id, req.body);
  return sendSuccess(res, 201, 'Query created successfully', { query });
});

/**
 * GET /api/queries/my
 * Student gets their own queries.
 */
const getMyQueries = catchAsync(async (req, res) => {
  const result = await queryService.getMyQueries(req.user._id, req.query);
  return sendSuccess(res, 200, 'Queries fetched successfully', result);
});

/**
 * GET /api/queries/browse
 * Teacher browses open queries (excludes already-contacted).
 */
const browseQueries = catchAsync(async (req, res) => {
  const result = await queryService.browseQueries(req.user._id, req.query);
  return sendSuccess(res, 200, 'Queries fetched successfully', result);
});

/**
 * GET /api/queries/unlocked
 * Teacher gets queries they have unlocked.
 */
const getUnlockedQueries = catchAsync(async (req, res) => {
  const result = await queryService.getUnlockedQueries(req.user._id, req.query);
  return sendSuccess(res, 200, 'Unlocked queries fetched successfully', result);
});

/**
 * GET /api/queries/:id
 * Get a single query by ID.
 */
const getQueryById = catchAsync(async (req, res) => {
  const query = await queryService.getQueryById(req.params.id, req.user._id, req.user.role);
  return sendSuccess(res, 200, 'Query fetched successfully', { query });
});

/**
 * PATCH /api/queries/:id
 * Student updates their query.
 */
const updateQuery = catchAsync(async (req, res) => {
  const query = await queryService.updateQuery(req.params.id, req.user._id, req.body);
  return sendSuccess(res, 200, 'Query updated successfully', { query });
});

/**
 * DELETE /api/queries/:id
 * Student deletes their query.
 */
const deleteQuery = catchAsync(async (req, res) => {
  await queryService.deleteQuery(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Query deleted successfully', null);
});

/**
 * POST /api/queries/:id/unlock
 * Teacher unlocks student contact info (spends 1 credit).
 */
const unlockContact = catchAsync(async (req, res) => {
  const result = await queryService.unlockContact(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Contact unlocked successfully', result);
});

module.exports = {
  createQuery,
  getMyQueries,
  browseQueries,
  getUnlockedQueries,
  getQueryById,
  updateQuery,
  deleteQuery,
  unlockContact,
};
