const express = require('express');
const { body, param } = require('express-validator');
const {
  getReviews,
  addReview,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const reviewValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Title must be less than 100 characters'),
  body('comment')
    .notEmpty()
    .withMessage('Comment is required')
    .isLength({ min: 20 })
    .withMessage('Comment must be at least 20 characters'),
];

// Product reviews
router.get('/products/:productId', param('productId').isUUID(), validate, getReviews);
router.post('/products/:productId', protect, reviewValidation, validate, addReview);
router.put('/:id', protect, param('id').isUUID(), reviewValidation, validate, updateReview);
router.delete('/:id', protect, param('id').isUUID(), validate, deleteReview);

module.exports = router;