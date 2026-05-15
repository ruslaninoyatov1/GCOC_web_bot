import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getClubs, updateClub } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminSettingsPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-settings'],
    queryFn: getClubs,
  });

  const club = clubsQuery.data?.[0];

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    telegramUsername: '',
    telegramChannel: '',
    address: '',
    openTime: '',
    closeTime: '',
    description: '',
  });

  useEffect(() => {
    if (club) {
      setFormData({
        name: club.name || '',
        phone: club.phone || '',
        telegramUsername: club.telegramUsername || '',
        telegramChannel: club.telegramChannel || '',
        address: club.address || '',
        openTime: club.openTime || '',
        closeTime: club.closeTime || '',
        description: club.description || '',
      });
    }
  }, [club]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) => updateClub(club!.id, payload, token!),
    onSuccess: () => {
      setNotice({ message: 'Sozlamalar saqlandi!', tone: 'success' });
      void queryClient.invalidateQueries({ queryKey: ['clubs'] });
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik yuz berdi', tone: 'danger' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!club) return;
    updateMutation.mutate(formData);
  };

  if (clubsQuery.isLoading) {
    return <div className="p-8 text-white animate-pulse">Yuklanmoqda...</div>;
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-20 max-w-2xl">
      <header>
        <p className="eyebrow text-[9px] uppercase tracking-[0.2em] opacity-50">Tizim boshqaruvi</p>
        <h1 className="text-[28px] font-normal tracking-tight text-white leading-tight">Klub sozlamalari</h1>
        <p className="mt-1 text-[13px] text-[#9CA3AF] font-normal">Klub nomi va aloqa ma'lumotlarini shu yerda o'zgartirishingiz mumkin.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-[28px] border border-white/5 bg-[#121620]/60 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Klub nomi</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
              className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              placeholder="Masalan: GCOS KiberArena"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Admin telefoni</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData(d => ({ ...d, phone: e.target.value }))}
                className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                placeholder="+998901234567"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Manzil</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData(d => ({ ...d, address: e.target.value }))}
                className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                placeholder="Toshkent sh., Yunusobod..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/5 pt-6">
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Telegram (Admin)</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30 text-[14px]">@</span>
                <input
                  type="text"
                  value={formData.telegramUsername}
                  onChange={(e) => setFormData(d => ({ ...d, telegramUsername: e.target.value }))}
                  className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 pl-9 pr-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                  placeholder="admin_username"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Telegram Kanal</label>
              <input
                type="text"
                value={formData.telegramChannel}
                onChange={(e) => setFormData(d => ({ ...d, telegramChannel: e.target.value }))}
                className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                placeholder="https://t.me/your_channel"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Ochilish vaqti</label>
              <input
                type="text"
                value={formData.openTime}
                onChange={(e) => setFormData(d => ({ ...d, openTime: e.target.value }))}
                className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                placeholder="09:00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Yopilish vaqti</label>
              <input
                type="text"
                value={formData.closeTime}
                onChange={(e) => setFormData(d => ({ ...d, closeTime: e.target.value }))}
                className="h-14 w-full rounded-2xl border border-white/5 bg-black/40 px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
                placeholder="00:00"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-white/5 pt-6">
            <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Qisqacha ma'lumot</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(d => ({ ...d, description: e.target.value }))}
              className="min-h-[100px] w-full resize-none rounded-2xl border border-white/5 bg-black/40 p-5 text-[14px] text-white outline-none focus:border-[var(--purple-bright)] transition-all"
              placeholder="Klub haqida qisqacha..."
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="h-16 w-full rounded-[22px] bg-[var(--purple)] text-[16px] font-normal uppercase tracking-widest text-white shadow-[0_0_40px_rgba(124,58,237,0.3)] active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {updateMutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
        </button>
      </form>
    </div>
  );
}


