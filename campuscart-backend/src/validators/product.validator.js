// src/validators/product.validator.js

const { body, param } = require('express-validator');

const createProductValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),

  body('price')
    .notEmpty().withMessage('Price is required')
    .isNumeric().withMessage('Price must be a number')
    .custom((val) => val >= 0).withMessage('Price cannot be negative')
    .custom((val) => val <= 100000).withMessage('Price cannot exceed ₹1,00,000'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['books','notes','electronics','lab-equipment','hostel-items','stationery','sports','other'])
    .withMessage('Invalid category'),

  body('condition')
    .notEmpty().withMessage('Condition is required')
    .isIn(['new','like-new','good','fair','poor'])
    .withMessage('Invalid condition'),

  body('originalPrice')
    .optional()
    .isNumeric().withMessage('Original price must be a number')
    .custom((val) => val >= 0).withMessage('Original price cannot be negative'),

    body('tags')
  .optional()
  .custom((value) => {
    if (typeof value === 'string') return true;
    if (Array.isArray(value)) return true;
    throw new Error('Tags must be a string or array');
  }),
//  body('tags')
  //  .optional()
    //.isArray().withMessage('Tags must be an array'),

  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Location too long'),
];

const updateProductValidator = [
  // All fields optional for update
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),

  body('price')
    .optional()
    .isNumeric().withMessage('Price must be a number')
    .custom((val) => val >= 0).withMessage('Price cannot be negative'),

  body('category')
    .optional()
    .isIn(['books','notes','electronics','lab-equipment','hostel-items','stationery','sports','other'])
    .withMessage('Invalid category'),

  body('condition')
    .optional()
    .isIn(['new','like-new','good','fair','poor'])
    .withMessage('Invalid condition'),

  body('status')
    .optional()
    .isIn(['active','sold','inactive'])
    .withMessage('Invalid status'),
];

// Validates that :id in the URL is a valid MongoDB ObjectId
const mongoIdValidator = (field = 'id') => [
  param(field)
    .isMongoId()
    .withMessage('Invalid product ID'),
];

module.exports = {
  createProductValidator,
  updateProductValidator,
  mongoIdValidator,
};