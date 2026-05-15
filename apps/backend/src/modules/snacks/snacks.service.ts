import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { CreateSnackDto } from './dto/create-snack.dto';
import { UpdateSnackDto } from './dto/update-snack.dto';

type PrismaTx = PrismaClient | Prisma.TransactionClient;

@Injectable()
export class SnacksService {
  private readonly lowStockThreshold = 5;

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtimeService: RealtimeService,
  ) {}

  getPublicSnacks(clubId: string) {
    return this.prisma.snack.findMany({
      where: {
        clubId,
        isActive: true,
      },
      include: {
        variants: true,
      },
      orderBy: [{ stockQuantity: 'asc' }, { name: 'asc' }],
    });
  }

  async createSnack(clubId: string, dto: CreateSnackDto) {
    const snack = await this.prisma.snack.create({
      data: {
        clubId,
        name: dto.name,
        description: dto.description,
        price: new Decimal(dto.price),
        imageUrl: dto.imageUrl,
        stockQuantity: dto.stockQuantity,
        isActive: dto.isActive ?? true,
        variants: dto.variants ? {
          create: dto.variants.map(v => ({
            name: v.name,
            price: new Decimal(v.price),
            stockQuantity: v.stockQuantity
          }))
        } : undefined
      },
      include: {
        variants: true
      }
    });

    await this.broadcastStockState(clubId);
    return snack;
  }

  async updateSnack(id: string, dto: UpdateSnackDto) {
    await this.ensureSnack(id);

    const snack = await this.prisma.snack.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.price !== undefined ? { price: new Decimal(dto.price) } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.stockQuantity !== undefined ? { stockQuantity: dto.stockQuantity } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    await this.broadcastStockState(snack.clubId);
    return snack;
  }

  async deleteSnack(id: string) {
    const snack = await this.ensureSnack(id);

    // Delete variants first (though cascade should handle it if set up, let's be safe)
    await this.prisma.snackVariant.deleteMany({
      where: { snackId: id }
    });

    await this.prisma.snack.delete({
      where: { id },
    });

    await this.broadcastStockState(snack.clubId);
    return { success: true };
  }

  async decrementStockForBooking(
    tx: PrismaTx,
    clubId: string,
    items: Array<{ snackId: string; variantId?: string; quantity: number }>,
  ) {
    if (!items.length) {
      return;
    }

    for (const item of items) {
      if (item.variantId) {
        await tx.snackVariant.update({
          where: { id: item.variantId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      } else {
        await tx.snack.update({
          where: { id: item.snackId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }
    }

    await this.broadcastStockState(clubId, tx);
  }

  async restoreStockForBooking(
    tx: PrismaTx,
    clubId: string,
    items: Array<{ snackId: string; variantId?: string | null; quantity: number }>,
  ) {
    if (!items.length) {
      return;
    }

    for (const item of items) {
      if (item.variantId) {
        await tx.snackVariant.update({
          where: { id: item.variantId },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      } else {
        await tx.snack.update({
          where: { id: item.snackId },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      }
    }

    await this.broadcastStockState(clubId, tx);
  }

  async getLowStockSnacks(clubId: string, tx?: PrismaTx) {
    const prisma = tx ?? this.prisma;

    return prisma.snack.findMany({
      where: {
        clubId,
        isActive: true,
        stockQuantity: {
          lte: this.lowStockThreshold,
        },
      },
      orderBy: [{ stockQuantity: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        stockQuantity: true,
      },
    });
  }

  private async broadcastStockState(clubId: string, tx?: PrismaTx) {
    const lowStockItems = await this.getLowStockSnacks(clubId, tx);

    this.realtimeService.emitSnackStockUpdated({
      clubId,
      lowStockItems,
      hasLowStock: lowStockItems.length > 0,
    });
  }

  private async ensureSnack(id: string) {
    const snack = await this.prisma.snack.findUnique({
      where: { id },
    });

    if (!snack) {
      throw new NotFoundException('Snack not found');
    }

    return snack;
  }
}
