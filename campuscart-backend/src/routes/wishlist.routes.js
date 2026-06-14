// campuscart-backend/src/routes/wishlist.routes.js

const express = require('express');
const router  = express.Router();

const {
  toggleWishlist,
  getMyWishlist,
  checkWishlistStatus,
  getWishlistIds,
  removeFromWishlist,
} = require('../controllers/wishlist.controller');

const { verifyToken } = require('../middleware/auth.middleware');

// All wishlist routes require authentication
router.use(verifyToken);

router.post('/toggle',          toggleWishlist);
router.get('/',                 getMyWishlist);
router.get('/ids',              getWishlistIds);
router.get('/check/:productId', checkWishlistStatus);
router.delete('/:productId',    removeFromWishlist);

module.exports = router;