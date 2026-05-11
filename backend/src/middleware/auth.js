const jwt = require('jsonwebtoken');
const config = require('../config');

if (!config.jwt.secret && config.nodeEnv !== 'production') {
  console.warn('JWT_SECRET is not set; auth will fail.');
}

/**
 * Verify JWT and attach user to req. No role check.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = payload; // { id, username, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Verify JWT from query param (for SSE where EventSource cannot send headers).
 * Use: GET /stream?token=JWT
 */
function authenticateQuery(req, res, next) {
  const token = req.query.token ? String(req.query.token).trim() : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Require one of the given roles. Use after authenticate().
 * @param {string[]} allowedRoles - e.g. ['admin', 'inventory_manager']
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const hasAccess = req.user.role === 'admin' || allowedRoles.includes(req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

module.exports = { authenticate, authenticateQuery, requireRole };
