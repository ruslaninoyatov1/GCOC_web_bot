import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SnacksController } from './snacks.controller';
import { SnacksService } from './snacks.service';

@Module({
  imports: [AuthModule],
  controllers: [SnacksController],
  providers: [SnacksService],
  exports: [SnacksService],
})
export class SnacksModule {}
