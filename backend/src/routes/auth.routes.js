const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate } = require('../middleware/auth');
const authController = require('../controllers/auth.controller');
const { loginLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.post('/login', loginLimiter, asyncHandler(authController.login));
router.get('/me', authenticate, asyncHandler(authController.me));
router.patch('/profile', authenticate, asyncHandler(authController.updateProfile));
router.patch('/change-password', authenticate, asyncHandler(authController.changePassword));

module.exports = router;
