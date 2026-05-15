import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'gameclub-os-backend',
      timestamp: new Date().toISOString(),
    };
  }
}
