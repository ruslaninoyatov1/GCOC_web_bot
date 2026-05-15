import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormEvent, useMemo, useState } from 'react';
import {
  createAdminSnack,
  deleteAdminSnack,
  getClubs,
  getSnacks,
  updateAdminSnack,
} from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Snack, SnackVariant } from '../types/domain';
import { 
  Pizza, 
  Plus, 
  Trash2, 
  Settings2, 
  Package, 
  DollarSign, 
  AlertCircle,
  XCircle,
  Archive,
  Layers,
  CheckCircle2
} from 'lucide-react';

const emptyForm = {
  name: '',
  description: '',
  price: '15000',
  stockQuantity: '20',
};

type VariantInput = {
  name: string;
  price: string;
  stockQuantity: string;
};

export function AdminSnacksPage() {
  const queryClient = useQueryClient();
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const [selectedSnack, setSelectedSnack] = useState<Snack | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [variants, setVariants] = useState<VariantInput[]>([]);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-snacks'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id;

  const snacksQuery = useQuery({
    queryKey: ['admin-snacks', clubId],
    queryFn: () => getSnacks(clubId!),
    enabled: Boolean(clubId),
  });

  const snackStats = useMemo(() => {
    const items = snacksQuery.data ?? [];
    return {
      total: items.length,
      lowStock: items.filter((item) => item.stockQuantity <= 5).length,
      active: items.filter((item) => item.isActive).length,
    };
  }, [snacksQuery.data]);

  const refresh = () => {
    if (!clubId) return;
    queryClient.invalidateQueries({ queryKey: ['admin-snacks', clubId] });
  };

  const createMutation = useMutation({
    mutationFn: () => {
      if (!clubId) throw new Error('Club topilmadi');
      return createAdminSnack(
        clubId,
        {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          stockQuantity: Number(form.stockQuantity),
          isActive: true,
          variants: variants.length > 0 ? variants.map(v => ({
             name: v.name,
             price: Number(v.price),
             stockQuantity: Number(v.stockQuantity)
          })) : undefined
        },
        token!,
      );
    },
    onSuccess: () => {
      setNotice({ message: 'Yangi snack yaratildi.', tone: 'success' });
      setForm(emptyForm);
      setVariants([]);
      refresh();
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Xatolik', tone: 'danger' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAdminSnack(
        selectedSnack!.id,
        {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          stockQuantity: Number(form.stockQuantity),
        },
        token!,
      ),
    onSuccess: () => {
      setNotice({ message: 'Snack yangilandi.', tone: 'success' });
      setSelectedSnack(null);
      setForm(emptyForm);
      setVariants([]);
      refresh();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (snackId: string) => deleteAdminSnack(snackId, token!),
    onSuccess: () => {
      setNotice({ message: "Snack o'chirildi.", tone: 'warning' });
      refresh();
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (selectedSnack) {
      updateMutation.mutate();
      return;
    }
    createMutation.mutate();
  };

  const addVariant = () => {
    setVariants([...variants, { name: '', price: form.price, stockQuantity: form.stockQuantity }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: keyof VariantInput, value: string) => {
    const next = [...variants];
    next[index] = { ...next[index], [field]: value };
    setVariants(next);
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-normal tracking-tight text-white">Snacklar boshqaruvi</h1>
          <p className="text-[14px] text-[#9CA3AF]">Menyu, ombor va hajm (variantlar) nazorati.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#0B0D13] px-4 py-2.5">
             <Pizza className="h-4 w-4 text-[var(--purple-bright)]" />
             <span className="text-[13px] font-normal text-white">{snackStats.total} ta mahsulot</span>
           </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[480px_1fr]">
        {/* Form Column */}
        <aside className="space-y-6">
          <div className="rounded-[32px] border border-white/5 bg-[#0B0D13] p-8">
            <div className="mb-8">
              <h3 className="text-[20px] font-normal text-white">{selectedSnack ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo\'shish'}</h3>
              <p className="text-[14px] text-[#6B7280]">Nomi va umumiy tavsifini kiriting</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Nomi</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Masalan: Coca-Cola"
                  className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                  required
                />
              </div>

              {!variants.length && (
                <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
                  <div className="space-y-2">
                    <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Narxi</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                      className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                      required={!variants.length}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Zaxira</label>
                    <input
                      type="number"
                      value={form.stockQuantity}
                      onChange={(e) => setForm(f => ({ ...f, stockQuantity: e.target.value }))}
                      className="h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]"
                      required={!variants.length}
                    />
                  </div>
                </div>
              )}

              {/* Variants Section */}
              <div className="space-y-4">
                 <div className="flex items-center justify-between ml-1">
                    <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280]">Hajm / Variantlar</label>
                    <button 
                      type="button" 
                      onClick={addVariant}
                      className="flex items-center gap-1.5 text-[11px] font-normal text-[var(--purple-bright)] hover:opacity-80 transition-opacity"
                    >
                       <Plus className="h-3 w-3" /> Variant qo'shish
                    </button>
                 </div>
                 
                 <div className="space-y-3">
                    {variants.map((v, idx) => (
                       <div key={idx} className="group relative rounded-2xl border border-white/5 bg-[#07090F] p-4 space-y-4 animate-in slide-in-from-right-2 duration-300">
                          <button 
                            type="button"
                            onClick={() => removeVariant(idx)}
                            className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                             <Trash2 className="h-3 w-3" />
                          </button>
                          
                          <input
                            value={v.name}
                            onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                            placeholder="Hajmi (masalan: 0.5L, 1.5L)"
                            className="h-[44px] w-full rounded-xl border border-white/5 bg-[#0B0D13] px-4 text-[13px] text-white outline-none focus:border-[var(--purple-bright)]"
                            required
                          />
                          
                          <div className="grid grid-cols-2 gap-3">
                             <input
                                type="number"
                                value={v.price}
                                onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                                placeholder="Narxi"
                                className="h-[44px] w-full rounded-xl border border-white/5 bg-[#0B0D13] px-4 text-[13px] text-white outline-none focus:border-[var(--purple-bright)]"
                                required
                             />
                             <input
                                type="number"
                                value={v.stockQuantity}
                                onChange={(e) => updateVariant(idx, 'stockQuantity', e.target.value)}
                                placeholder="Zaxira"
                                className="h-[44px] w-full rounded-xl border border-white/5 bg-[#0B0D13] px-4 text-[13px] text-white outline-none focus:border-[var(--purple-bright)]"
                                required
                             />
                          </div>
                       </div>
                    ))}
                    {!variants.length && (
                       <div className="py-4 text-center border border-dashed border-white/5 rounded-2xl">
                          <p className="text-[11px] text-[#4B5563]">Hajm bo'yicha variantlar yo'q (Standart rejim)</p>
                       </div>
                    )}
                 </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="h-[58px] flex-1 rounded-2xl bg-[var(--purple)] text-[15px] font-normal text-white shadow-lg active:scale-[0.98] transition-all"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saqlanmoqda...' : selectedSnack ? 'Saqlash' : 'Yaratish'}
                </button>
                {selectedSnack && (
                  <button
                    type="button"
                    onClick={() => { setSelectedSnack(null); setForm(emptyForm); setVariants([]); }}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
             {[
               { label: 'Jami mahsulot', value: snackStats.total, icon: Archive, color: 'text-white' },
               { label: 'Kam qolgan', value: snackStats.lowStock, icon: AlertCircle, color: 'text-red-400' },
               { label: 'Sotuvda', value: snackStats.active, icon: CheckCircle2, color: 'text-emerald-400' },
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
                <h3 className="text-[20px] font-normal text-white">Ombor ro'yxati</h3>
                <p className="text-[14px] text-[#6B7280]">Barcha mahsulotlar va ularning variantlari</p>
             </div>

             <div className="divide-y divide-white/5">
                {(snacksQuery.data ?? []).map((snack) => (
                  <div key={snack.id} className="group p-6 transition-colors hover:bg-white/5">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-5">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#121620] border border-white/5 text-[#6B7280]">
                            <Pizza className="h-6 w-6" />
                          </div>
                          <div>
                             <strong className="text-[16px] text-white">{snack.name}</strong>
                             <div className="mt-1 flex items-center gap-4 text-[13px] text-[#6B7280]">
                                {snack.variants.length > 0 ? (
                                   <span className="flex items-center gap-1 text-[var(--purple-bright)] font-normal">
                                      <Layers className="h-3 w-3" /> {snack.variants.length} ta hajm mavjud
                                   </span>
                                ) : (
                                   <span className="flex items-center gap-1 font-normal text-orange-400">{snack.price.toLocaleString()} so'm</span>
                                )}
                                <span className={`flex items-center gap-1 ${snack.stockQuantity <= 5 ? 'text-red-400 font-normal' : ''}`}>
                                  <Package className="h-3 w-3" /> {snack.stockQuantity} ta zaxira
                                </span>
                             </div>
                          </div>
                       </div>

                       <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setSelectedSnack(snack);
                              setForm({
                                name: snack.name,
                                description: snack.description ?? '',
                                price: String(snack.price),
                                stockQuantity: String(snack.stockQuantity),
                              });
                            }}
                            className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/5 text-[#9CA3AF] hover:text-white transition-colors"
                          >
                             <Settings2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => { if(confirm('O\'chirishni xohlaysizmi?')) deleteMutation.mutate(snack.id); }}
                            className="h-9 w-9 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                          >
                             <Trash2 className="h-4 w-4" />
                          </button>
                       </div>
                    </div>

                    {snack.variants.length > 0 && (
                       <div className="mt-4 ml-16 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {snack.variants.map(v => (
                             <div key={v.id} className="flex items-center justify-between rounded-xl bg-[#07090F] border border-white/5 px-4 py-2">
                                <span className="text-[12px] font-normal text-[#9CA3AF]">{v.name}</span>
                                <div className="flex items-center gap-3">
                                   <span className="text-[12px] font-normal text-white">{v.price.toLocaleString()} so'm</span>
                                   <span className={`text-[10px] px-1.5 py-0.5 rounded bg-white/5 ${v.stockQuantity <= 5 ? 'text-red-400' : 'text-[#6B7280]'}`}>
                                      {v.stockQuantity} ta
                                   </span>
                                </div>
                             </div>
                          ))}
                       </div>
                    )}
                  </div>
                ))}
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}


