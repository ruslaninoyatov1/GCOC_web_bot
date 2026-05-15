import { Controller, Get, Param } from '@nestjs/common';
import { ClubsService } from './clubs.service';

@Controller('clubs')
export class ClubsController {
  constructor(private readonly clubsService: ClubsService) {}

  @Get()
  getClubs() {
    return this.clubsService.getClubs();
  }

  @Get(':id')
  getClubById(@Param('id') id: string) {
    return this.clubsService.getClubById(id);
  }
}
