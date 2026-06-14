// campuscart-backend/src/tests/setup.js

/**
 * Global test setup — runs once before ALL test files.
 *
 * Sets environment variables for the test environment.
 * We never use the real .env during tests — tests must
 * be fully isolated from production data.
 */
module.exports = async () => {
  process.env.NODE_ENV      = 'test';
  process.env.JWT_SECRET    = 'test_secret_key_minimum_32_characters_long';
  process.env.JWT_EXPIRES_IN= '7d';
  process.env.CLIENT_URL    = 'http://localhost:5173';
  process.env.PORT          = '5001'; // different port to avoid conflict

  // Cloudinary — mocked in tests, these values won't be called
  process.env.CLOUDINARY_CLOUD_NAME = 'test_cloud';
  process.env.CLOUDINARY_API_KEY    = 'test_key';
  process.env.CLOUDINARY_API_SECRET = 'test_secret';
};