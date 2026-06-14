// src/api/chat.api.js

import api from './axios';

export const chatAPI = {
  getOrCreateConversation: (recipientId, productId) =>
    api.post('/chat/conversations', { recipientId, productId }),

  getConversations: () =>
    api.get('/chat/conversations'),

  getMessages: (conversationId, page = 1) =>
    api.get(`/chat/conversations/${conversationId}/messages`, {
      params: { page, limit: 30 },
    }),

  sendMessage: (conversationId, content, productId) =>
    api.post(`/chat/conversations/${conversationId}/messages`, {
      content, productId,
    }),

  getUnreadCount: () =>
    api.get('/chat/unread-count'),
};