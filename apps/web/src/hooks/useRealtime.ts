import { useEffectEvent } from 'react';
import { useEffect } from 'react';
import { socket } from '../lib/socket';
import { AppNotification } from '../types/domain';
import { useAppStore } from '../store/app-store';

export function useRealtime() {
  const token = useAppStore((state) => state.token);
  const updateRealtimeSlot = useAppStore((state) => state.updateRealtimeSlot);
  const setNotice = useAppStore((state) => state.setNotice);
  const pushNotification = useAppStore((state) => state.pushNotification);

  const onSlotUpdated = useEffectEvent((payload: {
    slotId: string;
    clubId: string;
    status: string;
  }) => {
    updateRealtimeSlot(payload.clubId, payload.slotId, payload.status);
  });

  const onBookingCreated = useEffectEvent(() => {
    setNotice({ message: 'New booking synced from realtime.', tone: 'info' });
  });

  const onReminder = useEffectEvent((payload: { slotName: string; startTime: string }) => {
    setNotice({
      message: `${payload.slotName} starts at ${new Date(payload.startTime).toLocaleTimeString()}.`,
      tone: 'warning',
    });
  });

  const onNotificationCreated = useEffectEvent((payload: AppNotification) => {
    pushNotification(payload);
    setNotice({
      message: payload.title,
      tone: payload.type === 'announcement' ? 'success' : 'info',
    });
  });

  useEffect(() => {
    if (!token) {
      socket.disconnect();
      return;
    }

    socket.auth = { token };
    socket.connect();
    socket.on('slot_status_updated', onSlotUpdated);
    socket.on('booking_created', onBookingCreated);
    socket.on('booking_starts_soon', onReminder);
    socket.on('notification_created', onNotificationCreated);

    return () => {
      socket.off('slot_status_updated', onSlotUpdated);
      socket.off('booking_created', onBookingCreated);
      socket.off('booking_starts_soon', onReminder);
      socket.off('notification_created', onNotificationCreated);
      socket.disconnect();
    };
  }, [onBookingCreated, onNotificationCreated, onReminder, onSlotUpdated, token]);
}
