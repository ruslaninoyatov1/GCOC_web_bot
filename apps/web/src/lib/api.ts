import {
  AdminSession,
  AuthResponse,
  Booking,
  BookingPayload,
  BookingQr,
  ClubDetail,
  ClubRatingsResponse,
  ClubSummary,
  Rating,
  SlotLiveView,
  Snack,
  UserProfile,
  Announcement,
  AppNotification,
} from '../types/domain';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const REQUEST_TIMEOUT_MS = 8_000;

async function request<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }

  if (!response.ok) {
    let errorMessage = `Request failed: ${response.status}`;
    try {
      const payload = await response.json();
      const message = Array.isArray(payload?.message)
        ? payload.message.join(', ')
        : payload?.message;

      if (typeof message === 'string' && message.trim()) {
        errorMessage = message;
      }
    } catch {
      try {
        const text = await response.text();
        if (text.trim()) errorMessage = text;
      } catch { /* keep default */ }
    }
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

export function authenticateTelegram(payload: {
  initData?: string;
  telegramId: string;
  firstName: string;
  lastName?: string;
  username?: string;
  avatarUrl?: string;
}) {
  return request<AuthResponse>('/auth/telegram', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function login(payload: { username: string; password?: string }) {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getProfile(token: string) {
  return request<UserProfile>('/auth/me', undefined, token);
}

export function getClubs() {
  return request<ClubSummary[]>('/clubs');
}

export function getClub(id: string) {
  return request<ClubDetail>(`/clubs/${id}`);
}

export function updateClub(
  id: string,
  payload: Partial<{
    name: string;
    description: string;
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    telegramUsername: string;
    telegramChannel: string;
    openTime: string;
    closeTime: string;
    isActive: boolean;
    isVip: boolean;
    priorityScore: number;
  }>,
  token: string,
) {
  return request<ClubSummary>(
    `/admin/clubs/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function getPublicAnnouncements() {
  return request<Announcement[]>('/announcements/public');
}

export function getClubSlots(clubId: string) {
  return request<SlotLiveView[]>(`/clubs/${clubId}/slots`);
}

export function getLiveSlots(clubId: string) {
  return request<SlotLiveView[]>(`/clubs/${clubId}/slots/live`);
}

export function getSnacks(clubId: string) {
  return request<Snack[]>(`/clubs/${clubId}/snacks`);
}

export function createAdminSlot(
  clubId: string,
  payload: {
    name: string;
    type: 'ps4' | 'ps5' | 'pc' | 'vip';
    pricingType?: 'hourly' | 'daily';
    pricePerHour: number;
    pricePerPersonPerHour: number;
    maxPlayers: number;
    joystickCount: number;
    status?: SlotLiveView['status'];
    description?: string;
  },
  token: string,
) {
  return request<SlotLiveView>(
    `/admin/clubs/${clubId}/slots`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function updateAdminSlot(
  slotId: string,
  payload: Partial<{
    name: string;
    type: 'ps4' | 'ps5' | 'pc' | 'vip';
    pricingType: 'hourly' | 'daily';
    pricePerHour: number;
    pricePerPersonPerHour: number;
    maxPlayers: number;
    joystickCount: number;
    status: SlotLiveView['status'];
    description?: string;
  }>,
  token: string,
) {
  return request<SlotLiveView>(
    `/admin/slots/${slotId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function updateAdminSlotStatus(
  slotId: string,
  status: SlotLiveView['status'],
  token: string,
) {
  return request<SlotLiveView>(
    `/admin/slots/${slotId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    token,
  );
}

export function deleteAdminSlot(slotId: string, token: string) {
  return request<{ success: boolean }>(
    `/admin/slots/${slotId}`,
    { method: 'DELETE' },
    token,
  );
}

export function createAdminSnack(
  clubId: string,
  payload: {
    name: string;
    description?: string;
    price: number;
    stockQuantity: number;
    isActive?: boolean;
    variants?: Array<{ name: string; price: number; stockQuantity: number }>;
  },
  token: string,
) {
  return request<Snack>(
    `/admin/clubs/${clubId}/snacks`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function updateAdminSnack(
  snackId: string,
  payload: Partial<{
    name: string;
    description?: string;
    price: number;
    stockQuantity: number;
    isActive: boolean;
  }>,
  token: string,
) {
  return request<Snack>(
    `/admin/snacks/${snackId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function deleteAdminSnack(snackId: string, token: string) {
  return request<{ success: boolean }>(
    `/admin/snacks/${snackId}`,
    {
      method: 'DELETE',
    },
    token,
  );
}

export function getTodayStats(clubId: string, token: string) {
  return request<{
    date: string;
    revenue: number;
    bookingCount: number;
    completedBookingCount: number;
    noShowCount: number;
    noShowRate: number;
    activeSessions: number;
    availableSlots: number;
    averageSessionDurationMinutes: number;
    repeatUsers: number;
  }>(`/admin/clubs/${clubId}/stats/today`, undefined, token);
}

export function getWeeklyStats(clubId: string, token: string) {
  return request<{
    range: string;
    series: Array<{
      label: string;
      revenue: number;
      bookings: number;
      completed: number;
      noShow: number;
    }>;
  }>(`/admin/clubs/${clubId}/stats/weekly`, undefined, token);
}

export function getMonthlyStats(clubId: string, token: string) {
  return request<{
    range: string;
    series: Array<{
      label: string;
      revenue: number;
      bookings: number;
      completed: number;
      noShow: number;
    }>;
  }>(`/admin/clubs/${clubId}/stats/monthly`, undefined, token);
}

export function getSlotStats(clubId: string, token: string) {
  return request<
    Array<{
      slotId: string;
      slotName: string;
      slotType: string;
      usageCount: number;
      revenue: number;
      totalMinutes: number;
    }>
  >(`/admin/clubs/${clubId}/stats/slots`, undefined, token);
}

export function getSnackStats(clubId: string, token: string) {
  return request<{
    topSnacks: Array<{
      snackId: string;
      snackName: string;
      quantity: number;
      revenue: number;
    }>;
    lowStock: Array<{
      id: string;
      name: string;
      stockQuantity: number;
    }>;
  }>(`/admin/clubs/${clubId}/stats/snacks`, undefined, token);
}

export function createBooking(payload: BookingPayload, token: string) {
  return request<Booking & { qrData?: string }>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);
}

export function getMyBookings(token: string) {
  return request<Booking[]>('/my/bookings', undefined, token);
}

export function getBookingQr(bookingId: string, token: string) {
  return request<BookingQr>(`/bookings/${bookingId}/qr`, undefined, token);
}

export function getAdminBookings(
  clubId: string,
  token: string,
  status?: Booking['status'] | 'all',
) {
  const query = status && status !== 'all' ? `?status=${status}` : '';
  return request<Booking[]>(`/admin/clubs/${clubId}/bookings${query}`, undefined, token);
}

export function adminCheckInByBookingId(bookingId: string, token: string) {
  return request<Booking>(
    `/admin/bookings/${bookingId}/check-in`,
    { method: 'POST' },
    token,
  );
}

export function adminCheckInByQr(qrToken: string, token: string) {
  return request<Booking>(
    '/admin/qr/check-in',
    {
      method: 'POST',
      body: JSON.stringify({ qrToken }),
    },
    token,
  );
}

export function adminCancelBooking(bookingId: string, token: string) {
  return request<Booking>(
    `/admin/bookings/${bookingId}/cancel`,
    { method: 'POST' },
    token,
  );
}

export function adminMarkNoShow(bookingId: string, token: string) {
  return request<Booking>(
    `/admin/bookings/${bookingId}/no-show`,
    { method: 'POST' },
    token,
  );
}

export function startSessionFromBooking(bookingId: string, token: string) {
  return request<AdminSession>(
    `/admin/bookings/${bookingId}/start-session`,
    { method: 'POST' },
    token,
  );
}

export function getActiveSessions(clubId: string, token: string) {
  return request<AdminSession[]>(
    `/admin/clubs/${clubId}/sessions/active`,
    undefined,
    token,
  );
}

export function pauseSession(sessionId: string, token: string) {
  return request<AdminSession>(
    `/admin/sessions/${sessionId}/pause`,
    { method: 'POST' },
    token,
  );
}

export function resumeSession(sessionId: string, token: string) {
  return request<AdminSession>(
    `/admin/sessions/${sessionId}/resume`,
    { method: 'POST' },
    token,
  );
}

export function extendSession(sessionId: string, minutes: 30 | 60, token: string) {
  return request<AdminSession>(
    `/admin/sessions/${sessionId}/extend`,
    {
      method: 'POST',
      body: JSON.stringify({ minutes }),
    },
    token,
  );
}

export function finishSession(sessionId: string, token: string) {
  return request<AdminSession>(
    `/admin/sessions/${sessionId}/finish`,
    { method: 'POST' },
    token,
  );
}

export function createRating(
  payload: {
    bookingId: string;
    stars: number;
    comment?: string;
    cleanlinessRating: number;
    serviceRating: number;
    deviceRating: number;
  },
  token: string,
) {
  return request<Rating>(
    '/ratings',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function getClubRatings(clubId: string) {
  return request<ClubRatingsResponse>(`/clubs/${clubId}/ratings`);
}

export function getAdminClubRatings(clubId: string, token: string) {
  return request<ClubRatingsResponse>(`/admin/clubs/${clubId}/ratings`, undefined, token);
}

export function getAdminAnnouncements(token: string) {
  return request<Announcement[]>('/admin/announcements', undefined, token);
}

export function createAdminAnnouncement(
  payload: {
    title: string;
    message: string;
    buttonText?: string;
    buttonUrl?: string;
    imageBase64?: string;
    imageFileName?: string;
    imageMimeType?: string;
  },
  token: string,
) {
  return request<Announcement>(
    '/admin/announcements',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function getMyNotifications(token: string) {
  return request<AppNotification[]>('/my/notifications', undefined, token);
}

export function markNotificationAsRead(notificationId: string, token: string) {
  return request<{ success: boolean }>(
    `/my/notifications/${notificationId}/read`,
    { method: 'POST' },
    token,
  );
}

export function markAllNotificationsAsRead(token: string) {
  return request<{ success: boolean; updatedCount: number }>(
    '/my/notifications/read-all',
    { method: 'POST' },
    token,
  );
}

export function deleteAccount(token: string) {
  return request<{ success: boolean }>('/auth/delete-account', {
    method: 'POST',
  }, token);
}

// Tournament APIs
export function getClubTournaments(clubId: string) {
  return request<any[]>(`/tournaments/club/${clubId}`);
}

export function getTournamentDetails(id: string) {
  return request<any>(`/tournaments/${id}`);
}

export function createAdminTournament(
  clubId: string,
  payload: {
    name: string;
    description?: string;
    game: string;
    prizePool: number;
    entryFee: number;
    startDate: string;
    endDate?: string;
    maxParticipants: number;
  },
  token: string,
) {
  return request<any>(
    `/tournaments/admin/${clubId}`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function updateTournamentStatus(
  id: string,
  status: 'upcoming' | 'active' | 'completed' | 'cancelled',
  token: string,
) {
  return request<any>(
    `/tournaments/${id}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    token,
  );
}

export function registerTournamentParticipant(id: string, userId: string, token: string) {
  return request<any>(
    `/tournaments/${id}/register`,
    {
      method: 'POST',
      body: JSON.stringify({ userId }),
    },
    token,
  );
}

export function getUsers(token: string) {
  return request<any[]>('/users', {}, token);
}

export function topUpUserBalance(userId: string, amount: number, description: string, token: string) {
  return request<any>(
    `/users/${userId}/top-up`,
    {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    },
    token,
  );
}

export function deleteUser(userId: string, token: string) {
  return request<{ success: boolean }>(
    `/users/${userId}`,
    { method: 'DELETE' },
    token,
  );
}
