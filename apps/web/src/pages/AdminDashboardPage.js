import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, Clock, Monitor, Calendar, Zap, Settings } from 'lucide-react';
import { getActiveSessions, getAdminBookings, getClubs, getLiveSlots, getSnackStats, getTodayStats, } from '../lib/api';
import { useAppStore } from '../store/app-store';
function StatCard({ label, value, icon: Icon, trend, color, }) {
    const colors = {
        purple: 'text-[var(--purple-bright)] bg-[var(--purple)]/10 border-[var(--purple)]/20',
        cyan: 'text-[var(--cyan)] bg-[var(--cyan)]/10 border-[var(--cyan)]/20',
        green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    };
    return (_jsx("div", { className: "relative overflow-hidden rounded-[24px] border border-white/5 bg-[#0B0D13] p-6 transition-all hover:border-white/10", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[13px] font-normal text-[#6B7280]", children: label }), _jsx("h3", { className: "mt-1 text-[28px] font-normal tracking-tight text-white", children: value }), trend && (_jsxs("div", { className: "mt-4 flex items-center gap-1.5 text-[12px] font-normal text-emerald-400", children: [_jsx("div", { className: "flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10", children: _jsx(TrendingUp, { className: "h-3 w-3" }) }), trend, " ", _jsx("span", { className: "font-normal text-[#4B5563]", children: "o'sish" })] }))] }), _jsx("div", { className: `flex h-12 w-12 items-center justify-center rounded-2xl border ${colors[color]}`, children: _jsx(Icon, { className: "h-6 w-6" }) })] }) }));
}
export function AdminDashboardPage() {
    const token = useAppStore((state) => state.token);
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-dashboard'],
        queryFn: getClubs,
    });
    const club = clubsQuery.data?.[0];
    const clubId = club?.id ?? '';
    const todayQuery = useQuery({
        queryKey: ['admin-dashboard-today', clubId, token],
        queryFn: () => getTodayStats(clubId, token),
        enabled: Boolean(clubId && token),
    });
    const bookingsQuery = useQuery({
        queryKey: ['admin-dashboard-bookings', clubId, token],
        queryFn: () => getAdminBookings(clubId, token),
        enabled: Boolean(clubId && token),
    });
    const sessionsQuery = useQuery({
        queryKey: ['admin-dashboard-sessions', clubId, token],
        queryFn: () => getActiveSessions(clubId, token),
        enabled: Boolean(clubId && token),
    });
    const slotsQuery = useQuery({
        queryKey: ['admin-dashboard-slots', clubId],
        queryFn: () => getLiveSlots(clubId),
        enabled: Boolean(clubId),
    });
    const snacksQuery = useQuery({
        queryKey: ['admin-dashboard-snacks', clubId, token],
        queryFn: () => getSnackStats(clubId, token),
        enabled: Boolean(clubId && token),
    });
    const upcomingBookings = useMemo(() => bookingsQuery.data?.filter((booking) => ['confirmed', 'checked_in'].includes(booking.status)) ?? [], [bookingsQuery.data]);
    const availableSlots = slotsQuery.data?.filter((slot) => slot.status === 'available') ?? [];
    return (_jsxs("div", { className: "mx-auto max-w-[1400px] space-y-8", children: [_jsxs("section", { className: "flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-[28px] font-normal tracking-tight text-white", children: "Salom, Admin \uD83D\uDC4B" }), _jsx("p", { className: "text-[14px] text-[#9CA3AF]", children: "Klubingizning hozirgi holati va statistikasi." })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-white/5 bg-[#0B0D13] px-4 py-2.5 text-[13px] font-normal text-white", children: [_jsx(Calendar, { className: "h-4 w-4 text-[var(--purple-bright)]" }), new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })] }), _jsx("button", { className: "h-10 w-10 items-center justify-center rounded-xl border border-white/5 bg-[#0B0D13] text-white hover:bg-white/5 hidden sm:flex", children: _jsx(Zap, { className: "h-4 w-4" }) })] })] }), _jsxs("section", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4", children: [_jsx(StatCard, { label: "Bugungi tushum", value: `${(todayQuery.data?.revenue ?? 0).toLocaleString()} so'm`, icon: TrendingUp, trend: "+12.5%", color: "orange" }), _jsx(StatCard, { label: "Faol o'yinchilar", value: `${sessionsQuery.data?.length ?? 0} kishi`, icon: Users, color: "green" }), _jsx(StatCard, { label: "O'rtacha vaqt", value: `${todayQuery.data?.averageSessionDurationMinutes ?? 0} min`, icon: Clock, color: "purple" }), _jsx(StatCard, { label: "Bo'sh zonalar", value: `${availableSlots.length} ta`, icon: Monitor, color: "cyan" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]", children: [_jsxs("div", { className: "space-y-8", children: [_jsx("div", { className: "grid grid-cols-2 gap-4 md:grid-cols-4", children: [
                                    { label: 'QR Skaner', to: '/admin/qr-scanner', icon: Zap, color: 'text-purple-400 bg-purple-500/10' },
                                    { label: 'Yangi bron', to: '/admin/bookings', icon: Calendar, color: 'text-emerald-400 bg-emerald-500/10' },
                                    { label: 'Slotlar', to: '/admin/slots', icon: Monitor, color: 'text-cyan-400 bg-cyan-500/10' },
                                    { label: 'Sozlamalar', to: '/admin/settings', icon: Settings, color: 'text-orange-400 bg-orange-500/10' },
                                ].map((item) => (_jsxs(Link, { to: item.to, className: "flex flex-col items-center gap-3 rounded-[24px] border border-white/5 bg-[#0B0D13] p-5 transition-all hover:bg-[#121620]", children: [_jsx("div", { className: `flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`, children: _jsx(item.icon, { className: "h-6 w-6" }) }), _jsx("span", { className: "text-[13px] font-normal text-white", children: item.label })] }, item.label))) }), _jsxs("div", { className: "rounded-[28px] border border-white/5 bg-[#0B0D13]", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-white/5 px-8 py-6", children: [_jsx("h3", { className: "text-[18px] font-normal text-white", children: "Yaqinlashayotgan bronlar" }), _jsx(Link, { to: "/admin/bookings", className: "text-[13px] font-normal text-[var(--purple-bright)] hover:underline", children: "Barchasi" })] }), _jsxs("div", { className: "divide-y divide-white/5 px-4", children: [upcomingBookings.slice(0, 5).map((booking) => (_jsxs("div", { className: "flex items-center justify-between py-5 px-4", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-[14px] font-normal text-white", children: booking.user?.firstName?.[0] ?? 'M' }), _jsxs("div", { children: [_jsx("p", { className: "text-[15px] font-normal text-white", children: booking.user?.firstName ?? 'Mehmon' }), _jsxs("p", { className: "text-[12px] text-[#6B7280]", children: [booking.slot.name, " \u2022 ", new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })] })] })] }), _jsx("span", { className: `rounded-full px-2.5 py-1 text-[10px] font-normal uppercase tracking-tighter ${booking.status === 'checked_in' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--purple)]/10 text-[var(--purple-bright)]'}`, children: booking.status })] }, booking.id))), !upcomingBookings.length && (_jsx("div", { className: "py-12 text-center text-[#4B5563]", children: "Hozircha bronlar yo'q" }))] })] })] }), _jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "rounded-[28px] border border-white/5 bg-[#0B0D13] p-6", children: [_jsx("h3", { className: "mb-6 text-[16px] font-normal text-white", children: "Uskunalar holati" }), _jsx("div", { className: "space-y-3", children: slotsQuery.data?.slice(0, 8).map(slot => (_jsxs("div", { className: "flex items-center justify-between rounded-xl bg-white/5 p-3.5", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: `h-2 w-2 rounded-full ${slot.status === 'available' ? 'bg-emerald-500' :
                                                                slot.status === 'maintenance' ? 'bg-orange-500' : 'bg-red-500'}` }), _jsx("span", { className: "text-[14px] font-normal text-white", children: slot.name })] }), _jsx("span", { className: "text-[11px] font-normal text-[#6B7280] uppercase tracking-widest", children: slot.type })] }, slot.id))) })] }), _jsxs("div", { className: "rounded-[28px] border border-white/5 bg-[#0B0D13] p-6", children: [_jsx("h3", { className: "mb-6 text-[16px] font-normal text-white", children: "Ommabop mahsulotlar" }), _jsx("div", { className: "space-y-5", children: (snacksQuery.data?.topSnacks ?? []).slice(0, 4).map((snack, idx) => (_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-[14px] font-normal text-[#9CA3AF]", children: [idx + 1, ". ", snack.snackName] }), _jsxs("span", { className: "text-[14px] font-normal text-white", children: [snack.quantity, " ta"] })] }, snack.snackId))) })] })] })] })] }));
}
