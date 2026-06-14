// campuscart-backend/src/models/Notification.model.js

const mongoose = require('mongoose');

/**
 * Notification types in CampusCart:
 *
 * 'new_message'      — someone sent you a chat message
 * 'product_interest' — someone wishlisted your product
 * 'product_sold'     — you marked a product as sold
 * 'new_listing'      — admin approved your listing (future)
 * 'system'           — general platform announcements
 */
const NOTIFICATION_TYPES = [
  'new_message',
  'product_interest',
  'product_sold',
  'system',
];

const notificationSchema = new mongoose.Schema(
  {
    // Who receives this notification
    recipient: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    // Who triggered this notification (null for system notifications)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },

    type: {
      type:     String,
      enum:     NOTIFICATION_TYPES,
      required: true,
    },

    // Human-readable message shown in the notification bell
    message: {
      type:     String,
      required: true,
      trim:     true,
    },

    // Optional reference to the related document
    // e.g. for new_message: conversationId
    //      for product_interest: productId
    refId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    // The collection name of refId — helps frontend build the correct URL
    // e.g. 'conversations', 'products'
    refModel: {
      type: String,
    },

    isRead: {
      type:    Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for fast fetching of a user's notifications
notificationSchema.index({ recipient: 1, createdAt: -1 });

// Index for unread count queries
notificationSchema.index({ recipient: 1, isRead: 1 });

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;