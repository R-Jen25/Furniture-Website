const express = require('express');
const { body, param } = require('express-validator');
const {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require('../controllers/userController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const addressValidation = [
  body('label')
    .notEmpty()
    .withMessage('Address label is required'),
  body('line1')
    .notEmpty()
    .withMessage('Address line 1 is required'),
  body('city')
    .notEmpty()
    .withMessage('City is required'),
  body('state')
    .notEmpty()
    .withMessage('State is required'),
  body('zip')
    .notEmpty()
    .withMessage('ZIP code is required'),
  body('country')
    .notEmpty()
    .withMessage('Country is required'),
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean'),
];

// Address routes
router.get('/addresses', getAddresses);
router.post('/addresses', addressValidation, validate, addAddress);
router.put('/addresses/:id', param('id').isUUID().withMessage('Invalid address ID'), addressValidation, validate, updateAddress);
router.delete('/addresses/:id', param('id').isUUID().withMessage('Invalid address ID'), validate, deleteAddress);
router.put('/addresses/:id/default', param('id').isUUID().withMessage('Invalid address ID'), validate, setDefaultAddress);

module.exports = router;