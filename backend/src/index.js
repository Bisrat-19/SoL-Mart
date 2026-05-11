const config = require('./config');
const createApp = require('./app');
const { testConnection } = require('./db');

const app = createApp();

app.listen(config.port, async () => {
  const dbOk = await testConnection();
  console.log(`Sol Mart API listening on http://localhost:${config.port}`);
  if (!dbOk) {
    console.warn('Database not connected; check DATABASE_URL in .env and run: npx prisma db push');
  }
});
