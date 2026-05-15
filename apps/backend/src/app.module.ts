import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommonModule } from './common/common.module';
import { PrismaModule } from './prisma/prisma.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { AuthModule } from './modules/auth/auth.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ClubsModule } from './modules/clubs/clubs.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { SlotsModule } from './modules/slots/slots.module';
import { SnacksModule } from './modules/snacks/snacks.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { TournamentsModule } from './modules/tournaments/tournaments.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CommonModule,
    PrismaModule,
    RealtimeModule,
    JobsModule,
    NotificationsModule,
    TelegramModule,
    AnnouncementsModule,
    AuthModule,
    ClubsModule,
    SlotsModule,
    BookingsModule,
    SessionsModule,
    RatingsModule,
    SnacksModule,
    StatisticsModule,
    TournamentsModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
