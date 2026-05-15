import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

type AdminActor = {
  userId: string;
  role: 'admin' | 'super_admin';
};

@Injectable()
export class AdminAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async assertClubAccess(actor: AdminActor, clubId: string) {
    if (actor.role === 'super_admin') {
      return;
    }

    const membership = await this.prisma.clubAdmin.findUnique({
      where: {
        clubId_userId: {
          clubId,
          userId: actor.userId,
        },
      },
      select: { id: true },
    });

    if (!membership) {
      throw new ForbiddenException('You do not have access to this club');
    }
  }

  async assertBookingAccess(actor: AdminActor, bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, clubId: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    await this.assertClubAccess(actor, booking.clubId);
    return booking;
  }

  async assertSessionAccess(actor: AdminActor, sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      select: { id: true, clubId: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    await this.assertClubAccess(actor, session.clubId);
    return session;
  }

  async assertSlotAccess(actor: AdminActor, slotId: string) {
    const slot = await this.prisma.slot.findUnique({
      where: { id: slotId },
      select: { id: true, clubId: true },
    });

    if (!slot) {
      throw new NotFoundException('Slot not found');
    }

    await this.assertClubAccess(actor, slot.clubId);
    return slot;
  }

  async assertSnackAccess(actor: AdminActor, snackId: string) {
    const snack = await this.prisma.snack.findUnique({
      where: { id: snackId },
      select: { id: true, clubId: true },
    });

    if (!snack) {
      throw new NotFoundException('Snack not found');
    }

    await this.assertClubAccess(actor, snack.clubId);
    return snack;
  }
}
