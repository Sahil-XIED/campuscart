// src/routes/user.routes.js

const express  = require('express');
const router   = express.Router();

const {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  getDashboard,
  getPublicProfile,
} = require('../controllers/user.controller');

const { verifyToken }  = require('../middleware/auth.middleware');
const validate         = require('../middleware/validate.middleware');
const upload           = require('../middleware/upload.middleware');
const {
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/user.validator');

// ─── Public routes ────────────────────────────────────────────────────────────
// Anyone can view a seller's public profile
router.get('/:id/public', getPublicProfile);

// ─── Protected routes (login required) ───────────────────────────────────────
router.post('/avatar-test',
  upload.single('avatar'),
  (req, res) => {
    return res.json({
      success: true,
      file: req.file?.originalname,
      fieldname: req.file?.fieldname
    });
  }
);
router.use(verifyToken); // applies verifyToken to ALL routes below this line

router.get('/profile',   getProfile);
router.get('/dashboard', getDashboard);

router.put('/profile',
  updateProfileValidator,
  validate,
  updateProfile
);

// upload.single('avatar') is Multer middleware
// 'avatar' must match the field name in the multipart form
router.post('/avatar',
  upload.single('avatar'),
  uploadAvatar
);

router.put('/change-password',
  changePasswordValidator,
  validate,
  changePassword
);

module.exports = router;