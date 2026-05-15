import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { NotificationsService } from '../notifications/notifications.service';
import { RealtimeService } from '../realtime/realtime.service';
import { SlotsService } from '../slots/slots.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly slotsService: SlotsService,
    private readonly notificationsService: NotificationsService,
    private readonly realtimeService: RealtimeService,
  ) {}

  async startSession(bookingId: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          session: true,
          slot: true,
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status === 'completed' || booking.status === 'cancelled') {
        throw new BadRequestException('This booking cannot start a session');
      }

      if (booking.session) {
        throw new BadRequestException('Session already exists for this booking');
      }

      if (booking.status !== 'checked_in') {
        throw new BadRequestException('Booking must be checked in before session start');
      }

      const session = await tx.session.create({
        data: {
          bookingId: booking.id,
          clubId: booking.clubId,
          slotId: booking.slotId,
          userId: booking.userId,
          startTime: new Date(),
          endTime: booking.endTime,
          totalPrice: booking.totalPrice,
          status: 'active',
        },
        include: this.sessionInclude,
      });

      await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: 'active',
        },
      });

      await tx.slot.update({
        where: { id: booking.slotId },
        data: {
          status: 'active',
        },
      });

      const enriched = this.withComputedFields(session);
      this.realtimeService.emitSessionStarted({
        sessionId: enriched.id,
        bookingId: enriched.bookingId,
        clubId: enriched.clubId,
        slotId: enriched.slotId,
        status: enriched.status,
      });
      this.realtimeService.emitTimerUpdated({
        sessionId: enriched.id,
        clubId: enriched.clubId,
        slotId: enriched.slotId,
        remainingTimeMinutes: enriched.remainingTimeMinutes,
        isOvertime: enriched.isOvertime,
      });
      void this.notificationsService.notifySessionStarted({
        id: enriched.id,
        startTime: enriched.startTime,
        endTime: enriched.endTime,
        totalPrice: Number(enriched.totalPrice),
        extraMinutes: enriched.extraMinutes,
        bookingId: enriched.bookingId,
        user: {
          telegramId: enriched.user.telegramId,
          firstName: enriched.user.firstName,
        },
        club: {
          id: enriched.club.id,
          name: enriched.club.name,
        },
        slot: {
          id: enriched.slot.id,
          name: enriched.slot.name,
        },
      });

      return enriched;
    });
  }

  async pauseSession(sessionId: string) {
    const session = await this.ensureSession(sessionId);

    if (session.status !== 'active') {
      throw new BadRequestException('Only active sessions can be paused');
    }

    const updated = await this.prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'paused',
      },
      include: this.sessionInclude,
    });

    const enriched = this.withComputedFields(updated);
    this.realtimeService.emitTimerUpdated({
      sessionId: enriched.id,
      clubId: enriched.clubId,
      slotId: enriched.slotId,
      remainingTimeMinutes: enriched.remainingTimeMinutes,
      isOvertime: enriched.isOvertime,
      status: enriched.status,
    });
    return enriched;
  }

  async resumeSession(sessionId: string) {
    const session = await this.ensureSession(sessionId);

    if (session.status !== 'paused') {
      throw new BadRequestException('Only paused sessions can be resumed');
    }

    const updated = await this.prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'active',
      },
      include: this.sessionInclude,
    });

    const enriched = this.withComputedFields(updated);
    this.realtimeService.emitTimerUpdated({
      sessionId: enriched.id,
      clubId: enriched.clubId,
      slotId: enriched.slotId,
      remainingTimeMinutes: enriched.remainingTimeMinutes,
      isOvertime: enriched.isOvertime,
      status: enriched.status,
    });
    return enriched;
  }

  async extendSession(sessionId: string, minutes: number) {
    if (![30, 60].includes(minutes)) {
      throw new BadRequestException('Session can only be extended by 30 or 60 minutes');
    }

    return this.prisma.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: { id: sessionId },
        include: {
          booking: true,
          slot: true,
          user: true,
          club: true,
        },
      });

      if (!session) {
        throw new NotFoundException('Session not found');
      }

      if (!['active', 'paused'].includes(session.status)) {
        throw new BadRequestException('Only running sessions can be extended');
      }

      const extraCharge = new Decimal(session.slot.pricePerHour)
        .mul(minutes)
        .div(60);

      const updated = await tx.session.update({
        where: { id: sessionId },
        data: {
          endTime: new Date(session.endTime.getTime() + minutes * 60_000),
          extraMinutes: session.extraMinutes + minutes,
          totalPrice: new Decimal(session.totalPrice).plus(extraCharge),
        },
        include: this.sessionInclude,
      });

      await tx.booking.update({
        where: { id: session.bookingId },
        data: {
          endTime: new Date(session.booking.endTime.getTime() + minutes * 60_000),
          durationMinutes: session.booking.durationMinutes + minutes,
          totalPrice: new Decimal(session.booking.totalPrice).plus(extraCharge),
        },
      });

      const enriched = this.withComputedFields(updated);
      this.realtimeService.emitSessionExtended({
        sessionId: enriched.id,
        bookingId: enriched.bookingId,
        clubId: enriched.clubId,
        slotId: enriched.slotId,
        extraMinutes: enriched.extraMinutes,
        totalPrice: Number(enriched.totalPrice),
      });
      this.realtimeService.emitTimerUpdated({
        sessionId: enriched.id,
        clubId: enriched.clubId,
        slotId: enriched.slotId,
        remainingTimeMinutes: enriched.remainingTimeMinutes,
        isOvertime: enriched.isOvertime,
        status: enriched.status,
      });
      return enriched;
    });
  }

  async finishSession(sessionId: string) {
    return this.prisma.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: { id: sessionId },
        include: {
          booking: true,
        },
      });

      if (!session) {
        throw new NotFoundException('Session not found');
      }

      if (session.status === 'completed') {
        throw new BadRequestException('Session is already completed');
      }

      if (session.status === 'cancelled') {
        throw new BadRequestException('Cancelled session cannot be finished');
      }

      const now = new Date();

      const updated = await tx.session.update({
        where: { id: sessionId },
        data: {
          status: 'completed',
          actualEndTime: now,
        },
        include: this.sessionInclude,
      });

      await tx.booking.update({
        where: { id: session.bookingId },
        data: {
          status: 'completed',
          endTime: session.endTime,
          totalPrice: session.totalPrice,
        },
      });

      const slotStatus = await this.slotsService.recalculateSlotStatus(session.slotId, tx);

      const enriched = this.withComputedFields(updated);
      this.realtimeService.emitSessionFinished({
        sessionId: enriched.id,
        bookingId: enriched.bookingId,
        clubId: enriched.clubId,
        slotId: enriched.slotId,
        status: enriched.status,
        revenueSummary: enriched.revenueSummary,
      });
      this.realtimeService.emitSlotStatusUpdated(slotStatus);
      void this.notificationsService.notifySessionFinished({
        id: enriched.id,
        startTime: enriched.startTime,
        endTime: enriched.endTime,
        totalPrice: Number(enriched.totalPrice),
        extraMinutes: enriched.extraMinutes,
        bookingId: enriched.bookingId,
        user: {
          telegramId: enriched.user.telegramId,
          firstName: enriched.user.firstName,
        },
        club: {
          id: enriched.club.id,
          name: enriched.club.name,
        },
        slot: {
          id: enriched.slot.id,
          name: enriched.slot.name,
        },
      });
      return enriched;
    });
  }

  async getActiveSessions(clubId: string) {
    const sessions = await this.prisma.session.findMany({
      where: {
        clubId,
        status: {
          in: ['active', 'paused'],
        },
      },
      include: this.sessionInclude,
      orderBy: {
        startTime: 'asc',
      },
    });

    return sessions.map((session) => this.withComputedFields(session));
  }

  private async ensureSession(sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: this.sessionInclude,
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  private withComputedFields<T extends SessionWithRelations>(session: T) {
    const now = Date.now();
    const remainingMs = Math.max(session.endTime.getTime() - now, 0);
    const revenueSummary = this.buildRevenueSummary(session);

    return {
      ...session,
      remainingTimeMinutes: Math.ceil(remainingMs / 60_000),
      isOvertime: remainingMs === 0 && session.status !== 'completed',
      revenueSummary,
    };
  }

  private buildRevenueSummary<T extends SessionWithRelations>(session: T) {
    return {
      amount: Number(session.totalPrice),
      isRecognized: session.status === 'completed',
      recognizedAt: session.status === 'completed' ? session.actualEndTime : null,
      extraMinutes: session.extraMinutes,
    };
  }

  private readonly sessionInclude = {
    booking: {
      select: {
        id: true,
        startTime: true,
        endTime: true,
        durationMinutes: true,
        totalPrice: true,
        status: true,
      },
    },
    slot: {
      select: {
        id: true,
        name: true,
        type: true,
        pricePerHour: true,
      },
    },
    user: {
      select: {
        id: true,
        telegramId: true,
        firstName: true,
        lastName: true,
        username: true,
      },
    },
    club: {
      select: {
        id: true,
        name: true,
      },
    },
  } satisfies Prisma.SessionInclude;
}

type SessionWithRelations = Prisma.SessionGetPayload<{
  include: {
    booking: {
      select: {
        id: true;
        startTime: true;
        endTime: true;
        durationMinutes: true;
        totalPrice: true;
        status: true;
      };
    };
    slot: {
      select: {
        id: true;
        name: true;
        type: true;
        pricePerHour: true;
      };
    };
    user: {
      select: {
        id: true;
        telegramId: true;
        firstName: true;
        lastName: true;
        username: true;
      };
    };
    club: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;
