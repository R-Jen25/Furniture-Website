const express = require('express');
const { param, body } = require('express-validator');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  mergeWishlist,
  checkWishlistItem,
} = require('../controllers/wishlistController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const mergeWishlistValidation = [
  body('products')
    .isArray({ min: 1 })
    .withMessage('Products are required'),
  body('products.*').notEmpty().withMessage('Each product ID is required'),
];

// Wishlist routes
router.get('/', getWishlist);
router.get('/:productId/check', param('productId').isUUID(), validate, checkWishlistItem);
router.post('/merge', mergeWishlistValidation, validate, mergeWishlist);
router.post('/:productId', param('productId').isUUID(), validate, addToWishlist);
router.delete('/:productId', param('productId').isUUID(), validate, removeFromWishlist);
router.delete('/', clearWishlist);

module.exports = router;