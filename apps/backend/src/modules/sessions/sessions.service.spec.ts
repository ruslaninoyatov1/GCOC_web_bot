import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { SessionsService } from './sessions.service';

describe('SessionsService', () => {
  const createSlotsServiceMock = () => ({
    recalculateSlotStatus: jest.fn(),
  });

  const createRealtimeServiceMock = () => ({
    emitSessionStarted: jest.fn(),
    emitSessionFinished: jest.fn(),
    emitSessionExtended: jest.fn(),
    emitTimerUpdated: jest.fn(),
    emitSlotStatusUpdated: jest.fn(),
  });

  const createNotificationsServiceMock = () => ({
    notifySessionStarted: jest.fn(),
    notifySessionFinished: jest.fn(),
  });

  const createService = (prisma: ReturnType<typeof createPrismaMock>) =>
    new SessionsService(
      prisma as never,
      createSlotsServiceMock() as never,
      createNotificationsServiceMock() as never,
      createRealtimeServiceMock() as never,
    );

  const createPrismaMock = () => {
    const prisma = {
      $transaction: jest.fn(),
      session: {
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
      booking: {
        update: jest.fn(),
      },
      slot: {
        update: jest.fn(),
      },
    };

    return prisma;
  };

  const baseSession = {
    id: 'session-1',
    bookingId: 'booking-1',
    clubId: 'club-1',
    slotId: 'slot-1',
    userId: 'user-1',
    startTime: new Date('2026-05-08T10:00:00.000Z'),
    endTime: new Date(Date.now() + 60 * 60_000),
    actualEndTime: null,
    extraMinutes: 0,
    status: 'active' as const,
    totalPrice: new Decimal(120000),
    booking: {
      id: 'booking-1',
      startTime: new Date('2026-05-08T10:00:00.000Z'),
      endTime: new Date('2026-05-08T11:00:00.000Z'),
      durationMinutes: 60,
      totalPrice: new Decimal(120000),
      status: 'active' as const,
    },
    slot: {
      id: 'slot-1',
      name: 'PS5-1',
      type: 'ps5' as const,
      pricePerHour: new Decimal(120000),
    },
    user: {
      id: 'user-1',
      telegramId: '123456789',
      firstName: 'Ruslan',
      lastName: null,
      username: 'ruslan',
    },
    club: {
      id: 'club-1',
      name: 'Game Club',
    },
  };

  it('pauses an active session', async () => {
    const prisma = createPrismaMock();
    prisma.session.findUnique.mockResolvedValue(baseSession);
    prisma.session.update.mockResolvedValue({
      ...baseSession,
      status: 'paused',
    });

    const service = createService(prisma);
    const result = await service.pauseSession('session-1');

    expect(prisma.session.update).toHaveBeenCalledWith({
      where: { id: 'session-1' },
      data: { status: 'paused' },
      include: expect.any(Object),
    });
    expect(result.status).toBe('paused');
  });

  it('rejects pausing a non-active session', async () => {
    const prisma = createPrismaMock();
    prisma.session.findUnique.mockResolvedValue({
      ...baseSession,
      status: 'paused',
    });

    const service = createService(prisma);

    await expect(service.pauseSession('session-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('extends a session and recalculates revenue', async () => {
    const prisma = createPrismaMock();
    prisma.$transaction.mockImplementation(
      async (callback: (tx: Prisma.TransactionClient) => Promise<unknown>) =>
        callback(prisma as unknown as Prisma.TransactionClient),
    );
    prisma.session.findUnique.mockResolvedValue(baseSession);
    prisma.session.update.mockResolvedValue({
      ...baseSession,
      endTime: new Date(baseSession.endTime.getTime() + 30 * 60_000),
      extraMinutes: 30,
      totalPrice: new Decimal(180000),
    });
    prisma.booking.update.mockResolvedValue({});

    const service = createService(prisma);
    const result = await service.extendSession('session-1', 30);

    expect(prisma.session.update).toHaveBeenCalled();
    expect(prisma.booking.update).toHaveBeenCalled();
    expect(result.extraMinutes).toBe(30);
    expect(result.revenueSummary.amount).toBe(180000);
  });

  it('finishes a session and recognizes revenue', async () => {
    const prisma = createPrismaMock();
    prisma.$transaction.mockImplementation(
      async (callback: (tx: Prisma.TransactionClient) => Promise<unknown>) =>
        callback(prisma as unknown as Prisma.TransactionClient),
    );
    prisma.session.findUnique.mockResolvedValue(baseSession);
    prisma.session.update.mockResolvedValue({
      ...baseSession,
      status: 'completed',
      actualEndTime: new Date('2026-05-08T11:05:00.000Z'),
    });
    prisma.booking.update.mockResolvedValue({});
    const slotsService = createSlotsServiceMock();
    slotsService.recalculateSlotStatus.mockResolvedValue({
      slotId: 'slot-1',
      clubId: 'club-1',
      slotName: 'PS5-1',
      status: 'available',
    });

    const service = new SessionsService(
      prisma as never,
      slotsService as never,
      createNotificationsServiceMock() as never,
      createRealtimeServiceMock() as never,
    );
    const result = await service.finishSession('session-1');

    expect(prisma.booking.update).toHaveBeenCalledWith({
      where: { id: 'booking-1' },
      data: {
        status: 'completed',
        endTime: baseSession.endTime,
        totalPrice: baseSession.totalPrice,
      },
    });
    expect(slotsService.recalculateSlotStatus).toHaveBeenCalledWith(
      'slot-1',
      expect.anything(),
    );
    expect(result.status).toBe('completed');
    expect(result.revenueSummary.isRecognized).toBe(true);
    expect(result.revenueSummary.amount).toBe(120000);
  });

  it('throws when session is missing', async () => {
    const prisma = createPrismaMock();
    prisma.session.findUnique.mockResolvedValue(null);

    const service = createService(prisma);

    await expect(service.resumeSession('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
