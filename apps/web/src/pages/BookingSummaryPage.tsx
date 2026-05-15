import { useMutation, useQuery } from '@tanstack/react-query';
import { startTransition, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBooking, getSnacks } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function BookingSummaryPage() {
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const draft = useAppStore((state) => state.bookingDraft);
  const resetBookingDraft = useAppStore((state) => state.resetBookingDraft);
  const setNotice = useAppStore((state) => state.setNotice);

  const snacksQuery = useQuery({
    queryKey: ['summary-snacks', draft.clubId],
    queryFn: () => getSnacks(draft.clubId),
    enabled: Boolean(draft.clubId),
  });

  // Build selected items from both top-level snacks and variants
  const selectedItems = useMemo(() => {
    const items: Array<{
      id: string;
      label: string;
      price: number;
      quantity: number;
      snackId: string;
      variantId?: string;
    }> = [];

    for (const snack of snacksQuery.data ?? []) {
      if (snack.variants && snack.variants.length > 0) {
        // Variant-based snack
        for (const v of snack.variants) {
          const qty = draft.snacks[v.id] ?? 0;
          if (qty > 0) {
            items.push({
              id: v.id,
              label: `${snack.name} (${v.name})`,
              price: Number(v.price),
              quantity: qty,
              snackId: snack.id,
              variantId: v.id,
            });
          }
        }
      } else {
        // Simple snack
        const qty = draft.snacks[snack.id] ?? 0;
        if (qty > 0) {
          items.push({
            id: snack.id,
            label: snack.name,
            price: Number(snack.price),
            quantity: qty,
            snackId: snack.id,
          });
        }
      }
    }
    return items;
  }, [draft.snacks, snacksQuery.data]);

  const sessionPrice = useMemo(() => {
    if (!draft.slot) return 0;
    const base = Number(draft.slot.pricePerHour);
    const extra = Number(draft.slot.pricePerPersonPerHour || 0);
    const people = draft.joystickCount || 1;

    if (draft.slot.pricingType === 'daily') {
      return base; // fixed daily price
    }
    
    const hourlyRate = base + (extra * Math.max(0, people - 1));
    return hourlyRate * (draft.durationMinutes / 60);
  }, [draft.durationMinutes, draft.slot, draft.joystickCount]);

  const snackPrice = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = sessionPrice + snackPrice;

  const bookingMutation = useMutation({
    mutationFn: async () => {
      if (!token || !draft.slot) throw new Error('Bron qilish ma\'lumotlari to\'liq emas');
      const bookingDate = new Date(`${draft.date}T${draft.time}:00`);
      if (Number.isNaN(bookingDate.getTime())) throw new Error("Sana yoki vaqt noto'g'ri tanlangan");
      // Allow 2 minute grace period for the time check
      if (bookingDate.getTime() < Date.now() - 120_000) throw new Error("Bron vaqti hozirgi vaqtdan keyin bo'lishi kerak");
      const startTime = bookingDate.toISOString();
      return createBooking({
        clubId: draft.clubId,
        slotId: draft.slot.id,
        startTime,
        durationMinutes: draft.durationMinutes,
        joystickCount: draft.joystickCount,
        snacks: selectedItems.map((item) => ({
          snackId: item.snackId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      }, token);
    },
    onSuccess: (booking) => {
      startTransition(() => {
        resetBookingDraft();
        setNotice({ message: 'Bron muvaffaqiyatli yaratildi!', tone: 'success' });
        navigate(`/booking/qr/${booking.id}`);
      });
    },
    onError: (e: any) => {
      setNotice({ message: e.message ?? 'Bron qilishda xatolik yuz berdi.', tone: 'danger' });
    },
  });

  if (!draft.slot) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-6 text-center">
        <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] shadow-[0_0_50px_rgba(139,92,246,0.1)]">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        </div>
        <h2 className="text-[28px] font-normal text-white mb-2">Savat bo'sh</h2>
        <p className="text-[#9CA3AF] mb-10 max-w-[260px]">Bron qilish uchun avval joy va vaqtni tanlang.</p>
        <button onClick={() => navigate('/booking/slots')} className="h-[64px] px-10 rounded-[22px] bg-[#7C3AED] text-white font-normal shadow-[0_0_35px_rgba(124,58,237,0.35)] active:scale-95 transition-all">
          Joy tanlashga qaytish
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-6 border-b border-white/5">
        <p className="eyebrow">Checkout</p>
        <h1 className="text-[34px] font-normal tracking-tight text-white">Tasdiqlash</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9CA3AF]">Bron tafsilotlarini tekshiring va tasdiqlang.</p>
      </header>

      <section className="surface-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[18px] font-normal text-white">Bron tafsilotlari</h2>
          <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center text-[18px]">📄</div>
        </div>

        <div className="space-y-4">
          {[
            { label: 'Filial', value: draft.clubName, icon: '🏢' },
            { label: 'O\'yin zonasi', value: draft.slot.name, icon: '🎮' },
            { 
              label: 'Tarif', 
              value: draft.slot.pricingType === 'daily' ? '🌟 Kunlik (Day Pass)' : '⏱️ Soatbay', 
              icon: '💳' 
            },
            { label: 'Sana / Vaqt', value: `${draft.date} · ${draft.time}`, icon: '📅' },
            ...(draft.slot.pricingType === 'hourly' ? [{ label: 'Davomiylik', value: `${draft.durationMinutes} daqiqa`, icon: '⏱️' }] : []),
            { label: 'Uskunalar', value: `${draft.joystickCount} ta joystik`, icon: '🕹️' },
          ].map((item) => (
            <div key={item.label} className="flex justify-between items-center py-4 border-b border-white/[0.02]">
              <div className="flex items-center gap-3">
                 <span className="text-[16px] opacity-60">{item.icon}</span>
                 <span className="text-[14px] text-[#6B7280]">{item.label}</span>
              </div>
              <strong className="text-[15px] text-white font-normal">{item.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-card p-6">
        <h2 className="text-[18px] font-normal text-white mb-6">To'lov hisobi</h2>
        
        <div className="space-y-4 mb-10">
          <div className="flex justify-between items-center">
            <span className="text-[14px] text-[#9CA3AF]">
              {draft.slot.pricingType === 'daily' ? 'Kunlik tarif' : 'Xizmat narxi'}
            </span>
            <strong className="text-[16px] text-white">{sessionPrice.toLocaleString()} <span className="text-[11px] opacity-40">uzs</span></strong>
          </div>
          
          {selectedItems.length > 0 && (
            <div className="space-y-3 pt-6 mt-2 border-t border-white/5">
              <p className="text-[10px] font-normal uppercase tracking-widest text-[#6B7280]">Tanlangan snacklar</p>
              {selectedItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-[14px] text-white/80">{item.label} <span className="text-[11px] text-[var(--purple-bright)]">x{item.quantity}</span></span>
                  <strong className="text-[14px] text-white/80">{(item.price * item.quantity).toLocaleString()} <span className="text-[11px] opacity-40">uzs</span></strong>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center pt-8 border-t border-[var(--purple)]/30">
            <span className="text-[22px] font-normal text-white">Jami</span>
            <div className="text-right">
               <strong className="block text-[32px] font-normal text-[var(--orange)] leading-none shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                 {total.toLocaleString()}
               </strong>
               <span className="text-[11px] font-normal text-[var(--orange)] opacity-60 uppercase tracking-widest">O'zbek so'mi</span>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-white/5 p-5 border border-white/5">
             <div className="flex justify-between items-center mb-2">
                <span className="text-[13px] text-[#9CA3AF]">Avans to'lovi (50%)</span>
                <strong className="text-[15px] text-[var(--purple-bright)]">{(total * 0.5).toLocaleString()} GC</strong>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-[13px] text-[#9CA3AF]">Klubda to'lanadi</span>
                <strong className="text-[15px] text-white">{(total * 0.5).toLocaleString()} uzs</strong>
             </div>
          </div>
        </div>

        {bookingMutation.isError && (
          <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex items-center gap-3">
            <span className="text-red-500">⚠️</span>
            <p className="text-[13px] font-normal text-red-500">
              {bookingMutation.error instanceof Error ? bookingMutation.error.message : 'Xatolik yuz berdi.'}
            </p>
          </div>
        )}

        <button
          type="button"
          disabled={bookingMutation.isPending}
          onClick={() => bookingMutation.mutate()}
          className="h-[68px] w-full rounded-[24px] bg-[#7C3AED] text-[18px] font-normal text-white shadow-[0_0_40px_rgba(124,58,237,0.45)] transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {bookingMutation.isPending ? 'Kutilmoqda...' : 'Tasdiqlash va QR kod olish'}
        </button>
        
        <p className="mt-8 text-center text-[11px] leading-relaxed text-[#6B7280] px-4">
          "Tasdiqlash" tugmasini bosish orqali siz tizim qoidalari va ommaviy ofertaga rozilik bildirasiz.
        </p>
      </section>
    </div>
  );
}


