// campuscart-backend/src/controllers/notification.controller.js

const Notification = require('../models/Notification.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// ─── GET ALL NOTIFICATIONS ────────────────────────────────────────────────────
/**
 * GET /api/v1/notifications
 * Protected — returns paginated notifications for the logged-in user
 */
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  const [notifications, total] = await Promise.all([
    Notification.find({ recipient: req.user._id })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),

    Notification.countDocuments({ recipient: req.user._id }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      notifications,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Notifications fetched')
  );
});

// ─── GET UNREAD COUNT ─────────────────────────────────────────────────────────
/**
 * GET /api/v1/notifications/unread-count
 * Protected — used for the bell badge number
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    recipient: req.user._id,
    isRead:    false,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { count }, 'Unread count fetched'));
});

// ─── MARK ONE AS READ ─────────────────────────────────────────────────────────
/**
 * PATCH /api/v1/notifications/:id/read
 * Protected — marks a single notification as read when user clicks it
 */
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id:       req.params.id,
      recipient: req.user._id, // security: only own notifications
    },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { notification }, 'Marked as read'));
});

// ─── MARK ALL AS READ ─────────────────────────────────────────────────────────
/**
 * PATCH /api/v1/notifications/read-all
 * Protected — marks every unread notification as read
 * Called when user opens the notifications panel
 */
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'All notifications marked as read'));
});

// ─── DELETE ONE NOTIFICATION ──────────────────────────────────────────────────
/**
 * DELETE /api/v1/notifications/:id
 * Protected
 */
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id:       req.params.id,
    recipient: req.user._id,
  });

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Notification deleted'));
});

// ─── DELETE ALL NOTIFICATIONS ─────────────────────────────────────────────────
/**
 * DELETE /api/v1/notifications
 * Protected — clears the entire notification inbox
 */
const deleteAllNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ recipient: req.user._id });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'All notifications cleared'));
});

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};