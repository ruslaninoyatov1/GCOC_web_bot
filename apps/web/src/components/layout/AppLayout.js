import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { startTransition, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ToastBanner } from '../shared/ToastBanner';
import { useBootstrapApp } from '../../hooks/useBootstrapApp';
import { useRealtime } from '../../hooks/useRealtime';
import { useAppStore } from '../../store/app-store';
import { getMyNotifications, getClubs } from '../../lib/api';
const tabs = [
    {
        to: '/',
        label: 'Asosiy',
        icon: (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }), _jsx("polyline", { points: "9 22 9 12 15 12 15 22" })] })),
    },
    {
        to: '/booking/slots',
        label: 'Bron',
        icon: (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2", ry: "2" }), _jsx("line", { x1: "16", y1: "2", x2: "16", y2: "6" }), _jsx("line", { x1: "8", y1: "2", x2: "8", y2: "6" }), _jsx("line", { x1: "3", y1: "10", x2: "21", y2: "10" })] })),
    },
    { to: '/qr', label: 'QR', isQr: true },
    {
        to: '/bookings',
        label: 'Bronlarim',
        icon: (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M2 9V5.2A1.2 1.2 0 0 1 3.2 4h17.6A1.2 1.2 0 0 1 22 5.2V9" }), _jsx("path", { d: "M22 15v3.8a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 18.8V15" }), _jsx("path", { d: "M2 9c1.1 0 2 1.34 2 3s-.9 3-2 3" }), _jsx("path", { d: "M22 9c-1.1 0-2 1.34-2 3s.9 3 2 3" })] })),
    },
    {
        to: '/profile',
        label: 'Profil',
        icon: (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" }), _jsx("circle", { cx: "12", cy: "7", r: "4" })] })),
    },
];
export function AppLayout() {
    const location = useLocation();
    const { isBootstrapping } = useBootstrapApp();
    useRealtime();
    const token = useAppStore((state) => state.token);
    const user = useAppStore((state) => state.user);
    const clearNotice = useAppStore((state) => state.clearNotice);
    const notice = useAppStore((state) => state.notice);
    const notifications = useAppStore((state) => state.notifications);
    const syncNotifications = useAppStore((state) => state.syncNotifications);
    const unreadCount = notifications.filter((item) => !item.isRead).length;
    const notificationsQuery = useQuery({
        queryKey: ['my-notifications-layout', token],
        queryFn: () => getMyNotifications(token),
        enabled: Boolean(token),
    });
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'layout'],
        queryFn: getClubs,
    });
    const club = clubsQuery.data?.[0];
    useEffect(() => {
        if (notificationsQuery.data) {
            syncNotifications(notificationsQuery.data);
        }
    }, [notificationsQuery.data, syncNotifications]);
    useEffect(() => {
        startTransition(() => {
            clearNotice();
        });
    }, [location.pathname, clearNotice]);
    useEffect(() => {
        if (!notice)
            return;
        const timeout = window.setTimeout(() => clearNotice(), 4200);
        return () => window.clearTimeout(timeout);
    }, [clearNotice, notice]);
    return (_jsxs("div", { className: "app-frame", children: [_jsx("div", { className: "scanline" }), _jsx("div", { className: "ambient ambient-left" }), _jsx("div", { className: "ambient ambient-right" }), _jsxs("header", { className: "topbar", children: [_jsxs("div", { className: "brand-lockup", children: [_jsx("div", { className: "brand-logo overflow-hidden flex items-center justify-center bg-transparent border-none scale-125 ml-1", children: _jsx("img", { src: "/images/logo.png", alt: "Logo", className: "h-12 w-12 object-contain filter drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]" }) }), _jsxs("div", { className: "flex flex-col", children: [_jsx("h1", { className: "brand-title !whitespace-normal !overflow-visible", children: club?.name || 'GCOS' }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "h-1 w-1 rounded-full bg-[var(--cyan)] animate-pulse" }), _jsx("p", { className: "brand-subtitle", children: "KIBERSPORT TIZIMI" })] })] })] }), _jsxs("div", { className: "header-actions", children: [_jsxs(Link, { to: "/notifications", className: "header-icon-button", "aria-label": "Bildirishnomalar", children: [_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "21", height: "21", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M6.3 8A5.7 5.7 0 0 1 12 2.5 5.7 5.7 0 0 1 17.7 8c0 5.2 2.1 7.1 2.1 7.1H4.2S6.3 13.2 6.3 8Z" }), _jsx("path", { d: "M10 19a2.2 2.2 0 0 0 4 0" })] }), unreadCount > 0 ? _jsx("span", { className: "header-icon-dot" }) : null] }), _jsxs(Link, { to: "/profile", className: "flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-2xl hover:bg-white/10 transition-all active:scale-[0.98]", children: [_jsx("div", { className: "h-6 w-6 rounded-full bg-gradient-to-tr from-[#F59E0B] to-[#FCD34D] flex items-center justify-center text-[#92400E] shadow-[0_0_12px_rgba(245,158,11,0.3)]", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("circle", { cx: "12", cy: "12", r: "8" }), _jsx("line", { x1: "12", y1: "8", x2: "12", y2: "16" }), _jsx("line", { x1: "8", y1: "12", x2: "16", y2: "12" })] }) }), _jsxs("span", { className: "text-[14px] font-normal text-white", children: [Number(user?.balance ?? 0).toLocaleString(), " ", _jsx("span", { className: "text-[10px] text-[#6B7280]", children: "GC" })] })] })] })] }), notice ? _jsx(ToastBanner, { notice: notice, onClose: clearNotice }) : null, _jsxs("main", { className: "page-shell", children: [isBootstrapping ? (_jsxs("div", { className: "surface-card p-4", children: [_jsx("p", { className: "eyebrow", children: "Sinxronlash" }), _jsx("p", { className: "section-copy !mt-2", children: "Profil va jonli ma'lumotlar yuklanmoqda. Ilova ochilishi bloklanmaydi." })] })) : null, _jsx(Outlet, {})] }), _jsx("nav", { className: "bottom-nav", children: tabs.map((tab) => {
                    if (tab.isQr) {
                        return (_jsxs(NavLink, { to: tab.to, className: "bottom-nav-link qr-nav-link", children: [_jsx("div", { className: "qr-nav-shell", children: _jsx("div", { className: "qr-nav-core", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "26", height: "26", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M4 4h6v6H4z" }), _jsx("path", { d: "M14 4h6v6h-6z" }), _jsx("path", { d: "M4 14h6v6H4z" }), _jsx("path", { d: "M15 15h1v1h-1z" }), _jsx("path", { d: "M19 15h1v1h-1z" }), _jsx("path", { d: "M15 19h1v1h-1z" }), _jsx("path", { d: "M17 17h3v3h-3z" })] }) }) }), _jsx("span", { children: "QR" })] }, tab.to));
                    }
                    return (_jsxs(NavLink, { to: tab.to, end: tab.to === '/', className: ({ isActive }) => `bottom-nav-link ${isActive ? 'bottom-nav-link-active' : ''}`, children: [tab.icon, _jsx("span", { children: tab.label })] }, tab.to));
                }) })] }));
}
