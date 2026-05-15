import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateSnackDto } from './dto/create-snack.dto';
import { UpdateSnackDto } from './dto/update-snack.dto';
import { SnacksService } from './snacks.service';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller()
export class SnacksController {
  constructor(
    private readonly snacksService: SnacksService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Get('clubs/:clubId/snacks')
  getClubSnacks(@Param('clubId') clubId: string) {
    return this.snacksService.getPublicSnacks(clubId);
  }

  @Post('admin/clubs/:clubId/snacks')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  async createSnack(@Req() req: AdminRequest, @Param('clubId') clubId: string, @Body() dto: CreateSnackDto) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.snacksService.createSnack(clubId, dto);
  }

  @Patch('admin/snacks/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  async updateSnack(@Req() req: AdminRequest, @Param('id') id: string, @Body() dto: UpdateSnackDto) {
    await this.adminAccessService.assertSnackAccess(
      { userId: req.user.sub, role: req.user.role },
      id,
    );
    return this.snacksService.updateSnack(id, dto);
  }

  @Delete('admin/snacks/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  async deleteSnack(@Req() req: AdminRequest, @Param('id') id: string) {
    await this.adminAccessService.assertSnackAccess(
      { userId: req.user.sub, role: req.user.role },
      id,
    );
    return this.snacksService.deleteSnack(id);
  }
}
