'use strict';

const planService = require('../services/plan.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/plans
 * Public: list active plans.
 */
const getActivePlans = catchAsync(async (req, res) => {
  const plans = await planService.getActivePlans();
  return sendSuccess(res, 200, 'Plans fetched successfully', { plans });
});

module.exports = { getActivePlans };
