// campuscart-backend/src/middleware/rateLimiter.middleware.js

const rateLimit = require('express-rate-limit');

/**
 * Why per-route limiters instead of one global limiter?
 *
 * Different routes have different risk profiles:
 * - Login endpoint: 5 attempts per 15 min — brute force protection
 * - Register endpoint: 10 per hour — prevents spam account creation
 * - Password reset: 3 per hour — prevents email flooding
 * - General API: 100 per 15 min — prevents scraping / DoS
 * - Upload endpoint: 20 per hour — prevents storage abuse
 *
 * One global limiter would either be too strict for browsing
 * or too loose for auth endpoints.
 */

// ─── Helper to create a limiter cleanly ──────────────────────────────────────
const createLimiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs:        windowMinutes * 60 * 1000,
    max,
    standardHeaders: true,   // sends RateLimit-* headers
    legacyHeaders:   false,
    message: {
      success:    false,
      statusCode: 429,
      message,
    },
  });

// ─── Auth limiters ────────────────────────────────────────────────────────────

// Login: max 10 attempts per 15 minutes per IP
// After 10 failed logins, attacker must wait 15 minutes
const loginLimiter = createLimiter(
  15, 10,
  'Too many login attempts. Please wait 15 minutes and try again.'
);

// Register: max 5 new accounts per hour per IP
const registerLimiter = createLimiter(
  60, 5,
  'Too many accounts created from this IP. Please try again after an hour.'
);

// Forgot password: max 3 reset emails per hour
// Prevents someone flooding a victim's inbox
const forgotPasswordLimiter = createLimiter(
  60, 3,
  'Too many password reset requests. Please try again after an hour.'
);

// ─── API limiters ─────────────────────────────────────────────────────────────

// General API: 100 requests per 15 minutes
// Already in app.js — exported here for consistency
const apiLimiter = createLimiter(
  15, 100,
  'Too many requests from this IP. Please try again after 15 minutes.'
);

// Upload limiter: 20 uploads per hour
// Prevents storage abuse on Cloudinary
const uploadLimiter = createLimiter(
  60, 20,
  'Too many file uploads. Please try again after an hour.'
);

// Search limiter: 60 searches per minute
// Prevents automated scraping of all listings
const searchLimiter = createLimiter(
  1, 60,
  'Too many search requests. Please slow down.'
);

module.exports = {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  apiLimiter,
  uploadLimiter,
  searchLimiter,
};