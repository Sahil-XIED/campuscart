// campuscart-backend/src/tests/unit/ApiResponse.test.js

const ApiResponse = require('../../utils/ApiResponse');

describe('ApiResponse', () => {

  test('creates response with correct shape', () => {
    const res = new ApiResponse(200, { user: 'test' }, 'Success');
    expect(res.statusCode).toBe(200);
    expect(res.data).toEqual({ user: 'test' });
    expect(res.message).toBe('Success');
    expect(res.success).toBe(true);
  });

  test('defaults message to Success', () => {
    const res = new ApiResponse(200, {});
    expect(res.message).toBe('Success');
  });

  test('success is true for 2xx status codes', () => {
    [200, 201, 204].forEach((code) => {
      const res = new ApiResponse(code, {});
      expect(res.success).toBe(true);
    });
  });

  test('success is false for 4xx codes', () => {
    const res = new ApiResponse(400, {});
    expect(res.success).toBe(false);
  });
});