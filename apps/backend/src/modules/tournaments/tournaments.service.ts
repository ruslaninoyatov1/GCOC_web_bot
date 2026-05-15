import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTournamentDto, UpdateTournamentStatusDto } from './dto/tournament.dto';

@Injectable()
export class TournamentsService {
  constructor(private prisma: PrismaService) {}

  async createTournament(clubId: string, dto: CreateTournamentDto) {
    return this.prisma.tournament.create({
      data: {
        clubId,
        name: dto.name,
        description: dto.description,
        game: dto.game,
        prizePool: dto.prizePool,
        entryFee: dto.entryFee,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        maxParticipants: dto.maxParticipants,
      },
    });
  }

  async getClubTournaments(clubId: string) {
    return this.prisma.tournament.findMany({
      where: { clubId },
      include: {
        _count: {
          select: { participants: true }
        }
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async getTournamentDetails(id: string) {
    const tournament = await this.prisma.tournament.findUnique({
      where: { id },
      include: {
        participants: {
          include: {
            user: true
          }
        }
      }
    });
    if (!tournament) throw new NotFoundException('Turnir topilmadi');
    return tournament;
  }

  async updateTournamentStatus(id: string, dto: UpdateTournamentStatusDto) {
    return this.prisma.tournament.update({
      where: { id },
      data: { status: dto.status }
    });
  }

  async registerParticipant(tournamentId: string, userId: string) {
    const tournament = await this.prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { _count: { select: { participants: true } } }
    });

    if (!tournament) throw new NotFoundException('Turnir topilmadi');
    if (tournament._count.participants >= tournament.maxParticipants) {
      throw new Error('Turnirda joy qolmagan');
    }

    return this.prisma.tournamentParticipant.create({
      data: {
        tournamentId,
        userId,
      }
    });
  }
}
