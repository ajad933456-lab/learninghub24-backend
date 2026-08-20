'use strict';

const Plan = require('../models/Plan');
const AppError = require('../utils/AppError');

/**
 * Get all active plans (public).
 */
const getActivePlans = async () => {
  return Plan.find({ isActive: true }).sort({ displayOrder: 1, price: 1 }).lean();
};

/**
 * Get all plans (admin).
 */
const getAllPlans = async () => {
  return Plan.find().sort({ displayOrder: 1 }).lean();
};

/**
 * Get plan by ID.
 */
const getPlanById = async (planId) => {
  const plan = await Plan.findById(planId).lean();
  if (!plan) throw new AppError('Plan not found', 404);
  return plan;
};

/**
 * Create a new plan (admin).
 */
const createPlan = async (data) => {
  return Plan.create(data);
};

/**
 * Update a plan (admin).
 */
const updatePlan = async (planId, data) => {
  const plan = await Plan.findByIdAndUpdate(planId, data, { new: true, runValidators: true });
  if (!plan) throw new AppError('Plan not found', 404);
  return plan;
};

/**
 * Delete a plan (admin).
 */
const deletePlan = async (planId) => {
  const plan = await Plan.findByIdAndDelete(planId);
  if (!plan) throw new AppError('Plan not found', 404);
  return plan;
};

module.exports = { getActivePlans, getAllPlans, getPlanById, createPlan, updatePlan, deletePlan };
