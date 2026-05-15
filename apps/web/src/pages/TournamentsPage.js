import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trophy, Gamepad2, Calendar, Users, Coins, ArrowRight } from 'lucide-react';
import { getClubTournaments, registerTournamentParticipant, getClubs } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function TournamentsPage() {
    const token = useAppStore((state) => state.token);
    const user = useAppStore((state) => state.user);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const clubsQuery = useQuery({
        queryKey: ['clubs'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';
    const tournamentsQuery = useQuery({
        queryKey: ['tournaments', clubId],
        queryFn: () => getClubTournaments(clubId),
        enabled: !!clubId,
    });
    const registerMutation = useMutation({
        mutationFn: (tournamentId) => registerTournamentParticipant(tournamentId, user.id, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tournaments', clubId] });
            setNotice({ message: 'Siz muvaffaqiyatli ro\'yxatdan o\'tdingiz!', tone: 'success' });
        },
        onError: (error) => {
            setNotice({ message: error.message || 'Xatolik yuz berdi', tone: 'danger' });
        }
    });
    const getStatusLabel = (status) => {
        switch (status) {
            case 'upcoming': return 'Ro\'yxatga olish ochiq';
            case 'active': return 'Hozir davom etmoqda';
            case 'completed': return 'Yakunlangan';
            case 'cancelled': return 'Bekor qilingan';
            default: return status;
        }
    };
    return (_jsxs("div", { className: "flex flex-col gap-8 pb-24", children: [_jsxs("section", { className: "relative overflow-hidden rounded-[40px] bg-gradient-to-br from-[#1A1C2E] to-[#0B0D13] p-8 sm:p-12 border border-white/5", children: [_jsx("div", { className: "absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-[var(--purple)]/10 blur-[80px]" }), _jsxs("div", { className: "relative z-10", children: [_jsx("h1", { className: "text-[32px] sm:text-[44px] font-normal tracking-tight text-white leading-tight", children: "GCOS Turnirlari" }), _jsx("p", { className: "mt-4 text-[16px] text-[#9CA3AF] max-w-[480px] leading-relaxed", children: "Mahoratingizni ko'rsating, kuchlilar bilan bellashing va qimmatbaho sovg'alarni qo'lga kiriting!" })] })] }), _jsxs("section", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between px-2", children: [_jsx("h2", { className: "text-[20px] font-normal text-white", children: "Musobaqalar" }), _jsx("div", { className: "h-px flex-1 bg-white/5 mx-6 hidden sm:block" }), _jsxs("span", { className: "text-[12px] text-[#6B7280] uppercase tracking-widest", children: ["Jami: ", tournamentsQuery.data?.length ?? 0] })] }), tournamentsQuery.isLoading ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [1, 2].map(i => _jsx("div", { className: "h-[280px] rounded-[32px] border border-white/5 bg-[#121620]/40 animate-pulse" }, i)) })) : tournamentsQuery.data?.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-20 rounded-[40px] border border-dashed border-white/5 bg-[#121620]/20 text-center", children: [_jsx("div", { className: "h-20 w-20 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-6", children: _jsx(Trophy, { size: 40 }) }), _jsx("h3", { className: "text-[18px] font-normal text-white", children: "Hozircha turnirlar yo'q" }), _jsx("p", { className: "text-[14px] text-[#6B7280] mt-2", children: "Tez orada yangi musobaqalar e'lon qilinadi" })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: tournamentsQuery.data?.map((tournament) => (_jsx("article", { className: "surface-card group overflow-hidden flex flex-col", children: _jsxs("div", { className: "p-8", children: [_jsxs("div", { className: "flex justify-between items-start mb-8", children: [_jsx("div", { className: "h-16 w-16 rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center", children: _jsx(Trophy, { size: 32 }) }), _jsx("div", { className: "text-right", children: _jsx("span", { className: `px-3 py-1.5 rounded-full text-[10px] uppercase font-bold border ${tournament.status === 'upcoming' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                        tournament.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse' :
                                                            'bg-gray-500/10 text-gray-400 border-gray-500/20'}`, children: getStatusLabel(tournament.status) }) })] }), _jsx("h3", { className: "text-[24px] font-normal text-white mb-3 group-hover:text-[var(--purple-bright)] transition-colors", children: tournament.name }), _jsxs("div", { className: "flex flex-wrap gap-4 mb-8", children: [_jsxs("div", { className: "flex items-center gap-2 text-[#9CA3AF] text-[14px] bg-white/5 px-3 py-1.5 rounded-xl", children: [_jsx(Gamepad2, { size: 16, className: "text-[var(--cyan)]" }), _jsx("span", { children: tournament.game })] }), _jsxs("div", { className: "flex items-center gap-2 text-[#9CA3AF] text-[14px] bg-white/5 px-3 py-1.5 rounded-xl", children: [_jsx(Calendar, { size: 16, className: "text-[var(--orange)]" }), _jsx("span", { children: new Date(tournament.startDate).toLocaleDateString('uz-UZ') })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-8 py-6 border-y border-white/5 mb-8", children: [_jsxs("div", { className: "space-y-1", children: [_jsxs("div", { className: "flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#4B5563]", children: [_jsx(Coins, { size: 12 }), "Yutuq fondi"] }), _jsxs("p", { className: "text-[20px] text-[#F59E0B] font-normal", children: [Number(tournament.prizePool).toLocaleString(), " ", _jsx("span", { className: "text-[12px]", children: "XP" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("div", { className: "flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#4B5563]", children: [_jsx(Users, { size: 12 }), "Ishtirokchilar"] }), _jsxs("p", { className: "text-[20px] text-white font-normal", children: [tournament._count?.participants ?? 0, " ", _jsxs("span", { className: "text-[14px] text-[#4B5563]", children: ["/ ", tournament.maxParticipants] })] })] })] }), _jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsxs("div", { className: "text-[14px]", children: [_jsx("span", { className: "text-[#6B7280]", children: "Kirish: " }), _jsxs("span", { className: "text-white font-normal", children: [Number(tournament.entryFee).toLocaleString(), " so'm"] })] }), tournament.status === 'upcoming' && (_jsxs("button", { onClick: () => registerMutation.mutate(tournament.id), disabled: registerMutation.isPending, className: "h-[56px] px-8 rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50", children: [registerMutation.isPending ? 'Ro\'yxatdan o\'tilmoqda...' : 'Qatnashish', _jsx(ArrowRight, { size: 18 })] }))] })] }) }, tournament.id))) }))] })] }));
}
