const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database (Suppliers, Products & Admin user)...');

  // 1. Create Sample Suppliers (Idempotent)
  const suppliers = [
    { name: 'Abyssinia General Trading', phone: '0911223344', email: 'info@abyssinia.com', address: 'Addis Ababa, Merkato' },
    { name: 'Highland Water Co.', phone: '0922334455', email: 'sales@highland.et', address: 'Addis Ababa, Bole' },
    { name: 'Shoa Bakery', phone: '0933445566', email: 'contact@shoabakery.com', address: 'Addis Ababa, Piazza' },
  ];

  const supplierMap = {};
  for (const s of suppliers) {
    let supplier = await prisma.supplier.findFirst({ where: { name: s.name } });
    if (!supplier) {
      supplier = await prisma.supplier.create({ data: s });
    }
    supplierMap[s.name] = supplier.id;
  }
  console.log('✅ Suppliers seeded/verified');

  // 2. Create Sample Products (Idempotent)
  const products = [
    { name: 'Teff (White)', category: 'Grains', price: 4500, stock: 50, minStock: 10, supplierName: 'Abyssinia General Trading' },
    { name: 'Sunflower Oil 5L', category: 'Oils', price: 1200, stock: 100, minStock: 20, supplierName: 'Abyssinia General Trading' },
    { name: 'Highland Water 600ml', category: 'Beverages', price: 15, stock: 500, minStock: 50, supplierName: 'Highland Water Co.' },
    { name: 'Coca Cola 500ml', category: 'Beverages', price: 35, stock: 200, minStock: 30, supplierName: 'Abyssinia General Trading' },
    { name: 'Milk 500ml', category: 'Dairy', price: 45, stock: 30, minStock: 15, supplierName: 'Highland Water Co.' },
    { name: 'White Bread', category: 'Bakery', price: 20, stock: 40, minStock: 20, supplierName: 'Shoa Bakery' },
    { name: 'Sugar 1kg', category: 'Essentials', price: 95, stock: 150, minStock: 50, supplierName: 'Abyssinia General Trading' },
    { name: 'Pasta 500g', category: 'Essentials', price: 65, stock: 80, minStock: 25, supplierName: 'Abyssinia General Trading' },
    { name: 'Salt 1kg', category: 'Essentials', price: 15, stock: 200, minStock: 40, supplierName: 'Abyssinia General Trading' },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      const { supplierName, ...productData } = p;
      await prisma.product.create({
        data: {
          ...productData,
          supplierId: supplierMap[supplierName],
        },
      });
    }
  }
  console.log('✅ Products seeded/verified');

  // 3. Create the first admin user (Idempotent, only when credentials are given)
  const adminUsername = process.env.SEED_ADMIN_USERNAME;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminUsername && adminPassword) {
    const existing = await prisma.user.findUnique({ where: { username: adminUsername } });
    if (existing) {
      console.log(`ℹ️  User "${adminUsername}" already exists, not changed`);
    } else {
      await prisma.user.create({
        data: {
          username: adminUsername,
          passwordHash: await bcrypt.hash(adminPassword, 10),
          role: 'admin',
          displayName: 'Administrator',
        },
      });
      console.log(`✅ Admin user "${adminUsername}" created`);
    }
  } else {
    console.log('ℹ️  No admin user created (set SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD to create one)');
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
