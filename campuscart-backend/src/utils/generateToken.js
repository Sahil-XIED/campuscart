// src/utils/generateToken.js

const jwt = require('jsonwebtoken');

/**
 * Creates a signed JWT token.
 *
 * Payload contains only the user's id and role.
 * NEVER put sensitive data (password, email) in the payload —
 * the payload is base64 encoded, NOT encrypted.
 * Anyone can decode it. The signature only proves it wasn't tampered with.
 *
 * @param {string} id   - MongoDB ObjectId of the user
 * @param {string} role - 'user' or 'admin'
 * @returns {string}    - signed JWT string
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },                    // payload
    process.env.JWT_SECRET,          // secret key (keep this PRIVATE)
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = generateToken;