// src/utils/ApiError.js

/**
 * Custom error class that extends JavaScript's built-in Error.
 * Why extend Error? So we can use instanceof checks:
 *   if (error instanceof ApiError) { ... }
 *
 * Every thrown ApiError has:
 *   statusCode — HTTP status (400, 401, 403, 404, 500)
 *   message    — human-readable explanation
 *   errors     — array of field-level errors from validation
 *   stack      — stack trace for debugging
 */
class ApiError extends Error {
  constructor(
    statusCode,
    message    = 'Something went wrong',
    errors     = [],
    stack      = ''
  ) {
    // Call the parent Error constructor to set this.message
    super(message);

    this.statusCode = statusCode;
    this.data       = null;
    this.success    = false;
    this.errors     = errors;

    // Capture the stack trace, or use the provided one
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;

