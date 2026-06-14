// src/controllers/auth.controller.js

const crypto       = require('crypto'); // Node.js built-in — no install needed
const User         = require('../models/User.model');
const generateToken = require('../utils/generateToken');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail    = require('../utils/sendEmail');
const SAFE_USER_FIELDS = {
  password: 0,
  avatarPublicId: 0,
  resetPasswordToken: 0,
  resetPasswordExpires: 0,
};

// ─── REGISTER ────────────────────────────────────────────────────────────────
/**
 * POST /api/v1/auth/register
 *
 * 1. Check if email is already registered
 * 2. Create user (password is hashed in the pre-save hook)
 * 3. Generate JWT
 * 4. Return token + user (without password)
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, college, phone } = req.body;

  // Check if a user with this email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'An account with this email already exists');
  }

  // Create the user — password hashing happens in the pre-save hook
  const user = await User.create({ name, email, password, college, phone });

  // Generate JWT for immediate login after registration
  const token = generateToken(user._id, user.role);

  // Build a safe user object — never send the password field
  const userData = await User.findById(user._id).select(
  '-password -avatarPublicId -resetPasswordToken -resetPasswordExpires'
);

  return res
    .status(201)
    .json(new ApiResponse(201, { token, user: userData }, 'Registration successful'));
});

// ─── LOGIN ────────────────────────────────────────────────────────────────────
/**
 * POST /api/v1/auth/login
 *
 * 1. Find user by email (include password field — it's hidden by default)
 * 2. Compare submitted password with stored hash
 * 3. Generate JWT
 * 4. Return token + user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // .select('+password') overrides the select:false on the password field
  // We need the hashed password to compare it
  const user = await User.findOne({ email }).select('+password');

  // Security best practice: use the same generic error message
  // whether the email doesn't exist OR the password is wrong.
  // Different messages would let attackers enumerate valid emails.
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  const token = generateToken(user._id, user.role);

  const userData = await User.findById(user._id).select(
  '-password -avatarPublicId -resetPasswordToken -resetPasswordExpires'
);

  return res
    .status(200)
    .json(new ApiResponse(200, { token, user: userData }, 'Login successful'));
});

// ─── GET CURRENT USER ────────────────────────────────────────────────────────
/**
 * GET /api/v1/auth/me
 * Protected route — requires verifyToken middleware
 *
 * Returns the currently logged-in user's data.
 * The user is already attached to req.user by verifyToken.
 */
const getMe = asyncHandler(async (req, res) => {
  // req.user is set by verifyToken middleware
  // We re-fetch to ensure we have the latest data
  const user = await User.findById(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, 'User fetched successfully'));
});

// ─── FORGOT PASSWORD ─────────────────────────────────────────────────────────
/**
 * POST /api/v1/auth/forgot-password
 *
 * 1. Find user by email
 * 2. Generate a secure random reset token
 * 3. Hash the token and save to DB with an expiry (10 minutes)
 * 4. Send the plain token in an email link
 *
 * We store the HASHED token in DB and send the PLAIN token in the email.
 * If the DB is ever breached, attackers can't use the stored hash directly.
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Security: don't reveal whether the email is registered or not
  // Always return the same message regardless
  if (!user) {
    return res
      .status(200)
      .json(new ApiResponse(200, {}, 'If this email is registered, a reset link has been sent'));
  }

  // Generate a cryptographically secure random token (32 bytes = 64 hex chars)
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash it before saving to DB
  const hashedToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Save to user document with 10-minute expiry
  user.resetPasswordToken   = hashedToken;
  user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  await user.save({ validateBeforeSave: false });

  // Build the reset URL with the PLAIN (un-hashed) token
  const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>You requested to reset your CampusCart password.</p>
      <p>Click the button below to reset it. This link expires in <strong>10 minutes</strong>.</p>
      <a href="${resetURL}"
         style="display:inline-block; padding:12px 24px; background:#4F46E5;
                color:#fff; text-decoration:none; border-radius:6px; margin:16px 0;">
        Reset Password
      </a>
      <p>If you didn't request this, ignore this email — your password won't change.</p>
    </div>
  `;

  try {
    await sendEmail({ to: user.email, subject: 'CampusCart Password Reset', html });

    return res
      .status(200)
      .json(new ApiResponse(200, {}, 'Password reset link sent to your email'));
  } catch (err) {
    // If email sending fails, clean up the token from DB
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpires = undefined;
    await user.save({ validateBeforeSave: false });

    throw new ApiError(500, 'Email could not be sent. Please try again.');
  }
});

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
/**
 * POST /api/v1/auth/reset-password/:token
 *
 * 1. Hash the token from the URL
 * 2. Find a user with that hashed token whose expiry hasn't passed
 * 3. Set the new password (pre-save hook re-hashes it)
 * 4. Clear the reset token fields
 * 5. Log the user in by returning a new JWT
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  // Hash the incoming token to match what's stored in DB
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  // Find user with matching token that hasn't expired
  const user = await User.findOne({
    resetPasswordToken:   hashedToken,
    resetPasswordExpires: { $gt: Date.now() }, // $gt = greater than = not expired
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token. Please request a new one.');
  }

  // Set the new password — pre-save hook will hash it
  user.password             = password;
  user.resetPasswordToken   = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  // Log the user in immediately after reset
  const newToken = generateToken(user._id, user.role);

  return res
    .status(200)
    .json(new ApiResponse(200, { token: newToken }, 'Password reset successful'));
});

// ─── LOGOUT ───────────────────────────────────────────────────────────────────
/**
 * POST /api/v1/auth/logout
 *
 * JWT is stateless — the server can't invalidate a token.
 * The client simply deletes the token from storage.
 * This endpoint exists to give the frontend a clean API to call,
 * and in the future we can implement a token blacklist here.
 */
const logout = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Logged out successfully'));
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  logout,
};