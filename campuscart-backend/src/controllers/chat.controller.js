// src/controllers/chat.controller.js

const Conversation = require('../models/Conversation.model');
const Message      = require('../models/Message.model');
const User         = require('../models/User.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const createNotification = require('../utils/createNotification');


// ─── GET OR CREATE CONVERSATION ───────────────────────────────────────────────
/**
 * POST /api/v1/chat/conversations
 * Protected
 *
 * Called when a buyer clicks "Contact Seller" on a product page.
 * If a conversation already exists between these two users
 * about this product, return it. Otherwise create a new one.
 * 
 * This prevents duplicate conversations for the same product.
 */
const getOrCreateConversation = asyncHandler(async (req, res) => {
  const { recipientId, productId } = req.body;
  const senderId = req.user._id;

  if (senderId.toString() === recipientId) {
    throw new ApiError(400, 'You cannot start a conversation with yourself');
  }

  // Check if the recipient exists
  const recipient = await User.findById(recipientId);
  if (!recipient) throw new ApiError(404, 'User not found');

  // Look for an existing conversation between these two users
  // $all means the participants array must contain BOTH ids
  let conversation = await Conversation.findOne({
    participants: { $all: [senderId, recipientId] },
    ...(productId && { product: productId }),
  })
    .populate('participants', 'name avatar college')
    .populate('lastMessage')
    .populate('product', 'title images price');

  // If none exists, create one
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [senderId, recipientId],
      ...(productId && { product: productId }),
      unreadCount: {
        [senderId.toString()]:   0,
        [recipientId.toString()]: 0,
      },
    });

    conversation = await Conversation.findById(conversation._id)
      .populate('participants', 'name avatar college')
      .populate('product', 'title images price');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { conversation }, 'Conversation ready'));
});

// ─── GET ALL CONVERSATIONS ────────────────────────────────────────────────────
/**
 * GET /api/v1/chat/conversations
 * Protected — returns the logged-in user's full chat list
 */
const getMyConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate('participants', 'name avatar')
    .populate('lastMessage')
    .populate('product', 'title images')
    .sort({ updatedAt: -1 }); // most recently active first

  return res
    .status(200)
    .json(new ApiResponse(200, { conversations }, 'Conversations fetched'));
});

// ─── GET MESSAGES IN A CONVERSATION ──────────────────────────────────────────
/**
 * GET /api/v1/chat/conversations/:id/messages
 * Protected — with pagination (load older messages on scroll)
 */
const getMessages = asyncHandler(async (req, res) => {
  const { id: conversationId } = req.params;
  const { page = 1, limit = 30 } = req.query;

  // Security: make sure the requesting user is a participant
  const conversation = await Conversation.findOne({
    _id:          conversationId,
    participants: req.user._id,
  });

  if (!conversation) {
    throw new ApiError(403, 'You are not part of this conversation');
  }

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  // Load messages oldest-first so they display correctly in the chat UI
  const messages = await Message.find({ conversation: conversationId })
    .populate('sender', 'name avatar')
    .populate('product', 'title images price')
    .sort({ createdAt: 1 })
    .skip(skip)
    .limit(limitNum);

  const total = await Message.countDocuments({ conversation: conversationId });

  // Mark all unread messages as read now that the user opened the chat
  await Message.updateMany(
    {
      conversation: conversationId,
      sender:       { $ne: req.user._id }, // messages NOT sent by me
      isRead:       false,
    },
    { isRead: true }
  );

  // Reset this user's unread count in the conversation
  await Conversation.findByIdAndUpdate(conversationId, {
    $set: { [`unreadCount.${req.user._id}`]: 0 },
  });

  return res.status(200).json(
    new ApiResponse(200, {
      messages,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Messages fetched')
  );
});

// ─── SEND MESSAGE (REST fallback) ─────────────────────────────────────────────
/**
 * POST /api/v1/chat/conversations/:id/messages
 * Protected
 *
 * This REST endpoint is the fallback if Socket.io is unavailable.
 * In normal operation, messages are sent through Socket.io.
 * Both paths save to MongoDB — the REST path just doesn't broadcast.
 */

const sendMessage = asyncHandler(async (req, res) => {
  const { id: conversationId } = req.params;
  const { content, productId } = req.body;

  if (!content?.trim()) {
    throw new ApiError(400, 'Message content is required');
  }

  const conversation = await Conversation.findOne({
    _id:          conversationId,
    participants: req.user._id,
  });

  if (!conversation) {
    throw new ApiError(403, 'You are not part of this conversation');
  }

  const message = await Message.create({
    conversation: conversationId,
    sender:       req.user._id,
    content:      content.trim(),
    ...(productId && { product: productId }),
  });

  await message.populate('sender', 'name avatar');

  const otherParticipant = conversation.participants.find(
    (p) => p.toString() !== req.user._id.toString()
  );

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
    $inc: { [`unreadCount.${otherParticipant}`]: 1 },
  });

  const io = req.app.get('io');

  // Emit the message in real time
  if (io) {
    io.to(conversationId).emit('newMessage', message);
  }

  // CREATE NOTIFICATION for the recipient
  await createNotification({
    recipientId: otherParticipant,
    senderId:    req.user._id,
    type:        'new_message',
    message:     `${req.user.name} sent you a message`,
    refId:       conversationId,
    refModel:    'conversations',
    io,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { message }, 'Message sent'));
});
// ─── GET TOTAL UNREAD COUNT ────────────────────────────────────────────────────
/**
 * GET /api/v1/chat/unread-count
 * Protected — returns total unread messages across all conversations
 * Used for the notification badge in the navbar
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  }).select('unreadCount');

  const total = conversations.reduce((sum, c) => {
    return sum + (c.unreadCount.get(req.user._id.toString()) || 0);
  }, 0);

  return res
    .status(200)
    .json(new ApiResponse(200, { unreadCount: total }, 'Unread count fetched'));
});

module.exports = {
  getOrCreateConversation,
  getMyConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
};