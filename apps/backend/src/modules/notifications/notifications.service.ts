import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFile } from 'node:fs/promises';
import { PrismaService } from '../../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';

type UserRecipient = {
  telegramId: string;
  firstName: string;
};

type ClubRecipient = {
  id: string;
  name: string;
};

type SlotRecipient = {
  id: string;
  name: string;
};

type BookingNotificationPayload = {
  id: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: string;
  user: UserRecipient;
  club: ClubRecipient;
  slot: SlotRecipient;
};

type SessionNotificationPayload = {
  id: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  extraMinutes: number;
  bookingId: string;
  user: UserRecipient;
  club: ClubRecipient;
  slot: SlotRecipient;
};

type AnnouncementPayload = {
  announcementId?: string;
  telegramIds: string[];
  title: string;
  message: string;
  buttonText?: string;
  buttonUrl?: string;
  imageFilePath?: string;
  imageFileName?: string;
  imageMimeType?: string;
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly botToken?: string;
  private readonly apiBaseUrl: string;
  private readonly fallbackAdminIds: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly realtimeService: RealtimeService,
  ) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    this.apiBaseUrl =
      this.configService.get<string>('TELEGRAM_BOT_API_URL') ??
      'https://api.telegram.org';
    this.fallbackAdminIds = this.parseIdList(
      this.configService.get<string>('ADMIN_TELEGRAM_IDS'),
    );
  }

  async notifyBookingConfirmed(booking: BookingNotificationPayload) {
    await this.createInAppNotificationByTelegramId({
      telegramId: booking.user.telegramId,
      type: 'booking_confirmed',
      title: 'Booking tasdiqlandi',
      message: `${booking.club.name} . ${booking.slot.name} . ${this.formatDateTime(booking.startTime)}`,
      actionUrl: `/booking/qr/${booking.id}`,
    });

    await Promise.all([
      this.sendUserMessage(
        booking.user.telegramId,
        [
          `Booking confirmed, ${booking.user.firstName}.`,
          `${booking.club.name} • ${booking.slot.name}`,
          `Start: ${this.formatDateTime(booking.startTime)}`,
          `End: ${this.formatDateTime(booking.endTime)}`,
          `Total: ${this.formatMoney(booking.totalPrice)}`,
          `Booking ID: ${booking.id}`,
        ].join('\n'),
      ),
      this.notifyAdmins(
        booking.club.id,
        [
          'New booking received.',
          `${booking.user.firstName} booked ${booking.slot.name}`,
          `${booking.club.name}`,
          `Start: ${this.formatDateTime(booking.startTime)}`,
          `Total: ${this.formatMoney(booking.totalPrice)}`,
          `Booking ID: ${booking.id}`,
        ].join('\n'),
      ),
    ]);
  }

  async notifyBookingReminder(booking: BookingNotificationPayload) {
    await this.createInAppNotificationByTelegramId({
      telegramId: booking.user.telegramId,
      type: 'booking_reminder',
      title: 'Booking tez orada boshlanadi',
      message: `${booking.slot.name} ${this.formatDateTime(booking.startTime)} da boshlanadi.`,
      actionUrl: `/booking/qr/${booking.id}`,
    });

    await this.sendUserMessage(
      booking.user.telegramId,
      [
        `Booking starts soon, ${booking.user.firstName}.`,
        `${booking.club.name} • ${booking.slot.name}`,
        `Start: ${this.formatDateTime(booking.startTime)}`,
        'Please check in within 15 minutes of the start time.',
      ].join('\n'),
    );
  }

  async notifyBookingCancelled(booking: BookingNotificationPayload, actor: 'user' | 'admin') {
    await this.createInAppNotificationByTelegramId({
      telegramId: booking.user.telegramId,
      type: 'booking_cancelled',
      title: 'Booking bekor qilindi',
      message: `${booking.slot.name} uchun bron ${actor} tomonidan bekor qilindi.`,
      actionUrl: '/bookings',
    });

    await Promise.all([
      this.sendUserMessage(
        booking.user.telegramId,
        [
          `Booking cancelled.`,
          `${booking.club.name} • ${booking.slot.name}`,
          `Start: ${this.formatDateTime(booking.startTime)}`,
          `Cancelled by: ${actor}`,
        ].join('\n'),
      ),
      this.notifyAdmins(
        booking.club.id,
        [
          'Booking cancelled.',
          `${booking.user.firstName} • ${booking.slot.name}`,
          `Actor: ${actor}`,
          `Start: ${this.formatDateTime(booking.startTime)}`,
          `Booking ID: ${booking.id}`,
        ].join('\n'),
      ),
    ]);
  }

  async notifyBookingNoShow(booking: BookingNotificationPayload, source: 'auto' | 'admin') {
    await this.createInAppNotificationByTelegramId({
      telegramId: booking.user.telegramId,
      type: 'booking_no_show',
      title: 'Booking no-show bo‘ldi',
      message:
        source === 'auto'
          ? `${booking.slot.name} uchun bron vaqtida check-in bo‘lmadi.`
          : `${booking.slot.name} uchun bron admin tomonidan no-show qilindi.`,
      actionUrl: '/bookings',
    });

    await Promise.all([
      this.sendUserMessage(
        booking.user.telegramId,
        [
          'Booking marked as no-show.',
          `${booking.club.name} • ${booking.slot.name}`,
          `Start: ${this.formatDateTime(booking.startTime)}`,
          source === 'auto'
            ? 'You did not check in within 15 minutes, so the slot was released.'
            : 'Admin marked this booking as no-show.',
        ].join('\n'),
      ),
      this.notifyAdmins(
        booking.club.id,
        [
          'Booking is now no-show.',
          `${booking.user.firstName} • ${booking.slot.name}`,
          `Source: ${source === 'auto' ? 'auto-cancel' : 'admin action'}`,
          `Booking ID: ${booking.id}`,
        ].join('\n'),
      ),
    ]);
  }

  async notifySessionStarted(session: SessionNotificationPayload) {
    await this.createInAppNotificationByTelegramId({
      telegramId: session.user.telegramId,
      type: 'session_started',
      title: 'Session boshlandi',
      message: `${session.slot.name} sessioningiz boshlandi.`,
      actionUrl: '/bookings',
    });

    await this.sendUserMessage(
      session.user.telegramId,
      [
        `Session started, ${session.user.firstName}.`,
        `${session.club.name} • ${session.slot.name}`,
        `End: ${this.formatDateTime(session.endTime)}`,
        `Booking ID: ${session.bookingId}`,
      ].join('\n'),
    );
  }

  async notifySessionFinished(session: SessionNotificationPayload) {
    await this.createInAppNotificationByTelegramId({
      telegramId: session.user.telegramId,
      type: 'session_finished',
      title: 'Session tugadi',
      message: `${session.slot.name} sessioni yakunlandi. Jami: ${this.formatMoney(session.totalPrice)}`,
      actionUrl: '/bookings',
    });

    await Promise.all([
      this.sendUserMessage(
        session.user.telegramId,
        [
          `Session finished, ${session.user.firstName}.`,
          `${session.club.name} • ${session.slot.name}`,
          `Played until: ${this.formatDateTime(session.endTime)}`,
          `Total: ${this.formatMoney(session.totalPrice)}`,
          session.extraMinutes > 0 ? `Extra time: ${session.extraMinutes} min` : 'Extra time: none',
        ].join('\n'),
      ),
      this.notifyAdmins(
        session.club.id,
        [
          'Session finished.',
          `${session.user.firstName} • ${session.slot.name}`,
          `Total: ${this.formatMoney(session.totalPrice)}`,
          `Extra minutes: ${session.extraMinutes}`,
          `Session ID: ${session.id}`,
        ].join('\n'),
      ),
    ]);
  }

  async broadcastAnnouncement(payload: AnnouncementPayload) {
    const text = this.buildAnnouncementText(payload.title, payload.message);
    const uniqueTelegramIds = Array.from(
      new Set(payload.telegramIds.map((item) => item.trim()).filter(Boolean)),
    );

    let sentCount = 0;
    let failedCount = 0;

    this.logger.log(`Starting broadcast for announcement ${payload.announcementId ?? 'unknown'} to ${uniqueTelegramIds.length} users`);

    // We send messages in batches to avoid hitting Telegram rate limits too hard
    // Limit is roughly 30 messages per second for bots
    const batchSize = 25;
    for (let i = 0; i < uniqueTelegramIds.length; i += batchSize) {
      const batch = uniqueTelegramIds.slice(i, i + batchSize);
      
      const results = await Promise.all(
        batch.map(async (telegramId) => {
          const ok = payload.imageFilePath
            ? await this.sendPhotoMessage({
                telegramId,
                caption: text,
                imageFilePath: payload.imageFilePath,
                imageFileName: payload.imageFileName,
                imageMimeType: payload.imageMimeType,
                buttonText: payload.buttonText,
                buttonUrl: payload.buttonUrl,
              })
            : await this.sendRichMessage({
                telegramId,
                text,
                buttonText: payload.buttonText,
                buttonUrl: payload.buttonUrl,
              });
          return ok;
        }),
      );

      sentCount += results.filter((r) => r).length;
      failedCount += results.filter((r) => !r).length;

      // Update DB progress if ID is provided
      if (payload.announcementId) {
        try {
          await this.prisma.announcement.update({
            where: { id: payload.announcementId },
            data: { sentCount },
          });
        } catch (dbErr) {
          this.logger.error(`Failed to update progress for announcement ${payload.announcementId}`, dbErr);
        }
      }

      this.logger.debug(`Broadcast progress: ${sentCount}/${uniqueTelegramIds.length} sent, ${failedCount} failed`);

      // Add a small delay between batches to stay under rate limits
      if (i + batchSize < uniqueTelegramIds.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    this.logger.log(`Finished broadcast for announcement ${payload.announcementId ?? 'unknown'}. Total sent: ${sentCount}, failed: ${failedCount}`);

    return {
      sentCount,
      failedCount,
    };
  }

  async getUserNotifications(userId: string) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return notifications.map((notification) => this.serializeNotification(notification));
  }

  async markNotificationAsRead(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return { success: notification.count > 0 };
  }

  async markAllNotificationsAsRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return {
      success: true,
      updatedCount: result.count,
    };
  }

  private async notifyAdmins(clubId: string, text: string) {
    const telegramIds = await this.getAdminTelegramIds(clubId);
    await this.sendMany(telegramIds, text);
  }

  private async getAdminTelegramIds(clubId: string) {
    const admins = await this.prisma.clubAdmin.findMany({
      where: { clubId },
      select: {
        user: {
          select: {
            telegramId: true,
          },
        },
      },
    });

    return Array.from(
      new Set([
        ...this.fallbackAdminIds,
        ...admins.map((admin) => admin.user.telegramId),
      ]),
    );
  }

  private async sendUserMessage(telegramId: string | null | undefined, text: string) {
    if (!telegramId) {
      this.logger.warn(`Skipping Telegram notification because recipient telegramId is missing: ${text}`);
      return;
    }

    await this.sendMany([telegramId], text);
  }

  private async sendMany(telegramIds: string[], text: string) {
    const uniqueTelegramIds = Array.from(
      new Set(telegramIds.map((item) => item.trim()).filter(Boolean)),
    );

    if (!uniqueTelegramIds.length) {
      this.logger.warn(`No Telegram recipients resolved for message: ${text}`);
      return;
    }

    await Promise.all(
      uniqueTelegramIds.map(async (telegramId) => {
        if (!this.botToken) {
          this.logger.log(`[telegram:dry-run] -> ${telegramId}\n${text}`);
          return;
        }

        const response = await fetch(
          `${this.apiBaseUrl}/bot${this.botToken}/sendMessage`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              chat_id: telegramId,
              text,
            }),
          },
        );

        if (!response.ok) {
          const body = await response.text();
          this.logger.error(
            `Telegram sendMessage failed for ${telegramId}: ${response.status} ${body}`,
          );
        }
      }),
    );
  }

  async createAnnouncementNotifications(input: {
    announcementId: string;
    recipients: Array<{ id: string; telegramId: string }>;
    title: string;
    message: string;
    actionUrl?: string;
  }) {
    if (!input.recipients.length) {
      return;
    }

    await Promise.all(
      input.recipients.map(async (recipient) => {
        const notification = await this.prisma.notification.create({
          data: {
            userId: recipient.id,
            announcementId: input.announcementId,
            type: 'announcement',
            title: input.title,
            message: input.message,
            actionUrl: input.actionUrl ?? null,
          },
        });

        this.realtimeService.emitUserNotification(
          recipient.id,
          this.serializeNotification(notification),
        );
      }),
    );
  }

  private async sendRichMessage(payload: {
    telegramId: string;
    text: string;
    buttonText?: string;
    buttonUrl?: string;
    retryCount?: number;
  }): Promise<boolean> {
    if (!this.botToken) {
      this.logger.log(`[telegram:dry-run] -> ${payload.telegramId}\n${payload.text}`);
      return true;
    }

    const maxRetries = 2;
    const currentRetry = payload.retryCount ?? 0;

    try {
      const response = await fetch(
        `${this.apiBaseUrl}/bot${this.botToken}/sendMessage`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: payload.telegramId,
            text: payload.text,
            parse_mode: 'HTML',
            disable_web_page_preview: false,
            ...(payload.buttonText && payload.buttonUrl
              ? {
                  reply_markup: {
                    inline_keyboard: [[{ text: payload.buttonText, url: payload.buttonUrl }]],
                  },
                }
              : {}),
          }),
        },
      );

      if (!response.ok) {
        if (response.status === 429 && currentRetry < maxRetries) {
          const body = await response.json().catch(() => ({}));
          const waitSec = body.parameters?.retry_after ?? 2;
          this.logger.warn(`Rate limited (429) for ${payload.telegramId}. Waiting ${waitSec}s before retry ${currentRetry + 1}`);
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          return this.sendRichMessage({ ...payload, retryCount: currentRetry + 1 });
        }

        const body = await response.text();
        this.logger.error(
          `Telegram sendMessage failed for ${payload.telegramId}: ${response.status} ${body}`,
        );
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error(`Telegram sendMessage exception for ${payload.telegramId}`, error);
      return false;
    }
  }

  private async sendPhotoMessage(payload: {
    telegramId: string;
    caption: string;
    imageFilePath: string;
    imageFileName?: string;
    imageMimeType?: string;
    buttonText?: string;
    buttonUrl?: string;
    retryCount?: number;
  }): Promise<boolean> {
    if (!this.botToken) {
      this.logger.log(`[telegram:dry-run-photo] -> ${payload.telegramId}\n${payload.caption}`);
      return true;
    }

    const maxRetries = 2;
    const currentRetry = payload.retryCount ?? 0;

    try {
      const buffer = await readFile(payload.imageFilePath);
      const form = new FormData();

      form.append('chat_id', payload.telegramId);
      form.append('caption', payload.caption);
      form.append('parse_mode', 'HTML');
      form.append(
        'photo',
        new Blob([buffer], { type: payload.imageMimeType ?? 'image/png' }),
        payload.imageFileName ?? 'announcement.png',
      );

      if (payload.buttonText && payload.buttonUrl) {
        form.append(
          'reply_markup',
          JSON.stringify({
            inline_keyboard: [[{ text: payload.buttonText, url: payload.buttonUrl }]],
          }),
        );
      }

      const response = await fetch(
        `${this.apiBaseUrl}/bot${this.botToken}/sendPhoto`,
        {
          method: 'POST',
          body: form,
        },
      );

      if (!response.ok) {
        if (response.status === 429 && currentRetry < maxRetries) {
          const body = await response.json().catch(() => ({}));
          const waitSec = body.parameters?.retry_after ?? 2;
          this.logger.warn(`Rate limited (429) for ${payload.telegramId}. Waiting ${waitSec}s before retry ${currentRetry + 1}`);
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          return this.sendPhotoMessage({ ...payload, retryCount: currentRetry + 1 });
        }

        const body = await response.text();
        this.logger.error(
          `Telegram sendPhoto failed for ${payload.telegramId}: ${response.status} ${body}`,
        );
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error(`Telegram sendPhoto failed for ${payload.telegramId}`, error);
      return false;
    }
  }

  private buildAnnouncementText(title: string, message: string) {
    const safeTitle = this.escapeHtml(title.trim());
    const safeMessage = this.escapeHtml(message.trim()).replace(/\n/g, '\n');

    return `<b>${safeTitle}</b>\n\n${safeMessage}`;
  }

  private async createInAppNotificationByTelegramId(input: {
    telegramId: string;
    type: string;
    title: string;
    message: string;
    actionUrl?: string;
  }) {
    const user = await this.prisma.user.findUnique({
      where: { telegramId: input.telegramId },
      select: { id: true },
    });

    if (!user) {
      return;
    }

    const notification = await this.prisma.notification.create({
      data: {
        userId: user.id,
        type: input.type,
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl ?? null,
      },
    });

    this.realtimeService.emitUserNotification(user.id, this.serializeNotification(notification));
  }

  private serializeNotification(notification: {
    id: string;
    type: string;
    title: string;
    message: string;
    actionUrl: string | null;
    readAt: Date | null;
    createdAt: Date;
  }) {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      actionUrl: notification.actionUrl,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
      isRead: Boolean(notification.readAt),
    };
  }

  private escapeHtml(value: string) {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  private formatDateTime(value: Date) {
    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Tashkent',
    }).format(value);
  }

  private formatMoney(amount: number) {
    return `${amount.toLocaleString('en-US')} so'm`;
  }

  private parseIdList(rawValue: string | undefined) {
    if (!rawValue) {
      return [];
    }

    return rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}
