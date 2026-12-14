const { prisma } = require('../db');

/**
 * POST body: { items: [{ productId: string, quantity: number }], paymentMethod: 'cash' | 'telebirr' }
 * Decrements product stock for each item in a transaction. Returns total and line items.
 */
async function checkout(req, res) {
  const { items, paymentMethod } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items array required with at least one item' });
  }
  const method = paymentMethod === 'telebirr' ? 'telebirr' : 'cash';

  const lineItems = [];
  let total = 0;
  let sale;

  try {
    sale = await prisma.$transaction(async (tx) => {
      for (const it of items) {
        const productId = parseInt(String(it.productId), 10);
        const qty = Math.max(1, parseInt(Number(it.quantity), 10) || 0);
        if (Number.isNaN(productId) || qty < 1) continue;

        const product = await tx.product.findUnique({
          where: { id: productId },
          select: { id: true, name: true, price: true, stock: true },
        });
        if (!product) {
          throw new Error(`Product ${productId} not found`);
        }
        if (product.stock < qty) {
          throw new Error(`Insufficient stock for ${product.name} (has ${product.stock}, need ${qty})`);
        }

        const subtotal = Number(product.price) * qty;
        total += subtotal;
        lineItems.push({
          productId: String(product.id),
          name: product.name,
          quantity: qty,
          unitPrice: Number(product.price),
          subtotal,
        });

        // Check and decrement in one atomic UPDATE so concurrent checkouts
        // can never take stock below zero (the read above may be stale).
        const { count } = await tx.product.updateMany({
          where: { id: productId, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (count === 0) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }
      }
      if (lineItems.length === 0) {
        throw new Error('No valid items to checkout');
      }
      return tx.sale.create({
        data: {
          total,
          paymentMethod: method,
          items: {
            create: lineItems.map((li) => ({
              productId: parseInt(li.productId, 10),
              productName: li.name,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              subtotal: li.subtotal,
            })),
          },
        },
      });
    }, {
      // Interactive transactions default to a short timeout, which can close
      // the transaction before all item queries/updates complete on slower DB links.
      maxWait: 10000,
      timeout: 30000,
    });
  } catch (err) {
    const message = err.message || 'Checkout failed';
    return res.status(400).json({ error: message });
  }

  try {
    await prisma.notification.create({
      data: {
        type: 'sale',
        message: `Sale completed — ${Number(total).toFixed(0)} ETB`,
        metadata: { saleId: sale.id },
      },
    });
  } catch (err) {
    // Sale is already committed; don't fail checkout response for notification issues.
    console.error('Failed to create sale notification:', err.message || err);
  }

  try {
    require('../notifier').broadcast('refresh', { type: 'sale' });
  } catch (_) {}

  res.status(201).json({
    sale: {
      id: String(sale.id),
      total,
      paymentMethod: method,
      items: lineItems,
    },
  });
}

/**
 * GET query: ?limit=50&from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns list of sales for dashboard (recent transactions, today's stats).
 */
async function listSales(req, res) {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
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
    take: limit,
    select: { id: true, total: true, paymentMethod: true, createdAt: true },
  });

  const list = sales.map((s) => ({
    id: String(s.id),
    total: Number(s.total),
    paymentMethod: s.paymentMethod,
    date: s.createdAt.toISOString().replace('T', ' ').slice(0, 19),
  }));

  res.json({ sales: list });
}

module.exports = { checkout, listSales };
