// campuscart-backend/src/routes/admin.routes.js

const express = require('express');
const router  = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  getUserDetail,
  toggleUserStatus,
  changeUserRole,
  deleteUser,
  getAllProducts,
  updateProductStatus,
  deleteProduct,
} = require('../controllers/admin.controller');

const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');

// Both middlewares apply to EVERY admin route
router.use(verifyToken);
router.use(authorizeRoles('admin'));

// Dashboard
router.get('/dashboard',                   getDashboardStats);

// User management
router.get('/users',                       getAllUsers);
router.get('/users/:id',                   getUserDetail);
router.patch('/users/:id/toggle-status',   toggleUserStatus);
router.patch('/users/:id/role',            changeUserRole);
router.delete('/users/:id',                deleteUser);

// Product moderation
router.get('/products',                    getAllProducts);
router.patch('/products/:id/status',       updateProductStatus);
router.delete('/products/:id',             deleteProduct);

module.exports = router;