import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { Link, Navigate } from 'react-router-dom';
import { getMyBookings } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function QrHubPage() {
    const token = useAppStore((state) => state.token);
    const bookingsQuery = useQuery({
        queryKey: ['qr-hub-bookings', token],
        queryFn: () => getMyBookings(token),
        enabled: Boolean(token),
    });
    const nextBooking = (bookingsQuery.data ?? []).find((booking) => ['confirmed', 'checked_in', 'active'].includes(booking.status));
    if (nextBooking) {
        return _jsx(Navigate, { to: `/booking/qr/${nextBooking.id}`, replace: true });
    }
    return (_jsx("div", { className: "flex flex-col gap-5 pb-24", children: _jsxs("section", { className: "surface-card p-6 text-center", children: [_jsx("div", { className: "mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full border border-[rgba(255,255,255,0.06)] bg-[#11141C] text-[#A855F7]", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "26", height: "26", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M4 4h6v6H4z" }), _jsx("path", { d: "M14 4h6v6h-6z" }), _jsx("path", { d: "M4 14h6v6H4z" }), _jsx("path", { d: "M15 15h1v1h-1z" }), _jsx("path", { d: "M19 15h1v1h-1z" }), _jsx("path", { d: "M15 19h1v1h-1z" }), _jsx("path", { d: "M17 17h3v3h-3z" })] }) }), _jsx("h1", { className: "mb-2 text-[24px] font-normal text-white", children: "Faol QR topilmadi" }), _jsx("p", { className: "mx-auto mb-6 max-w-[17rem] font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]", children: "QR ko'rish uchun avval bron yarating yoki mavjud bronlaringizni oching." }), _jsxs("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [_jsx(Link, { to: "/booking/slots", className: "inline-flex h-[52px] items-center justify-center rounded-[18px] bg-[#7C3AED] px-5 text-[15px] font-normal text-white shadow-[0_0_22px_rgba(124,58,237,0.24)]", children: "Yangi bron qilish" }), _jsx(Link, { to: "/bookings", className: "inline-flex h-[52px] items-center justify-center rounded-[18px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] px-5 text-[15px] font-normal text-white", children: "Bronlarimni ochish" })] })] }) }));
}
