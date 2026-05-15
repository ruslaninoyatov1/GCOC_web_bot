import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/shared/EmptyState';
import { getClubs, getMonthlyStats, getSnackStats, getSlotStats, getTodayStats, getWeeklyStats, } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function AdminStatisticsPage() {
    const token = useAppStore((state) => state.token);
    const user = useAppStore((state) => state.user);
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-stats'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';
    const todayQuery = useQuery({
        queryKey: ['stats-today', clubId, token],
        queryFn: () => getTodayStats(clubId, token),
        enabled: Boolean(token && clubId),
    });
    const weeklyQuery = useQuery({
        queryKey: ['stats-weekly', clubId, token],
        queryFn: () => getWeeklyStats(clubId, token),
        enabled: Boolean(token && clubId),
    });
    const monthlyQuery = useQuery({
        queryKey: ['stats-monthly', clubId, token],
        queryFn: () => getMonthlyStats(clubId, token),
        enabled: Boolean(token && clubId),
    });
    const slotQuery = useQuery({
        queryKey: ['stats-slots', clubId, token],
        queryFn: () => getSlotStats(clubId, token),
        enabled: Boolean(token && clubId),
    });
    const snackQuery = useQuery({
        queryKey: ['stats-snacks', clubId, token],
        queryFn: () => getSnackStats(clubId, token),
        enabled: Boolean(token && clubId),
    });
    if (user?.role === 'user') {
        return (_jsx(EmptyState, { title: "Admin only page", description: "Statistics sahifasi faqat admin va super admin uchun ochiladi." }));
    }
    const weeklyMaxRevenue = Math.max(...(weeklyQuery.data?.series.map((item) => item.revenue) ?? [1]));
    const monthlyMaxRevenue = Math.max(...(monthlyQuery.data?.series.map((item) => item.revenue) ?? [1]));
    return (_jsxs("div", { className: "flex flex-col gap-5 pb-24", children: [_jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-5", children: [_jsx("p", { className: "eyebrow", children: "Analytics Deck" }), _jsx("h1", { className: "section-title", children: "Statistika dashboard" }), _jsx("p", { className: "section-copy", children: "Revenue, booking oqimi, slot performance va snack sales bir ko'rishda." })] }), _jsx("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: [
                            {
                                label: 'Bugungi tushum',
                                value: `${(todayQuery.data?.revenue ?? 0).toLocaleString()} so'm`,
                                tone: 'text-[#F59E0B]',
                            },
                            {
                                label: 'Bronlar',
                                value: `${todayQuery.data?.bookingCount ?? 0}`,
                                tone: 'text-white',
                            },
                            {
                                label: 'Tugallangan',
                                value: `${todayQuery.data?.completedBookingCount ?? 0}`,
                                tone: 'text-[#10B981]',
                            },
                            {
                                label: 'Kelmaganlar %',
                                value: `${todayQuery.data?.noShowRate ?? 0}%`,
                                tone: 'text-[#EF4444]',
                            },
                        ].map((item) => (_jsxs("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4", children: [_jsx("span", { className: "mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]", children: item.label }), _jsx("strong", { className: `text-[24px] font-normal ${item.tone}`, children: item.value })] }, item.label))) })] }), _jsxs("section", { className: "grid grid-cols-1 gap-5 xl:grid-cols-2", children: [_jsxs("article", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "7 Kunlik O'zgarish" }), _jsx("h2", { className: "section-title", children: "Haftalik tushum" })] }), _jsx("div", { className: "space-y-4", children: (weeklyQuery.data?.series ?? []).map((item) => (_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center justify-between gap-3", children: [_jsx("span", { className: "text-[14px] font-normal text-white", children: item.label }), _jsxs("strong", { className: "text-[13px] font-normal text-[#F59E0B]", children: [item.revenue.toLocaleString(), " so'm"] })] }), _jsx("div", { className: "h-3 overflow-hidden rounded-full bg-[#11141C]", children: _jsx("div", { className: "h-full rounded-full bg-[linear-gradient(90deg,#A855F7_0%,#7C3AED_100%)]", style: { width: `${(item.revenue / weeklyMaxRevenue) * 100}%` } }) }), _jsxs("p", { className: "mt-2 mb-0 font-['Inter'] text-[12px] leading-6 text-[#9CA3AF]", children: [item.bookings, " bron . ", item.completed, " tugallangan . ", item.noShow, " kelmadi"] })] }, item.label))) })] }), _jsxs("article", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "30 Kunlik O'zgarish" }), _jsx("h2", { className: "section-title", children: "Oylik tushum" })] }), _jsx("div", { className: "space-y-4", children: (monthlyQuery.data?.series ?? []).slice(-10).map((item) => (_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center justify-between gap-3", children: [_jsx("span", { className: "text-[14px] font-normal text-white", children: item.label }), _jsxs("strong", { className: "text-[13px] font-normal text-[#06B6D4]", children: [item.revenue.toLocaleString(), " so'm"] })] }), _jsx("div", { className: "h-3 overflow-hidden rounded-full bg-[#11141C]", children: _jsx("div", { className: "h-full rounded-full bg-[linear-gradient(90deg,#06B6D4_0%,#10B981_100%)]", style: { width: `${(item.revenue / monthlyMaxRevenue) * 100}%` } }) })] }, item.label))) })] })] }), _jsxs("section", { className: "grid grid-cols-1 gap-5 xl:grid-cols-2", children: [_jsxs("article", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "Joylar unumdorligi" }), _jsx("h2", { className: "section-title", children: "Eng faol joylar" })] }), _jsx("div", { className: "space-y-3", children: (slotQuery.data ?? []).slice(0, 6).map((slot) => (_jsx("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-3", children: _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("strong", { className: "block text-[14px] font-normal text-white", children: [slot.slotName, " (", slot.slotType, ")"] }), _jsxs("span", { className: "mt-1 block font-['Inter'] text-[12px] text-[#9CA3AF]", children: [slot.usageCount, " sessiya . ", slot.totalMinutes, " daq"] })] }), _jsxs("strong", { className: "text-[13px] font-normal text-[#A855F7]", children: [slot.revenue.toLocaleString(), " so'm"] })] }) }, slot.slotId))) })] }), _jsxs("article", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "Snacklar unumdorligi" }), _jsx("h2", { className: "section-title", children: "Ko'p sotilgan snacklar" })] }), _jsx("div", { className: "space-y-3", children: (snackQuery.data?.topSnacks ?? []).slice(0, 6).map((snack) => (_jsx("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-3", children: _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsx("strong", { className: "block text-[14px] font-normal text-white", children: snack.snackName }), _jsxs("span", { className: "mt-1 block font-['Inter'] text-[12px] text-[#9CA3AF]", children: [snack.quantity, " ta sotilgan"] })] }), _jsxs("strong", { className: "text-[13px] font-normal text-[#F59E0B]", children: [snack.revenue.toLocaleString(), " so'm"] })] }) }, snack.snackId))) })] })] }), _jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "Ombor nazorati" }), _jsx("h2", { className: "section-title", children: "Kam qolgan mahsulotlar" })] }), (snackQuery.data?.lowStock ?? []).length ? (_jsx("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-2", children: snackQuery.data?.lowStock.map((snack) => (_jsxs("div", { className: "rounded-[18px] border border-[rgba(239,68,68,0.18)] bg-[rgba(239,68,68,0.08)] px-4 py-4", children: [_jsx("strong", { className: "block text-[15px] font-normal text-white", children: snack.name }), _jsxs("span", { className: "mt-2 block text-[13px] font-normal text-[#EF4444]", children: [snack.stockQuantity, " ta qolgan"] })] }, snack.id))) })) : (_jsx(EmptyState, { title: "Hammasi joyida", description: "Kam qolgan mahsulotlar yo'q." }))] })] }));
}
