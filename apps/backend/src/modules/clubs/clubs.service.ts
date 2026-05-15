import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';

@Injectable()
export class ClubsService {
  constructor(private readonly prisma: PrismaService) {}

  getClubs() {
    return this.prisma.club.findMany({
      where: { isActive: true },
      include: {
        slots: true,
      },
      orderBy: [{ isVip: 'desc' }, { priorityScore: 'desc' }, { name: 'asc' }],
    });
  }

  getClubById(id: string) {
    return this.prisma.club.findUniqueOrThrow({
      where: { id },
      include: {
        slots: {
          orderBy: { name: 'asc' },
        },
        snacks: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
    });
  }

  createClub(dto: CreateClubDto) {
    return this.prisma.club.create({
      data: {
        name: dto.name,
        description: dto.description,
        address: dto.address,
        latitude: this.toDecimal(dto.latitude),
        longitude: this.toDecimal(dto.longitude),
        phone: dto.phone,
        telegramUsername: dto.telegramUsername,
        telegramChannel: dto.telegramChannel,
        openTime: dto.openTime,
        closeTime: dto.closeTime,
        isActive: dto.isActive ?? true,
        isVip: dto.isVip ?? false,
        priorityScore: dto.priorityScore ?? 0,
      },
    });
  }

  updateClub(id: string, dto: UpdateClubDto) {
    return this.prisma.club.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.address !== undefined ? { address: dto.address } : {}),
        ...(dto.latitude !== undefined ? { latitude: this.toDecimal(dto.latitude) } : {}),
        ...(dto.longitude !== undefined ? { longitude: this.toDecimal(dto.longitude) } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.telegramUsername !== undefined ? { telegramUsername: dto.telegramUsername } : {}),
        ...(dto.telegramChannel !== undefined ? { telegramChannel: dto.telegramChannel } : {}),
        ...(dto.openTime !== undefined ? { openTime: dto.openTime } : {}),
        ...(dto.closeTime !== undefined ? { closeTime: dto.closeTime } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.isVip !== undefined ? { isVip: dto.isVip } : {}),
        ...(dto.priorityScore !== undefined ? { priorityScore: dto.priorityScore } : {}),
      },
    });
  }

  async deleteClub(id: string) {
    await this.prisma.club.delete({
      where: { id },
    });

    return { success: true };
  }

  private toDecimal(value: number | undefined) {
    return value === undefined ? undefined : new Decimal(value);
  }
}
