const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

db.$connect()
  .then(() => {
    console.log('connected');
    return db.$disconnect();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
