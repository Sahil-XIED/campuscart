// src/middleware/upload.middleware.js

const multer = require('multer');
const ApiError = require('../utils/ApiError');

// ─── Memory storage ────────────────────────────────────────────────────────────
// We use memoryStorage instead of diskStorage because:
// 1. We don't want to save files on the server (Render's disk is ephemeral)
// 2. We stream the buffer directly to Cloudinary
// 3. No cleanup needed after upload
const storage = multer.memoryStorage();

// ─── File filter ───────────────────────────────────────────────────────────────
// Only allow image files. This runs BEFORE the file reaches your controller.
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);  // accept the file
  } else {
    cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

// ─── Multer instance ───────────────────────────────────────────────────────────

const upload = multer({
 storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

module.exports = upload;