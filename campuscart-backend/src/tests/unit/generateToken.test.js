// campuscart-backend/src/tests/unit/generateToken.test.js

const jwt           = require('jsonwebtoken');
const generateToken = require('../../utils/generateToken');

describe('generateToken', () => {

  test('returns a string', () => {
    const token = generateToken('userId123', 'user');
    expect(typeof token).toBe('string');
  });

  test('token contains correct payload', () => {
    const token   = generateToken('userId123', 'user');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded.id).toBe('userId123');
    expect(decoded.role).toBe('user');
  });

  test('token has expiry', () => {
    const token   = generateToken('userId123', 'user');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded.exp).toBeDefined();
    expect(decoded.exp).toBeGreaterThan(Date.now() / 1000);
  });

  test('different users get different tokens', () => {
    const token1 = generateToken('user1', 'user');
    const token2 = generateToken('user2', 'user');
    expect(token1).not.toBe(token2);
  });

  test('admin token contains role admin', () => {
    const token   = generateToken('adminId', 'admin');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.role).toBe('admin');
  });
});