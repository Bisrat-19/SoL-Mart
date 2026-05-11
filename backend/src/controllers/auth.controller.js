const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../db');
const config = require('../config');
const { toUserResponse, userSelect } = require('../utils/userResponse');

async function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const user = await prisma.user.findFirst({
    where: { username: username.trim(), status: 'active' },
  });

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or inactive account' });
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials or inactive account' });
  }

  const payload = toUserResponse(user);
  const token = jwt.sign(
    { id: payload.id, username: payload.username, role: payload.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.json({ token, user: payload });
}

async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(req.user.id, 10) },
    select: userSelect,
  });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user: toUserResponse(user) });
}

async function updateProfile(req, res) {
  const { displayName, email, phone } = req.body || {};
  const data = {};
  if (displayName !== undefined) data.displayName = displayName?.trim() || null;
  if (email !== undefined) data.email = email?.trim() || null;
  if (phone !== undefined) data.phone = phone?.trim() || null;

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: 'No profile fields to update' });
  }

  const user = await prisma.user.update({
    where: { id: parseInt(req.user.id, 10) },
    data,
    select: userSelect,
  });

  res.json({ user: toUserResponse(user) });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }

  const user = await prisma.user.findUnique({
    where: { id: parseInt(req.user.id, 10) },
    select: { id: true, passwordHash: true },
  });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  res.status(204).send();
}

module.exports = { login, me, updateProfile, changePassword };
