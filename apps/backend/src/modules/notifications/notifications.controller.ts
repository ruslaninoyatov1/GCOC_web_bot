import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('my/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getMyNotifications(@Req() req: { user: { sub: string } }) {
    return this.notificationsService.getUserNotifications(req.user.sub);
  }

  @Post('read-all')
  markAllAsRead(@Req() req: { user: { sub: string } }) {
    return this.notificationsService.markAllNotificationsAsRead(req.user.sub);
  }

  @Post(':id/read')
  markAsRead(@Req() req: { user: { sub: string } }, @Param('id') id: string) {
    return this.notificationsService.markNotificationAsRead(req.user.sub, id);
  }
}
