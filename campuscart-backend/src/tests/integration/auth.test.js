// campuscart-backend/src/tests/integration/auth.test.js

const request  = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app      = require('../../app');
const User     = require('../../models/User.model');

/**
 * Integration tests for the auth routes.
 *
 * Each test suite:
 * 1. Starts a fresh in-memory MongoDB before all tests
 * 2. Clears the User collection before each test
 * 3. Disconnects after all tests
 *
 * This ensures tests are fully isolated — one test's
 * data cannot affect another test's result.
 */

let mongoServer;

beforeAll(async () => {
  // Start in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Clear users collection before each test
  await User.deleteMany({});
});

// ─── REGISTER ─────────────────────────────────────────────────────────────────
describe('POST /api/v1/auth/register', () => {

  const validUser = {
    name:     'Rahul Sharma',
    email:    'rahul@test.com',
    password: 'password123',
    college:  'IIT Delhi',
  };

  test('registers a new user and returns token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(validUser.email);
    expect(res.body.data.user.name).toBe(validUser.name);
  });

  test('does not return password in response', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(validUser);

    expect(res.body.data.user.password).toBeUndefined();
  });

  test('returns 400 if email already exists', async () => {
    // Register once
    await request(app).post('/api/v1/auth/register').send(validUser);

    // Try to register again with same email
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(validUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('returns 400 for invalid email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, email: 'not-an-email' });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('returns 400 for short password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, password: '123' });

    expect(res.statusCode).toBe(400);
  });

  test('returns 400 when name is missing', async () => {
    const { name, ...withoutName } = validUser;
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(withoutName);

    expect(res.statusCode).toBe(400);
  });
});

// ─── LOGIN ─────────────────────────────────────────────────────────────────────
describe('POST /api/v1/auth/login', () => {

  beforeEach(async () => {
    // Create a user to log in with
    await request(app).post('/api/v1/auth/register').send({
      name:     'Rahul Sharma',
      email:    'rahul@test.com',
      password: 'password123',
    });
  });

  test('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rahul@test.com', password: 'password123' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('rahul@test.com');
  });

  test('returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rahul@test.com', password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('returns 401 for non-existent email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@test.com', password: 'password123' });

    expect(res.statusCode).toBe(401);
  });

  test('does not expose whether email exists (same message)', async () => {
    const wrongEmail = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@test.com', password: 'password123' });

    const wrongPass = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rahul@test.com', password: 'wrongpassword' });

    // Both should return the same error message
    expect(wrongEmail.body.message).toBe(wrongPass.body.message);
  });
});

// ─── GET ME ────────────────────────────────────────────────────────────────────
describe('GET /api/v1/auth/me', () => {

  let token;

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name:     'Rahul Sharma',
      email:    'rahul@test.com',
      password: 'password123',
    });
    token = res.body.data.token;
  });

  test('returns current user when authenticated', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('rahul@test.com');
  });

  test('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.statusCode).toBe(401);
  });

  test('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(res.statusCode).toBe(401);
  });
});