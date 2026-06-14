// campuscart-backend/src/routes/notification.routes.js

const express = require('express');
const router  = express.Router();

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} = require('../controllers/notification.controller');

const { verifyToken } = require('../middleware/auth.middleware');

router.use(verifyToken);

// IMPORTANT: specific routes before param routes
// 'read-all' must come before '/:id' otherwise Express
// treats 'read-all' as an :id value
router.get('/',                    getNotifications);
router.get('/unread-count',        getUnreadCount);
router.patch('/read-all',          markAllAsRead);
router.patch('/:id/read',          markAsRead);
router.delete('/',                 deleteAllNotifications);
router.delete('/:id',              deleteNotification);

module.exports = router;