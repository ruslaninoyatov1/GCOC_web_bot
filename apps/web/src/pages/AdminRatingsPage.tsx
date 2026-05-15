import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/shared/EmptyState';
import { SectionHeader } from '../components/shared/SectionHeader';
import { getAdminClubRatings, getClubs } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminRatingsPage() {
  const token = useAppStore((state) => state.token);
  const user = useAppStore((state) => state.user);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-ratings'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';

  const ratingsQuery = useQuery({
    queryKey: ['admin-ratings', clubId, token],
    queryFn: () => getAdminClubRatings(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  if (user?.role === 'user') {
    return (
      <EmptyState
        title="Admin only page"
        description="Ratings visibility sahifasi admin yoki super admin uchun ochiladi."
      />
    );
  }

  const summary = ratingsQuery.data?.summary;

  return (
    <div className="flex flex-col gap-6 px-4 pb-12">
      <header className="py-2">
        <p className="eyebrow text-[9px] uppercase tracking-[0.2em] opacity-50">Tahlil va fikrlar</p>
        <h1 className="text-[24px] font-normal tracking-tight text-white leading-tight">Mijozlar sharhlari</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-[#9CA3AF] font-normal">
          Xizmat sifatini oshirish uchun mijozlar fikrlari bilan tanishing.
        </p>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">O'rtacha baho</span>
          <strong className="block text-[20px] font-normal text-white">{(summary?.avgStars ?? 0).toFixed(1)} <span className="text-[12px] opacity-40">/ 5</span></strong>
        </div>
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">Sharhlar soni</span>
          <strong className="block text-[20px] font-normal text-white">{summary?.count ?? 0} <span className="text-[12px] opacity-40">ta</span></strong>
        </div>
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">Xizmat sifati</span>
          <strong className="block text-[20px] font-normal text-[var(--cyan)]">{(summary?.avgService ?? 0).toFixed(1)}</strong>
        </div>
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">Tozalik</span>
          <strong className="block text-[20px] font-normal text-[var(--purple-bright)]">{(summary?.avgCleanliness ?? 0).toFixed(1)}</strong>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[18px] font-normal text-white">Barcha fikrlar</h2>
          <span className="text-[11px] font-normal text-[#6B7280] uppercase tracking-widest">Sana bo'yicha</span>
        </div>

        {ratingsQuery.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 w-full rounded-[28px] border border-white/5 bg-[#121620]/40 animate-pulse" />
            ))}
          </div>
        ) : (ratingsQuery.data?.items ?? []).length ? (
          <div className="grid grid-cols-1 gap-4">
            {ratingsQuery.data?.items.map((rating) => (
              <article key={rating.id} className="relative overflow-hidden rounded-[28px] border border-white/[0.04] bg-[#121620]/60 p-5 group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[13px] font-normal text-white">
                        {rating.user?.firstName ?? 'Foydalanuvchi'}
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({length: 5}).map((_, i) => (
                          <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill={i < rating.stars ? "var(--orange)" : "none"} stroke={i < rating.stars ? "var(--orange)" : "rgba(255,255,255,0.2)"} strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] font-normal text-[#6B7280]">
                      {new Date(rating.createdAt).toLocaleString('uz-UZ', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 p-2 rounded-xl bg-black/20 border border-white/[0.02]">
                  <div className="text-center">
                    <span className="block text-[7px] font-normal uppercase tracking-widest text-[#4B5563]">Tozalik</span>
                    <strong className="text-[11px] text-white">{rating.cleanlinessRating}/5</strong>
                  </div>
                  <div className="text-center border-x border-white/5">
                    <span className="block text-[7px] font-normal uppercase tracking-widest text-[#4B5563]">Xizmat</span>
                    <strong className="text-[11px] text-white">{rating.serviceRating}/5</strong>
                  </div>
                  <div className="text-center">
                    <span className="block text-[7px] font-normal uppercase tracking-widest text-[#4B5563]">Jihozlar</span>
                    <strong className="text-[11px] text-white">{rating.deviceRating}/5</strong>
                  </div>
                </div>

                {rating.comment ? (
                  <p className="text-[13px] font-normal leading-relaxed text-white/70 italic">
                    "{rating.comment}"
                  </p>
                ) : (
                  <p className="text-[11px] text-[#4B5563] italic">Izoh qoldirilmagan</p>
                )}
                
                <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[var(--purple)] transition-all duration-500 group-hover:w-full" />
              </article>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-[32px] border border-dashed border-white/5 bg-[#121620]/20">
             <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-[#4B5563]">
               <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
             </div>
             <h3 className="text-[16px] font-normal text-white mb-2">Sharhlar mavjud emas</h3>
             <p className="text-[12px] text-[#6B7280]">Hozircha hech qanday fikr-mulohaza kelib tushmadi.</p>
          </div>
        )}
      </section>
    </div>
  );
}


