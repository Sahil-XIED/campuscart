// src/models/Conversation.model.js

const mongoose = require('mongoose');

/**
 * A Conversation is a chat channel between exactly two users.
 * 
 * Why store conversations separately from messages?
 * - To show a chat list without loading all messages
 * - The lastMessage ref gives us a preview cheaply
 * - unreadCount per participant avoids counting messages on every render
 */
const conversationSchema = new mongoose.Schema(
  {
    // Always exactly 2 participants for direct messaging
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref:  'User',
      },
    ],

    // Reference to the most recent message — for chat list previews
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Message',
    },

    // Optional: the product this conversation is about
    // When a buyer clicks "Contact Seller" on a product page,
    // we attach that product to the conversation for context
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Product',
    },

    // Track unread counts per user without querying all messages
    // { userId: count }
    unreadCount: {
      type:    Map,
      of:      Number,
      default: {},
    },
  },
  { timestamps: true }
);

// Fast lookup: find the conversation between two specific users
conversationSchema.index({ participants: 1 });
// Sort chat list by most recently active
conversationSchema.index({ updatedAt: -1 });

const Conversation = mongoose.model('Conversation', conversationSchema);
module.exports = Conversation;