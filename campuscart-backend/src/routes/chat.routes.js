// src/routes/chat.routes.js

const express = require('express');
const router  = express.Router();

const {
  getOrCreateConversation,
  getMyConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
} = require('../controllers/chat.controller');

const { verifyToken } = require('../middleware/auth.middleware');

// All chat routes require authentication
router.use(verifyToken);

router.post('/conversations',                       getOrCreateConversation);
router.get('/conversations',                        getMyConversations);
router.get('/conversations/:id/messages',           getMessages);
router.post('/conversations/:id/messages',          sendMessage);
router.get('/unread-count',                         getUnreadCount);

module.exports = router;