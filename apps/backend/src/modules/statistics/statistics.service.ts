import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

type SeriesRow = {
  label: string;
  revenue: number;
  bookings: number;
  completed: number;
  noShow: number;
};

@Injectable()
export class StatisticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTodayStats(clubId: string) {
    const range = this.getDayRange(new Date());

    const [completedSessions, bookingCount, completedBookings, noShowCount, activeSessions, availableSlots, repeatUsers] =
      await Promise.all([
        this.prisma.session.findMany({
          where: {
            clubId,
            status: 'completed',
            actualEndTime: {
              gte: range.start,
              lt: range.end,
            },
          },
          select: {
            totalPrice: true,
            extraMinutes: true,
            bookingId: true,
            userId: true,
            startTime: true,
            actualEndTime: true,
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            createdAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            status: 'completed',
            updatedAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            status: 'no_show',
            updatedAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
        this.prisma.session.count({
          where: {
            clubId,
            status: {
              in: ['active', 'paused'],
            },
          },
        }),
        this.prisma.slot.count({
          where: {
            clubId,
            status: 'available',
          },
        }),
        this.prisma.booking.groupBy({
          by: ['userId'],
          where: {
            clubId,
            status: 'completed',
          },
          _count: {
            userId: true,
          },
        }),
      ]);

    const revenue = completedSessions.reduce(
      (sum, session) => sum + Number(session.totalPrice),
      0,
    );
    const averageSessionDuration =
      completedSessions.length > 0
        ? completedSessions.reduce((sum, session) => {
            const actualEnd =
              session.actualEndTime?.getTime() ?? range.end.getTime();
            return sum + Math.max(actualEnd - session.startTime.getTime(), 0) / 60_000;
          }, 0) / completedSessions.length
        : 0;

    return {
      date: range.start.toISOString(),
      revenue,
      bookingCount,
      completedBookingCount: completedBookings,
      noShowCount,
      noShowRate: bookingCount ? Number(((noShowCount / bookingCount) * 100).toFixed(2)) : 0,
      activeSessions,
      availableSlots,
      averageSessionDurationMinutes: Number(averageSessionDuration.toFixed(2)),
      repeatUsers: repeatUsers.filter((row) => row._count.userId > 1).length,
    };
  }

  async getWeeklyStats(clubId: string) {
    return {
      range: '7d',
      series: await this.buildSeries(clubId, 7),
    };
  }

  async getMonthlyStats(clubId: string) {
    return {
      range: '30d',
      series: await this.buildSeries(clubId, 30),
    };
  }

  async getSlotUsageStats(clubId: string) {
    const sessions = await this.prisma.session.findMany({
      where: {
        clubId,
        status: 'completed',
      },
      select: {
        totalPrice: true,
        extraMinutes: true,
        startTime: true,
        actualEndTime: true,
        slot: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
    });

    const slotMap = new Map<
      string,
      {
        slotId: string;
        slotName: string;
        slotType: string;
        usageCount: number;
        revenue: number;
        totalMinutes: number;
      }
    >();

    for (const session of sessions) {
      const key = session.slot.id;
      const existing =
        slotMap.get(key) ??
        {
          slotId: session.slot.id,
          slotName: session.slot.name,
          slotType: session.slot.type,
          usageCount: 0,
          revenue: 0,
          totalMinutes: 0,
        };

      const minutes =
        ((session.actualEndTime ?? session.startTime).getTime() -
          session.startTime.getTime()) /
        60_000;

      existing.usageCount += 1;
      existing.revenue += Number(session.totalPrice);
      existing.totalMinutes += Math.max(minutes, 0);
      slotMap.set(key, existing);
    }

    return [...slotMap.values()].sort((a, b) => b.revenue - a.revenue);
  }

  async getSnackSalesStats(clubId: string) {
    const bookingSnacks = await this.prisma.bookingSnack.findMany({
      where: {
        booking: {
          clubId,
        },
      },
      select: {
        quantity: true,
        priceAtTime: true,
        snack: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const snackMap = new Map<
      string,
      {
        snackId: string;
        snackName: string;
        quantity: number;
        revenue: number;
      }
    >();

    for (const item of bookingSnacks) {
      const key = item.snack.id;
      const existing =
        snackMap.get(key) ??
        {
          snackId: item.snack.id,
          snackName: item.snack.name,
          quantity: 0,
          revenue: 0,
        };

      existing.quantity += item.quantity;
      existing.revenue += Number(item.priceAtTime) * item.quantity;
      snackMap.set(key, existing);
    }

    const rows = [...snackMap.values()].sort((a, b) => b.quantity - a.quantity);
    const lowStock = await this.prisma.snack.findMany({
      where: {
        clubId,
        isActive: true,
        stockQuantity: {
          lte: 5,
        },
      },
      select: {
        id: true,
        name: true,
        stockQuantity: true,
      },
      orderBy: [{ stockQuantity: 'asc' }, { name: 'asc' }],
    });

    return {
      topSnacks: rows,
      lowStock,
    };
  }

  private async buildSeries(clubId: string, days: number) {
    const rows: SeriesRow[] = [];

    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const target = new Date();
      target.setHours(0, 0, 0, 0);
      target.setDate(target.getDate() - offset);
      const range = this.getDayRange(target);

      const [sessions, bookings, completed, noShow] = await Promise.all([
        this.prisma.session.findMany({
          where: {
            clubId,
            status: 'completed',
            actualEndTime: {
              gte: range.start,
              lt: range.end,
            },
          },
          select: {
            totalPrice: true,
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            createdAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            status: 'completed',
            updatedAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
        this.prisma.booking.count({
          where: {
            clubId,
            status: 'no_show',
            updatedAt: {
              gte: range.start,
              lt: range.end,
            },
          },
        }),
      ]);

      rows.push({
        label: range.start.toISOString().slice(5, 10),
        revenue: sessions.reduce((sum, session) => sum + Number(session.totalPrice), 0),
        bookings,
        completed,
        noShow,
      });
    }

    return rows;
  }

  private getDayRange(date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return { start, end };
  }
}
