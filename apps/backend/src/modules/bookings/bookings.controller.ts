import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

type AuthRequest = {
  user: {
    sub: string;
    role: 'user' | 'admin' | 'super_admin';
  };
};

@Controller()
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('bookings')
  createBooking(@Req() req: AuthRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(
      {
        userId: req.user.sub,
        role: req.user.role,
      },
      dto,
    );
  }

  @Get('my/bookings')
  getMyBookings(@Req() req: AuthRequest) {
    return this.bookingsService.getMyBookings(req.user.sub);
  }

  @Get('bookings/:id')
  getBookingById(@Req() req: AuthRequest, @Param('id') bookingId: string) {
    return this.bookingsService.getBookingById(
      {
        userId: req.user.sub,
        role: req.user.role,
      },
      bookingId,
    );
  }

  @Post('bookings/:id/cancel')
  cancelBooking(@Req() req: AuthRequest, @Param('id') bookingId: string) {
    return this.bookingsService.cancelBooking(
      {
        userId: req.user.sub,
        role: req.user.role,
      },
      bookingId,
    );
  }

  @Get('bookings/:id/qr')
  getBookingQr(@Req() req: AuthRequest, @Param('id') bookingId: string) {
    return this.bookingsService.getBookingQr(
      {
        userId: req.user.sub,
        role: req.user.role,
      },
      bookingId,
    );
  }
}
