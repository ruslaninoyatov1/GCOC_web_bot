import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
        const items = [];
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
            }
            else {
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
        if (!draft.slot)
            return 0;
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
            if (!token || !draft.slot)
                throw new Error('Bron qilish ma\'lumotlari to\'liq emas');
            const bookingDate = new Date(`${draft.date}T${draft.time}:00`);
            if (Number.isNaN(bookingDate.getTime()))
                throw new Error("Sana yoki vaqt noto'g'ri tanlangan");
            // Allow 2 minute grace period for the time check
            if (bookingDate.getTime() < Date.now() - 120_000)
                throw new Error("Bron vaqti hozirgi vaqtdan keyin bo'lishi kerak");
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
        onError: (e) => {
            setNotice({ message: e.message ?? 'Bron qilishda xatolik yuz berdi.', tone: 'danger' });
        },
    });
    if (!draft.slot) {
        return (_jsxs("div", { className: "flex flex-col items-center justify-center py-32 px-6 text-center", children: [_jsx("div", { className: "mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] shadow-[0_0_50px_rgba(139,92,246,0.1)]", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("circle", { cx: "8", cy: "21", r: "1" }), _jsx("circle", { cx: "19", cy: "21", r: "1" }), _jsx("path", { d: "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" })] }) }), _jsx("h2", { className: "text-[28px] font-normal text-white mb-2", children: "Savat bo'sh" }), _jsx("p", { className: "text-[#9CA3AF] mb-10 max-w-[260px]", children: "Bron qilish uchun avval joy va vaqtni tanlang." }), _jsx("button", { onClick: () => navigate('/booking/slots'), className: "h-[64px] px-10 rounded-[22px] bg-[#7C3AED] text-white font-normal shadow-[0_0_35px_rgba(124,58,237,0.35)] active:scale-95 transition-all", children: "Joy tanlashga qaytish" })] }));
    }
    return (_jsxs("div", { className: "flex flex-col gap-6 px-4 pb-40", children: [_jsxs("header", { className: "py-6 border-b border-white/5", children: [_jsx("p", { className: "eyebrow", children: "Checkout" }), _jsx("h1", { className: "text-[34px] font-normal tracking-tight text-white", children: "Tasdiqlash" }), _jsx("p", { className: "mt-2 text-[15px] leading-relaxed text-[#9CA3AF]", children: "Bron tafsilotlarini tekshiring va tasdiqlang." })] }), _jsxs("section", { className: "surface-card p-6", children: [_jsxs("div", { className: "mb-6 flex items-center justify-between", children: [_jsx("h2", { className: "text-[18px] font-normal text-white", children: "Bron tafsilotlari" }), _jsx("div", { className: "h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center text-[18px]", children: "\uD83D\uDCC4" })] }), _jsx("div", { className: "space-y-4", children: [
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
                        ].map((item) => (_jsxs("div", { className: "flex justify-between items-center py-4 border-b border-white/[0.02]", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-[16px] opacity-60", children: item.icon }), _jsx("span", { className: "text-[14px] text-[#6B7280]", children: item.label })] }), _jsx("strong", { className: "text-[15px] text-white font-normal", children: item.value })] }, item.label))) })] }), _jsxs("section", { className: "surface-card p-6", children: [_jsx("h2", { className: "text-[18px] font-normal text-white mb-6", children: "To'lov hisobi" }), _jsxs("div", { className: "space-y-4 mb-10", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-[14px] text-[#9CA3AF]", children: draft.slot.pricingType === 'daily' ? 'Kunlik tarif' : 'Xizmat narxi' }), _jsxs("strong", { className: "text-[16px] text-white", children: [sessionPrice.toLocaleString(), " ", _jsx("span", { className: "text-[11px] opacity-40", children: "uzs" })] })] }), selectedItems.length > 0 && (_jsxs("div", { className: "space-y-3 pt-6 mt-2 border-t border-white/5", children: [_jsx("p", { className: "text-[10px] font-normal uppercase tracking-widest text-[#6B7280]", children: "Tanlangan snacklar" }), selectedItems.map((item) => (_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("span", { className: "text-[14px] text-white/80", children: [item.label, " ", _jsxs("span", { className: "text-[11px] text-[var(--purple-bright)]", children: ["x", item.quantity] })] }), _jsxs("strong", { className: "text-[14px] text-white/80", children: [(item.price * item.quantity).toLocaleString(), " ", _jsx("span", { className: "text-[11px] opacity-40", children: "uzs" })] })] }, item.id)))] })), _jsxs("div", { className: "flex justify-between items-center pt-8 border-t border-[var(--purple)]/30", children: [_jsx("span", { className: "text-[22px] font-normal text-white", children: "Jami" }), _jsxs("div", { className: "text-right", children: [_jsx("strong", { className: "block text-[32px] font-normal text-[var(--orange)] leading-none shadow-[0_0_30px_rgba(245,158,11,0.2)]", children: total.toLocaleString() }), _jsx("span", { className: "text-[11px] font-normal text-[var(--orange)] opacity-60 uppercase tracking-widest", children: "O'zbek so'mi" })] })] }), _jsxs("div", { className: "mt-8 rounded-2xl bg-white/5 p-5 border border-white/5", children: [_jsxs("div", { className: "flex justify-between items-center mb-2", children: [_jsx("span", { className: "text-[13px] text-[#9CA3AF]", children: "Avans to'lovi (50%)" }), _jsxs("strong", { className: "text-[15px] text-[var(--purple-bright)]", children: [(total * 0.5).toLocaleString(), " GC"] })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-[13px] text-[#9CA3AF]", children: "Klubda to'lanadi" }), _jsxs("strong", { className: "text-[15px] text-white", children: [(total * 0.5).toLocaleString(), " uzs"] })] })] })] }), bookingMutation.isError && (_jsxs("div", { className: "mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex items-center gap-3", children: [_jsx("span", { className: "text-red-500", children: "\u26A0\uFE0F" }), _jsx("p", { className: "text-[13px] font-normal text-red-500", children: bookingMutation.error instanceof Error ? bookingMutation.error.message : 'Xatolik yuz berdi.' })] })), _jsx("button", { type: "button", disabled: bookingMutation.isPending, onClick: () => bookingMutation.mutate(), className: "h-[68px] w-full rounded-[24px] bg-[#7C3AED] text-[18px] font-normal text-white shadow-[0_0_40px_rgba(124,58,237,0.45)] transition-all active:scale-[0.98] disabled:opacity-50", children: bookingMutation.isPending ? 'Kutilmoqda...' : 'Tasdiqlash va QR kod olish' }), _jsx("p", { className: "mt-8 text-center text-[11px] leading-relaxed text-[#6B7280] px-4", children: "\"Tasdiqlash\" tugmasini bosish orqali siz tizim qoidalari va ommaviy ofertaga rozilik bildirasiz." })] })] }));
}
