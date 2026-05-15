import { Controller, Get, Param } from '@nestjs/common';
import { SlotsService } from './slots.service';

@Controller('clubs/:clubId/slots')
export class SlotsController {
  constructor(private readonly slotsService: SlotsService) {}

  @Get()
  getClubSlots(@Param('clubId') clubId: string) {
    return this.slotsService.getClubSlots(clubId);
  }

  @Get('live')
  getLiveClubSlots(@Param('clubId') clubId: string) {
    return this.slotsService.getLiveClubSlots(clubId);
  }
}
