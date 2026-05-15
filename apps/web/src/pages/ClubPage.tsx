import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/shared/EmptyState';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { getClub, getClubRatings, getLiveSlots } from '../lib/api';
import { useAppStore } from '../store/app-store';

const EMPTY_SLOTS: never[] = [];

export function ClubPage() {
  const { clubId = '' } = useParams();
  const navigate = useNavigate();
  const setBookingSelection = useAppStore((state) => state.setBookingSelection);
  const syncLiveSlots = useAppStore((state) => state.syncLiveSlots);
  const liveSlots = useAppStore((state) => state.liveSlotsByClub[clubId] ?? EMPTY_SLOTS);

  const clubQuery = useQuery({
    queryKey: ['club', clubId],
    queryFn: () => getClub(clubId),
    enabled: Boolean(clubId),
  });

  const slotsQuery = useQuery({
    queryKey: ['club-slots', clubId],
    queryFn: () => getLiveSlots(clubId),
    enabled: Boolean(clubId),
  });

  const ratingsQuery = useQuery({
    queryKey: ['club-ratings', clubId],
    queryFn: () => getClubRatings(clubId),
    enabled: Boolean(clubId),
  });

  useEffect(() => {
    if (slotsQuery.data) {
      syncLiveSlots(clubId, slotsQuery.data);
    }
  }, [clubId, slotsQuery.data, syncLiveSlots]);

  const club = clubQuery.data;
  const availableCount = liveSlots.filter((slot) => slot.status === 'available').length;

  if (clubQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6 px-4 py-8">
        <SkeletonBlock className="h-64 w-full rounded-[32px]" />
        <SkeletonBlock className="h-32 w-full rounded-[24px]" />
        <div className="grid grid-cols-2 gap-4">
          <SkeletonBlock className="h-20 w-full rounded-[20px]" />
          <SkeletonBlock className="h-20 w-full rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-6 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.1)]">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        </div>
        <h2 className="text-[24px] font-normal text-white mb-2">Klub topilmadi</h2>
        <p className="text-[#9CA3AF] mb-8">Ma'lumotlarni yuklashda xatolik yuz berdi.</p>
        <button onClick={() => navigate('/')} className="h-12 px-8 rounded-xl bg-white/5 border border-white/10 text-white font-normal">Bosh sahifaga qaytish</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      {/* Hero Section */}
      <section className="relative mt-4 h-[380px] w-full overflow-hidden rounded-[32px] border border-white/5 shadow-2xl">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000"
          style={{ backgroundImage: 'url(/hero.png)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/40 to-transparent" />
        
        <div className="relative z-10 flex h-full flex-col justify-between p-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--cyan)] opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--cyan)]"></span>
              </span>
              <span className="text-[9px] font-normal uppercase tracking-widest text-[var(--cyan)]">System Online</span>
            </div>
            
            <h1 className="text-[32px] font-normal leading-tight tracking-tight text-white">
              {club.name}
            </h1>
            <p className="max-w-[260px] text-[13px] font-normal leading-relaxed text-white/60">
              {club.description ?? "Toshkentning eng zamonaviy kiber-sport markazi."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Manzil', value: club.address, color: 'var(--purple-bright)', icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> },
              { label: 'Ish Vaqti', value: `${club.openTime}-${club.closeTime}`, color: 'var(--cyan)', icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
              { label: 'Reyting', value: `${Number(ratingsQuery.data?.summary.avgStars ?? club.ratingAvg ?? 0).toFixed(1)}/5`, color: 'var(--orange)', icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
              { label: 'Mavjud', value: `${availableCount} ta joy`, color: '#10B981', icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 12h.01"/><path d="M18 12h.01"/><path d="M12 12h.01"/></svg> }
            ].map((stat, idx) => (
              <div key={idx} className="rounded-2xl border border-white/5 bg-black/40 p-3 backdrop-blur-xl">
                <div className="mb-1.5 flex items-center justify-between opacity-40">
                  <span className="text-[8px] font-normal uppercase tracking-widest text-white">{stat.label}</span>
                  {stat.icon}
                </div>
                <strong className="block text-[11px] font-normal text-white" style={{ color: stat.color }}>{stat.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="rounded-[32px] border border-white/5 bg-[#121620]/40 p-6 backdrop-blur-md">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[20px] font-normal tracking-tight text-white">O'yin zonalari</h2>
          <div className="text-[#6B7280]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12h.01"/><path d="M18 12h.01"/><path d="M12 12h.01"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {['ps4', 'ps5', 'pc', 'vip'].map((type) => {
            const count = liveSlots.filter((slot) => slot.type === type).length;
            const colors = {
              ps4: 'text-blue-400',
              ps5: 'text-white',
              pc: 'text-[var(--cyan)]',
              vip: 'text-[var(--orange)]'
            };
            return (
              <div key={type} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                <div>
                  <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280]">{type}</span>
                  <strong className={`text-[18px] font-normal ${colors[type as keyof typeof colors]}`}>{count} ta</strong>
                </div>
                <div className={`opacity-20 ${colors[type as keyof typeof colors]}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01"/></svg>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            setBookingSelection({ clubId: club.id, clubName: club.name });
            navigate('/booking/slots');
          }}
          className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-[18px] bg-[#7C3AED] text-[15px] font-normal uppercase tracking-widest text-white shadow-lg active:scale-[0.98] transition-all"
        >
          <span>Bron qilish</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </section>

      {/* Price Lists */}
      <div className="grid grid-cols-1 gap-6">
        <article className="rounded-[32px] border border-white/5 bg-[#121620]/40 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-[18px] font-normal text-white">Tariflar</h3>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--cyan)]"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </div>
          <div className="space-y-2">
            {liveSlots.slice(0, 4).map((slot) => (
              <div key={slot.id} className="flex items-center justify-between rounded-xl bg-white/[0.02] p-4 border border-white/[0.03]">
                <span className="text-[14px] font-normal text-white/80">{slot.name}</span>
                <div className="flex items-baseline gap-1">
                  <strong className="text-[15px] font-normal text-[var(--cyan)]">{slot.pricePerHour.toLocaleString()}</strong>
                  <span className="text-[9px] font-normal text-[#6B7280]">uzs/s</span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[32px] border border-white/5 bg-[#121620]/40 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-[18px] font-normal text-white">Menu</h3>
            <Link to="/booking/snacks">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--purple-bright)]"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>
            </Link>
          </div>
          <div className="space-y-2">
            {club.snacks?.length ? (
              club.snacks.slice(0, 4).map((snack) => (
                <div key={snack.id} className="flex items-center justify-between rounded-xl bg-white/[0.02] p-4 border border-white/[0.03]">
                  <span className="text-[14px] font-normal text-white/80">{snack.name}</span>
                  <div className="flex items-baseline gap-1">
                    <strong className="text-[15px] font-normal text-[var(--purple-bright)]">{snack.price.toLocaleString()}</strong>
                    <span className="text-[9px] font-normal text-[#6B7280]">uzs</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-[12px] italic text-[#4B5563]">Menyu bo'sh</p>
            )}
          </div>
        </article>
      </div>

      {/* Ratings */}
      <section className="rounded-[32px] border border-white/5 bg-gradient-to-br from-[#121620]/40 to-[#0B0D13]/40 p-6">
        <h3 className="mb-6 text-[18px] font-normal text-white">Mijozlar fikri</h3>
        <div className="space-y-3">
          {(ratingsQuery.data?.items ?? []).slice(0, 3).map((rating) => (
            <div key={rating.id} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-[12px] font-normal text-white">
                    {rating.user?.firstName?.[0] ?? 'U'}
                  </div>
                  <strong className="text-[13px] text-white/90">{rating.user?.firstName ?? 'Gamer'}</strong>
                </div>
                <div className="flex gap-0.5 text-[var(--orange)]">
                  {Array.from({length: 5}).map((_, i) => (
                    <svg key={i} width="8" height="8" viewBox="0 0 24 24" fill={i < rating.stars ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  ))}
                </div>
              </div>
              {rating.comment && (
                <p className="text-[13px] font-normal leading-relaxed text-white/50 italic">"{rating.comment}"</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


