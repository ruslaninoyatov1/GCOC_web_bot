import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { ClubsService } from '../clubs/clubs.service';
import { CreateSlotDto } from './dto/create-slot.dto';
import { UpdateSlotDto } from './dto/update-slot.dto';

type SlotStatusValue = 'available' | 'reserved' | 'active' | 'maintenance' | 'closed';
type SlotTypeValue = 'ps4' | 'ps5' | 'pc' | 'vip';
type PricingTypeValue = 'hourly' | 'daily';
type PrismaTx = PrismaClient | Prisma.TransactionClient;

@Injectable()
export class SlotsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clubsService: ClubsService,
  ) {}

  async getClubSlots(clubId: string) {
    await this.clubsService.getClubById(clubId);

    return this.prisma.slot.findMany({
      where: { clubId },
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
    });
  }

  async getLiveClubSlots(clubId: string) {
    await this.clubsService.getClubById(clubId);

    return this.prisma.slot.findMany({
      where: {
        clubId,
        status: {
          in: ['available', 'reserved', 'active'],
        },
      },
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
    });
  }

  async createSlot(clubId: string, dto: CreateSlotDto) {
    await this.clubsService.getClubById(clubId);

    return this.prisma.slot.create({
      data: {
        clubId,
        name: dto.name,
        type: dto.type as SlotTypeValue,
        pricingType: (dto.pricingType as PricingTypeValue) ?? 'hourly',
        pricePerHour: new Decimal(dto.pricePerHour),
        pricePerPersonPerHour: new Decimal(dto.pricePerPersonPerHour ?? 0),
        maxPlayers: dto.maxPlayers,
        joystickCount: dto.joystickCount,
        status: (dto.status as SlotStatusValue | undefined) ?? 'available',
        description: dto.description,
      },
    });
  }

  async updateSlot(slotId: string, dto: UpdateSlotDto) {
    await this.assertSlotExists(slotId);

    return this.prisma.slot.update({
      where: { id: slotId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.type !== undefined ? { type: dto.type as SlotTypeValue } : {}),
        ...(dto.pricingType !== undefined ? { pricingType: dto.pricingType as PricingTypeValue } : {}),
        ...(dto.pricePerHour !== undefined
          ? { pricePerHour: new Decimal(dto.pricePerHour) }
          : {}),
        ...(dto.pricePerPersonPerHour !== undefined
          ? { pricePerPersonPerHour: new Decimal(dto.pricePerPersonPerHour) }
          : {}),
        ...(dto.maxPlayers !== undefined ? { maxPlayers: dto.maxPlayers } : {}),
        ...(dto.joystickCount !== undefined ? { joystickCount: dto.joystickCount } : {}),
        ...(dto.status !== undefined ? { status: dto.status as SlotStatusValue } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
      },
    });
  }

  async updateSlotStatus(slotId: string, status: SlotStatusValue) {
    await this.assertSlotExists(slotId);

    return this.prisma.slot.update({
      where: { id: slotId },
      data: { status },
    });
  }

  async deleteSlot(slotId: string) {
    await this.assertSlotExists(slotId);

    await this.prisma.slot.delete({
      where: { id: slotId },
    });

    return { success: true };
  }

  async recalculateSlotStatus(slotId: string, tx?: PrismaTx) {
    const prisma = tx ?? this.prisma;

    const slot = await prisma.slot.findUnique({
      where: { id: slotId },
      select: {
        id: true,
        clubId: true,
        name: true,
        status: true,
      },
    });

    if (!slot) {
      throw new NotFoundException('Slot not found');
    }

    if (slot.status === 'maintenance' || slot.status === 'closed') {
      return {
        slotId: slot.id,
        clubId: slot.clubId,
        slotName: slot.name,
        status: slot.status,
      };
    }

    const activeBooking = await prisma.booking.findFirst({
      where: {
        slotId,
        status: {
          in: ['checked_in', 'active'],
        },
      },
      select: { id: true },
    });

    let nextStatus: SlotStatusValue = 'available';

    if (activeBooking) {
      nextStatus = 'active';
    } else {
      const reservedBooking = await prisma.booking.findFirst({
        where: {
          slotId,
          status: 'confirmed',
          endTime: {
            gt: new Date(),
          },
        },
        select: { id: true },
      });

      nextStatus = reservedBooking ? 'reserved' : 'available';
    }

    if (nextStatus !== slot.status) {
      await prisma.slot.update({
        where: { id: slotId },
        data: { status: nextStatus },
      });
    }

    return {
      slotId: slot.id,
      clubId: slot.clubId,
      slotName: slot.name,
      status: nextStatus,
    };
  }

  private async assertSlotExists(slotId: string) {
    const slot = await this.prisma.slot.findUnique({
      where: { id: slotId },
      select: { id: true },
    });

    if (!slot) {
      throw new NotFoundException('Slot not found');
    }
  }
}
