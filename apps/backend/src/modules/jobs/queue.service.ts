import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JobsOptions, Queue } from 'bullmq';
import IORedis, { Redis } from 'ioredis';
import { JOB_NAMES, QUEUE_NAMES } from './jobs.constants';
import type { AutoCancelBookingJob, BookingReminderJob } from './jobs.types';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private connection!: Redis;
  private bookingsQueue!: Queue;
  private enabled = false;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL');

    if (!redisUrl) {
      this.logger.warn('BullMQ disabled because REDIS_URL is not configured');
      return;
    }

    this.connection = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    this.bookingsQueue = new Queue(QUEUE_NAMES.bookings, {
      connection: this.connection,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 100,
      },
    });
    this.enabled = true;
    this.logger.log('BullMQ connected');
  }

  async onModuleDestroy() {
    if (this.bookingsQueue) {
      await this.bookingsQueue.close();
    }

    if (this.connection) {
      await this.connection.quit();
    }
  }

  async scheduleBookingLifecycle(params: {
    bookingId: string;
    autoCancelAt: Date;
    reminderAt: Date | null;
  }) {
    await this.scheduleAutoCancel(params.bookingId, params.autoCancelAt);

    if (params.reminderAt) {
      await this.scheduleReminder(params.bookingId, params.reminderAt);
    }
  }

  async scheduleAutoCancel(bookingId: string, autoCancelAt: Date) {
    if (!this.enabled) {
      this.logger.debug(`Skipping scheduleAutoCancel for ${bookingId} because queue is disabled`);
      return;
    }

    await this.bookingsQueue.add(
      JOB_NAMES.autoCancelBooking,
      { bookingId } satisfies AutoCancelBookingJob,
      this.buildDelayedJobOptions(
        `${JOB_NAMES.autoCancelBooking}:${bookingId}`,
        autoCancelAt,
      ),
    );
  }

  async scheduleReminder(bookingId: string, reminderAt: Date) {
    if (!this.enabled) {
      this.logger.debug(`Skipping scheduleReminder for ${bookingId} because queue is disabled`);
      return;
    }

    await this.bookingsQueue.add(
      JOB_NAMES.bookingReminder,
      { bookingId } satisfies BookingReminderJob,
      this.buildDelayedJobOptions(
        `${JOB_NAMES.bookingReminder}:${bookingId}`,
        reminderAt,
      ),
    );
  }

  async clearBookingLifecycle(bookingId: string) {
    if (!this.enabled) {
      return;
    }

    await this.removeJob(`${JOB_NAMES.autoCancelBooking}:${bookingId}`);
    await this.removeJob(`${JOB_NAMES.bookingReminder}:${bookingId}`);
  }

  getConnection() {
    return this.connection;
  }

  isEnabled() {
    return this.enabled;
  }

  private buildDelayedJobOptions(jobId: string, runAt: Date): JobsOptions {
    return {
      jobId,
      delay: Math.max(runAt.getTime() - Date.now(), 0),
      removeOnComplete: 100,
      removeOnFail: 100,
    };
  }

  private async removeJob(jobId: string) {
    const job = await this.bookingsQueue.getJob(jobId);

    if (job) {
      await job.remove();
    }
  }
}
