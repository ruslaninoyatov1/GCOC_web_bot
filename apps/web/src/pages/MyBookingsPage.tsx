import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getMyBookings } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { BookingCard } from '../components/cards/BookingCard';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { EmptyState } from '../components/shared/EmptyState';

export function MyBookingsPage() {
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'cancelled'>('active');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['my-bookings', token],
    queryFn: () => getMyBookings(token!),
    enabled: Boolean(token),
  });

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'active') return b.status === 'confirmed' || b.status === 'checked_in' || b.status === 'active';
    if (activeTab === 'completed') return b.status === 'completed';
    return b.status === 'cancelled' || b.status === 'no_show';
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 px-4 py-8">
        <SkeletonBlock className="h-32 w-full rounded-[28px]" />
        <SkeletonBlock className="h-32 w-full rounded-[28px]" />
        <SkeletonBlock className="h-32 w-full rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-6 border-b border-white/5">
        <p className="eyebrow">Mening bronlarim</p>
        <h1 className="text-[34px] font-normal tracking-tight text-white">Bronlash tarixi</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9CA3AF]">
          Barcha bronlaringiz va ularning holatini shu yerdan kuzatishingiz mumkin.
        </p>
      </header>

      <div className="flex gap-2 p-1 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-md">
        {(['active', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 h-11 rounded-xl text-[13px] font-normal uppercase tracking-wider transition-all ${
              activeTab === tab 
                ? 'bg-[var(--purple)] text-white shadow-lg' 
                : 'text-[#6B7280] hover:text-white hover:bg-white/5'
            }`}
          >
            {tab === 'active' ? 'Faol' : tab === 'completed' ? 'Yakunlangan' : 'Bekor qilingan'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))
        ) : (
          <EmptyState 
            title="Hozircha bronlar yo'q" 
            description={
              activeTab === 'active' 
                ? "Sizda hali faol bronlar mavjud emas. Yangi bron yaratish uchun bosh sahifaga o'ting."
                : "Ushbu bo'limda ma'lumot topilmadi."
            }
          />
        )}
      </div>

      {activeTab === 'active' && filteredBookings.length === 0 && (
        <button
          onClick={() => navigate('/')}
          className="h-16 w-full rounded-[22px] bg-white/5 border border-white/10 text-[15px] font-normal text-white transition-all active:scale-[0.98]"
        >
          Yangi bron yaratish
        </button>
      )}
    </div>
  );
}
