const express = require('express');
const { body, query, param } = require('express-validator');
const {
  getProducts,
  getProductById,
  getFeaturedProducts,
  getRelatedProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
} = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const productValidation = [
  body('name')
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor'])
    .withMessage('Invalid category'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 50 })
    .withMessage('Description must be at least 50 characters'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('oldPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Old price must be a positive number'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
];

const productUpdateValidation = [
  body('name').optional().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('category')
    .optional()
    .isIn(['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor'])
    .withMessage('Invalid category'),
  body('description').optional().isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('oldPrice').optional().isFloat({ min: 0 }).withMessage('Old price must be a positive number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('images').optional().isArray().withMessage('Images must be an array'),
];

// Product list with filtering, sorting, pagination
router.get(
  '/',
  [
    query('search').optional().trim(),
    query('category').optional().isIn(['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor']),
    query('minPrice').optional().isFloat({ min: 0 }),
    query('maxPrice').optional().isFloat({ min: 0 }),
    query('minRating').optional().isFloat({ min: 1, max: 5 }),
    query('inStock').optional().isBoolean(),
    query('sort').optional().isIn(['price_asc', 'price_desc', 'rating', 'newest', 'popular', 'name_asc']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  validate,
  getProducts
);

// Featured products
router.get('/featured', getFeaturedProducts);

// Categories
router.get('/categories', getCategories);

// Product by ID or slug
router.get('/:idOrSlug', param('idOrSlug').notEmpty(), validate, getProductById);

// Related products
router.get('/:id/related', param('id').isUUID().withMessage('Invalid product ID'), validate, getRelatedProducts);

// Admin routes (require admin)
router.post(
  '/',
  protect,
  restrictTo('admin'),
  uploadProductImages,
  productValidation,
  validate,
  createProduct
);

router.put(
  '/:id',
  protect,
  restrictTo('admin'),
  param('id').isUUID().withMessage('Invalid product ID'),
  productUpdateValidation,
  validate,
  updateProduct
);

router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  param('id').isUUID().withMessage('Invalid product ID'),
  validate,
  deleteProduct
);

router.post(
  '/upload',
  protect,
  restrictTo('admin'),
  uploadProductImages
);

module.exports = router;