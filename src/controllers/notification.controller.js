'use strict';

const notificationService = require('../services/notification.service');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/notifications
 * Get paginated notifications for the logged-in user.
 */
const getMyNotifications = catchAsync(async (req, res) => {
  const result = await notificationService.getMyNotifications(req.user._id, req.query);
  return sendSuccess(res, 200, 'Notifications fetched successfully', result);
});

/**
 * PATCH /api/notifications/:id/read
 * Mark a single notification as read.
 */
const markAsRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Notification marked as read', { notification });
});

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications as read.
 */
const markAllAsRead = catchAsync(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id);
  return sendSuccess(res, 200, 'All notifications marked as read', result);
});

module.exports = { getMyNotifications, markAsRead, markAllAsRead };
