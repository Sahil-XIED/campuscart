// campuscart-backend/src/tests/integration/product.test.js

const request  = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app      = require('../../app');
const User     = require('../../models/User.model');
const Product  = require('../../models/Product.model');

let mongoServer;
let token;
let userId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Product.deleteMany({});

  // Register and login to get a token
  const res = await request(app).post('/api/v1/auth/register').send({
    name:     'Test User',
    email:    'test@test.com',
    password: 'password123',
  });
  token  = res.body.data.token;
  userId = res.body.data.user._id;
});

// ─── GET ALL PRODUCTS ──────────────────────────────────────────────────────────
describe('GET /api/v1/products', () => {

  test('returns empty array when no products', async () => {
    const res = await request(app).get('/api/v1/products');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.products).toEqual([]);
    expect(res.body.data.pagination.total).toBe(0);
  });

  test('returns products with pagination', async () => {
    // Create 2 products directly in DB
    await Product.create([
      {
        title:       'Physics Book',
        description: 'Good condition physics book for class 12',
        price:       150,
        category:    'books',
        condition:   'good',
        seller:      userId,
      },
      {
        title:       'Calculator',
        description: 'Casio scientific calculator in like new condition',
        price:       500,
        category:    'electronics',
        condition:   'like-new',
        seller:      userId,
      },
    ]);

    const res = await request(app).get('/api/v1/products');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.products.length).toBe(2);
    expect(res.body.data.pagination.total).toBe(2);
  });

  test('filters by category', async () => {
    await Product.create([
      {
        title: 'Book', description: 'A test book description here',
        price: 100, category: 'books', condition: 'good', seller: userId,
      },
      {
        title: 'Laptop', description: 'A test laptop description here',
        price: 5000, category: 'electronics', condition: 'good', seller: userId,
      },
    ]);

    const res = await request(app).get('/api/v1/products?category=books');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.products.length).toBe(1);
    expect(res.body.data.products[0].category).toBe('books');
  });

  test('filters by price range', async () => {
    await Product.create([
      {
        title: 'Cheap Book', description: 'Affordable book for students',
        price: 50, category: 'books', condition: 'fair', seller: userId,
      },
      {
        title: 'Expensive Gadget', description: 'High end gadget for engineers',
        price: 5000, category: 'electronics', condition: 'new', seller: userId,
      },
    ]);

    const res = await request(app).get('/api/v1/products?minPrice=100&maxPrice=1000');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.products.length).toBe(0);
  });
});

// ─── GET SINGLE PRODUCT ────────────────────────────────────────────────────────
describe('GET /api/v1/products/:id', () => {

  test('returns product by id and increments views', async () => {
    const product = await Product.create({
      title:       'Test Product',
      description: 'Test product description for testing purposes',
      price:       200,
      category:    'books',
      condition:   'good',
      seller:      userId,
      views:       0,
    });

    const res = await request(app).get(`/api/v1/products/${product._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.product.title).toBe('Test Product');
    expect(res.body.data.product.views).toBe(1);
  });

  test('returns 404 for non-existent product', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res    = await request(app).get(`/api/v1/products/${fakeId}`);

    expect(res.statusCode).toBe(404);
  });

  test('returns 400 for invalid product id', async () => {
    const res = await request(app).get('/api/v1/products/invalid-id');
    expect(res.statusCode).toBe(400);
  });
});

// ─── CREATE PRODUCT ────────────────────────────────────────────────────────────
describe('POST /api/v1/products', () => {

  test('returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/v1/products')
      .field('title',       'Test Product')
      .field('description', 'Test description for product')
      .field('price',       '200')
      .field('category',    'books')
      .field('condition',   'good');

    expect(res.statusCode).toBe(401);
  });
});

// ─── DELETE PRODUCT ────────────────────────────────────────────────────────────
describe('DELETE /api/v1/products/:id', () => {

  test('returns 403 when trying to delete another user product', async () => {
    // Register a second user
    const res2 = await request(app).post('/api/v1/auth/register').send({
      name:     'Other User',
      email:    'other@test.com',
      password: 'password123',
    });
    const otherUserId = res2.body.data.user._id;

    // Create a product owned by other user
    const product = await Product.create({
      title:       'Other Product',
      description: 'Product owned by another user',
      price:       200,
      category:    'books',
      condition:   'good',
      seller:      otherUserId,
    });

    // Try to delete with first user's token
    const deleteRes = await request(app)
      .delete(`/api/v1/products/${product._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.statusCode).toBe(403);
  });
});