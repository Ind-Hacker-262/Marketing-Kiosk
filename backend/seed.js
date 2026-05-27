const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminExists = await prisma.user.findUnique({ where: { username: 'ADMIN' } });
  if (!adminExists) {
    const hash = await bcrypt.hash('ADMIN123', 10);
    const admin = await prisma.user.create({
      data: { username: 'ADMIN', email: 'admin@marketingkiosk.com', passwordHash: hash, role: 'sysadmin' }
    });
    console.log('Created sysadmin ADMIN');

    // Create a product
    await prisma.product.create({
      data: {
        name: 'Premium Headphones',
        price: 199.99,
        description: 'High-quality wireless headphones with noise cancellation.',
        category: 'Electronics',
        addedBy: admin.id,
        imagePath: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'
      }
    });
    console.log('Created sample product');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
