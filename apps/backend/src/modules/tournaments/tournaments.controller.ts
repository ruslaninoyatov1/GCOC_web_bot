import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { TournamentsService } from './tournaments.service';
import { CreateTournamentDto, UpdateTournamentStatusDto } from './dto/tournament.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Get('club/:clubId')
  getClubTournaments(@Param('clubId') clubId: string) {
    return this.tournamentsService.getClubTournaments(clubId);
  }

  @Get(':id')
  getTournamentDetails(@Param('id') id: string) {
    return this.tournamentsService.getTournamentDetails(id);
  }

  @Post('admin/:clubId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  createTournament(
    @Param('clubId') clubId: string,
    @Body() dto: CreateTournamentDto
  ) {
    return this.tournamentsService.createTournament(clubId, dto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTournamentStatusDto
  ) {
    return this.tournamentsService.updateTournamentStatus(id, dto);
  }

  @Post(':id/register')
  register(@Param('id') id: string, @Body('userId') userId: string) {
    return this.tournamentsService.registerParticipant(id, userId);
  }
}
