import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { SessionsService } from '../sessions/sessions.service';

@Injectable()
export class SessionTimerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SessionTimerService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtimeService: RealtimeService,
    private readonly sessionsService: SessionsService,
  ) {}

  onModuleInit() {
    this.timer = setInterval(async () => {
      try {
        const sessions = await this.prisma.session.findMany({
          where: {
            status: {
              in: ['active', 'paused'],
            },
          },
          select: {
            id: true,
            clubId: true,
            slotId: true,
            status: true,
            endTime: true,
          },
        });

        const now = Date.now();

        for (const session of sessions) {
          const remainingMs = Math.max(session.endTime.getTime() - now, 0);
          const isOvertime = remainingMs === 0;

          if (isOvertime && session.status === 'active') {
            try {
              this.logger.log(`Session ${session.id} on slot ${session.slotId} is OVERTIME. Triggering auto-finish.`);
              await this.sessionsService.finishSession(session.id);
              this.logger.log(`Session ${session.id} auto-finished successfully.`);
            } catch (finishError: any) {
              this.logger.error(`Failed to auto-finish session ${session.id}: ${finishError.message}`);
            }
          } else {
            this.realtimeService.emitTimerUpdated({
              sessionId: session.id,
              clubId: session.clubId,
              slotId: session.slotId,
              status: session.status,
              remainingTimeMinutes: Math.ceil(remainingMs / 60_000),
              isOvertime,
            });
          }
        }
      } catch (error) {
        this.logger.error(
          `Failed to broadcast session timers: ${(error as Error).message}`,
        );
      }
    }, 30_000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
