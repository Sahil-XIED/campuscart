// campuscart-frontend/src/api/admin.api.js

import api from './axios';

export const adminAPI = {
  // Dashboard
  getDashboard: () =>
    api.get('/admin/dashboard'),

  // Users
  getUsers: (params) =>
    api.get('/admin/users', { params }),

  getUserDetail: (id) =>
    api.get(`/admin/users/${id}`),

  toggleUserStatus: (id) =>
    api.patch(`/admin/users/${id}/toggle-status`),

  changeUserRole: (id, role) =>
    api.patch(`/admin/users/${id}/role`, { role }),

  deleteUser: (id) =>
    api.delete(`/admin/users/${id}`),

  // Products
  getProducts: (params) =>
    api.get('/admin/products', { params }),

  updateProductStatus: (id, status) =>
    api.patch(`/admin/products/${id}/status`, { status }),

  deleteProduct: (id) =>
    api.delete(`/admin/products/${id}`),
};
