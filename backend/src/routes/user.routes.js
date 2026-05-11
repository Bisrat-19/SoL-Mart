const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const userController = require('../controllers/user.controller');

const router = express.Router();

// All routes require admin
router.use(authenticate, requireRole(['admin']));

router.get('/', asyncHandler(userController.listUsers));
router.get('/:id', asyncHandler(userController.getUser));
router.post('/', asyncHandler(userController.createUser));
router.patch('/:id', asyncHandler(userController.updateUser));
router.delete('/:id', asyncHandler(userController.deleteUser));

module.exports = router;
