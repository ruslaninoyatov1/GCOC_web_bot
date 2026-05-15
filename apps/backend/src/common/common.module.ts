import { Global, Module } from '@nestjs/common';
import { AdminAccessService } from './services/admin-access.service';

@Global()
@Module({
  providers: [AdminAccessService],
  exports: [AdminAccessService],
})
export class CommonModule {}
