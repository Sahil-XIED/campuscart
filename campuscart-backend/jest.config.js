// campuscart-backend/jest.config.js

module.exports = {
  // Look for test files in src/tests/
  testMatch: ['**/src/tests/**/*.test.js'],

  // Use Node environment (not browser)
  testEnvironment: 'node',

  // Run setup file before all tests
  globalSetup:    './src/tests/setup.js',

  // Show individual test names in output
  verbose: true,

  // How long before a test is considered hung (10 seconds)
  testTimeout: 10000,

  // Collect coverage from these folders
  collectCoverageFrom: [
    'src/controllers/**/*.js',
    'src/utils/**/*.js',
    'src/middleware/**/*.js',
    '!src/tests/**',
  ],
};