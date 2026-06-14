// campuscart-backend/src/controllers/wishlist.controller.js

const Wishlist     = require('../models/Wishlist.model');
const Product      = require('../models/Product.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const createNotification = require('../utils/createNotification');


// ─── TOGGLE WISHLIST ──────────────────────────────────────────────────────────
/**
 * POST /api/v1/wishlist/toggle
 * Protected
 *
 * The toggle pattern is cleaner than two separate add/remove endpoints.
 * The client doesn't need to track state — it just calls toggle and
 * the server tells it the new state in the response.
 *
 * Returns: { wishlisted: true/false }
 */
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const userId        = req.user._id;

  if (!productId) {
    throw new ApiError(400, 'Product ID is required');
  }

  // Verify the product exists and is active
  const product = await Product.findById(productId).select('_id status seller');
  if (!product) throw new ApiError(404, 'Product not found');

  if (product.status !== 'active') {
    throw new ApiError(400, 'Cannot wishlist an inactive product');
  }

  // A user should not wishlist their own product
  if (product.seller.toString() === userId.toString()) {
    throw new ApiError(400, 'You cannot save your own listing');
  }

  // Check if already wishlisted
  const existing = await Wishlist.findOne({ user: userId, product: productId });

  if (existing) {
    await Wishlist.findByIdAndDelete(existing._id);
    return res
      .status(200)
      .json(new ApiResponse(200, { wishlisted: false }, 'Removed from wishlist'));
  } else {
    await Wishlist.create({ user: userId, product: productId });

    // Notify the seller someone saved their product
    const io = req.app.get('io');
    await createNotification({
      recipientId: product.seller,
      senderId:    userId,
      type:        'product_interest',
      message:     `${req.user.name} saved your listing`,
      refId:       productId,
      refModel:    'products',
      io,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, { wishlisted: true }, 'Added to wishlist'));
  }
  });
// ─── GET MY WISHLIST ──────────────────────────────────────────────────────────
/**
 * GET /api/v1/wishlist
 * Protected — returns all saved products with full product details
 */
const getMyWishlist = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Wishlist.find({ user: req.user._id })
      .populate({
        path:   'product',
        select: 'title price originalPrice images category condition status seller location createdAt',
        populate: {
          path:   'seller',
          select: 'name avatar college',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),

    Wishlist.countDocuments({ user: req.user._id }),
  ]);

  // Filter out wishlisted items where the product was deleted
  const validItems = items.filter((item) => item.product !== null);

  return res.status(200).json(
    new ApiResponse(200, {
      items: validItems,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Wishlist fetched successfully')
  );
});

// ─── CHECK WISHLIST STATUS ────────────────────────────────────────────────────
/**
 * GET /api/v1/wishlist/check/:productId
 * Protected — used on Product Detail page to show correct heart state
 *
 * Called when a product detail page loads so the heart
 * icon shows filled or empty correctly on first render.
 */
const checkWishlistStatus = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const item = await Wishlist.findOne({
    user:    req.user._id,
    product: productId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { wishlisted: !!item }, 'Status checked'));
});

// ─── GET WISHLIST IDS ONLY ────────────────────────────────────────────────────
/**
 * GET /api/v1/wishlist/ids
 * Protected — returns only an array of wishlisted product IDs
 *
 * Why? On the product listing page we show 12+ product cards.
 * Checking wishlist status for each card individually = 12 API calls.
 * Fetching all IDs once and checking in JS = 1 API call.
 * The frontend stores this in WishlistContext for instant UI updates.
 */
const getWishlistIds = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id }).select('product');
  const ids   = items.map((item) => item.product.toString());

  return res
    .status(200)
    .json(new ApiResponse(200, { ids }, 'Wishlist IDs fetched'));
});

// ─── REMOVE FROM WISHLIST ─────────────────────────────────────────────────────
/**
 * DELETE /api/v1/wishlist/:productId
 * Protected — explicit remove (used from the wishlist page remove button)
 */
const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const deleted = await Wishlist.findOneAndDelete({
    user:    req.user._id,
    product: productId,
  });

  if (!deleted) {
    throw new ApiError(404, 'Item not found in your wishlist');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { wishlisted: false }, 'Removed from wishlist'));
});

module.exports = {
  toggleWishlist,
  getMyWishlist,
  checkWishlistStatus,
  getWishlistIds,
  removeFromWishlist,
};
