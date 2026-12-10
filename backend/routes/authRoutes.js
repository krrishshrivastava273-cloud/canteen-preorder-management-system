const express = require('express');
const router = express.Router();

const { register, login, getProfile } = require('../controllers/authController');
const authenticate = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validationMiddleware');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/profile', authenticate, getProfile);

module.exports = router;
