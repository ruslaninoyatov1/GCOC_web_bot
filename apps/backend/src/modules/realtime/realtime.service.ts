import { Injectable, Logger } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';

@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);

  constructor(private readonly gateway: RealtimeGateway) {}

  emit(event: string, payload: unknown) {
    if (!this.gateway.server) {
      this.logger.warn(`Socket server is not ready yet. Skipping event ${event}`);
      return;
    }

    this.gateway.server.emit(event, payload);
  }

  emitToUser(userId: string, event: string, payload: unknown) {
    if (!this.gateway.server) {
      this.logger.warn(`Socket server is not ready yet. Skipping user event ${event}`);
      return;
    }

    this.gateway.server.to(`user:${userId}`).emit(event, payload);
  }

  emitToRole(role: string, event: string, payload: unknown) {
    if (!this.gateway.server) {
      this.logger.warn(`Socket server is not ready yet. Skipping role event ${event}`);
      return;
    }

    this.gateway.server.to(`role:${role}`).emit(event, payload);
  }

  emitSlotStatusUpdated(payload: unknown) {
    this.emit('slot_status_updated', payload);
    this.emit('slot_updated', payload);
  }

  emitBookingCreated(payload: unknown) {
    this.emit('booking_created', payload);
    this.emit('new_booking', payload);
  }

  emitBookingCancelled(payload: unknown) {
    this.emit('booking_cancelled', payload);
  }

  emitBookingCheckedIn(payload: unknown) {
    this.emit('booking_checked_in', payload);
  }

  emitBookingNoShow(payload: unknown) {
    this.emit('booking_no_show', payload);
  }

  emitSessionStarted(payload: unknown) {
    this.emit('session_started', payload);
  }

  emitSessionFinished(payload: unknown) {
    this.emit('session_finished', payload);
  }

  emitSessionExtended(payload: unknown) {
    this.emit('session_extended', payload);
  }

  emitTimerUpdated(payload: unknown) {
    this.emit('timer_updated', payload);
  }

  emitSnackStockUpdated(payload: unknown) {
    this.emit('snack_stock_updated', payload);
  }

  emitBookingStartsSoon(payload: unknown) {
    this.emit('booking_starts_soon', payload);
  }

  emitUserNotification(userId: string, payload: unknown) {
    this.emitToUser(userId, 'notification_created', payload);
  }
}
