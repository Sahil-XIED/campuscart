// src/models/Message.model.js

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Conversation',
      required: true,
    },

    sender: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    content: {
      type:      String,
      required:  [true, 'Message content is required'],
      trim:      true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },

    // true once the recipient has seen the message
    isRead: {
      type:    Boolean,
      default: false,
    },

    // Optional product context — shown as a card inside the message
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Product',
    },
  },
  { timestamps: true }
);

// Fetch all messages in a conversation sorted by time
messageSchema.index({ conversation: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;