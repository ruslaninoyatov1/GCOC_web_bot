import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ClubsAdminController } from './clubs.admin.controller';
import { ClubsController } from './clubs.controller';
import { ClubsService } from './clubs.service';

@Module({
  imports: [AuthModule],
  controllers: [ClubsController, ClubsAdminController],
  providers: [ClubsService],
  exports: [ClubsService],
})
export class ClubsModule {}
