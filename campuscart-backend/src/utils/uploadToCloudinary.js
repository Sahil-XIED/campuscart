// src/utils/uploadToCloudinary.js

const cloudinary = require('../config/cloudinary');

/**
 * Uploads a file buffer to Cloudinary.
 *
 * Why a helper function instead of calling cloudinary directly in controllers?
 * - Reusability: used for avatar AND product images
 * - Cloudinary's upload_stream uses callbacks, not promises.
 *   We wrap it in a Promise so we can use async/await cleanly.
 *
 * @param {Buffer} buffer   - file buffer from multer memoryStorage
 * @param {string} folder   - Cloudinary folder name e.g. 'campuscart/avatars'
 * @returns {Promise<Object>} - Cloudinary upload result with secure_url
 */
const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        // Automatically crop and resize avatars to a square
        transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    // Pipe the buffer into the stream
    // This sends the image bytes directly to Cloudinary
    stream.end(buffer);
  });
};

/**
 * Deletes an image from Cloudinary by its public_id.
 * Used when user replaces their avatar — we delete the old one
 * to avoid cluttering the Cloudinary account.
 *
 * @param {string} publicId - Cloudinary public_id of the image
 */
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadToCloudinary, deleteFromCloudinary };