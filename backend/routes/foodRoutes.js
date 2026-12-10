const express = require('express');
const router = express.Router();

const {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
} = require('../controllers/foodController');
const authenticate = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  validateFoodCreate,
  validateFoodUpdate,
  validateObjectId,
} = require('../middleware/validationMiddleware');

router.get('/', getAllFoods);
router.get('/:id', validateObjectId('id'), getFoodById);
router.post('/', authenticate, authorizeRoles('admin'), validateFoodCreate, createFood);
router.put('/:id', authenticate, authorizeRoles('admin'), validateObjectId('id'), validateFoodUpdate, updateFood);
router.delete('/:id', authenticate, authorizeRoles('admin'), validateObjectId('id'), deleteFood);

module.exports = router;
