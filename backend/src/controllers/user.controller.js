const bcrypt = require('bcryptjs');
const { prisma } = require('../db');
const { toUserResponse, userSelect } = require('../utils/userResponse');

async function listUsers(req, res) {
  const users = await prisma.user.findMany({
    select: userSelect,
    orderBy: { username: 'asc' },
  });
  res.json({ users: users.map(toUserResponse) });
}

async function getUser(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid user id' });
  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: toUserResponse(user) });
}

async function createUser(req, res) {
  const { username, password, role, status } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const trimmedUsername = username.trim();
  if (!trimmedUsername) return res.status(400).json({ error: 'Username required' });
  const validRoles = ['admin', 'cashier', 'inventory_manager'];
  const userRole = validRoles.includes(role) ? role : 'cashier';
  const userStatus = status === 'inactive' ? 'inactive' : 'active';
  const existing = await prisma.user.findUnique({ where: { username: trimmedUsername } });
  if (existing) return res.status(409).json({ error: 'Username already exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username: trimmedUsername, passwordHash, role: userRole, status: userStatus },
    select: userSelect,
  });
  res.status(201).json({ user: toUserResponse(user) });
}

async function updateUser(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid user id' });
  const { username, role, status, displayName, email, phone, password } = req.body || {};
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'User not found' });
  const data = {};
  if (username !== undefined) {
    const trimmed = username.trim();
    if (!trimmed) return res.status(400).json({ error: 'Username cannot be empty' });
    const taken = await prisma.user.findFirst({ where: { username: trimmed, NOT: { id } } });
    if (taken) return res.status(409).json({ error: 'Username already exists' });
    data.username = trimmed;
  }
  if (role !== undefined && ['admin', 'cashier', 'inventory_manager'].includes(role)) data.role = role;
  if (status !== undefined && (status === 'active' || status === 'inactive')) data.status = status;
  if (displayName !== undefined) data.displayName = displayName?.trim() || null;
  if (email !== undefined) data.email = email?.trim() || null;
  if (phone !== undefined) data.phone = phone?.trim() || null;
  if (password !== undefined && password.length > 0) data.passwordHash = await bcrypt.hash(password, 10);
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  const user = await prisma.user.update({ where: { id }, data, select: userSelect });
  res.json({ user: toUserResponse(user) });
}

async function deleteUser(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid user id' });
  if (id === parseInt(req.user.id, 10)) return res.status(400).json({ error: 'Cannot delete your own account' });
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'User not found' });
  await prisma.user.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };
