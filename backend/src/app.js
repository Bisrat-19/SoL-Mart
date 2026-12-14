const express = require('express');
const cors = require('cors');
const compression = require('compression');
const { testConnection } = require('./db');
const mountRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const config = require('./config');

function createApp() {
  const app = express();

  app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined));
  app.use(compression());
  app.use(express.json());

  app.get('/api/health', async (req, res) => {
    const dbOk = await testConnection();
    res.json({
      status: 'ok',
      message: 'Sol Mart API is running',
      database: dbOk ? 'connected' : 'disconnected',
    });
  });

  mountRoutes(app);

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
