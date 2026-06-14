// campuscart-backend/src/middleware/security.middleware.js

const hpp = require('hpp');

/**
 * Temporarily disabled mongoSanitize — causes
 * "Cannot set property query" error on Node 24.
 * HPP and XSS protection still active.
 */

// Use a simple manual sanitizer instead of express-mongo-sanitize
const sanitizeInput = (req, res, next) => {
  // Remove $ and . from keys manually — prevents NoSQL injection
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else {
        sanitize(obj[key]);
      }
    });
  };
  sanitize(req.body);
  sanitize(req.query);
  sanitize(req.params);
  next();
};

// Simple XSS sanitizer — strips script tags from strings
const sanitizeXSS = (req, res, next) => {
  const clean = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else {
        clean(obj[key]);
      }
    });
  };
  clean(req.body);
  clean(req.query);
  next();
};

const preventHPP = hpp({
  whitelist: ['category', 'tags', 'sort'],
});

module.exports = { sanitizeInput, sanitizeXSS, preventHPP };