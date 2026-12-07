const express = require('express');
const { body } = require('express-validator');
const { submitContact } = require('../controllers/contactController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const contactValidation = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('subject')
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 5 })
    .withMessage('Subject must be at least 5 characters'),
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 20 })
    .withMessage('Message must be at least 20 characters'),
];

// Contact routes
router.post('/', contactValidation, validate, submitContact);

module.exports = router;