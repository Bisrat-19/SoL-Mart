const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, authenticateQuery } = require('../middleware/auth');
const notifier = require('../notifier');
const notificationController = require('../controllers/notification.controller');

const router = express.Router();

router.get('/', authenticate, asyncHandler(notificationController.list));

router.get('/stream', authenticateQuery, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  notifier.add(res);

  res.write(`event: connected\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);

  req.on('close', () => {
    notifier.remove(res);
  });
});

module.exports = router;
