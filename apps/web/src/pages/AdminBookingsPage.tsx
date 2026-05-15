import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '../components/cards/BookingCard';
import {
  adminCancelBooking,
  adminCheckInByBookingId,
  adminMarkNoShow,
  getAdminBookings,
  getClubs,
  startSessionFromBooking,
} from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Booking } from '../types/domain';

const filters: Array<{ id: Booking['status'] | 'all'; label: string }> = [
  { id: 'all', label: 'Barchasi' },
  { id: 'confirmed', label: 'Tasdiqlangan' },
  { id: 'checked_in', label: 'Kelgan' },
  { id: 'active', label: 'Faol' },
  { id: 'completed', label: 'Tugagan' },
  { id: 'cancelled', label: 'Bekor' },
  { id: 'no_show', label: 'Kelmadi' },
];

export function AdminBookingsPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Booking['status'] | 'all'>('all');

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-bookings'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';

  const bookingsQuery = useQuery({
    queryKey: ['admin-bookings', clubId, filter, token],
    queryFn: () => getAdminBookings(clubId, token!, filter),
    enabled: Boolean(clubId && token),
  });

  const bookingStats = useMemo(() => {
    const items = bookingsQuery.data ?? [];
    return {
      total: items.length,
      queue: items.filter((booking) => ['confirmed', 'checked_in'].includes(booking.status)).length,
      active: items.filter((booking) => booking.status === 'active').length,
      noShow: items.filter((booking) => booking.status === 'no_show').length,
    };
  }, [bookingsQuery.data]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-bookings', clubId] });
    await queryClient.invalidateQueries({ queryKey: ['admin-dashboard-bookings', clubId] });
    await queryClient.invalidateQueries({ queryKey: ['admin-dashboard-sessions', clubId] });
  };

  const checkInMutation = useMutation({
    mutationFn: (bookingId: string) => adminCheckInByBookingId(bookingId, token!),
    onSuccess: async (booking) => {
      setNotice({ message: `${booking.slot.name} bron qabul qilindi.`, tone: 'success' });
      await refresh();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => adminCancelBooking(bookingId, token!),
    onSuccess: async (booking) => {
      setNotice({ message: `${booking.slot.name} bron bekor qilindi.`, tone: 'warning' });
      await refresh();
    },
  });

  const noShowMutation = useMutation({
    mutationFn: (bookingId: string) => adminMarkNoShow(bookingId, token!),
    onSuccess: async (booking) => {
      setNotice({ message: `${booking.slot.name} "kelmadi" deb belgilandi.`, tone: 'danger' });
      await refresh();
    },
  });

  const startSessionMutation = useMutation({
    mutationFn: (bookingId: string) => startSessionFromBooking(bookingId, token!),
    onSuccess: async (session) => {
      setNotice({ message: `${session.slot.name} sessiyasi boshlandi.`, tone: 'success' });
      await refresh();
    },
  });

  return (
    <div className="flex flex-col gap-5 pb-24">
      <section className="surface-card p-5">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Bookings Ops</p>
            <h1 className="section-title">Bronlar boshqaruvi</h1>
            <p className="section-copy">
              Queue, confirmed bookinglar, no-show va session start oqimini bir joydan yuring.
            </p>
          </div>
          <Link
            to="/admin/qr-scanner"
            className="inline-flex h-[52px] items-center justify-center rounded-[18px] bg-[#7C3AED] px-5 text-[14px] font-normal text-white shadow-[0_0_22px_rgba(124,58,237,0.24)]"
          >
            QR scanner ochish
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Jami', value: bookingStats.total, tone: 'text-white' },
            { label: 'Navbat', value: bookingStats.queue, tone: 'text-[#A855F7]' },
            { label: 'Faol', value: bookingStats.active, tone: 'text-[#10B981]' },
            { label: 'Kelmadi', value: bookingStats.noShow, tone: 'text-[#EF4444]' },
          ].map((item) => (
            <div key={item.label} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4">
              <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">
                {item.label}
              </span>
              <strong className={`text-[26px] font-normal ${item.tone}`}>{item.value}</strong>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`rounded-full px-4 py-2 text-[13px] font-normal whitespace-nowrap transition ${
                filter === item.id
                  ? 'bg-[#7C3AED] text-white shadow-[0_0_18px_rgba(124,58,237,0.24)]'
                  : 'border border-[rgba(255,255,255,0.06)] bg-[#11141C] text-[#9CA3AF]'
              }`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {(bookingsQuery.data ?? []).length ? (
        <div className="flex flex-col gap-4">
          {(bookingsQuery.data ?? []).map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              action={
                <div className="flex flex-wrap gap-2">
                  {booking.status === 'confirmed' ? (
                    <button
                      type="button"
                      className="h-[38px] rounded-[12px] bg-[#10B981] px-4 text-[12px] font-normal text-white"
                      onClick={() => checkInMutation.mutate(booking.id)}
                    >
                      Qabul qilish
                    </button>
                  ) : null}
                  {booking.status === 'checked_in' ? (
                    <button
                      type="button"
                      className="h-[38px] rounded-[12px] bg-[#7C3AED] px-4 text-[12px] font-normal text-white"
                      onClick={() => startSessionMutation.mutate(booking.id)}
                    >
                      Boshlash
                    </button>
                  ) : null}
                  {['confirmed', 'checked_in'].includes(booking.status) ? (
                    <button
                      type="button"
                      className="h-[38px] rounded-[12px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] px-4 text-[12px] font-normal text-white"
                      onClick={() => cancelMutation.mutate(booking.id)}
                    >
                      Bekor qilish
                    </button>
                  ) : null}
                  {booking.status === 'confirmed' ? (
                    <button
                      type="button"
                      className="h-[38px] rounded-[12px] bg-[rgba(239,68,68,0.88)] px-4 text-[12px] font-normal text-white"
                      onClick={() => noShowMutation.mutate(booking.id)}
                    >
                      Kelmadi
                    </button>
                  ) : null}
                </div>
              }
            />
          ))}
        </div>
      ) : (
        <div className="surface-card p-8 text-center">
          <h3 className="mb-2 text-[18px] font-normal text-white">Bronlar topilmadi</h3>
          <p className="m-0 font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]">
            Tanlangan filter bo‘yicha bronlar yo‘q.
          </p>
        </div>
      )}
    </div>
  );
}


