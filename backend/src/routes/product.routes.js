const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const productController = require('../controllers/product.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole(['admin', 'inventory_manager', 'cashier']), asyncHandler(productController.listProducts));
router.get('/:id', requireRole(['admin', 'inventory_manager', 'cashier']), asyncHandler(productController.getProduct));
router.post('/', requireRole(['admin', 'inventory_manager']), asyncHandler(productController.createProduct));
router.patch('/:id', requireRole(['admin', 'inventory_manager']), asyncHandler(productController.updateProduct));
router.delete('/:id', requireRole(['admin', 'inventory_manager']), asyncHandler(productController.deleteProduct));

module.exports = router;
