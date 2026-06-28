const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const doctor = await prisma.user.findUnique({ where: { email: 'sharma@medicare.com' } });
  const patient = await prisma.user.findUnique({ where: { email: 'aman@medicare.com' } });
  console.log('Doctor:', doctor);
  console.log('Patient:', patient);
  await prisma.$disconnect();
}
main();
