import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, QrCode, Gamepad2, Monitor, Pizza, BarChart3, Star, Trophy, Megaphone, Settings, LogOut, Bell, UserCircle, Users } from 'lucide-react';
import { useAppStore } from '../../store/app-store';
const adminTabs = [
    { to: '/admin', label: 'Asosiy panel', icon: LayoutDashboard },
    { to: '/admin/bookings', label: 'Bronlar', icon: CalendarDays },
    { to: '/admin/users', label: 'Foydalanuvchilar', icon: Users },
    { to: '/admin/qr-scanner', label: 'QR Skaner', icon: QrCode },
    { to: '/admin/sessions', label: 'Sessiyalar', icon: Gamepad2 },
    { to: '/admin/slots', label: 'Joylar', icon: Monitor },
    { to: '/admin/snacks', label: 'Snacklar', icon: Pizza },
    { to: '/admin/statistics', label: 'Statistika', icon: BarChart3 },
    { to: '/admin/ratings', label: 'Sharhlar', icon: Star },
    { to: '/admin/tournaments', label: 'Turnirlar', icon: Trophy },
    { to: '/admin/settings', label: 'Sozlamalar', icon: Settings },
    { to: '/admin/announcements', label: 'Broadcast', icon: Megaphone },
    { to: '/admin/ads-vip', label: 'Reklama/VIP', icon: Settings },
];
export function AdminLayout() {
    const location = useLocation();
    const setAuth = useAppStore((state) => state.setAuth);
    const handleLogout = () => {
        // @ts-ignore
        setAuth(null, null);
        window.location.href = '/admin/login';
    };
    return (_jsxs("div", { className: "flex min-h-screen bg-[#07090F] font-['Inter']", children: [_jsxs("aside", { className: "fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-white/5 bg-[#0B0D13] lg:flex", children: [_jsxs("div", { className: "flex h-20 items-center gap-3 px-6", children: [_jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-xl bg-[#121620] border border-white/5 overflow-hidden p-2 shadow-lg", children: _jsx("img", { src: "/images/logo.png", alt: "Logo", className: "h-full w-full object-contain filter drop-shadow-[0_0_5px_rgba(139,92,246,0.3)]" }) }), _jsx("span", { className: "text-lg font-normal tracking-tight text-white", children: "GCOS Admin" })] }), _jsx("nav", { className: "flex-1 space-y-1 overflow-y-auto p-4 no-scrollbar", children: adminTabs.map((tab) => {
                            const Icon = tab.icon;
                            return (_jsxs(NavLink, { to: tab.to, end: tab.to === '/admin', className: ({ isActive }) => `group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${isActive
                                    ? 'bg-[var(--purple)]/10 text-[var(--purple-bright)]'
                                    : 'text-[#6B7280] hover:bg-white/5 hover:text-white'}`, children: [_jsx(Icon, { className: `h-4.5 w-4.5` }), _jsx("span", { className: "text-[14px] font-normal", children: tab.label })] }, tab.to));
                        }) }), _jsx("div", { className: "p-4 border-t border-white/5", children: _jsxs("button", { onClick: handleLogout, className: "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[#EF4444] hover:bg-red-500/5 transition-colors", children: [_jsx(LogOut, { className: "h-4.5 w-4.5" }), _jsx("span", { className: "text-[14px] font-normal", children: "Chiqish" })] }) })] }), _jsxs("main", { className: "flex-1 lg:ml-64", children: [_jsxs("div", { className: "sticky top-0 z-40 flex h-20 items-center justify-between border-b border-white/5 bg-[#07090F]/80 px-6 backdrop-blur-xl lg:px-10", children: [_jsxs("div", { className: "flex items-center gap-4 lg:hidden", children: [_jsx("div", { className: "h-10 w-10 rounded-xl bg-[#121620] border border-white/5 flex items-center justify-center overflow-hidden p-1.5", children: _jsx("img", { src: "/images/logo.png", alt: "Logo", className: "h-full w-full object-contain filter drop-shadow-[0_0_5px_rgba(139,92,246,0.3)]" }) }), _jsx("span", { className: "font-normal text-white uppercase text-[12px] tracking-widest", children: "Boshqaruv Paneli" })] }), _jsxs("div", { className: "hidden items-center gap-4 lg:flex", children: [_jsx("div", { className: "h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" }), _jsx("span", { className: "text-[12px] font-normal text-[#6B7280] uppercase tracking-widest", children: "Tizim holati: Yaxshi" })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("button", { className: "relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/5 bg-[#121620] text-[#9CA3AF] hover:text-white transition-colors", children: [_jsx(Bell, { className: "h-5 w-5" }), _jsx("div", { className: "absolute top-2.5 right-2.5 h-2 w-2 rounded-full border-2 border-[#121620] bg-[var(--purple-bright)]" })] }), _jsxs("div", { className: "flex items-center gap-3 pl-4 border-l border-white/5", children: [_jsxs("div", { className: "text-right hidden sm:block", children: [_jsx("p", { className: "text-[13px] font-normal text-white leading-none", children: "Super Admin" }), _jsx("p", { className: "text-[11px] text-[#6B7280] mt-1", children: "Klub boshqaruvchisi" })] }), _jsx("div", { className: "h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--purple)] to-[var(--cyan)] p-[1px]", children: _jsx("div", { className: "h-full w-full rounded-xl bg-[#121620] flex items-center justify-center", children: _jsx(UserCircle, { className: "h-6 w-6 text-white/50" }) }) })] })] })] }), _jsx("div", { className: "p-6 lg:p-10 pb-32 lg:pb-10", children: _jsx(Outlet, {}) }), _jsx("nav", { className: "fixed bottom-0 left-0 z-50 flex w-full border-t border-white/5 bg-[#0B0D13]/95 px-2 py-3 backdrop-blur-xl lg:hidden", children: adminTabs.slice(0, 5).map((tab) => {
                            const Icon = tab.icon;
                            return (_jsxs(NavLink, { to: tab.to, end: tab.to === '/admin', className: ({ isActive }) => `flex flex-1 flex-col items-center gap-1.5 transition-all ${isActive ? 'text-[var(--purple-bright)]' : 'text-[#4B5563]'}`, children: [_jsx(Icon, { className: "h-5.5 w-5.5" }), _jsx("span", { className: "text-[9px] font-normal uppercase tracking-wider", children: tab.label.slice(0, 7) })] }, tab.to));
                        }) })] })] }));
}
