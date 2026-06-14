// campuscart-frontend/src/api/notification.api.js

import api from './axios';

export const notificationAPI = {
  getAll:       (page = 1) => api.get('/notifications', { params: { page, limit: 20 } }),
  getUnreadCount: ()       => api.get('/notifications/unread-count'),
  markAsRead:   (id)       => api.patch(`/notifications/${id}/read`),
  markAllAsRead: ()        => api.patch('/notifications/read-all'),
  deleteOne:    (id)       => api.delete(`/notifications/${id}`),
  deleteAll:    ()         => api.delete('/notifications'),
};