// campuscart-backend/src/utils/createNotification.js

const Notification = require('../models/Notification.model');

/**
 * Central utility for creating notifications.
 *
 * Why a utility function instead of calling Notification.create() directly?
 * - Used in multiple places: chat controller, wishlist controller,
 *   socket handler, and future controllers.
 * - Single place to add Socket.io delivery logic.
 * - Easy to extend: add email, push notifications, etc. in one place.
 *
 * @param {Object} params
 * @param {string} params.recipientId  - User who receives the notification
 * @param {string} params.senderId     - User who triggered it (optional)
 * @param {string} params.type         - Notification type
 * @param {string} params.message      - Human-readable message
 * @param {string} params.refId        - Related document ID (optional)
 * @param {string} params.refModel     - Related model name (optional)
 * @param {Object} params.io           - Socket.io server instance (optional)
 *
 * @returns {Promise<Notification>}
 */
const createNotification = async ({
  recipientId,
  senderId,
  type,
  message,
  refId,
  refModel,
  io,
}) => {
  try {
    // Don't notify yourself
    if (
      senderId &&
      recipientId.toString() === senderId.toString()
    ) {
      return null;
    }

    // Save to database
    const notification = await Notification.create({
      recipient: recipientId,
      sender:    senderId || null,
      type,
      message,
      refId:    refId    || null,
      refModel: refModel || null,
    });

    // Populate sender info for real-time delivery
    await notification.populate('sender', 'name avatar');

    // Deliver in real time via Socket.io if the server instance is provided
    // Each user has their own Socket.io room named by their userId
    // (we join this room in the socket handler)
    if (io) {
      io.to(recipientId.toString()).emit('newNotification', notification);
    }

    return notification;
  } catch (error) {
    // Notifications failing should NEVER crash the main request
    // Log it but don't throw — the notification is non-critical
    console.error('createNotification error:', error.message);
    return null;
  }
};

module.exports = createNotification;