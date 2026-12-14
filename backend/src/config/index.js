require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  // Comma-separated list of browser origins allowed to call the API.
  // Empty = allow any origin (fine for local dev; set it in production).
  corsOrigins: (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
};

if (!config.jwt.secret && config.nodeEnv === 'production') {
  throw new Error('JWT_SECRET is required in production');
}

if (config.corsOrigins.length === 0 && config.nodeEnv === 'production') {
  console.warn('CORS_ORIGIN is not set; the API accepts requests from any website.');
}

module.exports = config;
