import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Trophy, 
  Users, 
  Calendar, 
  Gamepad2, 
  Coins, 
  Clock,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { getClubTournaments, createAdminTournament, updateTournamentStatus, getClubs } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Tournament } from '../types/domain';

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
    mutationFn: (data: any) => createAdminTournament(clubId, data, token!),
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
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik yuz berdi', tone: 'danger' });
    }
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: any }) => updateTournamentStatus(id, status, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-tournaments', clubId] });
      setNotice({ message: 'Turnir holati yangilandi', tone: 'success' });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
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

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'upcoming': return <span className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 text-[10px] uppercase font-bold border border-blue-500/20">Kutilmoqda</span>;
      case 'active': return <span className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-bold border border-emerald-500/20 animate-pulse">Faol</span>;
      case 'completed': return <span className="px-2 py-1 rounded-full bg-gray-500/10 text-gray-400 text-[10px] uppercase font-bold border border-gray-500/20">Yakunlangan</span>;
      case 'cancelled': return <span className="px-2 py-1 rounded-full bg-red-500/10 text-red-400 text-[10px] uppercase font-bold border border-red-500/20">Bekor qilingan</span>;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-24">
      {/* Header Section */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-normal tracking-tight text-white leading-tight">Turnirlar Markazi</h1>
          <p className="mt-2 text-[15px] text-[#9CA3AF]">Musobaqalarni tashkil etish va ishtirokchilarni boshqarish</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="h-[56px] px-8 rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all"
        >
          {showForm ? <XCircle size={20} /> : <Plus size={20} />}
          {showForm ? 'Bekor qilish' : 'Yangi turnir'}
        </button>
      </section>

      {showForm && (
        <section className="surface-card p-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="mb-8 border-b border-white/5 pb-4">
            <h2 className="text-[20px] font-normal text-white">Yangi musobaqa yaratish</h2>
            <p className="text-[14px] text-[#6B7280] mt-1">Barcha maydonlarni to'ldiring</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="t-name" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Turnir nomi</label>
              <input 
                id="t-name"
                required
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                placeholder="Masalan: FIFA 24 Summer Cup"
                className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="t-game" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">O'yin turi</label>
              <input 
                id="t-game"
                required
                value={form.game}
                onChange={e => setForm({...form, game: e.target.value})}
                placeholder="FIFA 24, CS2, Mortal Kombat..."
                className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="t-prize" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Yutuq jamg'armasi</label>
                <div className="relative">
                  <input 
                    id="t-prize"
                    required
                    type="number"
                    value={form.prizePool}
                    onChange={e => setForm({...form, prizePool: e.target.value})}
                    placeholder="1,000,000"
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]">XP</span>
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="t-fee" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Kirish to'lovi</label>
                <div className="relative">
                  <input 
                    id="t-fee"
                    required
                    type="number"
                    value={form.entryFee}
                    onChange={e => setForm({...form, entryFee: e.target.value})}
                    placeholder="50,000"
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]">so'm</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="t-start-date" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Boshlanish sanasi</label>
                <input 
                  id="t-start-date"
                  required
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm({...form, startDate: e.target.value})}
                  className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="t-start-time" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Vaqti</label>
                <input 
                  id="t-start-time"
                  required
                  type="time"
                  value={form.startTime}
                  onChange={e => setForm({...form, startTime: e.target.value})}
                  className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
               <div className="space-y-2">
                 <label htmlFor="t-max" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Maks. ishtirokchilar</label>
                 <select 
                   id="t-max"
                   value={form.maxParticipants}
                   onChange={e => setForm({...form, maxParticipants: e.target.value})}
                   className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-4 text-white outline-none focus:border-[var(--purple-bright)] transition-all cursor-pointer"
                 >
                   {[8, 16, 32, 64, 128].map(n => <option key={n} value={n}>{n} kishi</option>)}
                 </select>
               </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label htmlFor="t-desc" className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Qo'shimcha ma'lumotlar</label>
              <textarea 
                id="t-desc"
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                placeholder="Turnir qoidalari, reglament va boshqa ma'lumotlar..."
                rows={4}
                className="w-full rounded-2xl border border-white/5 bg-[#0B0D13] px-5 py-4 text-white outline-none focus:border-[var(--purple-bright)] transition-all resize-none"
              />
            </div>

            <div className="md:col-span-2 pt-4">
              <button 
                type="submit"
                disabled={createMutation.isPending}
                className="h-[64px] w-full rounded-2xl bg-[var(--purple)] text-white text-[17px] font-normal shadow-xl shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {createMutation.isPending ? 'Yaratilmoqda...' : 'Turnirni tasdiqlash va yaratish'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tournaments List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-[20px] font-normal text-white">Mavjud musobaqalar</h2>
          <span className="text-[12px] text-[#6B7280] uppercase tracking-widest">Jami: {tournamentsQuery.data?.length ?? 0}</span>
        </div>

        {tournamentsQuery.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-[220px] rounded-[32px] border border-white/5 bg-[#121620]/40 animate-pulse" />)}
          </div>
        ) : tournamentsQuery.data?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 rounded-[40px] border border-dashed border-white/5 bg-[#121620]/20 text-center">
            <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-6">
               <Trophy size={40} />
            </div>
            <h3 className="text-[18px] font-normal text-white">Turnirlar hali mavjud emas</h3>
            <p className="text-[14px] text-[#6B7280] mt-2">Yangi turnir yaratish uchun "Yangi turnir" tugmasini bosing</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tournamentsQuery.data?.map((tournament: any) => (
              <article key={tournament.id} className="surface-card group hover:border-[var(--purple)]/30 transition-all duration-500 overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="h-14 w-14 rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center">
                       <Trophy size={28} />
                    </div>
                    {getStatusBadge(tournament.status)}
                  </div>

                  <h3 className="text-[19px] font-normal text-white mb-2 leading-tight group-hover:text-[var(--purple-bright)] transition-colors">{tournament.name}</h3>
                  <div className="flex items-center gap-2 text-[#9CA3AF] text-[13px] mb-6">
                     <Gamepad2 size={14} className="text-[var(--cyan)]" />
                     <span>{tournament.game}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                    <div className="space-y-1">
                       <span className="text-[10px] uppercase tracking-widest text-[#4B5563]">Yutuq</span>
                       <p className="text-[15px] text-[#F59E0B] font-normal">{Number(tournament.prizePool).toLocaleString()} <span className="text-[11px]">XP</span></p>
                    </div>
                    <div className="space-y-1">
                       <span className="text-[10px] uppercase tracking-widest text-[#4B5563]">Ishtirokchilar</span>
                       <p className="text-[15px] text-white font-normal">{tournament._count?.participants ?? 0} / {tournament.maxParticipants}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                     <div className="flex items-center gap-2 text-[#6B7280] text-[12px]">
                        <Calendar size={14} />
                        <span>{new Date(tournament.startDate).toLocaleDateString('uz-UZ')}</span>
                     </div>
                     <div className="flex gap-2">
                        {tournament.status === 'upcoming' && (
                          <button 
                            onClick={() => statusMutation.mutate({ id: tournament.id, status: 'active' })}
                            className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all"
                            title="Start Tournament"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        {tournament.status === 'active' && (
                          <button 
                            onClick={() => statusMutation.mutate({ id: tournament.id, status: 'completed' })}
                            className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"
                            title="Finish Tournament"
                          >
                            <Clock size={18} />
                          </button>
                        )}
                        <button className="h-10 w-10 rounded-xl bg-white/5 text-[#6B7280] flex items-center justify-center hover:bg-white/10 hover:text-white transition-all">
                           <ChevronRight size={18} />
                        </button>
                     </div>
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
