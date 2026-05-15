const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const REQUEST_TIMEOUT_MS = 8_000;
async function request(path, init, token) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let response;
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
    }
    catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new Error('Request timeout');
        }
        throw error;
    }
    finally {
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
        }
        catch {
            try {
                const text = await response.text();
                if (text.trim())
                    errorMessage = text;
            }
            catch { /* keep default */ }
        }
        throw new Error(errorMessage);
    }
    return response.json();
}
export function authenticateTelegram(payload) {
    return request('/auth/telegram', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}
export function login(payload) {
    return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}
export function getProfile(token) {
    return request('/auth/me', undefined, token);
}
export function getClubs() {
    return request('/clubs');
}
export function getClub(id) {
    return request(`/clubs/${id}`);
}
export function updateClub(id, payload, token) {
    return request(`/admin/clubs/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    }, token);
}
export function getPublicAnnouncements() {
    return request('/announcements/public');
}
export function getClubSlots(clubId) {
    return request(`/clubs/${clubId}/slots`);
}
export function getLiveSlots(clubId) {
    return request(`/clubs/${clubId}/slots/live`);
}
export function getSnacks(clubId) {
    return request(`/clubs/${clubId}/snacks`);
}
export function createAdminSlot(clubId, payload, token) {
    return request(`/admin/clubs/${clubId}/slots`, {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function updateAdminSlot(slotId, payload, token) {
    return request(`/admin/slots/${slotId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    }, token);
}
export function updateAdminSlotStatus(slotId, status, token) {
    return request(`/admin/slots/${slotId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    }, token);
}
export function deleteAdminSlot(slotId, token) {
    return request(`/admin/slots/${slotId}`, { method: 'DELETE' }, token);
}
export function createAdminSnack(clubId, payload, token) {
    return request(`/admin/clubs/${clubId}/snacks`, {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function updateAdminSnack(snackId, payload, token) {
    return request(`/admin/snacks/${snackId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    }, token);
}
export function deleteAdminSnack(snackId, token) {
    return request(`/admin/snacks/${snackId}`, {
        method: 'DELETE',
    }, token);
}
export function getTodayStats(clubId, token) {
    return request(`/admin/clubs/${clubId}/stats/today`, undefined, token);
}
export function getWeeklyStats(clubId, token) {
    return request(`/admin/clubs/${clubId}/stats/weekly`, undefined, token);
}
export function getMonthlyStats(clubId, token) {
    return request(`/admin/clubs/${clubId}/stats/monthly`, undefined, token);
}
export function getSlotStats(clubId, token) {
    return request(`/admin/clubs/${clubId}/stats/slots`, undefined, token);
}
export function getSnackStats(clubId, token) {
    return request(`/admin/clubs/${clubId}/stats/snacks`, undefined, token);
}
export function createBooking(payload, token) {
    return request('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function getMyBookings(token) {
    return request('/my/bookings', undefined, token);
}
export function getBookingQr(bookingId, token) {
    return request(`/bookings/${bookingId}/qr`, undefined, token);
}
export function getAdminBookings(clubId, token, status) {
    const query = status && status !== 'all' ? `?status=${status}` : '';
    return request(`/admin/clubs/${clubId}/bookings${query}`, undefined, token);
}
export function adminCheckInByBookingId(bookingId, token) {
    return request(`/admin/bookings/${bookingId}/check-in`, { method: 'POST' }, token);
}
export function adminCheckInByQr(qrToken, token) {
    return request('/admin/qr/check-in', {
        method: 'POST',
        body: JSON.stringify({ qrToken }),
    }, token);
}
export function adminCancelBooking(bookingId, token) {
    return request(`/admin/bookings/${bookingId}/cancel`, { method: 'POST' }, token);
}
export function adminMarkNoShow(bookingId, token) {
    return request(`/admin/bookings/${bookingId}/no-show`, { method: 'POST' }, token);
}
export function startSessionFromBooking(bookingId, token) {
    return request(`/admin/bookings/${bookingId}/start-session`, { method: 'POST' }, token);
}
export function getActiveSessions(clubId, token) {
    return request(`/admin/clubs/${clubId}/sessions/active`, undefined, token);
}
export function pauseSession(sessionId, token) {
    return request(`/admin/sessions/${sessionId}/pause`, { method: 'POST' }, token);
}
export function resumeSession(sessionId, token) {
    return request(`/admin/sessions/${sessionId}/resume`, { method: 'POST' }, token);
}
export function extendSession(sessionId, minutes, token) {
    return request(`/admin/sessions/${sessionId}/extend`, {
        method: 'POST',
        body: JSON.stringify({ minutes }),
    }, token);
}
export function finishSession(sessionId, token) {
    return request(`/admin/sessions/${sessionId}/finish`, { method: 'POST' }, token);
}
export function createRating(payload, token) {
    return request('/ratings', {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function getClubRatings(clubId) {
    return request(`/clubs/${clubId}/ratings`);
}
export function getAdminClubRatings(clubId, token) {
    return request(`/admin/clubs/${clubId}/ratings`, undefined, token);
}
export function getAdminAnnouncements(token) {
    return request('/admin/announcements', undefined, token);
}
export function createAdminAnnouncement(payload, token) {
    return request('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function getMyNotifications(token) {
    return request('/my/notifications', undefined, token);
}
export function markNotificationAsRead(notificationId, token) {
    return request(`/my/notifications/${notificationId}/read`, { method: 'POST' }, token);
}
export function markAllNotificationsAsRead(token) {
    return request('/my/notifications/read-all', { method: 'POST' }, token);
}
export function deleteAccount(token) {
    return request('/auth/delete-account', {
        method: 'POST',
    }, token);
}
// Tournament APIs
export function getClubTournaments(clubId) {
    return request(`/tournaments/club/${clubId}`);
}
export function getTournamentDetails(id) {
    return request(`/tournaments/${id}`);
}
export function createAdminTournament(clubId, payload, token) {
    return request(`/tournaments/admin/${clubId}`, {
        method: 'POST',
        body: JSON.stringify(payload),
    }, token);
}
export function updateTournamentStatus(id, status, token) {
    return request(`/tournaments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    }, token);
}
export function registerTournamentParticipant(id, userId, token) {
    return request(`/tournaments/${id}/register`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
    }, token);
}
export function getUsers(token) {
    return request('/users', {}, token);
}
export function topUpUserBalance(userId, amount, description, token) {
    return request(`/users/${userId}/top-up`, {
        method: 'POST',
        body: JSON.stringify({ amount, description }),
    }, token);
}
export function deleteUser(userId, token) {
    return request(`/users/${userId}`, { method: 'DELETE' }, token);
}
