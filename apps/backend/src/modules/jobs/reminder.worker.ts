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
import { JOB_NAMES, QUEUE_NAMES } from './jobs.constants';
import { QueueService } from './queue.service';
import type { BookingReminderJob } from './jobs.types';

@Injectable()
export class ReminderWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReminderWorker.name);
  private worker!: Worker<BookingReminderJob>;

  constructor(
    private readonly queueService: QueueService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly realtimeService: RealtimeService,
  ) {}

  onModuleInit() {
    if (!this.queueService.isEnabled()) {
      this.logger.warn('ReminderWorker disabled because queue is not configured');
      return;
    }

    this.worker = new Worker<BookingReminderJob>(
      QUEUE_NAMES.bookings,
      async (job) => {
        if (job.name !== JOB_NAMES.bookingReminder) {
          return;
        }

        await this.handleReminder(job.data);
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

  private async handleReminder(data: BookingReminderJob) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: {
        user: true,
        club: true,
        slot: true,
      },
    });

    if (!booking || booking.status !== 'confirmed') {
      return;
    }

    this.realtimeService.emitBookingStartsSoon({
      bookingId: booking.id,
      clubId: booking.clubId,
      slotId: booking.slotId,
      userId: booking.userId,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });

    await this.notificationsService.notifyBookingReminder({
      id: booking.id,
      startTime: booking.startTime,
      endTime: booking.endTime,
      totalPrice: Number(booking.totalPrice),
      status: booking.status,
      user: {
        telegramId: booking.user.telegramId,
        firstName: booking.user.firstName,
      },
      club: {
        id: booking.club.id,
        name: booking.club.name,
      },
      slot: {
        id: booking.slot.id,
        name: booking.slot.name,
      },
    });
  }
}
