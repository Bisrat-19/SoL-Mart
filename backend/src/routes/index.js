const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const supplierRoutes = require('./supplier.routes');
const productRoutes = require('./product.routes');
const saleRoutes = require('./sale.routes');
const reportRoutes = require('./report.routes');
const notificationRoutes = require('./notification.routes');

function mountRoutes(app) {
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/suppliers', supplierRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/sales', saleRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/notifications', notificationRoutes);
}

module.exports = mountRoutes;
