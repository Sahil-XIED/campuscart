// campuscart-backend/src/models/Wishlist.model.js

const mongoose = require('mongoose');

/**
 * A Wishlist document is a simple join between a User and a Product.
 * One document = one saved item.
 *
 * Why not store wishlisted product IDs as an array inside the User document?
 * - Separate collection scales better (no 16MB document limit risk)
 * - Easier to query "who wishlisted this product" (for seller analytics)
 * - Easier to add metadata later (e.g. wishlisted date, notes)
 * - Deleting a product can cleanly remove all related wishlist docs
 */
const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    product: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Product',
      required: true,
    },
  },
  { timestamps: true }
);

// Compound unique index — a user can only wishlist a product once
// This also makes findOne({ user, product }) extremely fast
wishlistSchema.index({ user: 1, product: 1 }, { unique: true });

// Index for fetching all wishlisted items for a user
wishlistSchema.index({ user: 1, createdAt: -1 });

const Wishlist = mongoose.model('Wishlist', wishlistSchema);
module.exports = Wishlist;