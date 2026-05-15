import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import * as QRCode from 'qrcode';
import { randomBytes } from 'node:crypto';
import { QueueService } from '../jobs/queue.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RealtimeService } from '../realtime/realtime.service';
import { SnacksService } from '../snacks/snacks.service';
import { SlotsService } from '../slots/slots.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

type BookingStatusValue =
  | 'confirmed'
  | 'checked_in'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'no_show';

type SlotStatusValue = 'available' | 'reserved' | 'active' | 'maintenance' | 'closed';
type BookingActor = { userId: string; role: 'user' | 'admin' | 'super_admin' };
type BookingRatingSummary = {
  id: string;
  bookingId: string;
  stars: number;
  comment: string | null;
  cleanlinessRating: number;
  serviceRating: number;
  deviceRating: number;
  createdAt: Date;
};

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly slotsService: SlotsService,
    private readonly snacksService: SnacksService,
    private readonly queueService: QueueService,
    private readonly notificationsService: NotificationsService,
    private readonly realtimeService: RealtimeService,
  ) {}

  async createBooking(actor: BookingActor, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(startTime.getTime() + dto.durationMinutes * 60_000);

    if (Number.isNaN(startTime.getTime())) {
      throw new BadRequestException('Invalid startTime');
    }

    if (![30, 60, 120].includes(dto.durationMinutes)) {
      throw new BadRequestException('Duration must be 30, 60 or 120 minutes');
    }

    if (startTime <= new Date()) {
      throw new BadRequestException('Booking start time must be in the future');
    }

    return this.prisma.$transaction(async (tx) => {
      const maxBookingNumberResult = await tx.booking.aggregate({
        _max: {
          bookingNumber: true,
        },
      });
      const nextBookingNumber = (maxBookingNumberResult._max.bookingNumber ?? 0) + 1;

      const slot = await tx.slot.findFirst({
        where: {
          id: dto.slotId,
          clubId: dto.clubId,
        },
      });

      if (!slot) {
        throw new NotFoundException('Slot not found');
      }

      if (slot.status === 'maintenance' || slot.status === 'closed') {
        throw new BadRequestException('Slot is not available for booking');
      }

      if (dto.joystickCount > slot.joystickCount) {
        throw new BadRequestException('Requested joystick count exceeds slot capacity');
      }

      const overlappingBooking = await tx.booking.findFirst({
        where: {
          slotId: dto.slotId,
          status: {
            in: ['confirmed', 'checked_in', 'active'],
          },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        select: { id: true },
      });

      if (overlappingBooking) {
        throw new BadRequestException('This slot is already booked for that time');
      }

      const basePrice = new Decimal(slot.pricePerHour);
      const extraPersonPrice = new Decimal(slot.pricePerPersonPerHour);
      const joysticks = dto.joystickCount || 1;
      
      // Formula: (BasePrice + (ExtraPrice * (Joysticks - 1))) * (Duration / 60)
      const hourlyRate = basePrice.plus(extraPersonPrice.mul(Math.max(0, joysticks - 1)));
      const gamePrice = hourlyRate.mul(dto.durationMinutes).div(60);

      const snackTotal = await (async () => {
        let total = new Decimal(0);
        for (const item of dto.snacks ?? []) {
          if (item.variantId) {
            const variant = await tx.snackVariant.findUnique({
              where: { id: item.variantId },
              include: { snack: true }
            });
            if (!variant || variant.snackId !== item.snackId) {
              throw new BadRequestException(`Variant ${item.variantId} is invalid for snack ${item.snackId}`);
            }
            if (variant.stockQuantity < item.quantity) {
              throw new BadRequestException(`Variant ${variant.name} of ${variant.snack.name} is out of stock`);
            }
            total = total.plus(new Decimal(variant.price).mul(item.quantity));
          } else {
            const snack = await tx.snack.findUnique({ where: { id: item.snackId } });
            if (!snack || snack.clubId !== dto.clubId) {
              throw new BadRequestException(`Snack ${item.snackId} is invalid`);
            }
            if (snack.stockQuantity < item.quantity) {
              throw new BadRequestException(`Snack ${snack.name} is out of stock`);
            }
            total = total.plus(new Decimal(snack.price).mul(item.quantity));
          }
        }
        return total;
      })();

      const totalPrice = gamePrice.plus(snackTotal);
      const qrToken = randomBytes(24).toString('hex');

      const booking = await tx.booking.create({
        data: {
          bookingNumber: nextBookingNumber,
          userId: actor.userId,
          clubId: dto.clubId,
          slotId: dto.slotId,
          startTime,
          endTime,
          durationMinutes: dto.durationMinutes,
          joystickCount: dto.joystickCount,
          status: 'confirmed',
          qrToken,
          totalPrice,
          autoCancelAt: new Date(startTime.getTime() + 15 * 60_000),
          snacks: {
            create: await Promise.all((dto.snacks ?? []).map(async (item) => {
              if (item.variantId) {
                const variant = await tx.snackVariant.findUnique({ where: { id: item.variantId } });
                return {
                  snackId: item.snackId,
                  variantId: item.variantId,
                  quantity: item.quantity,
                  priceAtTime: variant!.price,
                };
              }
              const snack = await tx.snack.findUnique({ where: { id: item.snackId } });
              return {
                snackId: item.snackId,
                quantity: item.quantity,
                priceAtTime: snack!.price,
              };
            })),
          },
        },
        include: this.bookingInclude,
      });

      // Handle 50% Prepayment for 'user' role
      if (actor.role === 'user') {
        const user = await tx.user.findUnique({ where: { id: actor.userId } });
        const advanceAmount = totalPrice.mul(0.5); // 50% prepayment

        if (new Decimal(user!.balance).lt(advanceAmount)) {
          throw new BadRequestException(`Balansingiz yetarli emas. Avans uchun ${advanceAmount.toNumber().toLocaleString()} GC kerak.`);
        }

        // Deduct from balance
        await tx.user.update({
          where: { id: actor.userId },
          data: { balance: { decrement: advanceAmount } }
        });

        // Record transaction
        await tx.walletTransaction.create({
          data: {
            userId: actor.userId,
            bookingId: booking.id,
            type: 'payment',
            amount: advanceAmount.mul(-1), // Negative amount for payment
            description: `Bron uchun 50% avans: #${String(booking.bookingNumber).padStart(4, '0')}`,
          }
        });
      }

      await this.snacksService.decrementStockForBooking(
        tx,
        dto.clubId,
        (dto.snacks ?? []).map((item) => ({
          snackId: item.snackId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      );

      const slotStatus = await this.slotsService.recalculateSlotStatus(dto.slotId, tx);
      await this.queueService.scheduleBookingLifecycle({
        bookingId: booking.id,
        autoCancelAt: booking.autoCancelAt,
        reminderAt: this.getReminderAt(booking.startTime),
      });
      this.realtimeService.emitBookingCreated({
        bookingId: booking.id,
        clubId: booking.clubId,
        slotId: booking.slotId,
        userId: booking.userId,
        status: booking.status,
        startTime: booking.startTime,
        endTime: booking.endTime,
      });
      this.realtimeService.emitSlotStatusUpdated(slotStatus);
      if (dto.snacks?.length) {
        this.realtimeService.emitSnackStockUpdated({
          clubId: booking.clubId,
          bookingId: booking.id,
          items: dto.snacks,
        });
      }

      void this.notificationsService.notifyBookingConfirmed({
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

      return this.mapBookingResult({
        ...booking,
        qrData: await this.buildQrData(booking),
      });
    });
  }

  async getMyBookings(userId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: this.bookingInclude,
      orderBy: { startTime: 'desc' },
    });

    return this.mapBookings(await this.attachRatings(bookings));
  }

  async getBookingById(actor: BookingActor, bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: this.bookingInclude,
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (actor.role === 'user' && booking.userId !== actor.userId) {
      throw new ForbiddenException('You cannot access this booking');
    }

    return this.mapBookingResult(await this.attachRating(booking));
  }

  async cancelBooking(actor: BookingActor, bookingId: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (actor.role === 'user' && booking.userId !== actor.userId) {
        throw new ForbiddenException('You cannot cancel this booking');
      }

      if (!['confirmed', 'checked_in'].includes(booking.status)) {
        throw new BadRequestException('Only pending bookings can be cancelled');
      }

      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: 'cancelled',
          cancelledAt: new Date(),
        },
        include: this.bookingInclude,
      });

      await this.snacksService.restoreStockForBooking(
        tx,
        booking.clubId,
        updated.snacks.map((item) => ({
          snackId: item.snack.id,
          quantity: item.quantity,
        })),
      );

      const slotStatus = await this.slotsService.recalculateSlotStatus(booking.slotId, tx);
      await this.queueService.clearBookingLifecycle(booking.id);
      this.realtimeService.emitBookingCancelled({
        bookingId: updated.id,
        clubId: updated.clubId,
        slotId: updated.slotId,
        userId: updated.userId,
        status: updated.status,
      });
      this.realtimeService.emitSlotStatusUpdated(slotStatus);
      void this.notificationsService.notifyBookingCancelled(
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
        actor.role === 'user' ? 'user' : 'admin',
      );

      return this.mapBookingResult(updated);
    });
  }

  async getBookingQr(actor: BookingActor, bookingId: string) {
    const booking = await this.getBookingById(actor, bookingId);

    return {
      bookingId: booking.id,
      bookingCode: this.formatBookingCode(booking.bookingNumber),
      qrToken: booking.qrToken,
      qrData: await this.buildQrData(booking),
    };
  }

  async getAdminClubBookings(clubId: string, status?: BookingStatusValue) {
    const bookings = await this.prisma.booking.findMany({
      where: {
        clubId,
        ...(status ? { status } : {}),
      },
      include: this.bookingInclude,
      orderBy: { startTime: 'asc' },
    });

    return this.mapBookings(await this.attachRatings(bookings));
  }

  async adminCheckIn(qrToken: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking =
        (await tx.booking.findUnique({
          where: { qrToken },
          include: this.bookingInclude,
        })) ??
        (await tx.booking.findUnique({
          where: { id: qrToken },
          include: this.bookingInclude,
        }));

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status === 'cancelled' || booking.status === 'no_show') {
        throw new BadRequestException('Booking is not valid for check-in');
      }

      if (booking.status === 'checked_in' || booking.status === 'active') {
        throw new BadRequestException('Booking is already checked in');
      }

      const updated = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: 'checked_in',
          checkedInAt: new Date(),
        },
        include: this.bookingInclude,
      });

      const slotStatus = await this.slotsService.recalculateSlotStatus(booking.slotId, tx);
      await this.queueService.clearBookingLifecycle(booking.id);
      this.realtimeService.emitBookingCheckedIn({
        bookingId: updated.id,
        clubId: updated.clubId,
        slotId: updated.slotId,
        userId: updated.userId,
        status: updated.status,
      });
      this.realtimeService.emitSlotStatusUpdated(slotStatus);

      return this.mapBookingResult(updated);
    });
  }

  async adminCheckInByBookingId(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      select: { qrToken: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return this.adminCheckIn(booking.qrToken);
  }

  async findBookingByQrToken(qrToken: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { qrToken },
      select: {
        id: true,
        clubId: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async adminMarkNoShow(bookingId: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: 'no_show',
        },
        include: this.bookingInclude,
      });

      await this.snacksService.restoreStockForBooking(
        tx,
        booking.clubId,
        updated.snacks.map((item) => ({
          snackId: item.snack.id,
          quantity: item.quantity,
        })),
      );

      const slotStatus = await this.slotsService.recalculateSlotStatus(booking.slotId, tx);
      await this.queueService.clearBookingLifecycle(booking.id);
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
        'admin',
      );

      return this.mapBookingResult(updated);
    });
  }

  private async buildQrData(booking: { id: string; userId: string; clubId: string; slotId: string; qrToken: string }) {
    const qrPayload = JSON.stringify({
      bookingId: booking.id,
      userId: booking.userId,
      clubId: booking.clubId,
      slotId: booking.slotId,
      token: booking.qrToken,
    });

    return QRCode.toDataURL(qrPayload, {
      margin: 2,
      color: {
        dark: '#000000', // QR dots (black)
        light: '#FFFFFF', // Background (white)
      },
    });
  }

  private readonly bookingInclude = {
    club: true,
    slot: true,
    user: true,
    snacks: {
      include: {
        snack: true,
      },
    },
  } satisfies Prisma.BookingInclude;

  private async attachRatings<T extends { id: string }>(
    bookings: T[],
  ): Promise<Array<T & { rating: BookingRatingSummary | null; hasRating: boolean }>> {
    if (!bookings.length) {
      return bookings.map((booking) => ({
        ...booking,
        rating: null,
        hasRating: false,
      }));
    }

    const ratings: BookingRatingSummary[] = await this.prisma.rating.findMany({
      where: {
        bookingId: {
          in: bookings.map((booking) => booking.id),
        },
      },
      select: {
        id: true,
        bookingId: true,
        stars: true,
        comment: true,
        cleanlinessRating: true,
        serviceRating: true,
        deviceRating: true,
        createdAt: true,
      },
    });

    const ratingMap = new Map(ratings.map((rating) => [rating.bookingId, rating]));

    return bookings.map((booking) => {
      const rating = ratingMap.get(booking.id) ?? null;
      return {
        ...booking,
        rating,
        hasRating: Boolean(rating),
      };
    });
  }

  private async attachRating<T extends { id: string }>(
    booking: T,
  ): Promise<T & { rating: BookingRatingSummary | null; hasRating: boolean }> {
    const [item] = await this.attachRatings([booking]);
    return item;
  }

  private getReminderAt(startTime: Date) {
    const reminderAt = new Date(startTime.getTime() - 15 * 60_000);
    return reminderAt > new Date() ? reminderAt : new Date();
  }

  private mapBookings<T extends { bookingNumber?: number | null }>(bookings: T[]) {
    return bookings.map((booking) => this.mapBookingResult(booking));
  }

  private mapBookingResult<T extends { bookingNumber?: number | null }>(booking: T) {
    return {
      ...booking,
      bookingCode: this.formatBookingCode(booking.bookingNumber),
    };
  }

  private formatBookingCode(bookingNumber?: number | null) {
    if (!bookingNumber || bookingNumber < 1) {
      return '----';
    }

    return String(bookingNumber).padStart(4, '0');
  }
}
