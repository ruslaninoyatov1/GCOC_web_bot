import { startTransition, useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { SlotCard } from '../components/cards/SlotCard';
import { getClubs, getLiveSlots } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { SlotLiveView } from '../types/domain';

const durationOptions = [30, 60, 120, 180, 240, 300, 360];
const joystickOptions = [1, 2, 3, 4];
const EMPTY_SLOTS: SlotLiveView[] = [];

export function SlotSelectionPage() {
  const navigate = useNavigate();
  const initialClubAppliedRef = useRef(false);
  const draft = useAppStore((state) => state.bookingDraft);
  const setBookingSelection = useAppStore((state) => state.setBookingSelection);
  const syncLiveSlots = useAppStore((state) => state.syncLiveSlots);
  const liveSlots = useAppStore((state) => state.liveSlotsByClub[draft.clubId] ?? EMPTY_SLOTS);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'slot-page'],
    queryFn: getClubs,
  });

  useEffect(() => {
    if (!draft.clubId && clubsQuery.data?.[0] && !initialClubAppliedRef.current) {
      initialClubAppliedRef.current = true;
      setBookingSelection({
        clubId: clubsQuery.data[0].id,
        clubName: clubsQuery.data[0].name,
      });
    }
  }, [clubsQuery.data, draft.clubId, setBookingSelection]);

  const slotsQuery = useQuery({
    queryKey: ['slot-page-live', draft.clubId],
    queryFn: () => getLiveSlots(draft.clubId),
    enabled: Boolean(draft.clubId),
  });

  // Keep selected slot in sync with live updates
  useEffect(() => {
    if (!draft.slot) return;
    const updatedSlot = liveSlots.find((s) => s.id === draft.slot?.id);
    if (!updatedSlot) {
      // Slot no longer available, clear selection
      setBookingSelection({ slot: null });
    } else if (updatedSlot.status !== draft.slot?.status || updatedSlot.joystickCount !== draft.slot?.joystickCount) {
      // Update slot info (status or joystick count changed)
      setBookingSelection({ slot: updatedSlot });
    }
  }, [liveSlots, draft.slot, setBookingSelection]);


  const filteredAvailableSlots = useMemo(
    () =>
      liveSlots.filter(
        (slot) => ['available', 'active', 'reserved'].includes(slot.status)
      ),
    [liveSlots],
  );

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const isToday = draft.date === minDate;
  
  // Add 5 minute buffer to current time for minTime
  const bufferTime = new Date(today.getTime() + 5 * 60_000);
  const minTime = `${String(bufferTime.getHours()).padStart(2, '0')}:${String(bufferTime.getMinutes()).padStart(2, '0')}`;

  const canContinue = Boolean(draft.slot);

  const handleSelectSlot = (slot: SlotLiveView) => {
    startTransition(() => {
      setBookingSelection({ slot });
    });
  };

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-2">
        <p className="eyebrow text-[9px] uppercase tracking-[0.2em] opacity-50">Bron sozlamalari</p>
        <h1 className="text-[24px] font-normal tracking-tight text-white leading-tight">Joy va vaqt tanlash</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-[#9CA3AF] font-normal">
          Joylar jonli yangilanadi. O'zingizga mos vaqtni tanlang.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-normal uppercase tracking-wider text-[#6B7280] ml-1">Sana</label>
            <div className="relative group">
              <input
                type="date"
                min={minDate}
                value={draft.date}
                onChange={(e) => setBookingSelection({ date: e.target.value })}
                className="h-[52px] w-full rounded-[18px] border border-white/10 bg-[#121620] px-4 text-[15px] font-normal text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--purple-bright)] opacity-60">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-normal uppercase tracking-wider text-[#6B7280] ml-1">Vaqt</label>
            <div className="relative group">
              <input
                type="time"
                min={isToday ? minTime : undefined}
                value={draft.time}
                onChange={(e) => setBookingSelection({ time: e.target.value })}
                className="h-[52px] w-full rounded-[18px] border border-white/10 bg-[#121620] px-4 text-[15px] font-normal text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--purple-bright)] opacity-60">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-normal uppercase tracking-wider text-[#6B7280] ml-1">Davomiylik</label>
          <div className="relative group">
            <select
              value={draft.durationMinutes}
              onChange={(e) => setBookingSelection({ durationMinutes: Number(e.target.value) })}
              className="h-[48px] w-full appearance-none rounded-[16px] border border-white/[0.05] bg-[#121620] px-4 text-[14px] font-normal text-white outline-none focus:border-[var(--purple-bright)] transition-all"
            >
              {durationOptions.map((opt) => (
                <option key={opt} value={opt}>{opt >= 60 ? `${opt / 60} soat` : `${opt} daqiqa`}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--purple-bright)] opacity-40">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[18px] font-normal text-white">Mavjud joylar</h2>
          <span className="rounded-xl bg-[var(--purple)]/10 px-3 py-1.5 text-[10px] font-normal text-[var(--purple-bright)] border border-[var(--purple)]/20 uppercase tracking-widest">
            {filteredAvailableSlots.length} ta mavjud
          </span>
        </div>

        {slotsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[140px] rounded-[28px] border border-[rgba(255,255,255,0.03)] bg-[#121620]/60 animate-pulse" />
            ))}
          </div>
        ) : filteredAvailableSlots.length ? (
          <div className="grid grid-cols-1 gap-5">
            {filteredAvailableSlots.map((slot) => (
              <SlotCard
                key={slot.id}
                slot={slot}
                selected={draft.slot?.id === slot.id}
                onSelect={handleSelectSlot}
                joystickCount={draft.joystickCount}
                onJoystickChange={(count) => setBookingSelection({ joystickCount: count })}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[32px] border border-dashed border-[rgba(139,92,246,0.1)] bg-[#121620]/20 py-16 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(139,92,246,0.05)] text-[var(--purple-bright)] opacity-40">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
            </div>
            <h3 className="mb-2 text-[18px] font-normal text-white">Bo'sh joy topilmadi</h3>
            <p className="max-w-[180px] text-[13px] leading-relaxed text-[#6B7280]">
              Vaqt yoki boshqa parametrlarni o'zgartirib ko'ring.
            </p>
          </div>
        )}
      </section>

      <div className={`fixed bottom-[104px] left-0 right-0 z-40 px-6 transition-all duration-700 transform ${canContinue ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0 pointer-events-none'}`}>
        <button
          type="button"
          onClick={() => navigate('/booking/snacks')}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-[18px] bg-[#7C3AED] text-[14px] font-normal uppercase tracking-widest text-white shadow-xl active:scale-[0.98] transition-all"
        >
          <span>Keyingisi</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    </div>
  );
}


