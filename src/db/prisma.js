const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
require('dotenv').config();

let prisma;

function makeAdapter() {
  return new PrismaMariaDb({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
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

