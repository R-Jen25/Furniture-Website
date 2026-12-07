const express = require('express');
const { body } = require('express-validator');
const { subscribeNewsletter } = require('../controllers/newsletterController');
const validate = require('../middleware/validation');

const router = express.Router();

// Validation schemas
const newsletterValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];

// Newsletter routes
router.post('/', newsletterValidation, validate, subscribeNewsletter);

module.exports = router;