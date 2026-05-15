import { Global, Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module';
import { SnacksModule } from '../snacks/snacks.module';
import { SlotsModule } from '../slots/slots.module';
import { AutoCancelWorker } from './auto-cancel.worker';
import { QueueService } from './queue.service';
import { ReminderWorker } from './reminder.worker';
import { SessionTimerService } from './session-timer.service';

import { SessionsModule } from '../sessions/sessions.module';

@Global()
@Module({
  imports: [RealtimeModule, SlotsModule, SnacksModule, SessionsModule],
  providers: [
    QueueService,
    AutoCancelWorker,
    ReminderWorker,
    SessionTimerService,
  ],
  exports: [QueueService],
})
export class JobsModule {}
