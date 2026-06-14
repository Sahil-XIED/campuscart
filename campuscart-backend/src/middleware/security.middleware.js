// campuscart-backend/src/middleware/security.middleware.js

const mongoSanitize = require('express-mongo-sanitize');
const xss           = require('xss-clean');
const hpp           = require('hpp');

/**
 * mongoSanitize:
 * Removes any keys that start with $ or contain .
 * Prevents queries like:
 *   POST /login { "email": { "$gt": "" }, "password": { "$gt": "" } }
 * Without this, MongoDB would match EVERY user because "$gt: ''"
 * is always true — instant admin bypass.
 */
const sanitizeInput = mongoSanitize({
  // replaceWith: '_' replaces malicious chars instead of removing the key
  // This way the field still exists but is harmless
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    console.warn(`Sanitized key "${key}" from ${req.ip}`);
  },
});

/**
 * xss:
 * Strips HTML tags and script injections from req.body, req.query, req.params
 * Prevents stored XSS: if a user submits a product title like:
 *   <script>document.cookie</script>
 * xss-clean converts it to a safe string before it hits the database.
 */
const sanitizeXSS = xss();

/**
 * hpp (HTTP Parameter Pollution):
 * Prevents duplicate query parameters that could break your logic.
 *
 * Without HPP:
 *   GET /products?sort=price&sort=title
 *   req.query.sort = ['price', 'title'] — array, not string
 *   Your sort logic crashes or behaves unexpectedly
 *
 * With HPP:
 *   req.query.sort = 'title' — only the last value is kept
 *
 * whitelist: allow these params to legitimately have multiple values
 * e.g. ?category=books&category=notes (multi-category filter)
 */
const preventHPP = hpp({
  whitelist: ['category', 'tags', 'sort'],
});

module.exports = { sanitizeInput, sanitizeXSS, preventHPP };