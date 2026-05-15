import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        phone: true,
        role: true,
        balance: true,
        loyaltyPoints: true,
        createdAt: true,
      },
    });
  }

  async topUp(userId: string, amount: number, description: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');

    return this.prisma.$transaction(async (tx) => {
      // Create transaction record
      await tx.walletTransaction.create({
        data: {
          userId,
          type: 'top_up',
          amount,
          description: description || 'Balansni to\'ldirish',
        },
      });

      // Update user balance
      return tx.user.update({
        where: { id: userId },
        data: {
          balance: { increment: amount },
        },
      });
    });
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');

    await this.prisma.$transaction(async (tx) => {
      const announcements = await tx.announcement.findMany({
        where: { createdById: id },
        select: { id: true },
      });

      const announcementIds = announcements.map((announcement) => announcement.id);

      await tx.notification.deleteMany({
        where: {
          OR: [
            { userId: id },
            ...(announcementIds.length
              ? [{ announcementId: { in: announcementIds } }]
              : []),
          ],
        },
      });

      await tx.rating.deleteMany({
        where: { userId: id },
      });

      await tx.walletTransaction.deleteMany({
        where: { userId: id },
      });

      await tx.tournamentParticipant.deleteMany({
        where: { userId: id },
      });

      await tx.clubAdmin.deleteMany({
        where: { userId: id },
      });

      await tx.session.deleteMany({
        where: { userId: id },
      });

      await tx.bookingSnack.deleteMany({
        where: {
          booking: {
            userId: id,
          },
        },
      });

      await tx.booking.deleteMany({
        where: { userId: id },
      });

      if (announcementIds.length) {
        await tx.announcement.deleteMany({
          where: {
            id: {
              in: announcementIds,
            },
          },
        });
      }

      await tx.user.delete({
        where: { id },
      });
    });

    return { success: true };
  }
}
