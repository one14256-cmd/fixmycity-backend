const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
require('dotenv').config();

let prisma;

function makeAdapter() {
  // IMPORTANT: use DATABASE_URL so runtime matches Prisma CLI (prisma.config.ts).
  // This avoids "db push works but seed/runtime can't connect" issues.
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) {
    // The underlying `mariadb` driver expects `mariadb://` URLs.
    // Prisma schema/CLI uses `mysql://`, so we normalize here.
    let url = process.env.DATABASE_URL.trim();
    if (url.startsWith('mysql://')) url = `mariadb://${url.slice('mysql://'.length)}`;
    // Aiven uses TLS with a chain that often needs custom CA.
    // For local dev, we disable strict cert validation here (URL-encoded JSON).
    if (!url.includes('ssl=')) {
      url += (url.includes('?') ? '&' : '?') + 'ssl=%7B%22rejectUnauthorized%22%3Afalse%7D';
    }
    if (!url.includes('connectTimeout=')) {
      url += (url.includes('?') ? '&' : '?') + 'connectTimeout=10000';
    }
    return new PrismaMariaDb(url);
  }

  // Fallback to discrete connection params.
  return new PrismaMariaDb({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  });
}

// Avoid creating multiple clients in development / hot reload.
if (process.env.NODE_ENV === 'production') {
  const adapter = makeAdapter();
  prisma = new PrismaClient({ adapter });
} else {
  global.__prisma ??= new PrismaClient({
    adapter: makeAdapter(),
  });
  prisma = global.__prisma;
}

module.exports = prisma;

