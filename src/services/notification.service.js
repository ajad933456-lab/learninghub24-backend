'use strict';

const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

/**
 * Get notifications for the logged-in user.
 */
const getMyNotifications = async (userId, reqQuery) => {
  const { page, limit, skip } = getPagination(reqQuery);
  const filter = { user: userId };
  if (reqQuery.unreadOnly === 'true') filter.isRead = false;

  const [total, notifications] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  const unreadCount = await Notification.countDocuments({ user: userId, isRead: false });

  return { notifications, unreadCount, pagination: buildPaginationMeta(total, page, limit) };
};

/**
 * Mark a single notification as read.
 */
const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new AppError('Notification not found', 404);
  return notification;
};

/**
 * Mark all notifications as read.
 */
const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
  return { updated: result.modifiedCount };
};

module.exports = { getMyNotifications, markAsRead, markAllAsRead };
