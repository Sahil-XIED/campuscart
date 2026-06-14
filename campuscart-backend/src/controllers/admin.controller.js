// campuscart-backend/src/controllers/admin.controller.js

const User         = require('../models/User.model');
const Product      = require('../models/Product.model');
const Notification = require('../models/Notification.model');
const Wishlist     = require('../models/Wishlist.model');
const Message      = require('../models/Message.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { deleteFromCloudinary } = require('../utils/uploadToCloudinary');

// ─── DASHBOARD OVERVIEW ───────────────────────────────────────────────────────
/**
 * GET /api/v1/admin/dashboard
 * Returns platform-wide statistics in a single request.
 * All queries run in parallel with Promise.all for performance.
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    activeProducts,
    soldProducts,
    totalMessages,
    recentUsers,
    recentProducts,
    categoryStats,
    userGrowth,
  ] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Product.countDocuments({ status: 'sold' }),
    Message.countDocuments(),

    // Last 5 registered users
    User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email avatar college createdAt role isActive'),

    // Last 5 listed products
    Product.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('seller', 'name avatar')
      .select('title price category status images createdAt'),

    // Product count by category — MongoDB aggregation pipeline
    Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
    ]),

    // User registrations grouped by month (last 6 months)
    User.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: {
            year:  { $year:  '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      stats: {
        totalUsers,
        totalProducts,
        activeProducts,
        soldProducts,
        totalMessages,
        inactiveProducts: totalProducts - activeProducts - soldProducts,
      },
      recentUsers,
      recentProducts,
      categoryStats,
      userGrowth,
    }, 'Dashboard stats fetched')
  );
});

// ─── GET ALL USERS ────────────────────────────────────────────────────────────
/**
 * GET /api/v1/admin/users
 * Supports: ?search=name&role=user&isActive=true&page=1&limit=20
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const {
    search,
    role,
    isActive,
    page  = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role)     filter.role     = role;
  if (isActive !== undefined) {
    filter.isActive = isActive === 'true';
  }

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password -avatarPublicId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      users,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Users fetched')
  );
});

// ─── GET SINGLE USER DETAIL ───────────────────────────────────────────────────
/**
 * GET /api/v1/admin/users/:id
 * Returns user profile + their listing stats
 */
const getUserDetail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password -avatarPublicId');

  if (!user) throw new ApiError(404, 'User not found');

  const [listings, activeCount, soldCount] = await Promise.all([
    Product.find({ seller: req.params.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title price category status images createdAt'),
    Product.countDocuments({ seller: req.params.id, status: 'active' }),
    Product.countDocuments({ seller: req.params.id, status: 'sold' }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      user,
      listings,
      stats: { activeCount, soldCount },
    }, 'User detail fetched')
  );
});

// ─── TOGGLE USER ACTIVE STATUS ────────────────────────────────────────────────
/**
 * PATCH /api/v1/admin/users/:id/toggle-status
 * Ban or unban a user — sets isActive true/false
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  // Prevent admin from banning themselves
  if (user._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own account status');
  }

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(200, {
      isActive: user.isActive,
    }, `User ${user.isActive ? 'activated' : 'banned'} successfully`)
  );
});

// ─── CHANGE USER ROLE ─────────────────────────────────────────────────────────
/**
 * PATCH /api/v1/admin/users/:id/role
 * Promote to admin or demote to user
 */
const changeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Role must be either user or admin');
  }

  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select('-password');

  if (!user) throw new ApiError(404, 'User not found');

  return res.status(200).json(
    new ApiResponse(200, { user }, `Role updated to ${role}`)
  );
});

// ─── DELETE USER ──────────────────────────────────────────────────────────────
/**
 * DELETE /api/v1/admin/users/:id
 * Hard delete — removes user + all their products + wishlist + notifications
 */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot delete your own account');
  }

  // Delete all products and their Cloudinary images
  const products = await Product.find({ seller: req.params.id });
  for (const product of products) {
    if (product.images?.length) {
      await Promise.all(
        product.images.map((img) => deleteFromCloudinary(img.publicId))
      );
    }
  }
  await Product.deleteMany({ seller: req.params.id });

  // Clean up related data
  await Promise.all([
    Wishlist.deleteMany({ user: req.params.id }),
    Notification.deleteMany({ recipient: req.params.id }),
    User.findByIdAndDelete(req.params.id),
  ]);

  // Delete avatar from Cloudinary
  if (user.avatarPublicId) {
    await deleteFromCloudinary(user.avatarPublicId);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'User and all associated data deleted'));
});

// ─── GET ALL PRODUCTS (ADMIN VIEW) ────────────────────────────────────────────
/**
 * GET /api/v1/admin/products
 * All products regardless of status — with seller info
 * Supports: ?search=&category=&status=&page=1
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    status,
    page  = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (search)   filter.$text    = { $search: search };
  if (category) filter.category = category;
  if (status)   filter.status   = status;

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('seller', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      products,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Products fetched')
  );
});

// ─── UPDATE PRODUCT STATUS ────────────────────────────────────────────────────
/**
 * PATCH /api/v1/admin/products/:id/status
 * Admin can set any product to active, inactive, or sold
 */
const updateProductStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['active', 'sold', 'inactive'].includes(status)) {
    throw new ApiError(400, 'Invalid status value');
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('seller', 'name email');

  if (!product) throw new ApiError(404, 'Product not found');

  return res
    .status(200)
    .json(new ApiResponse(200, { product }, `Product status updated to ${status}`));
});

// ─── DELETE PRODUCT (ADMIN) ───────────────────────────────────────────────────
/**
 * DELETE /api/v1/admin/products/:id
 * Hard delete with Cloudinary cleanup
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  if (product.images?.length) {
    await Promise.all(
      product.images.map((img) => deleteFromCloudinary(img.publicId))
    );
  }

  await Promise.all([
    Product.findByIdAndDelete(req.params.id),
    Wishlist.deleteMany({ product: req.params.id }),
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Product deleted successfully'));
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  getUserDetail,
  toggleUserStatus,
  changeUserRole,
  deleteUser,
  getAllProducts,
  updateProductStatus,
  deleteProduct,
};