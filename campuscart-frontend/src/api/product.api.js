// src/api/product.api.js

import api from './axios';

/**
 * All product-related API calls in one place.
 * Controllers never call axios directly — they go through these functions.
 * This makes it easy to mock in tests and swap the base URL.
 */

export const productAPI = {
  // params is an object like { search, category, page, limit, sort }
  getAll: (params) => api.get('/products', { params }),

  getById: (id) => api.get(`/products/${id}`),

  getRelated: (id) => api.get(`/products/${id}/related`),

  getCategories: () => api.get('/products/categories'),

  getMyListings: (params) => api.get('/products/user/my-listings', { params }),

  // FormData for multipart/form-data (file uploads)
  create: (formData) =>
    api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id, data) => api.put(`/products/${id}`, data),

  delete: (id) => api.delete(`/products/${id}`),

  addImages: (id, formData) =>
    api.post(`/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteImage: (productId, imageId) =>
    api.delete(`/products/${productId}/images/${imageId}`),
};