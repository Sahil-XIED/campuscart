// src/middleware/auth.middleware.js

const jwt        = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError   = require('../utils/ApiError');
const User       = require('../models/User.model');

/**
 * verifyToken — protects private routes.
 *
 * Reads the JWT from the Authorization header:
 *   Authorization: Bearer eyJhbGci...
 *
 * Verifies the signature, decodes the payload,
 * fetches the full user from DB (so we always have fresh data),
 * and attaches it to req.user.
 *
 * Every protected controller can now access req.user.
 */
const verifyToken = asyncHandler(async (req, res, next) => {
  let token;

  // Check Authorization header for Bearer token
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError(401, 'Access denied. Please log in.'));
  }

  // jwt.verify throws if the token is expired or tampered with
  // The error.middleware.js handles TokenExpiredError and JsonWebTokenError
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Fetch fresh user data from DB
  // Why? The token payload might be stale (e.g. user was deactivated after login)
  const user = await User.findById(decoded.id);

  if (!user) {
    return next(new ApiError(401, 'User no longer exists.'));
  }

  if (!user.isActive) {
    return next(new ApiError(403, 'Your account has been deactivated.'));
  }

  // Attach user to request — available in all downstream middleware and controllers
  req.user = user;
  next();
});

/**
 * authorizeRoles — restricts routes to specific roles.
 *
 * Usage: router.delete('/user/:id', verifyToken, authorizeRoles('admin'), deleteUser)
 *
 * Returns a middleware function that checks req.user.role
 * against the allowed roles list.
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Role '${req.user.role}' is not authorized for this action`)
      );
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };