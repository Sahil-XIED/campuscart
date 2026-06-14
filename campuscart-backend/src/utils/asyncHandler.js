// src/utils/asyncHandler.js

/**
 * Wraps an async route handler to automatically catch errors
 * and pass them to Express's next() error middleware.
 *
 * WITHOUT asyncHandler — you write this every time:
 *   async (req, res, next) => {
 *     try { ... }
 *     catch (err) { next(err); }
 *   }
 *
 * WITH asyncHandler — clean and safe:
 *   asyncHandler(async (req, res, next) => { ... })
 */
const asyncHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    next(error);
  }
};

module.exports = asyncHandler;