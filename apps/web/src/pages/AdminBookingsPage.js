import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '../components/cards/BookingCard';
import { adminCancelBooking, adminCheckInByBookingId, adminMarkNoShow, getAdminBookings, getClubs, startSessionFromBooking, } from '../lib/api';
import { useAppStore } from '../store/app-store';
const filters = [
    { id: 'all', label: 'Barchasi' },
    { id: 'confirmed', label: 'Tasdiqlangan' },
    { id: 'checked_in', label: 'Kelgan' },
    { id: 'active', label: 'Faol' },
    { id: 'completed', label: 'Tugagan' },
    { id: 'cancelled', label: 'Bekor' },
    { id: 'no_show', label: 'Kelmadi' },
];
export function AdminBookingsPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const [filter, setFilter] = useState('all');
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-bookings'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';
    const bookingsQuery = useQuery({
        queryKey: ['admin-bookings', clubId, filter, token],
        queryFn: () => getAdminBookings(clubId, token, filter),
        enabled: Boolean(clubId && token),
    });
    const bookingStats = useMemo(() => {
        const items = bookingsQuery.data ?? [];
        return {
            total: items.length,
            queue: items.filter((booking) => ['confirmed', 'checked_in'].includes(booking.status)).length,
            active: items.filter((booking) => booking.status === 'active').length,
            noShow: items.filter((booking) => booking.status === 'no_show').length,
        };
    }, [bookingsQuery.data]);
    const refresh = async () => {
        await queryClient.invalidateQueries({ queryKey: ['admin-bookings', clubId] });
        await queryClient.invalidateQueries({ queryKey: ['admin-dashboard-bookings', clubId] });
        await queryClient.invalidateQueries({ queryKey: ['admin-dashboard-sessions', clubId] });
    };
    const checkInMutation = useMutation({
        mutationFn: (bookingId) => adminCheckInByBookingId(bookingId, token),
        onSuccess: async (booking) => {
            setNotice({ message: `${booking.slot.name} bron qabul qilindi.`, tone: 'success' });
            await refresh();
        },
    });
    const cancelMutation = useMutation({
        mutationFn: (bookingId) => adminCancelBooking(bookingId, token),
        onSuccess: async (booking) => {
            setNotice({ message: `${booking.slot.name} bron bekor qilindi.`, tone: 'warning' });
            await refresh();
        },
    });
    const noShowMutation = useMutation({
        mutationFn: (bookingId) => adminMarkNoShow(bookingId, token),
        onSuccess: async (booking) => {
            setNotice({ message: `${booking.slot.name} "kelmadi" deb belgilandi.`, tone: 'danger' });
            await refresh();
        },
    });
    const startSessionMutation = useMutation({
        mutationFn: (bookingId) => startSessionFromBooking(bookingId, token),
        onSuccess: async (session) => {
            setNotice({ message: `${session.slot.name} sessiyasi boshlandi.`, tone: 'success' });
            await refresh();
        },
    });
    return (_jsxs("div", { className: "flex flex-col gap-5 pb-24", children: [_jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "Bookings Ops" }), _jsx("h1", { className: "section-title", children: "Bronlar boshqaruvi" }), _jsx("p", { className: "section-copy", children: "Queue, confirmed bookinglar, no-show va session start oqimini bir joydan yuring." })] }), _jsx(Link, { to: "/admin/qr-scanner", className: "inline-flex h-[52px] items-center justify-center rounded-[18px] bg-[#7C3AED] px-5 text-[14px] font-normal text-white shadow-[0_0_22px_rgba(124,58,237,0.24)]", children: "QR scanner ochish" })] }), _jsx("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: [
                            { label: 'Jami', value: bookingStats.total, tone: 'text-white' },
                            { label: 'Navbat', value: bookingStats.queue, tone: 'text-[#A855F7]' },
                            { label: 'Faol', value: bookingStats.active, tone: 'text-[#10B981]' },
                            { label: 'Kelmadi', value: bookingStats.noShow, tone: 'text-[#EF4444]' },
                        ].map((item) => (_jsxs("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4", children: [_jsx("span", { className: "mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]", children: item.label }), _jsx("strong", { className: `text-[26px] font-normal ${item.tone}`, children: item.value })] }, item.label))) }), _jsx("div", { className: "mt-5 flex gap-2 overflow-x-auto pb-1", children: filters.map((item) => (_jsx("button", { type: "button", className: `rounded-full px-4 py-2 text-[13px] font-normal whitespace-nowrap transition ${filter === item.id
                                ? 'bg-[#7C3AED] text-white shadow-[0_0_18px_rgba(124,58,237,0.24)]'
                                : 'border border-[rgba(255,255,255,0.06)] bg-[#11141C] text-[#9CA3AF]'}`, onClick: () => setFilter(item.id), children: item.label }, item.id))) })] }), (bookingsQuery.data ?? []).length ? (_jsx("div", { className: "flex flex-col gap-4", children: (bookingsQuery.data ?? []).map((booking) => (_jsx(BookingCard, { booking: booking, action: _jsxs("div", { className: "flex flex-wrap gap-2", children: [booking.status === 'confirmed' ? (_jsx("button", { type: "button", className: "h-[38px] rounded-[12px] bg-[#10B981] px-4 text-[12px] font-normal text-white", onClick: () => checkInMutation.mutate(booking.id), children: "Qabul qilish" })) : null, booking.status === 'checked_in' ? (_jsx("button", { type: "button", className: "h-[38px] rounded-[12px] bg-[#7C3AED] px-4 text-[12px] font-normal text-white", onClick: () => startSessionMutation.mutate(booking.id), children: "Boshlash" })) : null, ['confirmed', 'checked_in'].includes(booking.status) ? (_jsx("button", { type: "button", className: "h-[38px] rounded-[12px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] px-4 text-[12px] font-normal text-white", onClick: () => cancelMutation.mutate(booking.id), children: "Bekor qilish" })) : null, booking.status === 'confirmed' ? (_jsx("button", { type: "button", className: "h-[38px] rounded-[12px] bg-[rgba(239,68,68,0.88)] px-4 text-[12px] font-normal text-white", onClick: () => noShowMutation.mutate(booking.id), children: "Kelmadi" })) : null] }) }, booking.id))) })) : (_jsxs("div", { className: "surface-card p-8 text-center", children: [_jsx("h3", { className: "mb-2 text-[18px] font-normal text-white", children: "Bronlar topilmadi" }), _jsx("p", { className: "m-0 font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]", children: "Tanlangan filter bo\u2018yicha bronlar yo\u2018q." })] }))] }));
}
