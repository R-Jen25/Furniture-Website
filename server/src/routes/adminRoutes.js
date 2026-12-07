const express = require('express');
const { body, query, param } = require('express-validator');
const {
  getStats,
  getOrders,
  updateOrderStatus,
  getUsers,
  updateUserRole,
  deleteUser,
  getMessages,
  updateMessage,
  getPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();

// Apply auth and admin role to all routes
router.use(protect, restrictTo('admin'));

// Stats
router.get('/stats', getStats);

// Orders
router.get('/orders', query('status').optional().isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']), validate, getOrders);
router.put('/orders/:id/status', param('id').isUUID().withMessage('Invalid order ID'), body('status')
  .notEmpty()
  .withMessage('Status is required')
  .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
  .withMessage('Invalid status'), validate, updateOrderStatus);

// Users
router.get('/users', getUsers);
router.put('/users/:id/role', param('id').isUUID().withMessage('Invalid user ID'), body('role')
  .notEmpty()
  .withMessage('Role is required')
  .isIn(['customer', 'admin'])
  .withMessage('Invalid role'), validate, updateUserRole);
router.delete('/users/:id', param('id').isUUID().withMessage('Invalid user ID'), validate, deleteUser);

// Messages
router.get('/messages', getMessages);
router.put('/messages/:id', param('id').isUUID().withMessage('Invalid message ID'), body('status')
  .notEmpty()
  .withMessage('Status is required')
  .isIn(['new', 'read', 'resolved'])
  .withMessage('Invalid status'), validate, updateMessage);

// Promo Codes
router.get('/promocodes', getPromoCodes);
router.post('/promocodes', createPromoCode, validate);
router.put('/promocodes/:id', param('id').isUUID().withMessage('Invalid promo code ID'), updatePromoCode, validate);
router.delete('/promocodes/:id', param('id').isUUID().withMessage('Invalid promo code ID'), validate, deletePromoCode);

module.exports = router;