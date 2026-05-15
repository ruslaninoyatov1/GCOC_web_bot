import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ClubsModule } from '../clubs/clubs.module';
import { SlotsAdminController } from './slots.admin.controller';
import { SlotsController } from './slots.controller';
import { SlotsService } from './slots.service';

@Module({
  imports: [AuthModule, ClubsModule],
  controllers: [SlotsController, SlotsAdminController],
  providers: [SlotsService],
  exports: [SlotsService],
})
export class SlotsModule {}
