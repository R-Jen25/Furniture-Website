const express = require('express');
const { body, param } = require('express-validator');
const {
  getOrders,
  getOrder,
  createOrder,
  cancelOrder,
} = require('../controllers/orderController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const orderValidation = [
  body('shippingAddress')
    .notEmpty()
    .withMessage('Shipping address is required'),
  body('shippingAddress.label')
    .notEmpty()
    .withMessage('Address label is required'),
  body('shippingAddress.line1')
    .notEmpty()
    .withMessage('Address line 1 is required'),
  body('shippingAddress.city')
    .notEmpty()
    .withMessage('City is required'),
  body('shippingAddress.state')
    .notEmpty()
    .withMessage('State is required'),
  body('shippingAddress.zip')
    .notEmpty()
    .withMessage('ZIP code is required'),
  body('shippingAddress.country')
    .notEmpty()
    .withMessage('Country is required'),
  body('paymentMethod')
    .notEmpty()
    .withMessage('Payment method is required')
    .isIn(['cod'])
    .withMessage('Invalid payment method'),
  body('promoCode').optional().isString(),
];

// Order routes
router.get('/', getOrders);
router.post('/', orderValidation, validate, createOrder);
router.get('/:id', param('id').isUUID().withMessage('Invalid order ID'), validate, getOrder);
router.put('/:id/cancel', param('id').isUUID().withMessage('Invalid order ID'), validate, cancelOrder);

module.exports = router;