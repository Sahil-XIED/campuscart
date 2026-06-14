// campuscart-backend/src/config/corsOptions.js

const allowedOrigins = [
  'http://localhost:5173',
  'https://campuscart.vercel.app',
  'https://campuscart-frontend-nu.vercel.app',
  process.env.CLIENT_URL,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow all origins temporarily for debugging
    // We will restrict this after confirming it works
    callback(null, true);
  },
  credentials:    true,
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

module.exports = corsOptions;