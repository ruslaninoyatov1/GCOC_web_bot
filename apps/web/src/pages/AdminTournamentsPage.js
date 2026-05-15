import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trophy, Calendar, Gamepad2, Clock, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';
import { getClubTournaments, createAdminTournament, updateTournamentStatus, getClubs } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function AdminTournamentsPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        name: '',
        description: '',
        game: '',
        prizePool: '',
        entryFee: '',
        startDate: '',
        startTime: '18:00',
        maxParticipants: '16',
    });
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-tournaments'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';
    const tournamentsQuery = useQuery({
        queryKey: ['admin-tournaments', clubId],
        queryFn: () => getClubTournaments(clubId),
        enabled: !!clubId,
    });
    const createMutation = useMutation({
        mutationFn: (data) => createAdminTournament(clubId, data, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-tournaments', clubId] });
            setNotice({ message: 'Turnir muvaffaqiyatli yaratildi!', tone: 'success' });
            setShowForm(false);
            setForm({
                name: '',
                description: '',
                game: '',
                prizePool: '',
                entryFee: '',
                startDate: '',
                startTime: '18:00',
                maxParticipants: '16',
            });
        },
        onError: (error) => {
            setNotice({ message: error.message || 'Xatolik yuz berdi', tone: 'danger' });
        }
    });
    const statusMutation = useMutation({
        mutationFn: ({ id, status }) => updateTournamentStatus(id, status, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-tournaments', clubId] });
            setNotice({ message: 'Turnir holati yangilandi', tone: 'success' });
        }
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.startDate || !form.startTime) {
            setNotice({ message: 'Sana va vaqtni tanlang', tone: 'warning' });
            return;
        }
        const startDateTime = new Date(`${form.startDate}T${form.startTime}:00`).toISOString();
        createMutation.mutate({
            name: form.name,
            description: form.description,
            game: form.game,
            prizePool: Number(form.prizePool),
            entryFee: Number(form.entryFee),
            maxParticipants: Number(form.maxParticipants),
            startDate: startDateTime,
        });
    };
    const getStatusBadge = (status) => {
        switch (status) {
            case 'upcoming': return _jsx("span", { className: "px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 text-[10px] uppercase font-bold border border-blue-500/20", children: "Kutilmoqda" });
            case 'active': return _jsx("span", { className: "px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-bold border border-emerald-500/20 animate-pulse", children: "Faol" });
            case 'completed': return _jsx("span", { className: "px-2 py-1 rounded-full bg-gray-500/10 text-gray-400 text-[10px] uppercase font-bold border border-gray-500/20", children: "Yakunlangan" });
            case 'cancelled': return _jsx("span", { className: "px-2 py-1 rounded-full bg-red-500/10 text-red-400 text-[10px] uppercase font-bold border border-red-500/20", children: "Bekor qilingan" });
            default: return null;
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-8 pb-24", children: [_jsxs("section", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-[32px] font-normal tracking-tight text-white leading-tight", children: "Turnirlar Markazi" }), _jsx("p", { className: "mt-2 text-[15px] text-[#9CA3AF]", children: "Musobaqalarni tashkil etish va ishtirokchilarni boshqarish" })] }), _jsxs("button", { onClick: () => setShowForm(!showForm), className: "h-[56px] px-8 rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all", children: [showForm ? _jsx(XCircle, { size: 20 }) : _jsx(Plus, { size: 20 }), showForm ? 'Bekor qilish' : 'Yangi turnir'] })] }), showForm && (_jsxs("section", { className: "surface-card p-8 animate-in fade-in slide-in-from-top-4 duration-300", children: [_jsxs("div", { className: "mb-8 border-b border-white/5 pb-4", children: [_jsx("h2", { className: "text-[20px] font-normal text-white", children: "Yangi musobaqa yaratish" }), _jsx("p", { className: "text-[14px] text-[#6B7280] mt-1", children: "Barcha maydonlarni to'ldiring" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-name", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Turnir nomi" }), _jsx("input", { id: "t-name", required: true, value: form.name, onChange: e => setForm({ ...form, name: e.target.value }), placeholder: "Masalan: FIFA 24 Summer Cup", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-game", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "O'yin turi" }), _jsx("input", { id: "t-game", required: true, value: form.game, onChange: e => setForm({ ...form, game: e.target.value }), placeholder: "FIFA 24, CS2, Mortal Kombat...", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-prize", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Yutuq jamg'armasi" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "t-prize", required: true, type: "number", value: form.prizePool, onChange: e => setForm({ ...form, prizePool: e.target.value }), placeholder: "1,000,000", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all" }), _jsx("span", { className: "absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]", children: "XP" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-fee", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Kirish to'lovi" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "t-fee", required: true, type: "number", value: form.entryFee, onChange: e => setForm({ ...form, entryFee: e.target.value }), placeholder: "50,000", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all" }), _jsx("span", { className: "absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]", children: "so'm" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-start-date", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Boshlanish sanasi" }), _jsx("input", { id: "t-start-date", required: true, type: "date", value: form.startDate, onChange: e => setForm({ ...form, startDate: e.target.value }), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-start-time", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Vaqti" }), _jsx("input", { id: "t-start-time", required: true, type: "time", value: form.startTime, onChange: e => setForm({ ...form, startTime: e.target.value }), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer" })] })] }), _jsx("div", { className: "grid grid-cols-1 gap-4", children: _jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "t-max", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Maks. ishtirokchilar" }), _jsx("select", { id: "t-max", value: form.maxParticipants, onChange: e => setForm({ ...form, maxParticipants: e.target.value }), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-4 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer", children: [8, 16, 32, 64, 128].map(n => _jsxs("option", { value: n, children: [n, " kishi"] }, n)) })] }) }), _jsxs("div", { className: "md:col-span-2 space-y-2", children: [_jsx("label", { htmlFor: "t-desc", className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Qo'shimcha ma'lumotlar" }), _jsx("textarea", { id: "t-desc", value: form.description, onChange: e => setForm({ ...form, description: e.target.value }), placeholder: "Turnir qoidalari, reglament va boshqa ma'lumotlar...", rows: 4, className: "w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 py-4 text-white outline-none focus:border-[var(--purple-bright)] transition-all resize-none" })] }), _jsx("div", { className: "md:col-span-2 pt-4", children: _jsx("button", { type: "submit", disabled: createMutation.isPending, className: "h-[64px] w-full rounded-2xl bg-[var(--purple)] text-white text-[17px] font-normal shadow-xl shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50", children: createMutation.isPending ? 'Yaratilmoqda...' : 'Turnirni tasdiqlash va yaratish' }) })] })] })), _jsxs("section", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between px-2", children: [_jsx("h2", { className: "text-[20px] font-normal text-white", children: "Mavjud musobaqalar" }), _jsxs("span", { className: "text-[12px] text-[#6B7280] uppercase tracking-widest", children: ["Jami: ", tournamentsQuery.data?.length ?? 0] })] }), tournamentsQuery.isLoading ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [1, 2, 3, 4].map(i => _jsx("div", { className: "h-[220px] rounded-[32px] border border-white/5 bg-[#121620]/40 animate-pulse" }, i)) })) : tournamentsQuery.data?.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-24 rounded-[40px] border border-dashed border-white/5 bg-[#121620]/20 text-center", children: [_jsx("div", { className: "h-20 w-20 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-6", children: _jsx(Trophy, { size: 40 }) }), _jsx("h3", { className: "text-[18px] font-normal text-white", children: "Turnirlar hali mavjud emas" }), _jsx("p", { className: "text-[14px] text-[#6B7280] mt-2", children: "Yangi turnir yaratish uchun \"Yangi turnir\" tugmasini bosing" })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: tournamentsQuery.data?.map((tournament) => (_jsx("article", { className: "surface-card group hover:border-[var(--purple)]/30 transition-all duration-500 overflow-hidden", children: _jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex justify-between items-start mb-6", children: [_jsx("div", { className: "h-14 w-14 rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center", children: _jsx(Trophy, { size: 28 }) }), getStatusBadge(tournament.status)] }), _jsx("h3", { className: "text-[19px] font-normal text-white mb-2 leading-tight group-hover:text-[var(--purple-bright)] transition-colors", children: tournament.name }), _jsxs("div", { className: "flex items-center gap-2 text-[#9CA3AF] text-[13px] mb-6", children: [_jsx(Gamepad2, { size: 14, className: "text-[var(--cyan)]" }), _jsx("span", { children: tournament.game })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 py-4 border-y border-white/5", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("span", { className: "text-[10px] uppercase tracking-widest text-[#4B5563]", children: "Yutuq" }), _jsxs("p", { className: "text-[15px] text-[#F59E0B] font-normal", children: [Number(tournament.prizePool).toLocaleString(), " ", _jsx("span", { className: "text-[11px]", children: "XP" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("span", { className: "text-[10px] uppercase tracking-widest text-[#4B5563]", children: "Ishtirokchilar" }), _jsxs("p", { className: "text-[15px] text-white font-normal", children: [tournament._count?.participants ?? 0, " / ", tournament.maxParticipants] })] })] }), _jsxs("div", { className: "mt-6 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 text-[#6B7280] text-[12px]", children: [_jsx(Calendar, { size: 14 }), _jsx("span", { children: new Date(tournament.startDate).toLocaleDateString('uz-UZ') })] }), _jsxs("div", { className: "flex gap-2", children: [tournament.status === 'upcoming' && (_jsx("button", { onClick: () => statusMutation.mutate({ id: tournament.id, status: 'active' }), className: "h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all", title: "Start Tournament", children: _jsx(CheckCircle2, { size: 18 }) })), tournament.status === 'active' && (_jsx("button", { onClick: () => statusMutation.mutate({ id: tournament.id, status: 'completed' }), className: "h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all", title: "Finish Tournament", children: _jsx(Clock, { size: 18 }) })), _jsx("button", { className: "h-10 w-10 rounded-xl bg-white/5 text-[#6B7280] flex items-center justify-center hover:bg-white/10 hover:text-white transition-all", children: _jsx(ChevronRight, { size: 18 }) })] })] })] }) }, tournament.id))) }))] })] }));
}
