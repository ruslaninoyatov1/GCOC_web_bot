import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ExtendSessionDto } from './dto/extend-session.dto';
import { SessionsService } from './sessions.service';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
export class SessionsController {
  constructor(
    private readonly sessionsService: SessionsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Post('bookings/:id/start-session')
  async startSession(@Req() req: AdminRequest, @Param('id') bookingId: string) {
    await this.adminAccessService.assertBookingAccess(
      { userId: req.user.sub, role: req.user.role },
      bookingId,
    );
    return this.sessionsService.startSession(bookingId);
  }

  @Post('sessions/:id/pause')
  async pauseSession(@Req() req: AdminRequest, @Param('id') sessionId: string) {
    await this.adminAccessService.assertSessionAccess(
      { userId: req.user.sub, role: req.user.role },
      sessionId,
    );
    return this.sessionsService.pauseSession(sessionId);
  }

  @Post('sessions/:id/resume')
  async resumeSession(@Req() req: AdminRequest, @Param('id') sessionId: string) {
    await this.adminAccessService.assertSessionAccess(
      { userId: req.user.sub, role: req.user.role },
      sessionId,
    );
    return this.sessionsService.resumeSession(sessionId);
  }

  @Post('sessions/:id/extend')
  async extendSession(
    @Req() req: AdminRequest,
    @Param('id') sessionId: string,
    @Body() dto: ExtendSessionDto,
  ) {
    await this.adminAccessService.assertSessionAccess(
      { userId: req.user.sub, role: req.user.role },
      sessionId,
    );
    return this.sessionsService.extendSession(sessionId, dto.minutes);
  }

  @Post('sessions/:id/finish')
  async finishSession(@Req() req: AdminRequest, @Param('id') sessionId: string) {
    await this.adminAccessService.assertSessionAccess(
      { userId: req.user.sub, role: req.user.role },
      sessionId,
    );
    return this.sessionsService.finishSession(sessionId);
  }

  @Get('clubs/:clubId/sessions/active')
  async getActiveSessions(@Req() req: AdminRequest, @Param('clubId') clubId: string) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.sessionsService.getActiveSessions(clubId);
  }
}
