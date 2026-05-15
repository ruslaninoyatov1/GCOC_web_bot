import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateSlotDto } from './dto/create-slot.dto';
import { UpdateSlotStatusDto } from './dto/update-slot-status.dto';
import { UpdateSlotDto } from './dto/update-slot.dto';
import { SlotsService } from './slots.service';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
export class SlotsAdminController {
  constructor(
    private readonly slotsService: SlotsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Post('clubs/:clubId/slots')
  async createSlot(@Req() req: AdminRequest, @Param('clubId') clubId: string, @Body() dto: CreateSlotDto) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.slotsService.createSlot(clubId, dto);
  }

  @Patch('slots/:slotId')
  async updateSlot(@Req() req: AdminRequest, @Param('slotId') slotId: string, @Body() dto: UpdateSlotDto) {
    await this.adminAccessService.assertSlotAccess(
      { userId: req.user.sub, role: req.user.role },
      slotId,
    );
    return this.slotsService.updateSlot(slotId, dto);
  }

  @Patch('slots/:slotId/status')
  async updateSlotStatus(
    @Req() req: AdminRequest,
    @Param('slotId') slotId: string,
    @Body() dto: UpdateSlotStatusDto,
  ) {
    await this.adminAccessService.assertSlotAccess(
      { userId: req.user.sub, role: req.user.role },
      slotId,
    );
    return this.slotsService.updateSlotStatus(slotId, dto.status);
  }

  @Delete('slots/:slotId')
  async deleteSlot(@Req() req: AdminRequest, @Param('slotId') slotId: string) {
    await this.adminAccessService.assertSlotAccess(
      { userId: req.user.sub, role: req.user.role },
      slotId,
    );
    return this.slotsService.deleteSlot(slotId);
  }
}
