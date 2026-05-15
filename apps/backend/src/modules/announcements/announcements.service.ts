import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

type AuthUser = {
  sub: string;
  telegramId: string;
  role: UserRole;
};

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async listAnnouncements() {
    const announcements = await this.prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
      },
      take: 50,
    });

    return announcements.map((announcement) => this.serializeAnnouncement(announcement));
  }

  async listPublicAnnouncements() {
    const announcements = await this.prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
      },
      take: 10,
    });

    return announcements.map((announcement) => this.serializeAnnouncement(announcement));
  }

  async createAnnouncement(actor: AuthUser, dto: CreateAnnouncementDto) {
    if (dto.buttonUrl && !dto.buttonText) {
      throw new BadRequestException('buttonText is required when buttonUrl is provided');
    }

    const imageMeta = dto.imageBase64
      ? await this.persistImage({
          base64: dto.imageBase64,
          fileName: dto.imageFileName,
          mimeType: dto.imageMimeType,
        })
      : null;

    const recipients = await this.prisma.user.findMany({
      where: {
        telegramId: { not: '' },
        registrationCompleted: true,
      },
      select: {
        id: true,
        telegramId: true,
        firstName: true,
      },
    });

    const recipientIds = recipients.map((recipient) => recipient.telegramId).filter(Boolean);

    const created = await this.prisma.announcement.create({
      data: {
        title: dto.title.trim(),
        message: dto.message.trim(),
        buttonText: dto.buttonText?.trim() || null,
        buttonUrl: dto.buttonUrl?.trim() || null,
        imagePath: imageMeta?.filePath ?? null,
        imageFileName: imageMeta?.fileName ?? null,
        imageMimeType: imageMeta?.mimeType ?? null,
        recipientCount: recipientIds.length,
        createdById: actor.sub,
      },
    });

    await this.notificationsService.createAnnouncementNotifications({
      announcementId: created.id,
      recipients: recipients.map((recipient) => ({
        id: recipient.id,
        telegramId: recipient.telegramId,
      })),
      title: created.title,
      message: created.message,
      actionUrl: created.buttonUrl ?? '/notifications',
    });

    // Start broadcast and wait for completion (sequential with delays now)
    const result = await this.notificationsService.broadcastAnnouncement({
      announcementId: created.id,
      telegramIds: recipientIds,
      title: created.title,
      message: created.message,
      buttonText: created.buttonText ?? undefined,
      buttonUrl: created.buttonUrl ?? undefined,
      imageFilePath: created.imagePath ?? undefined,
      imageFileName: created.imageFileName ?? undefined,
      imageMimeType: created.imageMimeType ?? undefined,
    });

    const updated = await this.prisma.announcement.update({
      where: { id: created.id },
      data: {
        sentCount: result.sentCount,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
      },
    });

    return {
      ...this.serializeAnnouncement(updated),
      failedCount: result.failedCount,
    };
  }

  private async persistImage(input: {
    base64: string;
    fileName?: string;
    mimeType?: string;
  }) {
    const { buffer, mimeType, extension } = this.decodeBase64Image(input.base64, input.mimeType);
    const safeName = (input.fileName ?? `announcement-${randomUUID()}.${extension}`)
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .slice(0, 180);
    const uploadsDir = join(process.cwd(), 'uploads', 'announcements');

    await mkdir(uploadsDir, { recursive: true });

    const fileName = safeName.includes('.') ? safeName : `${safeName}.${extension}`;
    const filePath = join(uploadsDir, fileName);

    await writeFile(filePath, buffer);

    return {
      filePath,
      fileName,
      mimeType,
    };
  }

  private decodeBase64Image(rawValue: string, explicitMimeType?: string) {
    const dataUrlMatch = rawValue.match(/^data:(.+);base64,(.+)$/);
    const mimeType = explicitMimeType ?? dataUrlMatch?.[1] ?? 'image/png';
    const base64Payload = dataUrlMatch?.[2] ?? rawValue;
    const buffer = Buffer.from(base64Payload, 'base64');

    if (!buffer.length) {
      throw new BadRequestException('Uploaded image is empty');
    }

    if (!mimeType.startsWith('image/')) {
      throw new BadRequestException('Only image uploads are supported');
    }

    const extension = mimeType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'png';

    return { buffer, mimeType, extension };
  }

  private serializeAnnouncement(announcement: {
    id: string;
    title: string;
    message: string;
    buttonText: string | null;
    buttonUrl: string | null;
    imagePath: string | null;
    imageFileName: string | null;
    recipientCount: number;
    sentCount: number;
    createdAt: Date;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string | null;
      username: string | null;
    };
  }) {
    return {
      id: announcement.id,
      title: announcement.title,
      message: announcement.message,
      buttonText: announcement.buttonText,
      buttonUrl: announcement.buttonUrl,
      hasImage: Boolean(announcement.imageFileName),
      imageFileName: announcement.imageFileName,
      imageUrl: announcement.imageFileName
        ? `/uploads/announcements/${announcement.imageFileName}`
        : null,
      recipientCount: announcement.recipientCount,
      sentCount: announcement.sentCount,
      createdAt: announcement.createdAt,
      createdBy: announcement.createdBy,
    };
  }
}
