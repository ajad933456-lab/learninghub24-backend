'use strict';

const ActivityLog = require('../models/ActivityLog');

/**
 * Log a platform activity
 * @param {string} type - Event type (e.g., 'user_signup', 'query_created', 'course_created', 'payment_made')
 * @param {string} message - Human readable message
 * @param {object} metadata - Extra context data
 */
const logActivity = async (type, message, metadata = {}) => {
  try {
    await ActivityLog.create({ type, message, metadata });
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
};

module.exports = { logActivity };
