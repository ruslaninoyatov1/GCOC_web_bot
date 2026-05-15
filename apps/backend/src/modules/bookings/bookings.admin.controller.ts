import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminAccessService } from '../../common/services/admin-access.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminCheckInDto } from './dto/admin-check-in.dto';
import { BookingsService } from './bookings.service';

type AdminRequest = {
  user: {
    sub: string;
    role: 'admin' | 'super_admin';
  };
};

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
export class BookingsAdminController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly adminAccessService: AdminAccessService,
  ) {}

  @Get('clubs/:clubId/bookings')
  async getClubBookings(
    @Req() req: AdminRequest,
    @Param('clubId') clubId: string,
    @Query('status') status?: 'confirmed' | 'checked_in' | 'active' | 'completed' | 'cancelled' | 'no_show',
  ) {
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      clubId,
    );
    return this.bookingsService.getAdminClubBookings(clubId, status);
  }

  @Post('bookings/:id/check-in')
  async checkInByBookingId(@Req() req: AdminRequest, @Param('id') bookingId: string) {
    await this.adminAccessService.assertBookingAccess(
      { userId: req.user.sub, role: req.user.role },
      bookingId,
    );
    return this.bookingsService.adminCheckInByBookingId(bookingId);
  }

  @Post('qr/check-in')
  async checkInByQr(@Req() req: AdminRequest, @Body() dto: AdminCheckInDto) {
    const booking = await this.bookingsService.findBookingByQrToken(dto.qrToken);
    await this.adminAccessService.assertClubAccess(
      { userId: req.user.sub, role: req.user.role },
      booking.clubId,
    );
    return this.bookingsService.adminCheckIn(dto.qrToken);
  }

  @Post('bookings/:id/cancel')
  async cancelBooking(@Req() req: AdminRequest, @Param('id') bookingId: string) {
    await this.adminAccessService.assertBookingAccess(
      { userId: req.user.sub, role: req.user.role },
      bookingId,
    );
    return this.bookingsService.cancelBooking(
      { userId: '', role: 'admin' },
      bookingId,
    );
  }

  @Post('bookings/:id/no-show')
  async markNoShow(@Req() req: AdminRequest, @Param('id') bookingId: string) {
    await this.adminAccessService.assertBookingAccess(
      { userId: req.user.sub, role: req.user.role },
      bookingId,
    );
    return this.bookingsService.adminMarkNoShow(bookingId);
  }
}
