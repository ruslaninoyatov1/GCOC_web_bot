import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  const snacks = await prisma.snack.findMany({
    include: { variants: true }
  });
  console.log('Total Snacks in DB:', snacks.length);
  console.log(JSON.stringify(snacks, null, 2));
  await prisma.$disconnect();
}

main();
