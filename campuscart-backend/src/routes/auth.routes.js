// campuscart-backend/src/routes/auth.routes.js
// COMPLETE FILE — replace your existing auth.routes.js

const express = require('express');
const router  = express.Router();

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  logout,
} = require('../controllers/auth.controller');

const { verifyToken }          = require('../middleware/auth.middleware');
const validate                 = require('../middleware/validate.middleware');
const {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} = require('../validators/auth.validator');
const {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
} = require('../middleware/rateLimiter.middleware');

// ─── Public routes ────────────────────────────────────────────────────────────
// Each sensitive endpoint has its own strict rate limiter
// IN ADDITION to the global 100/15min limiter from app.js

router.post('/register',
  registerLimiter,          // max 5 registrations per hour per IP
  registerValidator,
  validate,
  register
);

router.post('/login',
  loginLimiter,             // max 10 login attempts per 15 min per IP
  loginValidator,
  validate,
  login
);

router.post('/forgot-password',
  forgotPasswordLimiter,    // max 3 reset emails per hour per IP
  forgotPasswordValidator,
  validate,
  forgotPassword
);

router.post('/reset-password/:token',
  resetPasswordValidator,
  validate,
  resetPassword
);

// ─── Protected routes ─────────────────────────────────────────────────────────
router.get('/me',      verifyToken, getMe);
router.post('/logout', verifyToken, logout);

module.exports = router;