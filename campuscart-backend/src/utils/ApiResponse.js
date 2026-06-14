// src/utils/ApiResponse.js

/**
 * Standard success response wrapper.
 * Every successful API response has the same shape:
 * { statusCode, data, message, success }
 *
 * This means your frontend can always do:
 *   response.data.message  — for the message
 *   response.data.data     — for the actual payload
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data       = data;
    this.message    = message;
    this.success    = statusCode < 400;
  }
}

module.exports = ApiResponse;