import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMyNotifications, markAllNotificationsAsRead, markNotificationAsRead, } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function NotificationsPage() {
    const token = useAppStore((state) => state.token);
    const notifications = useAppStore((state) => state.notifications);
    const syncNotifications = useAppStore((state) => state.syncNotifications);
    const markNotificationReadLocal = useAppStore((state) => state.markNotificationRead);
    const markAllNotificationsReadLocal = useAppStore((state) => state.markAllNotificationsRead);
    const queryClient = useQueryClient();
    const notificationsQuery = useQuery({
        queryKey: ['my-notifications-page', token],
        queryFn: () => getMyNotifications(token),
        enabled: Boolean(token),
    });
    useEffect(() => {
        if (notificationsQuery.data) {
            syncNotifications(notificationsQuery.data);
        }
    }, [notificationsQuery.data, syncNotifications]);
    const markOneMutation = useMutation({
        mutationFn: (notificationId) => markNotificationAsRead(notificationId, token),
        onSuccess: (_, notificationId) => {
            markNotificationReadLocal(notificationId);
            queryClient.invalidateQueries({ queryKey: ['my-notifications-layout', token] });
            queryClient.invalidateQueries({ queryKey: ['my-notifications-page', token] });
        },
    });
    const markAllMutation = useMutation({
        mutationFn: () => markAllNotificationsAsRead(token),
        onSuccess: () => {
            markAllNotificationsReadLocal();
            queryClient.invalidateQueries({ queryKey: ['my-notifications-layout', token] });
            queryClient.invalidateQueries({ queryKey: ['my-notifications-page', token] });
        },
    });
    const unreadCount = notifications.filter((item) => !item.isRead).length;
    return (_jsxs("div", { className: "flex flex-col gap-6 px-4 pb-40", children: [_jsxs("header", { className: "py-6 border-b border-white/5 flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "Aktiv markaz" }), _jsx("h1", { className: "text-[34px] font-normal tracking-tight text-white", children: "Bildirishnomalar" }), _jsx("p", { className: "mt-2 text-[15px] leading-relaxed text-[#9CA3AF]", children: "Sizga kelgan barcha muhim xabarlar va yangilanishlar." })] }), unreadCount > 0 && (_jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] border border-[var(--purple)]/20 shadow-[0_0_20px_rgba(124,58,237,0.15)]", children: _jsx("span", { className: "text-[18px] font-normal", children: unreadCount }) }))] }), unreadCount > 0 && (_jsxs("button", { type: "button", disabled: markAllMutation.isPending, onClick: () => markAllMutation.mutate(), className: "h-[58px] w-full rounded-2xl border border-[var(--purple)]/20 bg-[#121620]/60 text-[14px] font-normal text-white hover:bg-[#121620] transition-all flex items-center justify-center gap-2", children: [_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M18 6 7 17l-5-5" }), _jsx("path", { d: "m22 10-7.5 7.5L13 16" })] }), "Hammasini o'qilgan qilish"] }))] }), _jsxs("div", { className: "space-y-4", children: [notifications.map((notification) => (_jsxs("article", { className: `relative overflow-hidden rounded-[28px] border p-6 transition-all duration-300 ${notification.isRead
                            ? 'border-white/5 bg-[#121620]/40'
                            : 'border-[var(--purple)]/20 bg-[#121620] shadow-[0_0_30px_rgba(124,58,237,0.1)]'}`, children: [!notification.isRead && (_jsx("div", { className: "absolute top-0 right-0 h-1 w-24 bg-gradient-to-l from-[var(--purple)] to-transparent" })), _jsxs("div", { className: "flex items-start justify-between gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("h3", { className: `text-[18px] font-normal transition-colors ${notification.isRead ? 'text-white/80' : 'text-white'}`, children: notification.title }), _jsxs("p", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] mt-1", children: [new Date(notification.createdAt).toLocaleDateString(), " . ", new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })] })] }), !notification.isRead && (_jsx("div", { className: "h-2.5 w-2.5 rounded-full bg-[var(--purple-bright)] shadow-[0_0_10px_var(--purple-bright)]" }))] }), _jsx("p", { className: "text-[15px] leading-relaxed text-[#9CA3AF] mb-6", children: notification.message }), _jsxs("div", { className: "flex items-center gap-3", children: [notification.actionUrl && (_jsx(Link, { to: notification.actionUrl, onClick: () => !notification.isRead && markOneMutation.mutate(notification.id), className: "h-[48px] px-6 rounded-xl bg-[var(--purple)] text-white text-[14px] font-normal flex items-center justify-center", children: "Ko'rish" })), !notification.isRead && (_jsx("button", { type: "button", onClick: () => markOneMutation.mutate(notification.id), className: "h-[48px] px-6 rounded-xl bg-white/5 border border-white/5 text-white text-[14px] font-normal", children: "O'qildi" }))] })] }, notification.id))), notificationsQuery.isLoading && (_jsx("div", { className: "space-y-4", children: [1, 2, 3].map(i => _jsx("div", { className: "h-32 w-full rounded-[28px] border border-white/5 bg-white/5 animate-pulse" }, i)) })), !notificationsQuery.isLoading && !notifications.length && (_jsxs("div", { className: "flex flex-col items-center justify-center py-24 text-center", children: [_jsx("div", { className: "mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] opacity-30", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" }), _jsx("path", { d: "M13.73 21a2 2 0 0 1-3.46 0" })] }) }), _jsx("h3", { className: "text-[22px] font-normal text-white mb-2", children: "Bildirishnomalar yo'q" }), _jsx("p", { className: "max-w-[240px] text-[14px] leading-relaxed text-[#6B7280]", children: "Yangi xabarlar yoki yangilanishlar kelganda shu yerda paydo bo'ladi." })] }))] })] }));
}
