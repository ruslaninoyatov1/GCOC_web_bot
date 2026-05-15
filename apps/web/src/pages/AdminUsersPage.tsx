import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, 
  Search, 
  Plus, 
  Wallet, 
  ChevronRight,
  History,
  CheckCircle2,
  XCircle,
  Trash2
} from 'lucide-react';
import { getUsers, topUpUserBalance, deleteUser } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminUsersPage() {
  const token = useAppStore((state) => state.token);
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [description, setDescription] = useState('');

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => getUsers(token!),
    enabled: !!token,
  });

  const topUpMutation = useMutation({
    mutationFn: (data: { userId: string; amount: number; description: string }) => 
      topUpUserBalance(data.userId, data.amount, data.description, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setSelectedUser(null);
      setTopUpAmount('');
      setDescription('');
      alert('Balans muvaffaqiyatli to\'ldirildi!');
    },
    onError: (error: any) => {
      alert('Xatolik: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deleteUser(userId, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      alert('Foydalanuvchi o\'chirildi');
    },
    onError: (error: any) => {
      alert('Xatolik: ' + error.message);
    }
  });

  const filteredUsers = usersQuery.data?.filter(user => 
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone?.includes(searchTerm)
  );

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !topUpAmount) return;
    
    topUpMutation.mutate({
      userId: selectedUser.id,
      amount: Number(topUpAmount),
      description: description || 'Balansni to\'ldirish (Admin)'
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-normal text-white">Foydalanuvchilar</h1>
          <p className="text-[14px] text-[#6B7280] mt-1">Mijozlar ro'yxati va balansni boshqarish</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Users List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4B5563]" size={20} />
            <input
              type="text"
              placeholder="Ism, foydalanuvchi nomi yoki telefon bo'yicha qidirish..."
              className="h-[56px] w-full rounded-2xl border border-white/5 bg-[#121620] pl-12 pr-6 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-white/5 bg-white/[0.02]">
                  <tr>
                    <th className="px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]">Foydalanuvchi</th>
                    <th className="px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]">Telefon</th>
                    <th className="px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]">Balans</th>
                    <th className="px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {usersQuery.isLoading ? (
                    [1,2,3,4,5].map(i => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={4} className="px-6 py-4">
                          <div className="h-12 w-full rounded-xl bg-white/5" />
                        </td>
                      </tr>
                    ))
                  ) : filteredUsers?.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[var(--purple)] to-[var(--cyan)] flex items-center justify-center text-white font-bold">
                            {user.firstName?.[0] ?? 'U'}
                          </div>
                          <div>
                            <p className="text-[14px] font-normal text-white">{user.firstName} {user.lastName}</p>
                            <p className="text-[12px] text-[#6B7280]">@{user.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[14px] text-[#9CA3AF]">{user.phone || '-'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                           <Wallet size={14} className="text-[#F59E0B]" />
                           <span className="text-[14px] font-normal text-white">{Number(user.balance).toLocaleString()} GC</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => setSelectedUser(user)}
                            className="flex items-center gap-1.5 text-[13px] text-[var(--purple-bright)] hover:underline"
                          >
                            To'ldirish <ChevronRight size={14} />
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`${user.firstName}ni o'chirib tashlamoqchimisiz?`)) {
                                deleteMutation.mutate(user.id);
                              }
                            }}
                            className="p-2 rounded-lg text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                            title="O'chirish"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top Up Panel */}
        <div className="space-y-6">
          <div className="surface-card p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-10 w-10 rounded-xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center">
                 <Plus size={20} />
              </div>
              <h2 className="text-[18px] font-normal text-white">Balansni to'ldirish</h2>
            </div>

            {selectedUser ? (
              <form onSubmit={handleTopUp} className="space-y-6">
                <div className="rounded-2xl bg-white/5 p-4 border border-white/5">
                  <p className="text-[11px] text-[#6B7280] uppercase tracking-widest mb-1">Tanlangan foydalanuvchi</p>
                  <p className="text-[15px] text-white">{selectedUser.firstName} {selectedUser.lastName}</p>
                  <p className="text-[12px] text-[var(--purple-bright)] mt-1">Hozirgi balans: {Number(selectedUser.balance).toLocaleString()} GC</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] text-[#6B7280] uppercase tracking-widest pl-1">Summa (GC)</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      placeholder="Masalan: 10000"
                      className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]">GC</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] text-[#6B7280] uppercase tracking-widest pl-1">Izoh (ixtiyoriy)</label>
                  <textarea
                    placeholder="To'lov turi yoki sababi..."
                    className="w-full rounded-2xl border border-white/5 bg-[#0B0D13] p-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all min-h-[100px] resize-none"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 h-[56px] rounded-2xl bg-white/5 text-white text-[15px] font-normal hover:bg-white/10 transition-all"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    disabled={topUpMutation.isPending}
                    className="flex-[2] h-[56px] rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {topUpMutation.isPending ? 'Saqlanmoqda...' : 'To\'ldirish'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-4">
                   <Users size={32} />
                </div>
                <p className="text-[14px] text-[#6B7280] max-w-[180px]">Balansni to'ldirish uchun ro'yxatdan foydalanuvchini tanlang</p>
              </div>
            )}
          </div>

          <div className="surface-card p-8">
             <div className="flex items-center gap-3 mb-6">
                <History size={18} className="text-[#6B7280]" />
                <h3 className="text-[16px] font-normal text-white">Oxirgi amallar</h3>
             </div>
             <p className="text-[13px] text-[#6B7280] text-center py-4">Hozircha amallar yo'q</p>
          </div>
        </div>
      </div>
    </div>
  );
}
