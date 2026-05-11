const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const supplierController = require('../controllers/supplier.controller');

const router = express.Router();

router.use(authenticate, requireRole(['admin', 'inventory_manager']));

router.get('/', asyncHandler(supplierController.listSuppliers));
router.get('/:id', asyncHandler(supplierController.getSupplier));
router.post('/', asyncHandler(supplierController.createSupplier));
router.patch('/:id', asyncHandler(supplierController.updateSupplier));
router.delete('/:id', asyncHandler(supplierController.deleteSupplier));

module.exports = router;
