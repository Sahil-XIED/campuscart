// campuscart-frontend/src/api/user.api.js

import api from './axios';

export const userAPI = {
  getProfile:     ()     => api.get('/users/profile'),
  getDashboard:   ()     => api.get('/users/dashboard'),
  updateProfile:  (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
  uploadAvatar:   (form) =>
    api.post('/users/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getPublicProfile: (id) => api.get(`/users/${id}/public`),
};