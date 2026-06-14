// campuscart-backend/src/tests/unit/buildProductQuery.test.js

const buildProductQuery = require('../../utils/buildProductQuery');

describe('buildProductQuery', () => {

  test('returns default values when no query provided', () => {
    const { filter, pageNum, limitNum, skip } = buildProductQuery({});

    expect(filter.status).toBe('active');
    expect(pageNum).toBe(1);
    expect(limitNum).toBe(12);
    expect(skip).toBe(0);
  });

  test('adds text search when search param provided', () => {
    const { filter } = buildProductQuery({ search: 'physics book' });
    expect(filter.$text).toEqual({ $search: 'physics book' });
  });

  test('adds category filter when provided', () => {
    const { filter } = buildProductQuery({ category: 'books' });
    expect(filter.category).toBe('books');
  });

  test('handles multiple categories as $in', () => {
    const { filter } = buildProductQuery({ category: 'books,notes' });
    expect(filter.category).toEqual({ $in: ['books', 'notes'] });
  });

  test('adds price range filter', () => {
    const { filter } = buildProductQuery({ minPrice: '100', maxPrice: '500' });
    expect(filter.price.$gte).toBe(100);
    expect(filter.price.$lte).toBe(500);
  });

  test('calculates skip correctly for pagination', () => {
    const { skip } = buildProductQuery({ page: '3', limit: '12' });
    expect(skip).toBe(24); // (3-1) * 12
  });

  test('caps limit at 50', () => {
    const { limitNum } = buildProductQuery({ limit: '200' });
    expect(limitNum).toBe(50);
  });

  test('page defaults to 1 for invalid values', () => {
    const { pageNum } = buildProductQuery({ page: 'invalid' });
    expect(pageNum).toBe(1);
  });

  test('adds condition filter', () => {
    const { filter } = buildProductQuery({ condition: 'new' });
    expect(filter.condition).toBe('new');
  });
});