// src/utils/buildProductQuery.js
// Extracted from the controller so it can be tested independently
// and reused in other controllers (e.g. admin analytics)

/**
 * Builds a MongoDB filter object and sort object
 * from Express req.query parameters.
 *
 * Separating query building from the controller is a clean
 * architecture pattern — the controller stays thin, and
 * this logic is independently testable.
 *
 * @param {Object} query - req.query from Express
 * @returns {{ filter, sortBy, pageNum, limitNum, skip }}
 */
const buildProductQuery = (query) => {
  const {
    search,
    category,
    condition,
    status    = 'active',
    minPrice,
    maxPrice,
    sort      = 'newest',
    page      = 1,
    limit     = 12,
    seller,
    tags,
  } = query;

  // ── Filter object ────────────────────────────────────────────────────────
  const filter = {};

  // Only apply status filter if it's a valid value
  if (['active', 'sold', 'inactive'].includes(status)) {
    filter.status = status;
  } else {
    filter.status = 'active';
  }

  // Full-text search — requires text index on the schema
  // MongoDB tokenizes and scores documents by relevance
  if (search && search.trim()) {
    filter.$text = { $search: search.trim() };
  }

  // Category — supports comma-separated multiple categories
  // e.g. ?category=books,notes → { $in: ['books', 'notes'] }
  if (category) {
    const cats = category.split(',').map((c) => c.trim()).filter(Boolean);
    filter.category = cats.length === 1 ? cats[0] : { $in: cats };
  }

  if (condition) filter.condition = condition;

  // Seller filter — for "view seller's listings" page
  if (seller) filter.seller = seller;

  // Tags filter — match any of the provided tags
  if (tags) {
    const tagList = tags.split(',').map((t) => t.trim().toLowerCase());
    filter.tags = { $in: tagList };
  }

  // Price range — $gte = greater than or equal, $lte = less than or equal
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // ── Sort object ───────────────────────────────────────────────────────────
  const sortMap = {
    newest:     { createdAt: -1 },
    oldest:     { createdAt:  1 },
    price_asc:  { price:      1 },
    price_desc: { price:     -1 },
    views:      { views:     -1 },
    // textScore only works when $text is in the filter
    relevance:  { score: { $meta: 'textScore' } },
  };

  // If text search is active and user hasn't chosen a sort,
  // default to relevance scoring
  const defaultSort = filter.$text ? 'relevance' : 'newest';
  const sortBy = sortMap[sort] || sortMap[defaultSort];

  // ── Pagination ────────────────────────────────────────────────────────────
  const pageNum  = Math.max(1, parseInt(page)  || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 12));
  const skip     = (pageNum - 1) * limitNum;

  return { filter, sortBy, pageNum, limitNum, skip };
};

module.exports = buildProductQuery;