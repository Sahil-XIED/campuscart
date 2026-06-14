// src/controllers/user.controller.js

const User          = require('../models/User.model');
const Product       = require('../models/Product.model'); // used in dashboard
const ApiResponse   = require('../utils/ApiResponse');
const ApiError      = require('../utils/ApiError');
const asyncHandler  = require('../utils/asyncHandler');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/uploadToCloudinary');

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
/**
 * GET /api/v1/users/profile
 * Protected — returns the logged-in user's full profile
 */
const getProfile = asyncHandler(async (req, res) => {
  // req.user._id is set by verifyToken middleware
  const user = await User.findById(req.user._id).select('-password -avatarPublicId');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, 'Profile fetched successfully'));
});

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
/**
 * PUT /api/v1/users/profile
 * Protected — updates name, college, phone
 *
 * Why not allow email update here?
 * Changing email requires re-verification (send a confirmation link).
 * That's a separate, more complex flow. We keep profile update simple.
 */
const updateProfile = asyncHandler(async (req, res) => {
  // Whitelist only the fields users are allowed to update
  // Never blindly spread req.body — users could inject 'role: admin'
  const allowedFields = ['name', 'college', 'phone'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields provided for update');
  }

  // findByIdAndUpdate with { new: true } returns the UPDATED document
  // runValidators: true re-runs schema validation on updated fields
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-password -avatarPublicId');

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});

// ─── UPLOAD AVATAR ────────────────────────────────────────────────────────────
/**
 * POST /api/v1/users/avatar
 * Protected — uploads a new profile picture to Cloudinary
 *
 * Flow:
 * 1. Multer reads the file into req.file.buffer (memoryStorage)
 * 2. We stream that buffer to Cloudinary
 * 3. Save the returned secure_url and public_id to the user document
 * 4. Delete the old avatar from Cloudinary if one existed
 */
const uploadAvatar = asyncHandler(async (req, res) => {
  // req.file is populated by the upload.single('avatar') middleware
  if (!req.file) {
    throw new ApiError(400, 'Please select an image to upload');
  }

  // Get current user to check for existing avatar
  const user = await User.findById(req.user._id);

  // Delete the old avatar from Cloudinary (if one exists)
  // This keeps the Cloudinary account clean
  if (user.avatarPublicId) {
    await deleteFromCloudinary(user.avatarPublicId);
  }

  // Upload new image — buffer → Cloudinary
  const result = await uploadToCloudinary(
    req.file.buffer,
    'campuscart/avatars'
  );

  // Save the new URL and public_id
  user.avatar          = result.secure_url;
  user.avatarPublicId  = result.public_id;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(200, { avatar: result.secure_url }, 'Avatar uploaded successfully')
  );
});

// ─── CHANGE PASSWORD ──────────────────────────────────────────────────────────
/**
 * PUT /api/v1/users/change-password
 * Protected — requires the current password to be provided
 *
 * Security: we never allow a logged-in user to set a new password
 * without verifying they know the old one. Otherwise anyone who
 * briefly accesses a logged-in device could hijack the account.
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Please provide both current and new password');
  }

  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from current password');
  }

  // Fetch user with password (it's hidden by default via select: false)
  const user = await User.findById(req.user._id).select('+password');

  // Verify the current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  // Set new password — pre-save hook will hash it automatically
  user.password = newPassword;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Password changed successfully'));
});

// ─── GET USER DASHBOARD ───────────────────────────────────────────────────────
/**
 * GET /api/v1/users/dashboard
 * Protected — returns stats for the logged-in user's dashboard
 *
 * Returns:
 * - user's own listings with counts by status
 * - total active listings
 * - total sold listings
 */
const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Run multiple DB queries in parallel using Promise.all
  // Much faster than awaiting them one by one
  const [user, listings, activeCount, soldCount] = await Promise.all([
    User.findById(userId).select('-password -avatarPublicId'),

    // Get latest 6 listings for the dashboard preview
    Product.find({ seller: userId })
      .sort({ createdAt: -1 })
      .limit(6)
      .select('title price images status category createdAt'),

    Product.countDocuments({ seller: userId, status: 'active' }),
    Product.countDocuments({ seller: userId, status: 'sold' }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      user,
      stats: {
        totalListings:  activeCount + soldCount,
        activeListings: activeCount,
        soldListings:   soldCount,
      },
      recentListings: listings,
    }, 'Dashboard fetched successfully')
  );
});

// ─── GET PUBLIC PROFILE ───────────────────────────────────────────────────────
/**
 * GET /api/v1/users/:id
 * Public — anyone can view a seller's public profile
 *
 * Only returns safe public fields — not email, phone, etc.
 * Returns the seller's active listings too.
 */
const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name avatar college createdAt');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Get this seller's active listings
  const listings = await Product.find({ seller: req.params.id, status: 'active' })
    .sort({ createdAt: -1 })
    .limit(12)
    .select('title price images category createdAt');

  return res.status(200).json(
    new ApiResponse(200, { user, listings }, 'Public profile fetched successfully')
  );
});

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  getDashboard,
  getPublicProfile,
};