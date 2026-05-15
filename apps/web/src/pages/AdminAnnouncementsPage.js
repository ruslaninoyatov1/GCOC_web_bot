import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createAdminAnnouncement, getAdminAnnouncements } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Send, Image as ImageIcon, Link as LinkIcon, History, Eye, X, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
const initialState = {
    title: '',
    message: '',
    buttonText: '',
    buttonUrl: '',
};
export function AdminAnnouncementsPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const [form, setForm] = useState(initialState);
    const [imagePreview, setImagePreview] = useState(null);
    const announcementsQuery = useQuery({
        queryKey: ['admin-announcements', token],
        queryFn: () => getAdminAnnouncements(token),
        enabled: Boolean(token),
    });
    const createMutation = useMutation({
        mutationFn: () => createAdminAnnouncement({
            title: form.title.trim(),
            message: form.message.trim(),
            buttonText: form.buttonText.trim() || undefined,
            buttonUrl: form.buttonUrl.trim() || undefined,
            imageBase64: form.imageBase64,
            imageFileName: form.imageFileName,
            imageMimeType: form.imageMimeType,
        }, token),
        onSuccess: (announcement) => {
            queryClient.invalidateQueries({ queryKey: ['admin-announcements', token] });
            setNotice({
                tone: 'success',
                message: `Yangilik yuborildi: ${announcement.sentCount}/${announcement.recipientCount} foydalanuvchiga yetkazildi.`,
            });
            setForm(initialState);
            setImagePreview(null);
        },
        onError: (error) => {
            setNotice({
                tone: 'danger',
                message: error instanceof Error ? error.message : 'Announcement yuborilmadi.',
            });
        },
    });
    const previewText = useMemo(() => {
        return [form.title.trim(), form.message.trim()].filter(Boolean).join('\n\n');
    }, [form.message, form.title]);
    const handleImageChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file)
            return;
        if (file.size > 10 * 1024 * 1024) {
            setNotice({ tone: 'warning', message: 'Rasm hajmi 10MB dan kichik bo\'lishi kerak.' });
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const result = String(reader.result ?? '');
            setForm((current) => ({
                ...current,
                imageBase64: result,
                imageFileName: file.name,
                imageMimeType: file.type,
            }));
            setImagePreview(result);
        };
        reader.readAsDataURL(file);
    };
    const clearImage = () => {
        setForm(curr => ({ ...curr, imageBase64: undefined, imageFileName: undefined, imageMimeType: undefined }));
        setImagePreview(null);
    };
    return (_jsxs("div", { className: "flex flex-col gap-6 pb-24", children: [_jsxs("header", { className: "mb-2", children: [_jsx("p", { className: "eyebrow", children: "Admin Panel" }), _jsx("h1", { className: "text-[32px] font-normal tracking-tight text-white", children: "Broadcast Markazi" }), _jsx("p", { className: "mt-2 text-[15px] text-[#9CA3AF]", children: "Barcha foydalanuvchilarga Telegram va Ilova ichki bildirishnomalarini yuborish." })] }), _jsxs("section", { className: "grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]", children: [_jsxs("article", { className: "surface-card p-6 space-y-6", children: [_jsxs("div", { className: "flex items-center gap-3 border-b border-white/5 pb-4", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--purple)]/10 text-[var(--purple-bright)]", children: _jsx(MessageSquare, { size: 20 }) }), _jsx("h2", { className: "text-[18px] font-normal text-white", children: "Xabar yaratish" })] }), _jsxs("div", { className: "space-y-5", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Sarlavha" }), _jsx("input", { value: form.title, onChange: (e) => setForm(c => ({ ...c, title: e.target.value })), placeholder: "Masalan: Yangi turnir ro'yxatdan o'tish boshlandi!", className: "h-[56px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[15px] text-white outline-none focus:border-[var(--purple-bright)] transition-all" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Xabar matni" }), _jsx("textarea", { value: form.message, onChange: (e) => setForm(c => ({ ...c, message: e.target.value })), placeholder: "Xabar mazmunini batafsil yozing...", rows: 6, className: "w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 py-4 text-[15px] text-white outline-none focus:border-[var(--purple-bright)] transition-all resize-none" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2", children: [_jsx(LinkIcon, { size: 12 }), " Tugma matni"] }), _jsx("input", { value: form.buttonText, onChange: (e) => setForm(c => ({ ...c, buttonText: e.target.value })), placeholder: "Batafsil...", className: "h-[52px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[14px] text-white outline-none focus:border-[var(--purple-bright)] transition-all" })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2", children: [_jsx(LinkIcon, { size: 12 }), " Tugma havolasi (URL)"] }), _jsx("input", { value: form.buttonUrl, onChange: (e) => setForm(c => ({ ...c, buttonUrl: e.target.value })), placeholder: "https://t.me/...", className: "h-[52px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-[14px] text-white outline-none focus:border-[var(--purple-bright)] transition-all" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1 flex items-center gap-2", children: [_jsx(ImageIcon, { size: 12 }), " Rasm (Majburiy emas)"] }), _jsx("div", { className: "relative group", children: !imagePreview ? (_jsxs("label", { className: "flex flex-col items-center justify-center h-32 w-full rounded-2xl border border-dashed border-white/10 bg-[#0B0D13] hover:border-[var(--purple-bright)]/40 hover:bg-[var(--purple)]/5 transition-all cursor-pointer group", children: [_jsx(ImageIcon, { className: "mb-2 text-[#6B7280] group-hover:text-[var(--purple-bright)]", size: 24 }), _jsx("span", { className: "text-[13px] text-[#6B7280]", children: "Rasm tanlash uchun bosing" }), _jsx("input", { type: "file", accept: "image/*", onChange: handleImageChange, className: "hidden" })] })) : (_jsxs("div", { className: "relative h-40 w-full rounded-2xl overflow-hidden border border-white/10", children: [_jsx("img", { src: imagePreview, alt: "Upload", className: "h-full w-full object-cover" }), _jsx("button", { onClick: clearImage, className: "absolute top-2 right-2 h-8 w-8 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-md hover:bg-red-500 transition-colors", children: _jsx(X, { size: 16 }) })] })) })] }), _jsx("button", { type: "button", disabled: createMutation.isPending || !form.title.trim() || !form.message.trim(), onClick: () => createMutation.mutate(), className: "flex h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-[#7C3AED] text-[16px] font-normal text-white shadow-[0_0_40px_rgba(124,58,237,0.3)] active:scale-[0.98] transition-all disabled:opacity-50", children: createMutation.isPending ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" }), "Yuborilmoqda..."] })) : (_jsxs(_Fragment, { children: [_jsx(Send, { size: 18 }), "Barcha foydalanuvchilarga yuborish"] })) })] })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("article", { className: "surface-card p-6", children: [_jsxs("div", { className: "flex items-center gap-3 border-b border-white/5 pb-4 mb-6", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cyan)]/10 text-[var(--cyan)]", children: _jsx(Eye, { size: 20 }) }), _jsx("h2", { className: "text-[18px] font-normal text-white", children: "Live Preview" })] }), _jsxs("div", { className: "max-w-[340px] mx-auto rounded-[20px] bg-[#17212b] overflow-hidden shadow-2xl", children: [_jsxs("div", { className: "bg-[#242f3d] px-4 py-3 flex items-center gap-3 border-b border-black/10", children: [_jsx("div", { className: "h-8 w-8 rounded-full bg-gradient-to-br from-[var(--purple)] to-[var(--cyan)] flex items-center justify-center text-[11px] text-white", children: "G" }), _jsxs("div", { children: [_jsx("p", { className: "text-[14px] text-white leading-none", children: "GCOS Bot" }), _jsx("p", { className: "text-[11px] text-[#6c7883] mt-0.5", children: "bot" })] })] }), _jsxs("div", { className: "p-3", children: [_jsxs("div", { className: "rounded-2xl bg-[#242f3d] overflow-hidden shadow-sm border border-black/5", children: [imagePreview && (_jsx("img", { src: imagePreview, alt: "Preview", className: "w-full h-auto max-h-[200px] object-cover" })), _jsxs("div", { className: "p-3", children: [_jsx("p", { className: "text-[15px] font-normal text-white leading-snug", children: form.title ? _jsx("b", { children: form.title }) : _jsx("span", { className: "opacity-40 italic text-[14px]", children: "Sarlavha..." }) }), _jsx("p", { className: "mt-1.5 whitespace-pre-wrap text-[14px] text-[#cbd3da] leading-relaxed", children: form.message || _jsx("span", { className: "opacity-40 italic", children: "Xabar matni shu yerda ko'rinadi..." }) }), _jsx("div", { className: "mt-2 flex justify-end", children: _jsx("span", { className: "text-[11px] text-[#6c7883]", children: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }) })] })] }), form.buttonText && (_jsx("div", { className: "mt-2 rounded-xl bg-[#242f3d] py-2.5 px-4 text-center text-[14px] text-[#62b4ee] border border-black/10 hover:bg-[#2b3949] cursor-pointer transition-colors", children: form.buttonText }))] })] })] }), _jsxs("article", { className: "surface-card p-6", children: [_jsxs("div", { className: "flex items-center gap-3 border-b border-white/5 pb-4 mb-6", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--orange)]/10 text-[var(--orange)]", children: _jsx(History, { size: 20 }) }), _jsx("h2", { className: "text-[18px] font-normal text-white", children: "Oxirgi broadcastlar" })] }), _jsx("div", { className: "space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar", children: announcementsQuery.isLoading ? ([1, 2, 3].map(i => _jsx(SkeletonBlock, { className: "h-32 w-full rounded-2xl" }, i))) : announcementsQuery.data?.length === 0 ? (_jsx("div", { className: "py-12 text-center", children: _jsx("p", { className: "text-[#6B7280] text-[14px]", children: "Hali hech qanday broadcast yuborilmagan." }) })) : (announcementsQuery.data?.map((ann) => (_jsxs("div", { className: "group rounded-2xl border border-white/5 bg-white/[0.02] p-4 hover:bg-white/[0.05] transition-all", children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsx("h3", { className: "text-[15px] font-normal text-white truncate max-w-[180px]", children: ann.title }), _jsxs("div", { className: "flex items-center gap-1.5 text-[var(--success)]", children: [_jsx(CheckCircle2, { size: 14 }), _jsxs("span", { className: "text-[11px] font-normal", children: [ann.sentCount, "/", ann.recipientCount] })] })] }), _jsx("p", { className: "text-[13px] text-[#9CA3AF] line-clamp-2 mb-3 leading-relaxed", children: ann.message }), _jsxs("div", { className: "flex items-center justify-between text-[11px] text-[#6B7280]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Clock, { size: 12 }), new Date(ann.createdAt).toLocaleDateString()] }), _jsx("span", { className: "opacity-60", children: ann.createdBy.firstName })] })] }, ann.id)))) })] })] })] })] }));
}
