const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
const prisma = require('../config/db');

const bootstrapAdmin = async () => {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must be set in the root .env file');
  if (!email) throw new Error('SEED_ADMIN_EMAIL must be set in the root .env file');

  await prisma.$connect();
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { role: 'admin' } });
      console.log(`Promoted ${email} to admin without changing the account password.`);
      return;
    }
    if (!password || password.length < 8) {
      throw new Error('Set SEED_ADMIN_PASSWORD to at least 8 characters to create a new admin');
    }
    await prisma.user.create({
      data: {
        name: 'Store Administrator',
        email,
        password: await bcrypt.hash(password, 12),
        role: 'admin',
      },
    });
    console.log(`Created admin account ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
};

bootstrapAdmin().catch((error) => {
  console.error('Admin bootstrap failed:', error.message);
  process.exitCode = 1;
});
