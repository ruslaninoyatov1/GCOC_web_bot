import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning database...');
  
  // Wipe all dynamic data in correct dependency order
  await prisma.notification.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.session.deleteMany();
  await prisma.bookingSnack.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.snack.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.clubAdmin.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.club.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating Super Admin with requested credentials...');

  const adminUsername = 'baza_gcos';
  const adminPassword = 'baza13';
  const adminTelegramId = 'admin_system_001';

  const admin = await prisma.user.create({
    data: {
      telegramId: adminTelegramId,
      firstName: 'GCOS',
      lastName: 'Admin',
      username: adminUsername,
      password: adminPassword,
      role: 'super_admin',
    },
  });

  console.log('Creating Default Club (Single-Club Mode)...');
  
  const club = await prisma.club.create({
    data: {
      name: 'GCOS Gaming Center',
      address: 'Toshkent sh., Yunusobod tumani',
      phone: '+998 90 123 45 67',
      openTime: '09:00',
      closeTime: '03:00',
      description: 'Eng zamonaviy kiber-sport klubi.',
      isActive: true,
      admins: {
        create: {
          userId: admin.id,
          role: 'owner'
        }
      }
    }
  });

  console.log('--------------------------------------------------');
  console.log('Database cleaned and Default Club created!');
  console.log(`Club Name: ${club.name}`);
  console.log(`Admin Web URL: http://localhost:5175/admin/login`);
  console.log(`Username: ${adminUsername}`);
  console.log(`Password: ${adminPassword}`);
  console.log('--------------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
