const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate } = require('../middleware/auth');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.post('/login', asyncHandler(authController.login));
router.get('/me', authenticate, asyncHandler(authController.me));
router.patch('/profile', authenticate, asyncHandler(authController.updateProfile));
router.patch('/change-password', authenticate, asyncHandler(authController.changePassword));

module.exports = router;
