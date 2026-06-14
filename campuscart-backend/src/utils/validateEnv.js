// campuscart-backend/src/utils/validateEnv.js

/**
 * Validates required environment variables on startup.
 * Fails fast with a clear error rather than crashing later
 * with a cryptic "Cannot read property of undefined".
 *
 * Call this at the very top of server.js before anything else.
 */
const validateEnv = () => {
  const required = [
    'MONGO_URI',
    'JWT_SECRET',
    'JWT_EXPIRES_IN',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'CLIENT_URL',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('Missing required environment variables:');
    missing.forEach((key) => console.error(`  - ${key}`));
    console.error('Add these to your .env file and restart.');
    process.exit(1);
  }

  // Warn if JWT_SECRET is too short — minimum 32 characters
  if (process.env.JWT_SECRET.length < 32) {
    console.warn('WARNING: JWT_SECRET should be at least 32 characters long');
  }

  // Warn if running in production without HTTPS
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.CLIENT_URL?.startsWith('http://')
  ) {
    console.warn('WARNING: CLIENT_URL uses HTTP in production. Use HTTPS.');
  }

  console.log('Environment variables validated successfully');
};

module.exports = validateEnv;