import { useQuery } from '@tanstack/react-query';
import { Link, Navigate } from 'react-router-dom';
import { getMyBookings } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function QrHubPage() {
  const token = useAppStore((state) => state.token);

  const bookingsQuery = useQuery({
    queryKey: ['qr-hub-bookings', token],
    queryFn: () => getMyBookings(token!),
    enabled: Boolean(token),
  });

  const nextBooking = (bookingsQuery.data ?? []).find((booking) =>
    ['confirmed', 'checked_in', 'active'].includes(booking.status),
  );

  if (nextBooking) {
    return <Navigate to={`/booking/qr/${nextBooking.id}`} replace />;
  }

  return (
    <div className="flex flex-col gap-5 pb-24">
      <section className="surface-card p-6 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full border border-[rgba(255,255,255,0.06)] bg-[#11141C] text-[#A855F7]">
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h6v6H4z" />
            <path d="M14 4h6v6h-6z" />
            <path d="M4 14h6v6H4z" />
            <path d="M15 15h1v1h-1z" />
            <path d="M19 15h1v1h-1z" />
            <path d="M15 19h1v1h-1z" />
            <path d="M17 17h3v3h-3z" />
          </svg>
        </div>

        <h1 className="mb-2 text-[24px] font-normal text-white">Faol QR topilmadi</h1>
        <p className="mx-auto mb-6 max-w-[17rem] font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]">
          QR ko'rish uchun avval bron yarating yoki mavjud bronlaringizni oching.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            to="/booking/slots"
            className="inline-flex h-[52px] items-center justify-center rounded-[18px] bg-[#7C3AED] px-5 text-[15px] font-normal text-white shadow-[0_0_22px_rgba(124,58,237,0.24)]"
          >
            Yangi bron qilish
          </Link>
          <Link
            to="/bookings"
            className="inline-flex h-[52px] items-center justify-center rounded-[18px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] px-5 text-[15px] font-normal text-white"
          >
            Bronlarimni ochish
          </Link>
        </div>
      </section>
    </div>
  );
}


