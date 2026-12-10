const express = require('express');
const router = express.Router();

const {
  placeOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const authenticate = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  validateOrderCreate,
  validateOrderStatus,
  validateObjectId,
} = require('../middleware/validationMiddleware');

router.post('/', authenticate, authorizeRoles('student'), validateOrderCreate, placeOrder);
router.get('/', authenticate, getOrders);
router.get('/:id', authenticate, validateObjectId('id'), getOrderById);
router.put('/:id', authenticate, authorizeRoles('admin'), validateObjectId('id'), validateOrderStatus, updateOrderStatus);
router.delete('/:id', authenticate, validateObjectId('id'), cancelOrder);

module.exports = router;
