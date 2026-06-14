// campuscart-frontend/src/api/wishlist.api.js

import api from './axios';

export const wishlistAPI = {
  // Single toggle endpoint — server decides add or remove
  toggle: (productId) =>
    api.post('/wishlist/toggle', { productId }),

  // Full wishlist with product details (for the wishlist page)
  getAll: (page = 1) =>
    api.get('/wishlist', { params: { page, limit: 12 } }),

  // Only IDs — lightweight, used by WishlistContext on login
  getIds: () =>
    api.get('/wishlist/ids'),

  // Check single product status (for product detail page)
  checkStatus: (productId) =>
    api.get(`/wishlist/check/${productId}`),

  // Explicit remove (from wishlist page remove button)
  remove: (productId) =>
    api.delete(`/wishlist/${productId}`),
};