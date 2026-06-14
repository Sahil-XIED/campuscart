// src/middleware/error.middleware.js

const ApiError = require('../utils/ApiError');

/**
 * Global error handler — the LAST middleware in app.js.
 * Express identifies it as an error handler because it has 4 parameters.
 *
 * Any time a controller calls next(error) or throws,
 * the request skips all other middleware and lands here.
 */
const errorHandler = (err, req, res, next) => {
  // If the error is our custom ApiError, use its status code
  // Otherwise default to 500 (Internal Server Error)
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';

  // Handle Mongoose CastError (invalid MongoDB ObjectId)
  // Example: GET /api/products/not-a-valid-id
  if (err.name === 'CastError') {
    statusCode = 400;
    message    = `Invalid ${err.path}: ${err.value}`;
  }

  // Handle Mongoose duplicate key error (unique field already exists)
  // Example: registering with an email already in use
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message    = `${field} already exists`;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message    = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Handle expired JWT
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message    = 'Your session has expired. Please log in again.';
  }

  // Handle invalid JWT signature
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message    = 'Invalid token. Please log in again.';
  }

  res.status(statusCode).json({
    success:    false,
    statusCode,
    message,
    errors: err.errors || [],
    // Only show stack trace in development — never in production
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;