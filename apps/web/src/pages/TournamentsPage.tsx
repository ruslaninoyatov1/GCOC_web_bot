import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  Trophy, 
  Gamepad2, 
  Calendar, 
  Users, 
  Coins, 
  CheckCircle2, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { getClubTournaments, registerTournamentParticipant, getClubs } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Tournament } from '../types/domain';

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
    mutationFn: (tournamentId: string) => registerTournamentParticipant(tournamentId, user!.id, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments', clubId] });
      setNotice({ message: 'Siz muvaffaqiyatli ro\'yxatdan o\'tdingiz!', tone: 'success' });
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik yuz berdi', tone: 'danger' });
    }
  });

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'upcoming': return 'Ro\'yxatga olish ochiq';
      case 'active': return 'Hozir davom etmoqda';
      case 'completed': return 'Yakunlangan';
      case 'cancelled': return 'Bekor qilingan';
      default: return status;
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-[#1A1C2E] to-[#0B0D13] p-8 sm:p-12 border border-white/5">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-[var(--purple)]/10 blur-[80px]" />
        <div className="relative z-10">
          <h1 className="text-[32px] sm:text-[44px] font-normal tracking-tight text-white leading-tight">GCOS Turnirlari</h1>
          <p className="mt-4 text-[16px] text-[#9CA3AF] max-w-[480px] leading-relaxed">
            Mahoratingizni ko'rsating, kuchlilar bilan bellashing va qimmatbaho sovg'alarni qo'lga kiriting!
          </p>
        </div>
      </section>

      {/* Tournaments Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-[20px] font-normal text-white">Musobaqalar</h2>
          <div className="h-px flex-1 bg-white/5 mx-6 hidden sm:block" />
          <span className="text-[12px] text-[#6B7280] uppercase tracking-widest">Jami: {tournamentsQuery.data?.length ?? 0}</span>
        </div>

        {tournamentsQuery.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map(i => <div key={i} className="h-[280px] rounded-[32px] border border-white/5 bg-[#121620]/40 animate-pulse" />)}
          </div>
        ) : tournamentsQuery.data?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-[40px] border border-dashed border-white/5 bg-[#121620]/20 text-center">
            <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-6">
               <Trophy size={40} />
            </div>
            <h3 className="text-[18px] font-normal text-white">Hozircha turnirlar yo'q</h3>
            <p className="text-[14px] text-[#6B7280] mt-2">Tez orada yangi musobaqalar e'lon qilinadi</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tournamentsQuery.data?.map((tournament: any) => (
              <article key={tournament.id} className="surface-card group overflow-hidden flex flex-col">
                <div className="p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div className="h-16 w-16 rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center">
                       <Trophy size={32} />
                    </div>
                    <div className="text-right">
                       <span className={`px-3 py-1.5 rounded-full text-[10px] uppercase font-bold border ${
                         tournament.status === 'upcoming' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                         tournament.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse' :
                         'bg-gray-500/10 text-gray-400 border-gray-500/20'
                       }`}>
                         {getStatusLabel(tournament.status)}
                       </span>
                    </div>
                  </div>

                  <h3 className="text-[24px] font-normal text-white mb-3 group-hover:text-[var(--purple-bright)] transition-colors">{tournament.name}</h3>
                  
                  <div className="flex flex-wrap gap-4 mb-8">
                    <div className="flex items-center gap-2 text-[#9CA3AF] text-[14px] bg-white/5 px-3 py-1.5 rounded-xl">
                       <Gamepad2 size={16} className="text-[var(--cyan)]" />
                       <span>{tournament.game}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#9CA3AF] text-[14px] bg-white/5 px-3 py-1.5 rounded-xl">
                       <Calendar size={16} className="text-[var(--orange)]" />
                       <span>{new Date(tournament.startDate).toLocaleDateString('uz-UZ')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 py-6 border-y border-white/5 mb-8">
                    <div className="space-y-1">
                       <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#4B5563]">
                          <Coins size={12} />
                          Yutuq fondi
                       </div>
                       <p className="text-[20px] text-[#F59E0B] font-normal">{Number(tournament.prizePool).toLocaleString()} <span className="text-[12px]">XP</span></p>
                    </div>
                    <div className="space-y-1">
                       <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#4B5563]">
                          <Users size={12} />
                          Ishtirokchilar
                       </div>
                       <p className="text-[20px] text-white font-normal">{tournament._count?.participants ?? 0} <span className="text-[14px] text-[#4B5563]">/ {tournament.maxParticipants}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="text-[14px]">
                       <span className="text-[#6B7280]">Kirish: </span>
                       <span className="text-white font-normal">{Number(tournament.entryFee).toLocaleString()} so'm</span>
                    </div>
                    
                    {tournament.status === 'upcoming' && (
                      <button 
                        onClick={() => registerMutation.mutate(tournament.id)}
                        disabled={registerMutation.isPending}
                        className="h-[56px] px-8 rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                      >
                        {registerMutation.isPending ? 'Ro\'yxatdan o\'tilmoqda...' : 'Qatnashish'}
                        <ArrowRight size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
