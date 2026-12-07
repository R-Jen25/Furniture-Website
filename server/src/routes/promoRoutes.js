const express = require('express');
const { body } = require('express-validator');
const { validatePromoCode } = require('../controllers/promoController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const promoValidateValidation = [
  body('code')
    .notEmpty()
    .withMessage('Promo code is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('Promo code must be between 3 and 20 characters'),
  body('subtotal')
    .notEmpty()
    .withMessage('Subtotal is required')
    .isFloat({ min: 0 })
    .withMessage('Subtotal must be a positive number'),
];

// Promo routes
router.post('/validate', promoValidateValidation, validate, validatePromoCode);

module.exports = router;