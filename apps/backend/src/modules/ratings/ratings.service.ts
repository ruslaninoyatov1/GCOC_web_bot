import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRating(userId: string, dto: CreateRatingDto) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: dto.bookingId },
        select: {
          id: true,
          userId: true,
          clubId: true,
          status: true,
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new BadRequestException('You can rate only your own completed bookings');
      }

      if (booking.status !== 'completed') {
        throw new BadRequestException('Only completed bookings can be rated');
      }

      const existing = await tx.rating.findUnique({
        where: { bookingId: dto.bookingId },
        select: { id: true },
      });

      if (existing) {
        throw new BadRequestException('This booking has already been rated');
      }

      const rating = await tx.rating.create({
        data: {
          userId,
          clubId: booking.clubId,
          bookingId: booking.id,
          stars: dto.stars,
          comment: dto.comment,
          cleanlinessRating: dto.cleanlinessRating,
          serviceRating: dto.serviceRating,
          deviceRating: dto.deviceRating,
        },
        include: this.ratingInclude,
      });

      await this.recalculateClubAverage(booking.clubId, tx);
      return rating;
    });
  }

  async getClubRatings(clubId: string) {
    const items = await this.prisma.rating.findMany({
      where: { clubId },
      include: this.ratingInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return {
      summary: await this.getRatingSummary(clubId),
      items,
    };
  }

  async getAdminClubRatings(clubId: string) {
    const items = await this.prisma.rating.findMany({
      where: { clubId },
      include: this.ratingInclude,
      orderBy: { createdAt: 'desc' },
    });

    return {
      summary: await this.getRatingSummary(clubId),
      items,
    };
  }

  private async getRatingSummary(clubId: string) {
    const aggregate = await this.prisma.rating.aggregate({
      where: { clubId },
      _avg: {
        stars: true,
        cleanlinessRating: true,
        serviceRating: true,
        deviceRating: true,
      },
      _count: {
        _all: true,
      },
    });

    return {
      count: aggregate._count._all,
      avgStars: Number(aggregate._avg.stars ?? 0),
      avgCleanliness: Number(aggregate._avg.cleanlinessRating ?? 0),
      avgService: Number(aggregate._avg.serviceRating ?? 0),
      avgDevice: Number(aggregate._avg.deviceRating ?? 0),
    };
  }

  private async recalculateClubAverage(
    clubId: string,
    tx: Prisma.TransactionClient,
  ) {
    const aggregate = await tx.rating.aggregate({
      where: { clubId },
      _avg: {
        stars: true,
      },
    });

    await tx.club.update({
      where: { id: clubId },
      data: {
        ratingAvg: new Prisma.Decimal(aggregate._avg.stars ?? 0),
      },
    });
  }

  private readonly ratingInclude = {
    user: {
      select: {
        id: true,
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
  } satisfies Prisma.RatingInclude;
}
