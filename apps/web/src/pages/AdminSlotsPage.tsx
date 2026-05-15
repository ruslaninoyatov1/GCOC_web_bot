import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormEvent, useMemo, useState } from 'react';
import {
  createAdminSlot,
  deleteAdminSlot,
  getClubSlots,
  getClubs,
  updateAdminSlot,
  updateAdminSlotStatus,
} from '../lib/api';
import { useAppStore } from '../store/app-store';
import { SlotLiveView } from '../types/domain';
import { 
  Monitor, 
  Trash2, 
  Settings2, 
  Users, 
  CreditCard,
  XCircle,
  CheckCircle2,
  Clock,
  Calendar
} from 'lucide-react';

const initialForm = {
  name: '',
  type: 'ps5' as SlotLiveView['type'],
  pricingType: 'hourly' as SlotLiveView['pricingType'],
  pricePerHour: '20000',
  pricePerPersonPerHour: '0',
  maxPlayers: '4',
  joystickCount: '4',
  status: 'available' as SlotLiveView['status'],
  description: '',
};

export function AdminSlotsPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();
  const [selectedSlot, setSelectedSlot] = useState<SlotLiveView | null>(null);
  const [form, setForm] = useState(initialForm);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-slots'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id;

  const slotsQuery = useQuery({
    queryKey: ['admin-slots', clubId],
    queryFn: () => getClubSlots(clubId!),
    enabled: Boolean(clubId),
  });

  const slotStats = useMemo(() => {
    const items = slotsQuery.data ?? [];
    return {
      total: items.length,
      available: items.filter((slot) => slot.status === 'available').length,
      maintenance: items.filter((slot) => slot.status === 'maintenance').length,
      closed: items.filter((slot) => slot.status === 'closed').length,
    };
  }, [slotsQuery.data]);

  const refresh = async () => {
    if (!clubId) return;
    await queryClient.invalidateQueries({ queryKey: ['admin-slots', clubId] });
  };

  const createMutation = useMutation({
    mutationFn: () => {
      if (!clubId) throw new Error('Club topilmadi');
      return createAdminSlot(
        clubId,
        {
          name: form.name,
          type: form.type,
          pricingType: form.pricingType,
          pricePerHour: Number(form.pricePerHour),
          pricePerPersonPerHour: Number(form.pricePerPersonPerHour),
          maxPlayers: Number(form.maxPlayers),
          joystickCount: Number(form.joystickCount),
          status: form.status,
          description: form.description,
        },
        token!,
      );
    },
    onSuccess: async () => {
      setNotice({ message: 'Yangi slot yaratildi.', tone: 'success' });
      setForm(initialForm);
      await refresh();
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik', tone: 'danger' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAdminSlot(
        selectedSlot!.id,
        {
          name: form.name,
          type: form.type,
          pricingType: form.pricingType,
          pricePerHour: Number(form.pricePerHour),
          pricePerPersonPerHour: Number(form.pricePerPersonPerHour),
          maxPlayers: Number(form.maxPlayers),
          joystickCount: Number(form.joystickCount),
          status: form.status,
          description: form.description,
        },
        token!,
      ),
    onSuccess: async () => {
      setNotice({ message: 'Slot yangilandi.', tone: 'success' });
      setSelectedSlot(null);
      setForm(initialForm);
      await refresh();
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik', tone: 'danger' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (slotId: string) => deleteAdminSlot(slotId, token!),
    onSuccess: async () => {
      setNotice({ message: 'Slot o‘chirildi.', tone: 'warning' });
      await refresh();
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (selectedSlot) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-normal tracking-tight text-white">Joylar boshqaruvi</h1>
          <p className="text-[14px] text-[#9CA3AF]">Zaldagi barcha qurilmalar va zonalarni boshqarish.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#0B0D13] px-4 py-2.5">
             <Monitor className="h-4 w-4 text-[var(--purple-bright)]" />
             <span className="text-[13px] font-normal text-white">{slotStats.total} ta jami slot</span>
           </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[450px_1fr]">
        {/* Form Column */}
        <aside className="space-y-6">
          <div className="rounded-[32px] border border-white/5 bg-[#0B0D13] p-8">
            <div className="mb-8">
              <h3 className="text-[20px] font-normal text-white">{selectedSlot ? 'Slotni tahrirlash' : 'Yangi slot qo\'shish'}</h3>
              <p className="text-[14px] text-[#6B7280]">Barcha maydonlarni to'ldiring</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Nomi</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Masalan: PlayStation 5 #01"
                  className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Turi</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm(f => ({ ...f, type: e.target.value as any }))}
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]"
                  >
                    {['ps4', 'ps5', 'pc', 'vip'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Tarif turi</label>
                  <select
                    value={form.pricingType}
                    onChange={(e) => setForm(f => ({ ...f, pricingType: e.target.value as any }))}
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]"
                  >
                    <option value="hourly">Soatbay (Hourly)</option>
                    <option value="daily">Kunlik (Day Pass)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">
                     {form.pricingType === 'daily' ? 'Kunlik narx' : 'Baza narxi (soatiga)'}
                  </label>
                  <input
                    type="number"
                    value={form.pricePerHour}
                    onChange={(e) => setForm(f => ({ ...f, pricePerHour: e.target.value }))}
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Kishi boshi narxi</label>
                  <input
                    type="number"
                    value={form.pricePerPersonPerHour}
                    onChange={(e) => setForm(f => ({ ...f, pricePerPersonPerHour: e.target.value }))}
                    placeholder="0"
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                    disabled={form.pricingType === 'daily'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Maks. o'yinchilar</label>
                  <input
                    type="number"
                    value={form.maxPlayers}
                    onChange={(e) => setForm(f => ({ ...f, maxPlayers: e.target.value }))}
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Joystiklar</label>
                  <input
                    type="number"
                    value={form.joystickCount}
                    onChange={(e) => setForm(f => ({ ...f, joystickCount: e.target.value }))}
                    className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Holati</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm(f => ({ ...f, status: e.target.value as any }))}
                  className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]"
                >
                  <option value="available">Bo'sh (Available)</option>
                  <option value="reserved">Band qilingan (Reserved)</option>
                  <option value="active">Faol o'yinda (Active)</option>
                  <option value="maintenance">Ta'mirda (Maintenance)</option>
                  <option value="closed">Yopiq (Closed)</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="h-[58px] flex-1 rounded-2xl bg-[var(--purple)] text-[15px] font-normal text-white shadow-lg active:scale-[0.98] transition-all"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saqlanmoqda...' : selectedSlot ? 'Saqlash' : 'Yaratish'}
                </button>
                {selectedSlot && (
                  <button
                    type="button"
                    onClick={() => { setSelectedSlot(null); setForm(initialForm); }}
                    className="h-[58px] w-14 flex items-center justify-center rounded-2xl bg-white/5 text-[#9CA3AF] hover:text-white transition-colors"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </aside>

        {/* List Column */}
        <section className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
             {[
               { label: 'Jami', value: slotStats.total, icon: Monitor, color: 'text-white' },
               { label: 'Ochiq', value: slotStats.available, icon: CheckCircle2, color: 'text-emerald-400' },
               { label: 'Ta\'mirda', value: slotStats.maintenance, icon: Settings2, color: 'text-orange-400' },
               { label: 'Yopiq', value: slotStats.closed, icon: XCircle, color: 'text-red-400' },
             ].map((stat) => (
               <div key={stat.label} className="rounded-[24px] border border-white/5 bg-[#0B0D13] p-5">
                  <stat.icon className={`h-5 w-5 mb-3 ${stat.color} opacity-70`} />
                  <p className="text-[12px] font-normal text-[#6B7280]">{stat.label}</p>
                  <p className={`text-[24px] font-normal ${stat.color}`}>{stat.value}</p>
               </div>
             ))}
          </div>

          <div className="rounded-[32px] border border-white/5 bg-[#0B0D13] overflow-hidden">
             <div className="p-8 border-b border-white/5">
                <h3 className="text-[20px] font-normal text-white">Barcha joylar</h3>
                <p className="text-[14px] text-[#6B7280]">Klubdagi barcha slotlar ro'yxati</p>
             </div>

             <div className="divide-y divide-white/5">
                {(slotsQuery.data ?? []).map((slot) => (
                  <div key={slot.id} className="group flex items-center justify-between p-6 transition-colors hover:bg-white/5">
                    <div className="flex items-center gap-5">
                       <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-[#121620] border border-white/5 ${
                         slot.status === 'available' ? 'text-emerald-400' : 'text-[#6B7280]'
                       }`}>
                         <Monitor className="h-6 w-6" />
                       </div>
                       <div>
                          <div className="flex items-center gap-2">
                             <strong className="text-[16px] text-white">{slot.name}</strong>
                             <span className="text-[10px] font-normal uppercase bg-white/5 px-2 py-0.5 rounded text-[#6B7280]">{slot.type}</span>
                             {slot.pricingType === 'daily' && (
                                <span className="flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[9px] font-normal uppercase px-1.5 py-0.5 rounded border border-amber-500/20">
                                   <Calendar className="h-2.5 w-2.5" /> Day Pass
                                </span>
                             )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#6B7280]">
                             <span className="flex items-center gap-1">
                                <CreditCard className="h-3 w-3" /> 
                                {slot.pricePerHour.toLocaleString()} so'm{slot.pricingType === 'hourly' ? '/soat' : '/kun'}
                             </span>
                             {slot.pricingType === 'hourly' && slot.pricePerPersonPerHour > 0 && (
                               <span className="flex items-center gap-1 font-normal text-[var(--purple-bright)]"><Users className="h-3 w-3" /> +{slot.pricePerPersonPerHour.toLocaleString()} kishi/soat</span>
                             )}
                             <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {slot.maxPlayers} kishi</span>
                          </div>
                       </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button 
                         onClick={() => {
                           setSelectedSlot(slot);
                           setForm({
                             name: slot.name,
                             type: slot.type,
                             pricingType: slot.pricingType,
                             pricePerHour: String(slot.pricePerHour),
                             pricePerPersonPerHour: String(slot.pricePerPersonPerHour),
                             maxPlayers: String(slot.maxPlayers),
                             joystickCount: String(slot.joystickCount),
                             status: slot.status,
                             description: slot.description ?? '',
                           });
                         }}
                         className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/5 text-[#9CA3AF] hover:text-white transition-colors"
                       >
                          <Settings2 className="h-4 w-4" />
                       </button>
                       <button 
                         onClick={() => { if(confirm('O\'chirishni xohlaysizmi?')) deleteMutation.mutate(slot.id); }}
                         className="h-9 w-9 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                       >
                          <Trash2 className="h-4 w-4" />
                       </button>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}


