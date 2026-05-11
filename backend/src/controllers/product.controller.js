const { prisma } = require('../db');

const productSelect = {
  id: true,
  name: true,
  category: true,
  supplierId: true,
  supplier: { select: { name: true } },
  price: true,
  stock: true,
  minStock: true,
  expiryDate: true,
};

function toProductResponse(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    category: row.category,
    supplier: row.supplier?.name ?? '',
    supplierId: String(row.supplierId),
    price: Number(row.price),
    stock: row.stock,
    minStock: row.minStock,
    expiryDate: row.expiryDate ?? '',
  };
}

async function listProducts(req, res) {
  const products = await prisma.product.findMany({
    select: productSelect,
    orderBy: { name: 'asc' },
  });
  res.json({ products: products.map(toProductResponse) });
}

async function getProduct(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid product id' });
  const product = await prisma.product.findUnique({
    where: { id },
    select: productSelect,
  });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product: toProductResponse(product) });
}

async function createProduct(req, res) {
  const { name, category, supplierId, price, stock, minStock, expiryDate } = req.body || {};
  if (!name?.trim() || !category?.trim()) return res.status(400).json({ error: 'Name and category required' });
  const sid = supplierId != null ? parseInt(String(supplierId), 10) : null;
  if (sid == null || Number.isNaN(sid)) return res.status(400).json({ error: 'Valid supplier required' });
  const supplier = await prisma.supplier.findUnique({ where: { id: sid } });
  if (!supplier) return res.status(400).json({ error: 'Supplier not found' });
  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      category: category.trim(),
      supplierId: sid,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      minStock: Number(minStock) ?? 0,
      expiryDate: expiryDate?.trim() || null,
    },
    select: productSelect,
  });
  try {
    await prisma.notification.create({
      data: {
        type: 'product_created',
        message: `Product "${product.name}" added`,
        metadata: { productId: product.id },
      },
    });
    require('../notifier').broadcast('refresh', { type: 'inventory' });
  } catch (_) {}
  res.status(201).json({ product: toProductResponse(product) });
}

async function updateProduct(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid product id' });
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  const { name, category, supplierId, price, stock, minStock, expiryDate } = req.body || {};
  const data = {};
  if (name !== undefined) {
    const t = name.trim();
    if (!t) return res.status(400).json({ error: 'Name cannot be empty' });
    data.name = t;
  }
  if (category !== undefined) {
    const t = category.trim();
    if (!t) return res.status(400).json({ error: 'Category cannot be empty' });
    data.category = t;
  }
  if (supplierId !== undefined) {
    const sid = parseInt(String(supplierId), 10);
    if (Number.isNaN(sid)) return res.status(400).json({ error: 'Invalid supplier' });
    const supplier = await prisma.supplier.findUnique({ where: { id: sid } });
    if (!supplier) return res.status(400).json({ error: 'Supplier not found' });
    data.supplierId = sid;
  }
  if (price !== undefined) data.price = Number(price) || 0;
  if (stock !== undefined) data.stock = Math.max(0, parseInt(Number(stock), 10) || 0);
  if (minStock !== undefined) data.minStock = Math.max(0, parseInt(Number(minStock), 10) || 0);
  if (expiryDate !== undefined) data.expiryDate = expiryDate?.trim() || null;
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  const product = await prisma.product.update({
    where: { id },
    data,
    select: productSelect,
  });
  try {
    const msg = data.stock !== undefined ? `Stock updated for "${product.name}" (${product.stock} in stock)` : `Product "${product.name}" updated`;
    await prisma.notification.create({
      data: {
        type: 'product_updated',
        message: msg,
        metadata: { productId: product.id },
      },
    });
    require('../notifier').broadcast('refresh', { type: 'inventory' });
  } catch (_) {}
  res.json({ product: toProductResponse(product) });
}

async function deleteProduct(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid product id' });
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  await prisma.product.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
