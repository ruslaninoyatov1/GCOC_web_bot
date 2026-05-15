import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { StatusBadge } from '../components/shared/StatusBadge';
import { getBookingQr } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function BookingQrPage() {
    const { bookingId = '' } = useParams();
    const token = useAppStore((state) => state.token);
    const qrQuery = useQuery({
        queryKey: ['booking-qr', bookingId, token],
        queryFn: () => getBookingQr(bookingId, token),
        enabled: Boolean(token && bookingId),
    });
    if (!bookingId) {
        return (_jsxs("div", { className: "py-20 text-center", children: [_jsx("h2", { className: "mb-2 text-[24px] font-normal text-white", children: "QR topilmadi" }), _jsx("p", { className: "font-['Inter'] text-[14px] text-[#9CA3AF]", children: "Bron ID noto'g'ri yoki mavjud emas." })] }));
    }
    if (qrQuery.isLoading) {
        return (_jsx("div", { className: "flex flex-col gap-5 pb-32", children: _jsxs("section", { className: "surface-card p-6", children: [_jsx(SkeletonBlock, { className: "mb-4 h-6 w-40" }), _jsx(SkeletonBlock, { className: "mx-auto h-[240px] w-[240px]" }), _jsx(SkeletonBlock, { className: "mt-6 h-20 w-full" })] }) }));
    }
    if (qrQuery.isError || !qrQuery.data) {
        return (_jsxs("div", { className: "py-20 text-center", children: [_jsx("h2", { className: "mb-2 text-[24px] font-normal text-white", children: "Yuklashda xatolik" }), _jsx("p", { className: "font-['Inter'] text-[14px] text-[#9CA3AF]", children: "QR ma'lumotlarini olishda muammo yuz berdi." })] }));
    }
    return (_jsxs("div", { className: "flex flex-col gap-5 pb-32", children: [_jsxs("section", { className: "surface-card overflow-hidden p-6", children: [_jsxs("div", { className: "mb-5 text-center", children: [_jsx("p", { className: "eyebrow", children: "Bron ruxsatnomasi" }), _jsx("h1", { className: "section-title mt-2", children: "QR bron" }), _jsx("p", { className: "section-copy", children: "Klubga borganingizda ushbu QR kodni adminga ko'rsating." })] }), _jsxs("div", { className: "relative mx-auto mb-5 flex w-full max-w-[320px] justify-center rounded-[28px] border border-[rgba(124,58,237,0.22)] bg-[#11141C] p-5 shadow-[0_0_30px_rgba(124,58,237,0.14)]", children: [_jsx("div", { className: "absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 border-[#A855F7]" }), _jsx("div", { className: "absolute right-3 top-3 h-6 w-6 border-r-2 border-t-2 border-[#A855F7]" }), _jsx("div", { className: "absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-[#A855F7]" }), _jsx("div", { className: "absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-[#A855F7]" }), _jsx("div", { className: "rounded-[24px] bg-white p-5 shadow-2xl", children: _jsx("img", { src: qrQuery.data.qrData, alt: "Bron QR kodi", className: "h-[220px] w-[220px] object-contain" }) })] }), _jsxs("div", { className: "space-y-3 rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "font-['Inter'] text-[13px] text-[#9CA3AF]", children: "Bron ID" }), _jsx("code", { className: "text-[13px] font-normal text-white", children: qrQuery.data.bookingCode })] }), _jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "font-['Inter'] text-[13px] text-[#9CA3AF]", children: "Qo'lda kiritish kodi" }), _jsx("code", { className: "max-w-[68%] break-all text-right text-[13px] font-normal text-[#A855F7]", children: qrQuery.data.qrToken })] }), _jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("span", { className: "font-['Inter'] text-[13px] text-[#9CA3AF]", children: "Holati" }), _jsx(StatusBadge, { status: "confirmed" })] })] })] }), _jsx("section", { className: "surface-card p-5", children: _jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[rgba(124,58,237,0.12)] text-[18px] font-normal text-[#A855F7]", children: "!" }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-[16px] font-normal text-white", children: "Muhim eslatma" }), _jsx("p", { className: "m-0 font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]", children: "Bron boshlanishidan 15 daqiqa ichida check-in qilinmasa, rezerv avtomatik no-show bo'lishi mumkin." })] })] }) })] }));
}
