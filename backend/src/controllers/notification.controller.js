const { prisma } = require('../db');

/**
 * GET /api/notifications?limit=50
 * Returns notification history (for offline users to see what was sent and when).
 */
async function list(req, res) {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));

  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, type: true, message: true, metadata: true, createdAt: true },
  });

  const list = rows.map((n) => ({
    id: String(n.id),
    type: n.type,
    message: n.message,
    metadata: n.metadata || {},
    sentAt: n.createdAt.toISOString().replace('T', ' ').slice(0, 19),
  }));

  res.json({ notifications: list });
}

module.exports = { list };
