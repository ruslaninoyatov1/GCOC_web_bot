import { create } from 'zustand';
import {
  AppNotification,
  BookingDraft,
  BookingSelection,
  SlotLiveView,
  UserProfile,
} from '../types/domain';

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';

export type NoticePayload = {
  message: string;
  tone?: NoticeTone;
};

type State = {
  token: string | null;
  user: UserProfile | null;
  bootstrapped: boolean;
  notice: NoticePayload | null;
  notifications: AppNotification[];
  bookingDraft: BookingDraft;
  liveSlotsByClub: Record<string, SlotLiveView[]>;
  setToken: (token: string | null) => void;
  setUser: (user: UserProfile | null) => void;
  setBootstrapped: (value: boolean) => void;
  setNotice: (value: NoticePayload | string | null) => void;
  clearNotice: () => void;
  syncNotifications: (notifications: AppNotification[]) => void;
  pushNotification: (notification: AppNotification) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  logout: () => void;
  setBookingSelection: (selection: Partial<BookingSelection>) => void;
  setJoystickCount: (count: number) => void;
  setSnackQuantity: (snackId: string, quantity: number) => void;
  resetBookingDraft: () => void;
  syncLiveSlots: (clubId: string, slots: SlotLiveView[]) => void;
  updateRealtimeSlot: (clubId: string, slotId: string, status: string) => void;
  setAuth: (user: UserProfile, token: string) => void;
};

const now = new Date();
const initialDraft: BookingDraft = {
  clubId: '',
  clubName: '',
  date: now.toISOString().slice(0, 10),
  time: `${String(now.getHours()).padStart(2, '0')}:00`,
  durationMinutes: 60,
  joystickCount: 2,
  slot: null,
  snacks: {},
};

export const useAppStore = create<State>((set) => ({
  token: null,
  user: null,
  bootstrapped: false,
  notice: null,
  notifications: [],
  bookingDraft: initialDraft,
  liveSlotsByClub: {},
  setToken: (token) =>
    set((state) => (state.token === token ? state : { token })),
  setUser: (user) =>
    set((state) => {
      const current = state.user;
      if (
        current?.id === user?.id &&
        current?.telegramId === user?.telegramId &&
        current?.firstName === user?.firstName &&
        current?.lastName === user?.lastName &&
        current?.username === user?.username &&
        current?.avatarUrl === user?.avatarUrl &&
        current?.phone === user?.phone &&
        current?.age === user?.age &&
        current?.role === user?.role &&
        current?.loyaltyPoints === user?.loyaltyPoints &&
        current?.registrationCompleted === user?.registrationCompleted
      ) {
        return state;
      }

      return { user };
    }),
  setBootstrapped: (bootstrapped) =>
    set((state) => (state.bootstrapped === bootstrapped ? state : { bootstrapped })),
  setNotice: (notice) =>
    set((state) => {
      const nextNotice =
        typeof notice === 'string'
          ? {
              message: notice,
              tone: 'info' as const,
            }
          : notice;

      if (
        state.notice?.message === nextNotice?.message &&
        state.notice?.tone === nextNotice?.tone
      ) {
        return state;
      }

      return { notice: nextNotice };
    }),
  clearNotice: () =>
    set((state) => (state.notice === null ? state : { notice: null })),
  syncNotifications: (notifications) =>
    set((state) => {
      const current = JSON.stringify(state.notifications);
      const incoming = JSON.stringify(notifications);
      if (current === incoming) {
        return state;
      }

      return { notifications };
    }),
  pushNotification: (notification) =>
    set((state) => {
      if (state.notifications.some((item) => item.id === notification.id)) {
        return state;
      }

      return {
        notifications: [notification, ...state.notifications],
      };
    }),
  markNotificationRead: (notificationId) =>
    set((state) => ({
      notifications: state.notifications.map((item) =>
        item.id === notificationId
          ? { ...item, isRead: true, readAt: item.readAt ?? new Date().toISOString() }
          : item,
      ),
    })),
  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((item) => ({
        ...item,
        isRead: true,
        readAt: item.readAt ?? new Date().toISOString(),
      })),
    })),
  logout: () =>
    set({
      token: null,
      user: null,
      notice: null,
      notifications: [],
      bookingDraft: initialDraft,
      liveSlotsByClub: {},
      bootstrapped: true,
    }),
  setJoystickCount: (count) =>
    set((state) => {
      if (state.bookingDraft.joystickCount === count) return state;
      return {
        bookingDraft: {
          ...state.bookingDraft,
          joystickCount: count,
        },
      };
    }),
  setBookingSelection: (selection: Partial<BookingSelection>) =>
    set((state) => {
      const nextDraft = {
        ...state.bookingDraft,
        ...selection,
      };

      const currentSlotId = state.bookingDraft.slot?.id ?? null;
      const nextSlotId = nextDraft.slot?.id ?? null;

      const isSameDraft =
        state.bookingDraft.clubId === nextDraft.clubId &&
        state.bookingDraft.clubName === nextDraft.clubName &&
        state.bookingDraft.date === nextDraft.date &&
        state.bookingDraft.time === nextDraft.time &&
        state.bookingDraft.durationMinutes === nextDraft.durationMinutes &&
        state.bookingDraft.joystickCount === nextDraft.joystickCount &&
        currentSlotId === nextSlotId;

      if (isSameDraft) {
        return state;
      }

      return { bookingDraft: nextDraft };
    }),
  setSnackQuantity: (snackId, quantity) =>
    set((state) => {
      if ((state.bookingDraft.snacks[snackId] ?? 0) === quantity) {
        return state;
      }

      return {
        bookingDraft: {
          ...state.bookingDraft,
          snacks: {
            ...state.bookingDraft.snacks,
            [snackId]: quantity,
          },
        },
      };
    }),
  resetBookingDraft: () =>
    set((state) => ({
      bookingDraft: {
        ...initialDraft,
        clubId: state.bookingDraft.clubId,
        clubName: state.bookingDraft.clubName,
      },
    })),
  syncLiveSlots: (clubId, slots) =>
    set((state) => {
      // Cheksiz takrorlanishni oldini olish uchun ma'lumotlarni solishtiramiz
      const current = JSON.stringify(state.liveSlotsByClub[clubId]);
      const incoming = JSON.stringify(slots);
      if (current === incoming) return state;

      return {
        liveSlotsByClub: {
          ...state.liveSlotsByClub,
          [clubId]: slots,
        },
      };
    }),
  updateRealtimeSlot: (clubId, slotId, status) =>
    set((state) => {
      const currentSlots = state.liveSlotsByClub[clubId] ?? [];
      const hasRealChange = currentSlots.some(
        (slot) => slot.id === slotId && slot.status !== status,
      );

      if (!hasRealChange) {
        return state;
      }

      return {
        liveSlotsByClub: {
          ...state.liveSlotsByClub,
          [clubId]: currentSlots.map((slot) =>
            slot.id === slotId ? { ...slot, status: status as SlotLiveView['status'] } : slot,
          ),
        },
      };
    }),
  setAuth: (user, token) => set({ user, token, bootstrapped: true }),
}));
