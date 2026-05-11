const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const reportController = require('../controllers/report.controller');

const router = express.Router();

router.use(authenticate);
router.get('/sales', requireRole(['admin']), asyncHandler(reportController.salesReport));

module.exports = router;
