const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const saleController = require('../controllers/sale.controller');

const router = express.Router();

router.use(authenticate);
router.get('/', requireRole(['admin', 'cashier', 'inventory_manager']), asyncHandler(saleController.listSales));
router.post('/checkout', requireRole(['admin', 'cashier']), asyncHandler(saleController.checkout));

module.exports = router;
