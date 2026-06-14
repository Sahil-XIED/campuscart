// campuscart-backend/src/tests/unit/ApiError.test.js

const ApiError = require('../../utils/ApiError');

/**
 * Unit tests for ApiError utility class.
 * No database, no HTTP — just the class itself.
 *
 * Why test utilities?
 * ApiError is used in EVERY controller. If it breaks,
 * every single endpoint returns wrong error shapes.
 * Catching this at the unit level is fast and cheap.
 */
describe('ApiError', () => {

  test('creates error with correct statusCode and message', () => {
    const err = new ApiError(404, 'Not found');
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Not found');
    expect(err.success).toBe(false);
  });

  test('defaults to empty errors array', () => {
    const err = new ApiError(400, 'Bad request');
    expect(err.errors).toEqual([]);
  });

  test('accepts errors array', () => {
    const errors = [{ field: 'email', message: 'Invalid email' }];
    const err = new ApiError(400, 'Validation failed', errors);
    expect(err.errors).toEqual(errors);
  });

  test('is an instance of Error', () => {
    const err = new ApiError(500, 'Server error');
    expect(err).toBeInstanceOf(Error);
  });

  test('has a stack trace', () => {
    const err = new ApiError(500, 'Server error');
    expect(err.stack).toBeDefined();
  });

  test('success is false for all 4xx and 5xx codes', () => {
    [400, 401, 403, 404, 422, 429, 500, 503].forEach((code) => {
      const err = new ApiError(code, 'Error');
      expect(err.success).toBe(false);
    });
  });

  test('data is null by default', () => {
    const err = new ApiError(404, 'Not found');
    expect(err.data).toBeNull();
  });
});