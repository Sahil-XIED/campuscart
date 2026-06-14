// src/models/Product.model.js

const mongoose = require('mongoose');

// These are the only valid categories on CampusCart
// Storing as a constant means one source of truth —
// used in the model AND sent to the frontend for dropdowns
const CATEGORIES = [
  'books',
  'notes',
  'electronics',
  'lab-equipment',
  'hostel-items',
  'stationery',
  'sports',
  'other',
];

const CONDITIONS = ['new', 'like-new', 'good', 'fair', 'poor'];

const productSchema = new mongoose.Schema(
  {
    // ── Core fields ──────────────────────────────────────────────────────────
    title: {
      type:      String,
      required:  [true, 'Product title is required'],
      trim:      true,
      minlength: [3,   'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type:      String,
      required:  [true, 'Product description is required'],
      trim:      true,
      minlength: [10,  'Description must be at least 10 characters'],
      maxlength: [1000,'Description cannot exceed 1000 characters'],
    },

    price: {
      type:     Number,
      required: [true, 'Price is required'],
      min:      [0, 'Price cannot be negative'],
      max:      [100000, 'Price cannot exceed ₹1,00,000'],
    },

    // originalPrice lets buyers see how much they're saving
    originalPrice: {
      type: Number,
      min:  [0, 'Original price cannot be negative'],
    },

    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum: {
        values:  CATEGORIES,
        message: '{VALUE} is not a valid category',
      },
    },

    condition: {
      type:     String,
      required: [true, 'Condition is required'],
      enum: {
        values:  CONDITIONS,
        message: '{VALUE} is not a valid condition',
      },
    },

    // ── Images ───────────────────────────────────────────────────────────────
    // Array of objects — each has a URL and a Cloudinary public_id
    // We store public_id so we can delete images when the listing is removed
    images: [
      {
        url:      { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],

    // ── Ownership and location ────────────────────────────────────────────────
    // ref: 'User' creates a Mongoose reference — enables .populate('seller')
    // to replace the ObjectId with the full User document
    seller: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Seller is required'],
    },

    location: {
      type:  String,
      trim:  true,
      default: '',
    },

    // ── Status ────────────────────────────────────────────────────────────────
    // active   = available for purchase
    // sold     = already sold, shown with a SOLD badge
    // inactive = seller hid the listing (soft delete)
    status: {
      type:    String,
      enum:    ['active', 'sold', 'inactive'],
      default: 'active',
    },

    // ── Search optimization ───────────────────────────────────────────────────
    // Tags allow flexible searching beyond category
    // e.g. ['physics', 'ncert', '12th', 'cbse']
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],

    // ── Engagement metrics ────────────────────────────────────────────────────
    views: {
      type:    Number,
      default: 0,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// ── Indexes for fast querying ─────────────────────────────────────────────────
// Without indexes, MongoDB does a full collection scan on every query.
// These are the fields we filter and search on most often.

// Text index for full-text search across title, description, and tags
// This enables: Product.find({ $text: { $search: 'physics book' } })
productSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Compound index for the most common query pattern:
// "show me all active electronics sorted by newest first"
productSchema.index({ category: 1, status: 1, createdAt: -1 });

// Index for seller's own listings page
productSchema.index({ seller: 1, createdAt: -1 });

// Index for price range filtering
productSchema.index({ price: 1 });

// Export categories so the frontend can use them for dropdowns
productSchema.statics.CATEGORIES = CATEGORIES;
productSchema.statics.CONDITIONS  = CONDITIONS;

const Product = mongoose.model('Product', productSchema);
module.exports = Product;