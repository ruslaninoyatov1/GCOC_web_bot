import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateRatingDto } from './dto/create-rating.dto';
import { RatingsService } from './ratings.service';

@Controller()
export class RatingsController {
  constructor(
    private readonly ratingsService: RatingsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Post('ratings')
  @UseGuards(JwtAuthGuard)
  createRating(
    @Req() req: { user: { sub: string } },
    @Body() dto: CreateRatingDto,
  ) {
    return this.ratingsService.createRating(req.user.sub, dto);
  }

  @Get('clubs/:clubId/ratings')
  getClubRatings(@Param('clubId') clubId: string) {
    return this.ratingsService.getClubRatings(clubId);
  }

  @Get('admin/clubs/:clubId/ratings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  async getAdminClubRatings(
    @Req() req: { user: { sub: string; role: 'admin' | 'super_admin' } },
    @Param('clubId') clubId: string,
  ) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.ratingsService.getAdminClubRatings(clubId);
  }
}
