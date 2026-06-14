// src/controllers/product.controller.js

const Product           = require('../models/Product.model');
const buildProductQuery = require('../utils/buildProductQuery');
const ApiResponse       = require('../utils/ApiResponse');
const ApiError          = require('../utils/ApiError');
const asyncHandler      = require('../utils/asyncHandler');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/uploadToCloudinary');

// ─── CREATE PRODUCT ───────────────────────────────────────────────────────────
const createProduct = asyncHandler(async (req, res) => {
  const { title, description, price, originalPrice,
          category, condition, location, tags } = req.body;

  let images = [];
  if (req.files && req.files.length > 0) {
    const uploadResults = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer, 'campuscart/products'))
    );
    images = uploadResults.map((result) => ({
      url:      result.secure_url,
      publicId: result.public_id,
    }));
  }

  const product = await Product.create({
    title,
    description,
    price,
    originalPrice,
    category,
    condition,
    location,
    tags: Array.isArray(tags)
      ? tags
      : tags ? tags.split(',').map((t) => t.trim()) : [],
    images,
    seller: req.user._id,
  });

  await product.populate('seller', 'name avatar college');

  return res
    .status(201)
    .json(new ApiResponse(201, { product }, 'Product listed successfully'));
});

// ─── GET ALL PRODUCTS ─────────────────────────────────────────────────────────
const getAllProducts = asyncHandler(async (req, res) => {
  const { filter, sortBy, pageNum, limitNum, skip } = buildProductQuery(req.query);

  const selectFields = filter.$text ? { score: { $meta: 'textScore' } } : {};

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(selectFields)
      .populate('seller', 'name avatar college')
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  return res.status(200).json(
    new ApiResponse(200, {
      products,
      pagination: {
        total,
        page:      pageNum,
        limit:     limitNum,
        totalPages,
        hasMore:   pageNum < totalPages,
        hasPrev:   pageNum > 1,
      },
    }, 'Products fetched successfully')
  );
});

// ─── GET RELATED PRODUCTS ─────────────────────────────────────────────────────
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).select('category seller');

  if (!product) throw new ApiError(404, 'Product not found');

  const related = await Product.find({
    _id:      { $ne: req.params.id },
    category: product.category,
    status:   'active',
  })
    .populate('seller', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  return res
    .status(200)
    .json(new ApiResponse(200, { products: related }, 'Related products fetched'));
});

// ─── GET SINGLE PRODUCT ───────────────────────────────────────────────────────
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('seller', 'name avatar college phone createdAt');

  if (!product) throw new ApiError(404, 'Product not found');

  if (product.status === 'inactive') {
    throw new ApiError(404, 'This listing is no longer available');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { product }, 'Product fetched successfully'));
});

// ─── UPDATE PRODUCT ───────────────────────────────────────────────────────────
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) throw new ApiError(404, 'Product not found');

  if (product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to update this listing');
  }

  const allowedFields = [
    'title', 'description', 'price', 'originalPrice',
    'category', 'condition', 'location', 'tags', 'status',
  ];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('seller', 'name avatar college');

  return res
    .status(200)
    .json(new ApiResponse(200, { product: updatedProduct }, 'Product updated successfully'));
});

// ─── ADD IMAGES TO EXISTING PRODUCT ──────────────────────────────────────────
const addProductImages = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) throw new ApiError(404, 'Product not found');

  if (product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select images to upload');
  }

  const remainingSlots = 5 - product.images.length;
  if (remainingSlots <= 0) {
    throw new ApiError(400, 'Maximum 5 images allowed per listing');
  }

  const uploadResults = await Promise.all(
    req.files.slice(0, remainingSlots).map((file) =>
      uploadToCloudinary(file.buffer, 'campuscart/products')
    )
  );

  const newImages = uploadResults.map((r) => ({
    url:      r.secure_url,
    publicId: r.public_id,
  }));

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    { $push: { images: { $each: newImages } } },
    { new: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, { product: updatedProduct }, 'Images added successfully'));
});

// ─── DELETE PRODUCT IMAGE ─────────────────────────────────────────────────────
const deleteProductImage = asyncHandler(async (req, res) => {
  const { id, imageId } = req.params;
  const product = await Product.findById(id);

  if (!product) throw new ApiError(404, 'Product not found');

  if (product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  const image = product.images.find((img) => img._id.toString() === imageId);
  if (!image) throw new ApiError(404, 'Image not found');

  await deleteFromCloudinary(image.publicId);

  await Product.findByIdAndUpdate(id, {
    $pull: { images: { _id: imageId } },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Image deleted successfully'));
});

// ─── DELETE PRODUCT ───────────────────────────────────────────────────────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) throw new ApiError(404, 'Product not found');

  const isOwner = product.seller.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this listing');
  }

  if (product.images.length > 0) {
    await Promise.all(
      product.images.map((img) => deleteFromCloudinary(img.publicId))
    );
  }

  await Product.findByIdAndDelete(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Product deleted successfully'));
});

// ─── GET MY LISTINGS ──────────────────────────────────────────────────────────
const getMyListings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 12 } = req.query;

  const filter = { seller: req.user._id };
  if (status) filter.status = status;

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, parseInt(limit));
  const skip     = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      products,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }, 'Your listings fetched successfully')
  );
});

// ─── GET CATEGORIES ───────────────────────────────────────────────────────────
const getCategories = asyncHandler(async (req, res) => {
  const counts = await Product.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const categoryMap = {};
  counts.forEach((c) => { categoryMap[c._id] = c.count; });

  const categories = Product.CATEGORIES.map((cat) => ({
    name:  cat,
    count: categoryMap[cat] || 0,
  }));

  return res
    .status(200)
    .json(new ApiResponse(200, { categories }, 'Categories fetched'));
});

// ─── EXPORTS ──────────────────────────────────────────────────────────────────
module.exports = {
  createProduct,
  getAllProducts,
  getRelatedProducts,
  getProductById,
  updateProduct,
  addProductImages,
  deleteProductImage,
  deleteProduct,
  getMyListings,
  getCategories,
};