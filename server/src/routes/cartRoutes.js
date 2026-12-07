const express = require('express');
const { body, param } = require('express-validator');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  mergeCart,
} = require('../controllers/cartController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const addToCartValidation = [
  body('productId')
    .isUUID()
    .withMessage('A valid product ID is required'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('color').optional().isString(),
];

const updateCartItemValidation = [
  param('itemId').isUUID().withMessage('Invalid cart item ID'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];

const mergeCartValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Cart items are required'),
  body('items.*.productId')
    .notEmpty()
    .withMessage('Each item must have a product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Each item quantity must be at least 1'),
  body('items.*.color').optional().isString(),
];

// Cart routes
router.get('/', getCart);
router.post('/', addToCartValidation, validate, addToCart);
router.put('/:itemId', updateCartItemValidation, validate, updateCartItem);
router.delete('/:itemId', param('itemId').isUUID(), validate, removeFromCart);
router.delete('/', clearCart);
router.post('/merge', mergeCartValidation, validate, mergeCart);

module.exports = router;