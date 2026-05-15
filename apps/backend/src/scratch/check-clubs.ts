import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  const clubs = await prisma.club.findMany();
  console.log('Clubs in DB:', JSON.stringify(clubs, null, 2));
  await prisma.$disconnect();
}

main();
