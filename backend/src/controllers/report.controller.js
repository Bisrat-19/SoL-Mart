const { prisma } = require('../db');

/**
 * GET /api/reports/sales?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns sales report: summary (totalRevenue, transactionCount), daily breakdown, payment method breakdown.
 */
async function salesReport(req, res) {
  const from = req.query.from ? String(req.query.from).trim() : null;
  const to = req.query.to ? String(req.query.to).trim() : null;

  const where = {};
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from + 'T00:00:00.000Z');
    if (to) where.createdAt.lte = new Date(to + 'T23:59:59.999Z');
  }

  const sales = await prisma.sale.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      total: true,
      paymentMethod: true,
      createdAt: true,
      items: {
        select: {
          productId: true,
          productName: true,
          quantity: true,
          unitPrice: true,
          subtotal: true,
        },
      },
    },
  });

  let totalRevenue = 0;
  const dailyMap = {};
  const paymentMap = {};

  for (const s of sales) {
    const total = Number(s.total);
    totalRevenue += total;
    const dateStr = s.createdAt.toISOString().slice(0, 10);
    dailyMap[dateStr] = (dailyMap[dateStr] || { revenue: 0, count: 0 });
    dailyMap[dateStr].revenue += total;
    dailyMap[dateStr].count += 1;

    const method = s.paymentMethod || 'cash';
    paymentMap[method] = paymentMap[method] || { revenue: 0, count: 0 };
    paymentMap[method].revenue += total;
    paymentMap[method].count += 1;
  }

  const daily = Object.entries(dailyMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, v]) => ({ date, revenue: Math.round(v.revenue * 100) / 100, count: v.count }));

  const paymentBreakdown = Object.entries(paymentMap).map(([method, v]) => ({
    method,
    count: v.count,
    revenue: Math.round(v.revenue * 100) / 100,
  }));

  res.json({
    summary: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      transactionCount: sales.length,
    },
    daily,
    paymentBreakdown,
    sales: sales.map((s) => ({
      id: String(s.id),
      total: Number(s.total),
      paymentMethod: s.paymentMethod,
      date: s.createdAt.toISOString().replace('T', ' ').slice(0, 19),
      items: (s.items || []).map((it) => ({
        productId: String(it.productId),
        productName: it.productName,
        quantity: it.quantity,
        unitPrice: Number(it.unitPrice),
        subtotal: Number(it.subtotal),
      })),
    })),
  });
}

module.exports = { salesReport };
