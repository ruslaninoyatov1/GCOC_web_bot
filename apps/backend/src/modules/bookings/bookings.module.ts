import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ClubsModule } from '../clubs/clubs.module';
import { SnacksModule } from '../snacks/snacks.module';
import { SlotsModule } from '../slots/slots.module';
import { BookingsAdminController } from './bookings.admin.controller';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [AuthModule, ClubsModule, SlotsModule, SnacksModule],
  controllers: [BookingsController, BookingsAdminController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
