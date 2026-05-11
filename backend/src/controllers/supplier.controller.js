const { prisma } = require('../db');

function toSupplierResponse(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    email: row.email ?? '',
    address: row.address ?? '',
  };
}

const supplierSelect = { id: true, name: true, phone: true, email: true, address: true };

async function listSuppliers(req, res) {
  const suppliers = await prisma.supplier.findMany({
    select: supplierSelect,
    orderBy: { name: 'asc' },
  });
  res.json({ suppliers: suppliers.map(toSupplierResponse) });
}

async function getSupplier(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid supplier id' });
  const supplier = await prisma.supplier.findUnique({ where: { id }, select: supplierSelect });
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  res.json({ supplier: toSupplierResponse(supplier) });
}

async function createSupplier(req, res) {
  const { name, phone, email, address } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });
  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  if (!trimmedName || !trimmedPhone) return res.status(400).json({ error: 'Name and phone required' });
  const supplier = await prisma.supplier.create({
    data: {
      name: trimmedName,
      phone: trimmedPhone,
      email: email?.trim() || null,
      address: address?.trim() || null,
    },
  });
  res.status(201).json({ supplier: toSupplierResponse(supplier) });
}

async function updateSupplier(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid supplier id' });
  const existing = await prisma.supplier.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Supplier not found' });
  const { name, phone, email, address } = req.body || {};
  const data = {};
  if (name !== undefined) {
    const t = name.trim();
    if (!t) return res.status(400).json({ error: 'Name cannot be empty' });
    data.name = t;
  }
  if (phone !== undefined) {
    const t = phone.trim();
    if (!t) return res.status(400).json({ error: 'Phone cannot be empty' });
    data.phone = t;
  }
  if (email !== undefined) data.email = email?.trim() || null;
  if (address !== undefined) data.address = address?.trim() || null;
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  const supplier = await prisma.supplier.update({ where: { id }, data });
  res.json({ supplier: toSupplierResponse(supplier) });
}

async function deleteSupplier(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid supplier id' });
  const existing = await prisma.supplier.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Supplier not found' });
  await prisma.supplier.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listSuppliers, getSupplier, createSupplier, updateSupplier, deleteSupplier };
