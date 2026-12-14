const { rateLimit } = require('express-rate-limit');

/**
 * Brute-force protection for POST /api/auth/login.
 * Counts only failed attempts (status >= 400) per client IP.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many failed login attempts. Please try again in 15 minutes.' },
});

module.exports = { loginLimiter };
