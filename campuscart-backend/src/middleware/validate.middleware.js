// src/middleware/validate.middleware.js

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Runs after the validator arrays (from auth.validator.js).
 * Collects all validation errors and throws a single ApiError
 * with all field-level messages bundled together.
 *
 * Usage in routes:
 *   router.post('/register', registerValidator, validate, register)
 *
 * If there are no errors, it calls next() and the controller runs.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Map each error to a plain object { field, message }
    const extractedErrors = errors.array().map((err) => ({
      field:   err.path,
      message: err.msg,
    }));

    // Pass a 400 ApiError with all field errors to the global error handler
    return next(new ApiError(400, 'Validation failed', extractedErrors));
  }

  next();
};

module.exports = validate;