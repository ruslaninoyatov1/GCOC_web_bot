import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClubCard } from '../components/cards/ClubCard';
import { SectionHeader } from '../components/shared/SectionHeader';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { getClubs, getPublicAnnouncements } from '../lib/api';
export function HomePage() {
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'home'],
        queryFn: getClubs,
    });
    const bannersQuery = useQuery({
        queryKey: ['announcements', 'public-home'],
        queryFn: getPublicAnnouncements,
    });
    const [bannerIndex, setBannerIndex] = useState(0);
    const clubs = clubsQuery.data ?? [];
    const banners = bannersQuery.data ?? [];
    const vipClubs = clubs.filter((club) => club.isVip).slice(0, 4);
    useEffect(() => {
        if (banners.length <= 1) {
            return;
        }
        const timer = window.setInterval(() => {
            setBannerIndex((current) => (current + 1) % banners.length);
        }, 4500);
        return () => window.clearInterval(timer);
    }, [banners.length]);
    if (clubsQuery.isLoading || bannersQuery.isLoading) {
        return (_jsxs("div", { className: "flex flex-col gap-6 px-4 py-8", children: [_jsx(SkeletonBlock, { className: "h-64 w-full rounded-[32px]" }), _jsx(SkeletonBlock, { className: "h-40 w-full rounded-[24px]" }), _jsx(SkeletonBlock, { className: "h-56 w-full rounded-[24px]" })] }));
    }
    return (_jsxs("div", { className: "flex flex-col gap-6 px-4 pb-32", children: [_jsx("section", { className: "surface-card overflow-hidden p-0", children: banners.length ? (_jsxs("div", { className: "relative min-h-[240px]", children: [banners.map((banner, index) => (_jsxs("article", { className: `absolute inset-0 flex flex-col justify-between p-6 transition-all duration-500 ${index === bannerIndex
                                ? 'opacity-100 translate-x-0'
                                : 'pointer-events-none opacity-0 translate-x-6'}`, style: {
                                background: banner.imageUrl
                                    ? `linear-gradient(135deg, rgba(6,7,10,0.5), rgba(12,14,20,0.92)), url(${banner.imageUrl}) center/cover`
                                    : 'linear-gradient(135deg, rgba(139,92,246,0.28), rgba(34,211,238,0.12) 60%, rgba(12,14,20,0.94))',
                            }, children: [_jsxs("div", { className: "max-w-[75%]", children: [_jsx("p", { className: "eyebrow", children: "Promo banner" }), _jsx("h2", { className: "mt-3 text-[28px] font-normal leading-tight text-white", children: banner.title }), _jsx("p", { className: "mt-3 text-[14px] leading-7 text-[#d4dbeb]", children: banner.message })] }), banner.buttonUrl ? (_jsx("a", { href: banner.buttonUrl, target: "_blank", rel: "noreferrer", className: "primary-button w-fit", children: banner.buttonText ?? 'Batafsil' })) : null] }, banner.id))), banners.length > 1 ? (_jsx("div", { className: "absolute bottom-4 left-6 flex gap-2", children: banners.map((banner, index) => (_jsx("button", { type: "button", "aria-label": `Banner ${index + 1}`, className: `h-2.5 rounded-full transition-all ${index === bannerIndex ? 'w-8 bg-white' : 'w-2.5 bg-white/35'}`, onClick: () => setBannerIndex(index) }, banner.id))) })) : null] })) : (_jsxs("div", { className: "p-6", children: [_jsx("p", { className: "eyebrow", children: "GameClub OS" }), _jsx("h2", { className: "mt-3 text-[28px] font-normal text-white", children: "Eng zo'r klubni tanlang va darhol bron qiling" }), _jsx("p", { className: "mt-3 text-[14px] leading-7 text-[#9CA3AF]", children: "VIP klublar, promo bannerlar va bo'sh slotlar birinchi ekranda ko'rinadi." })] })) }), vipClubs.length ? (_jsxs("section", { className: "stack-md", children: [_jsx(SectionHeader, { title: "VIP va tavsiya etilgan klublar", description: "VIP badge va yuqori priority score olgan klublar." }), _jsx("div", { className: "grid gap-4 md:grid-cols-2", children: vipClubs.map((club) => (_jsx(ClubCard, { club: club }, club.id))) })] })) : null, _jsxs("section", { className: "stack-md", children: [_jsx(SectionHeader, { title: "Barcha klublar", description: "Bron qilish uchun klubni tanlang.", action: clubs[0] ? (_jsx(Link, { to: `/clubs/${clubs[0].id}`, className: "ghost-button !min-h-[44px]", children: "Tezkor bron" })) : undefined }), clubs.length ? (_jsx("div", { className: "grid gap-4 md:grid-cols-2", children: clubs.map((club) => (_jsx(ClubCard, { club: club }, club.id))) })) : (_jsxs("div", { className: "empty-state", children: [_jsx("h3", { className: "section-title", children: "Klublar hali qo'shilmagan" }), _jsx("p", { className: "section-copy", children: "Admin panel orqali birinchi klubni qo'shing." })] }))] })] }));
}
