// campuscart-backend/src/app.js
// COMPLETE FILE — replace your existing app.js with this

require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const cookieParser = require('cookie-parser');

const corsOptions   = require('./config/corsOptions');
const errorHandler  = require('./middleware/error.middleware');
const ApiError      = require('./utils/ApiError');
const { apiLimiter } = require('./middleware/rateLimiter.middleware');
const { sanitizeInput, sanitizeXSS, preventHPP } = require('./middleware/security.middleware');

const app = express();

// ─── 1. Security headers ───────────────────────────────────────────────────────
// Helmet sets these headers automatically:
//   X-Content-Type-Options: nosniff       (no MIME sniffing)
//   X-Frame-Options: DENY                 (no clickjacking)
//   X-XSS-Protection: 1; mode=block      (browser XSS filter)
//   Strict-Transport-Security             (HTTPS only)
//   Content-Security-Policy              (controls resource loading)
//   Referrer-Policy                       (controls referer header)
// One line of code = 12 protections
app.use(helmet());

// ─── 2. CORS ──────────────────────────────────────────────────────────────────
// Only allow requests from our React frontend domain
// Blocks requests from unknown origins (other websites, Postman in prod)
app.use(cors(corsOptions));

// ─── 3. Body size limit ───────────────────────────────────────────────────────
// Prevents "body bomb" attacks — someone sending a 500MB JSON payload
// that fills your server's RAM and crashes it
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── 4. Global rate limiter ───────────────────────────────────────────────────
// 100 requests per 15 minutes per IP across all /api/* routes
// Auth routes have stricter per-route limiters on top of this
app.use('/api/', apiLimiter);

// ─── 5. NoSQL injection protection ───────────────────────────────────────────
// Strips $ and . from all incoming request bodies, query strings, and params
// Must come AFTER body parsers so req.body is already populated
app.use(sanitizeInput);

// ─── 6. XSS protection ───────────────────────────────────────────────────────
// Sanitizes HTML tags from all incoming strings
app.use(sanitizeXSS);

// ─── 7. HTTP Parameter Pollution protection ───────────────────────────────────
// Keeps only the last value when a param appears multiple times
app.use(preventHPP);

// ─── 8. Request logging ───────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success:     true,
    message:     'CampusCart server is running',
    environment: process.env.NODE_ENV,
    timestamp:   new Date().toISOString(),
  });
});

// ─── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/v1/auth',          require('./routes/auth.routes'));
app.use('/api/v1/users',         require('./routes/user.routes'));
app.use('/api/v1/products',      require('./routes/product.routes'));
app.use('/api/v1/chat',          require('./routes/chat.routes'));
app.use('/api/v1/wishlist',      require('./routes/wishlist.routes'));
app.use('/api/v1/notifications', require('./routes/notification.routes'));
app.use('/api/v1/admin',         require('./routes/admin.routes'));

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;