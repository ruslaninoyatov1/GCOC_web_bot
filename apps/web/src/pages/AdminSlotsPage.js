import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { createAdminSlot, deleteAdminSlot, getClubSlots, getClubs, updateAdminSlot, } from '../lib/api';
import { useAppStore } from '../store/app-store';
import { Monitor, Trash2, Settings2, Users, CreditCard, XCircle, CheckCircle2, Calendar } from 'lucide-react';
const initialForm = {
    name: '',
    type: 'ps5',
    pricingType: 'hourly',
    pricePerHour: '20000',
    pricePerPersonPerHour: '0',
    maxPlayers: '4',
    joystickCount: '4',
    status: 'available',
    description: '',
};
export function AdminSlotsPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [form, setForm] = useState(initialForm);
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-slots'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id;
    const slotsQuery = useQuery({
        queryKey: ['admin-slots', clubId],
        queryFn: () => getClubSlots(clubId),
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
        if (!clubId)
            return;
        await queryClient.invalidateQueries({ queryKey: ['admin-slots', clubId] });
    };
    const createMutation = useMutation({
        mutationFn: () => {
            if (!clubId)
                throw new Error('Club topilmadi');
            return createAdminSlot(clubId, {
                name: form.name,
                type: form.type,
                pricingType: form.pricingType,
                pricePerHour: Number(form.pricePerHour),
                pricePerPersonPerHour: Number(form.pricePerPersonPerHour),
                maxPlayers: Number(form.maxPlayers),
                joystickCount: Number(form.joystickCount),
                status: form.status,
                description: form.description,
            }, token);
        },
        onSuccess: async () => {
            setNotice({ message: 'Yangi slot yaratildi.', tone: 'success' });
            setForm(initialForm);
            await refresh();
        },
        onError: (error) => {
            setNotice({ message: error.message || 'Xatolik', tone: 'danger' });
        }
    });
    const updateMutation = useMutation({
        mutationFn: () => updateAdminSlot(selectedSlot.id, {
            name: form.name,
            type: form.type,
            pricingType: form.pricingType,
            pricePerHour: Number(form.pricePerHour),
            pricePerPersonPerHour: Number(form.pricePerPersonPerHour),
            maxPlayers: Number(form.maxPlayers),
            joystickCount: Number(form.joystickCount),
            status: form.status,
            description: form.description,
        }, token),
        onSuccess: async () => {
            setNotice({ message: 'Slot yangilandi.', tone: 'success' });
            setSelectedSlot(null);
            setForm(initialForm);
            await refresh();
        },
        onError: (error) => {
            setNotice({ message: error.message || 'Xatolik', tone: 'danger' });
        }
    });
    const deleteMutation = useMutation({
        mutationFn: (slotId) => deleteAdminSlot(slotId, token),
        onSuccess: async () => {
            setNotice({ message: 'Slot o‘chirildi.', tone: 'warning' });
            await refresh();
        },
    });
    const onSubmit = (event) => {
        event.preventDefault();
        if (selectedSlot) {
            updateMutation.mutate();
        }
        else {
            createMutation.mutate();
        }
    };
    return (_jsxs("div", { className: "mx-auto max-w-[1400px] space-y-8", children: [_jsxs("section", { className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-[30px] font-normal tracking-tight text-white", children: "Joylar boshqaruvi" }), _jsx("p", { className: "text-[14px] text-[#9CA3AF]", children: "Zaldagi barcha qurilmalar va zonalarni boshqarish." })] }), _jsx("div", { className: "flex items-center gap-3", children: _jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-white/5 bg-[#0B0D13] px-4 py-2.5", children: [_jsx(Monitor, { className: "h-4 w-4 text-[var(--purple-bright)]" }), _jsxs("span", { className: "text-[13px] font-normal text-white", children: [slotStats.total, " ta jami slot"] })] }) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-8 xl:grid-cols-[450px_1fr]", children: [_jsx("aside", { className: "space-y-6", children: _jsxs("div", { className: "rounded-[32px] border border-white/5 bg-[#0B0D13] p-8", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h3", { className: "text-[20px] font-normal text-white", children: selectedSlot ? 'Slotni tahrirlash' : 'Yangi slot qo\'shish' }), _jsx("p", { className: "text-[14px] text-[#6B7280]", children: "Barcha maydonlarni to'ldiring" })] }), _jsxs("form", { onSubmit: onSubmit, className: "space-y-5", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Nomi" }), _jsx("input", { value: form.name, onChange: (e) => setForm(f => ({ ...f, name: e.target.value })), placeholder: "Masalan: PlayStation 5 #01", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]", required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Turi" }), _jsx("select", { value: form.type, onChange: (e) => setForm(f => ({ ...f, type: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]", children: ['ps4', 'ps5', 'pc', 'vip'].map(t => _jsx("option", { value: t, children: t.toUpperCase() }, t)) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Tarif turi" }), _jsxs("select", { value: form.pricingType, onChange: (e) => setForm(f => ({ ...f, pricingType: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]", children: [_jsx("option", { value: "hourly", children: "Soatbay (Hourly)" }), _jsx("option", { value: "daily", children: "Kunlik (Day Pass)" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: form.pricingType === 'daily' ? 'Kunlik narx' : 'Baza narxi (soatiga)' }), _jsx("input", { type: "number", value: form.pricePerHour, onChange: (e) => setForm(f => ({ ...f, pricePerHour: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]", required: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Kishi boshi narxi" }), _jsx("input", { type: "number", value: form.pricePerPersonPerHour, onChange: (e) => setForm(f => ({ ...f, pricePerPersonPerHour: e.target.value })), placeholder: "0", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]", disabled: form.pricingType === 'daily' })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Maks. o'yinchilar" }), _jsx("input", { type: "number", value: form.maxPlayers, onChange: (e) => setForm(f => ({ ...f, maxPlayers: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]", required: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Joystiklar" }), _jsx("input", { type: "number", value: form.joystickCount, onChange: (e) => setForm(f => ({ ...f, joystickCount: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-5 text-white outline-none focus:border-[var(--purple-bright)]", required: true })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1", children: "Holati" }), _jsxs("select", { value: form.status, onChange: (e) => setForm(f => ({ ...f, status: e.target.value })), className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#07090F] px-4 text-white outline-none focus:border-[var(--purple-bright)]", children: [_jsx("option", { value: "available", children: "Bo'sh (Available)" }), _jsx("option", { value: "reserved", children: "Band qilingan (Reserved)" }), _jsx("option", { value: "active", children: "Faol o'yinda (Active)" }), _jsx("option", { value: "maintenance", children: "Ta'mirda (Maintenance)" }), _jsx("option", { value: "closed", children: "Yopiq (Closed)" })] })] }), _jsxs("div", { className: "pt-4 flex gap-3", children: [_jsx("button", { type: "submit", disabled: createMutation.isPending || updateMutation.isPending, className: "h-[58px] flex-1 rounded-2xl bg-[var(--purple)] text-[15px] font-normal text-white shadow-lg active:scale-[0.98] transition-all", children: createMutation.isPending || updateMutation.isPending ? 'Saqlanmoqda...' : selectedSlot ? 'Saqlash' : 'Yaratish' }), selectedSlot && (_jsx("button", { type: "button", onClick: () => { setSelectedSlot(null); setForm(initialForm); }, className: "h-[58px] w-14 flex items-center justify-center rounded-2xl bg-white/5 text-[#9CA3AF] hover:text-white transition-colors", children: _jsx(XCircle, { className: "h-6 w-6" }) }))] })] })] }) }), _jsxs("section", { className: "space-y-6", children: [_jsx("div", { className: "grid grid-cols-2 gap-4 sm:grid-cols-4", children: [
                                    { label: 'Jami', value: slotStats.total, icon: Monitor, color: 'text-white' },
                                    { label: 'Ochiq', value: slotStats.available, icon: CheckCircle2, color: 'text-emerald-400' },
                                    { label: 'Ta\'mirda', value: slotStats.maintenance, icon: Settings2, color: 'text-orange-400' },
                                    { label: 'Yopiq', value: slotStats.closed, icon: XCircle, color: 'text-red-400' },
                                ].map((stat) => (_jsxs("div", { className: "rounded-[24px] border border-white/5 bg-[#0B0D13] p-5", children: [_jsx(stat.icon, { className: `h-5 w-5 mb-3 ${stat.color} opacity-70` }), _jsx("p", { className: "text-[12px] font-normal text-[#6B7280]", children: stat.label }), _jsx("p", { className: `text-[24px] font-normal ${stat.color}`, children: stat.value })] }, stat.label))) }), _jsxs("div", { className: "rounded-[32px] border border-white/5 bg-[#0B0D13] overflow-hidden", children: [_jsxs("div", { className: "p-8 border-b border-white/5", children: [_jsx("h3", { className: "text-[20px] font-normal text-white", children: "Barcha joylar" }), _jsx("p", { className: "text-[14px] text-[#6B7280]", children: "Klubdagi barcha slotlar ro'yxati" })] }), _jsx("div", { className: "divide-y divide-white/5", children: (slotsQuery.data ?? []).map((slot) => (_jsxs("div", { className: "group flex items-center justify-between p-6 transition-colors hover:bg-white/5", children: [_jsxs("div", { className: "flex items-center gap-5", children: [_jsx("div", { className: `flex h-12 w-12 items-center justify-center rounded-xl bg-[#121620] border border-white/5 ${slot.status === 'available' ? 'text-emerald-400' : 'text-[#6B7280]'}`, children: _jsx(Monitor, { className: "h-6 w-6" }) }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("strong", { className: "text-[16px] text-white", children: slot.name }), _jsx("span", { className: "text-[10px] font-normal uppercase bg-white/5 px-2 py-0.5 rounded text-[#6B7280]", children: slot.type }), slot.pricingType === 'daily' && (_jsxs("span", { className: "flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[9px] font-normal uppercase px-1.5 py-0.5 rounded border border-amber-500/20", children: [_jsx(Calendar, { className: "h-2.5 w-2.5" }), " Day Pass"] }))] }), _jsxs("div", { className: "mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#6B7280]", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(CreditCard, { className: "h-3 w-3" }), slot.pricePerHour.toLocaleString(), " so'm", slot.pricingType === 'hourly' ? '/soat' : '/kun'] }), slot.pricingType === 'hourly' && slot.pricePerPersonPerHour > 0 && (_jsxs("span", { className: "flex items-center gap-1 font-normal text-[var(--purple-bright)]", children: [_jsx(Users, { className: "h-3 w-3" }), " +", slot.pricePerPersonPerHour.toLocaleString(), " kishi/soat"] })), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Users, { className: "h-3 w-3" }), " ", slot.maxPlayers, " kishi"] })] })] })] }), _jsxs("div", { className: "flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity", children: [_jsx("button", { onClick: () => {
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
                                                            }, className: "h-9 w-9 flex items-center justify-center rounded-lg bg-white/5 text-[#9CA3AF] hover:text-white transition-colors", children: _jsx(Settings2, { className: "h-4 w-4" }) }), _jsx("button", { onClick: () => { if (confirm('O\'chirishni xohlaysizmi?'))
                                                                deleteMutation.mutate(slot.id); }, className: "h-9 w-9 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all", children: _jsx(Trash2, { className: "h-4 w-4" }) })] })] }, slot.id))) })] })] })] })] }));
}
