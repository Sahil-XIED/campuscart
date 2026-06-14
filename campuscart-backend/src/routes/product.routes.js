// src/routes/product.routes.js

const express = require('express');
const router  = express.Router();
const { uploadLimiter, searchLimiter } = require('../middleware/rateLimiter.middleware');

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  addProductImages,
  deleteProductImage,
  deleteProduct,
  getMyListings,
  getCategories,
  getRelatedProducts
} = require('../controllers/product.controller');

const { verifyToken }   = require('../middleware/auth.middleware');
const validate          = require('../middleware/validate.middleware');
const upload            = require('../middleware/upload.middleware');
const {
  createProductValidator,
  updateProductValidator,
  mongoIdValidator,
} = require('../validators/product.validator');

// ─── Public routes ─────────────────────────────────────────────────────────────
router.get('/',            getAllProducts);
router.get('/categories',  getCategories);
router.get('/:id',         mongoIdValidator(), validate, getProductById);
// Add this line in src/routes/product.routes.js with the public routes
router.get('/:id/related', mongoIdValidator(), validate, getRelatedProducts);

// ─── Protected routes ──────────────────────────────────────────────────────────
// upload.array('images', 5) allows up to 5 files under the field name 'images'
router.post('/',
  verifyToken,
  upload.array('images', 5),
  createProductValidator,
  validate,
  createProduct
);

router.get('/user/my-listings',
  verifyToken,
  getMyListings
);

router.put('/:id',
  verifyToken,
  mongoIdValidator(),
  validate,
  updateProductValidator,
  validate,
  updateProduct
);

router.post('/:id/images',
  verifyToken,
  upload.array('images', 5),
  mongoIdValidator(),
  validate,
  addProductImages
);

router.delete('/:id/images/:imageId',
  verifyToken,
  deleteProductImage
);

router.delete('/:id',
  verifyToken,
  mongoIdValidator(),
  validate,
  deleteProduct
);
// Apply searchLimiter to the main GET /products route
router.get('/',
  searchLimiter,      // max 60 searches per minute
  getAllProducts
);

// Apply uploadLimiter to the create product route
router.post('/',
  verifyToken,
  uploadLimiter,      // max 20 uploads per hour
  upload.array('images', 5),
  createProductValidator,
  validate,
  createProduct
);

// Apply uploadLimiter to add images route
router.post('/:id/images',
  verifyToken,
  uploadLimiter,
  upload.array('images', 5),
  mongoIdValidator(),
  validate,
  addProductImages
);


module.exports = router;