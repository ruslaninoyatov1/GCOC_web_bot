import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StatisticsService } from './statistics.service';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller('admin/clubs/:clubId/stats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
export class StatisticsController {
  constructor(
    private readonly statisticsService: StatisticsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Get('today')
  async getToday(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.statisticsService.getTodayStats(clubId);
  }

  @Get('weekly')
  async getWeekly(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.statisticsService.getWeeklyStats(clubId);
  }

  @Get('monthly')
  async getMonthly(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.statisticsService.getMonthlyStats(clubId);
  }

  @Get('slots')
  async getSlotStats(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.statisticsService.getSlotUsageStats(clubId);
  }

  @Get('snacks')
  async getSnackStats(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.statisticsService.getSnackSalesStats(clubId);
  }
}
