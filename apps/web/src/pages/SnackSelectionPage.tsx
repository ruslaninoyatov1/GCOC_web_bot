import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { SnackCard } from '../components/cards/SnackCard';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { getClubs, getSnacks } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function SnackSelectionPage() {
  const navigate = useNavigate();
  const draft = useAppStore((state) => state.bookingDraft);
  const setSnackQuantity = useAppStore((state) => state.setSnackQuantity);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'snack-page'],
    queryFn: getClubs,
  });

  const effectiveClubId = draft.clubId || clubsQuery.data?.[0]?.id;

  const snacksQuery = useQuery({
    queryKey: ['snacks', effectiveClubId],
    queryFn: () => getSnacks(effectiveClubId!),
    enabled: Boolean(effectiveClubId),
  });

  const snacks = snacksQuery.data ?? [];

  const total = useMemo(() => {
    let sum = 0;
    snacks.forEach((snack) => {
      if (snack.variants && snack.variants.length > 0) {
        snack.variants.forEach((v) => {
          sum += Number(v.price) * (draft.snacks[v.id] ?? 0);
        });
      } else {
        sum += Number(snack.price) * (draft.snacks[snack.id] ?? 0);
      }
    });
    return sum;
  }, [draft.snacks, snacks]);

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-2">
        <p className="eyebrow text-[9px] uppercase tracking-[0.2em] opacity-50">Qo'shimcha xizmatlar</p>
        <h1 className="text-[24px] font-normal tracking-tight text-white leading-tight">Snacklar tanlash</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-[#9CA3AF] font-normal">
          O'yin davomida ichimlik va gazaklarni qo'shing. Bu bosqich ixtiyoriy.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">Tanlangan joy</span>
          <strong className="block  text-[14px] font-normal text-white">{draft.slot?.name ?? 'Slot...'}</strong>
        </div>
        <div className="rounded-[24px] border border-white/5 bg-[#121620]/60 p-4">
          <span className="block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5">Savat summasi</span>
          <strong className="block text-[14px] font-normal text-[var(--orange)]">{total.toLocaleString()} <span className="text-[9px] opacity-60">uzs</span></strong>
        </div>
      </section>

      <section className="space-y-4">
        {snacksQuery.isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <SkeletonBlock key={i} className="h-28 w-full rounded-[24px]" />)}
          </div>
        ) : snacks.length ? (
          <div className="space-y-4">
            {snacks.map((snack) => (
              <SnackCard
                key={snack.id}
                snack={snack}
                quantities={draft.snacks}
                onChange={setSnackQuantity}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] opacity-30">
               <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
             </div>
             <h3 className="text-[16px] font-normal text-white mb-2">Snacklar topilmadi</h3>
             <p className="text-[12px] text-[#6B7280]">Hozircha ushbu klubda snacklar mavjud emas.</p>
          </div>
        )}
      </section>

      <div className="fixed bottom-[104px] left-0 right-0 z-40 px-6">
        <button
          onClick={() => navigate('/booking/summary')}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-[18px] bg-[#7C3AED] text-[13px] font-normal uppercase tracking-widest text-white shadow-xl active:scale-[0.98] transition-all"
        >
          <span>{total > 0 ? `Tasdiqlash (${total.toLocaleString()})` : "O'tkazib yuborish"}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    </div>
  );
}


