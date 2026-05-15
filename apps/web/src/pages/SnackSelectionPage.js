import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
        queryFn: () => getSnacks(effectiveClubId),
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
            }
            else {
                sum += Number(snack.price) * (draft.snacks[snack.id] ?? 0);
            }
        });
        return sum;
    }, [draft.snacks, snacks]);
    return (_jsxs("div", { className: "flex flex-col gap-6 px-4 pb-40", children: [_jsxs("header", { className: "py-2", children: [_jsx("p", { className: "eyebrow text-[9px] uppercase tracking-[0.2em] opacity-50", children: "Qo'shimcha xizmatlar" }), _jsx("h1", { className: "text-[24px] font-normal tracking-tight text-white leading-tight", children: "Snacklar tanlash" }), _jsx("p", { className: "mt-1 text-[12px] leading-relaxed text-[#9CA3AF] font-normal", children: "O'yin davomida ichimlik va gazaklarni qo'shing. Bu bosqich ixtiyoriy." })] }), _jsxs("section", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "rounded-[24px] border border-white/5 bg-[#121620]/60 p-4", children: [_jsx("span", { className: "block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5", children: "Tanlangan joy" }), _jsx("strong", { className: "block  text-[14px] font-normal text-white", children: draft.slot?.name ?? 'Slot...' })] }), _jsxs("div", { className: "rounded-[24px] border border-white/5 bg-[#121620]/60 p-4", children: [_jsx("span", { className: "block text-[8px] font-normal uppercase tracking-widest text-[#6B7280] mb-1.5", children: "Savat summasi" }), _jsxs("strong", { className: "block text-[14px] font-normal text-[var(--orange)]", children: [total.toLocaleString(), " ", _jsx("span", { className: "text-[9px] opacity-60", children: "uzs" })] })] })] }), _jsx("section", { className: "space-y-4", children: snacksQuery.isLoading ? (_jsx("div", { className: "space-y-4", children: [1, 2, 3].map(i => _jsx(SkeletonBlock, { className: "h-28 w-full rounded-[24px]" }, i)) })) : snacks.length ? (_jsx("div", { className: "space-y-4", children: snacks.map((snack) => (_jsx(SnackCard, { snack: snack, quantities: draft.snacks, onChange: setSnackQuantity }, snack.id))) })) : (_jsxs("div", { className: "flex flex-col items-center justify-center py-20 text-center", children: [_jsx("div", { className: "mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] opacity-30", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "28", height: "28", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" }), _jsx("path", { d: "M3 6h18" }), _jsx("path", { d: "M16 10a4 4 0 0 1-8 0" })] }) }), _jsx("h3", { className: "text-[16px] font-normal text-white mb-2", children: "Snacklar topilmadi" }), _jsx("p", { className: "text-[12px] text-[#6B7280]", children: "Hozircha ushbu klubda snacklar mavjud emas." })] })) }), _jsx("div", { className: "fixed bottom-[104px] left-0 right-0 z-40 px-6", children: _jsxs("button", { onClick: () => navigate('/booking/summary'), className: "flex h-14 w-full items-center justify-center gap-3 rounded-[18px] bg-[#7C3AED] text-[13px] font-normal uppercase tracking-widest text-white shadow-xl active:scale-[0.98] transition-all", children: [_jsx("span", { children: total > 0 ? `Tasdiqlash (${total.toLocaleString()})` : "O'tkazib yuborish" }), _jsxs("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }), _jsx("polyline", { points: "12 5 19 12 12 19" })] })] }) })] }));
}
