require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const CATEGORIES = ['Road', 'Water-Canal', 'Electricity'];

async function main() {
  let adapter;
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) {
    let url = process.env.DATABASE_URL.trim();
    if (url.startsWith('mysql://')) url = `mariadb://${url.slice('mysql://'.length)}`;
    if (!url.includes('ssl=')) {
      url += (url.includes('?') ? '&' : '?') + 'ssl=%7B%22rejectUnauthorized%22%3Afalse%7D';
    }
    if (!url.includes('connectTimeout=')) {
      url += (url.includes('?') ? '&' : '?') + 'connectTimeout=10000';
    }
    adapter = new PrismaMariaDb(url);
  } else {
    adapter = new PrismaMariaDb({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
      });
  }

  const prisma = new PrismaClient({
    adapter,
  });

  // `upsert` can trigger transaction edge-cases with some driver adapters.
  // Use createMany + skipDuplicates (requires Category.name unique).
  await prisma.category.createMany({
    data: CATEGORIES.map((name) => ({ name })),
    skipDuplicates: true,
  });

  const all = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  console.log('Seeded categories:', all.map((c) => c.name));

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

