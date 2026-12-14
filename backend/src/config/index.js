require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  // Which proxies to trust for the client IP (X-Forwarded-For), used by rate limiting.
  // Default trusts private networks, e.g. the nginx container in docker-compose.
  trustProxy: process.env.TRUST_PROXY || 'loopback, linklocal, uniquelocal',
  database: {
    url: process.env.DATABASE_URL,
  },
};

if (!config.jwt.secret && config.nodeEnv === 'production') {
  throw new Error('JWT_SECRET is required in production');
}

module.exports = config;
