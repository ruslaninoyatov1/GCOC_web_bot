const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const clubs = await prisma.club.findMany();
  console.log('CLUBS:', JSON.stringify(clubs, null, 2));
  
  const slots = await prisma.slot.findMany();
  console.log('SLOTS:', JSON.stringify(slots, null, 2));
  
  process.exit(0);
}

check();
