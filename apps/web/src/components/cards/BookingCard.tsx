import type { ReactNode } from 'react';
import { StatusBadge } from '../shared/StatusBadge';
import { Booking } from '../../types/domain';

type Props = {
  booking: Booking;
  onOpenQr?: (booking: Booking) => void;
  action?: ReactNode;
};

export function BookingCard({ booking, onOpenQr, action }: Props) {
  const startTime = new Date(booking.startTime);
  const formattedDate = startTime.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
  const formattedTime = startTime.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

  return (
    <article className="relative overflow-hidden rounded-[28px] border border-[rgba(255,255,255,0.04)] bg-[#121620]/60 p-6 transition-all duration-300 hover:border-[var(--purple)]/30 group">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-[var(--purple)]/10 blur-[40px] transition-all group-hover:bg-[var(--purple)]/20" />
      
      <div className="relative z-10 flex justify-between items-start mb-6">
        <div className="space-y-1">
          <p className="text-[10px] font-normal uppercase tracking-[0.2em] text-[var(--cyan)] opacity-80">
            {booking.club.name}
          </p>
          <h3 className="text-[22px] font-normal text-white group-hover:text-[var(--purple-bright)] transition-colors">
            {booking.slot.name}
          </h3>
          <p className="text-[11px] font-normal text-[#6B7280] tracking-wider uppercase">
            Bron <span className="text-white/40">#{booking.bookingCode}</span>
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-1 mb-6 rounded-2xl bg-[#0B0D13]/60 p-4 border border-[rgba(255,255,255,0.03)]">
        <div className="space-y-1">
          <span className="block text-[9px] font-normal text-[#6B7280] uppercase tracking-widest">Vaqt</span>
          <strong className="block text-[14px] text-white font-normal">{formattedDate} {formattedTime}</strong>
        </div>
        <div className="space-y-1 border-x border-[rgba(255,255,255,0.05)] px-4">
          <span className="block text-[9px] font-normal text-[#6B7280] uppercase tracking-widest">Davom.</span>
          <strong className="block text-[14px] text-white font-normal">{booking.durationMinutes} daq</strong>
        </div>
        <div className="space-y-1 text-right">
          <span className="block text-[9px] font-normal text-[#6B7280] uppercase tracking-widest">Narx</span>
          <strong className="block text-[14px] text-[var(--orange)] font-normal">{booking.totalPrice.toLocaleString()}</strong>
        </div>
      </div>

      <div className="relative z-10 flex justify-between items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)]" />
            <p className="text-[13px] font-normal text-[#9CA3AF]">
              {booking.snacks.length
                ? `${booking.snacks.length} ta snack`
                : 'Snacksiz'}
            </p>
          </div>
          {booking.rating && (
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] text-[var(--orange)]">★</span>
              <p className="text-[12px] text-white/60 font-normal">{booking.rating.stars}/5 baho</p>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {action}
          {onOpenQr && (
            <button 
              type="button" 
              className="h-[44px] px-6 rounded-xl bg-white/5 border border-white/5 text-white text-[14px] font-normal hover:bg-white/10 hover:border-white/10 transition-all active:scale-95 shadow-inner" 
              onClick={() => onOpenQr(booking)}
            >
              QR Kod
            </button>
          )}
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[var(--purple)] to-[var(--cyan)] transition-all duration-700 group-hover:w-full" />
    </article>
  );
}


