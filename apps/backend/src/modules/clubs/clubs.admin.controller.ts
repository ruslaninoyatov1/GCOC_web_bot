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
import { ClubsService } from './clubs.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller('admin/clubs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
export class ClubsAdminController {
  constructor(
    private readonly clubsService: ClubsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Post()
  createClub(@Body() dto: CreateClubDto) {
    return this.clubsService.createClub(dto);
  }

  @Patch(':id')
  async updateClub(@Req() req: AdminRequest, @Param('id') id: string, @Body() dto: UpdateClubDto) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      id,
    );
    return this.clubsService.updateClub(id, dto);
  }

  @Delete(':id')
  async deleteClub(@Req() req: AdminRequest, @Param('id') id: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      id,
    );
    return this.clubsService.deleteClub(id);
  }
}
