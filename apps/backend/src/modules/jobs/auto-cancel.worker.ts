import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Worker } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RealtimeService } from '../realtime/realtime.service';
import { SnacksService } from '../snacks/snacks.service';
import { SlotsService } from '../slots/slots.service';
import { JOB_NAMES, QUEUE_NAMES } from './jobs.constants';
import { QueueService } from './queue.service';
import type { AutoCancelBookingJob } from './jobs.types';

@Injectable()
export class AutoCancelWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AutoCancelWorker.name);
  private worker!: Worker<AutoCancelBookingJob>;

  constructor(
    private readonly queueService: QueueService,
    private readonly prisma: PrismaService,
    private readonly snacksService: SnacksService,
    private readonly slotsService: SlotsService,
    private readonly notificationsService: NotificationsService,
    private readonly realtimeService: RealtimeService,
  ) {}

  onModuleInit() {
    if (!this.queueService.isEnabled()) {
      this.logger.warn('AutoCancelWorker disabled because queue is not configured');
      return;
    }

    this.worker = new Worker<AutoCancelBookingJob>(
      QUEUE_NAMES.bookings,
      async (job) => {
        if (job.name !== JOB_NAMES.autoCancelBooking) {
          return;
        }

        await this.handleAutoCancel(job.data);
      },
      {
        connection: this.queueService.getConnection(),
      },
    );
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
  }

  private async handleAutoCancel(data: AutoCancelBookingJob) {
    await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: data.bookingId },
        include: {
          user: true,
          club: true,
          slot: true,
          snacks: {
            include: {
              snack: true,
              variant: true,
            },
          },
        },
      });

      if (!booking) {
        this.logger.warn(`Auto-cancel skipped: booking ${data.bookingId} not found`);
        return;
      }

      if (booking.status !== 'confirmed' || booking.checkedInAt || booking.autoCancelAt > new Date()) {
        return;
      }

      const updated = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: 'no_show',
        },
        include: {
          user: true,
          club: true,
          slot: true,
          snacks: {
            include: {
              snack: true,
              variant: true,
            },
          },
        },
      });

      await this.snacksService.restoreStockForBooking(
        tx,
        booking.clubId,
        updated.snacks.map((item) => ({
          snackId: item.snack.id,
          variantId: item.variant?.id,
          quantity: item.quantity,
        })),
      );

      const slotStatus = await this.slotsService.recalculateSlotStatus(booking.slotId, tx);
      this.realtimeService.emitBookingNoShow({
        bookingId: updated.id,
        clubId: updated.clubId,
        slotId: updated.slotId,
        userId: updated.userId,
        status: updated.status,
      });
      this.realtimeService.emitSlotStatusUpdated(slotStatus);
      void this.notificationsService.notifyBookingNoShow(
        {
          id: updated.id,
          startTime: updated.startTime,
          endTime: updated.endTime,
          totalPrice: Number(updated.totalPrice),
          status: updated.status,
          user: {
            telegramId: updated.user.telegramId,
            firstName: updated.user.firstName,
          },
          club: {
            id: updated.club.id,
            name: updated.club.name,
          },
          slot: {
            id: updated.slot.id,
            name: updated.slot.name,
          },
        },
        'auto',
      );
    });
  }
}
