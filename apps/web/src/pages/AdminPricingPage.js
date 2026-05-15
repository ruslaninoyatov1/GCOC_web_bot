import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { EmptyState } from '../components/shared/EmptyState';
import { getClubSlots, getClubs, updateAdminSlot } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function AdminPricingPage() {
    const token = useAppStore((state) => state.token);
    const setNotice = useAppStore((state) => state.setNotice);
    const queryClient = useQueryClient();
    const clubsQuery = useQuery({
        queryKey: ['clubs', 'admin-pricing'],
        queryFn: getClubs,
    });
    const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';
    const slotsQuery = useQuery({
        queryKey: ['admin-pricing-slots', clubId],
        queryFn: () => getClubSlots(clubId),
        enabled: Boolean(clubId),
    });
    const updateMutation = useMutation({
        mutationFn: (payload) => updateAdminSlot(payload.slotId, {
            pricePerHour: payload.pricePerHour,
        }, token),
        onSuccess: async (slot) => {
            setNotice({ message: `${slot.name} narxi yangilandi.`, tone: 'success' });
            await queryClient.invalidateQueries({ queryKey: ['admin-pricing-slots', clubId] });
            await queryClient.invalidateQueries({ queryKey: ['admin-slots', clubId] });
            await queryClient.invalidateQueries({ queryKey: ['club-slots', clubId] });
        },
    });
    if (!(slotsQuery.data ?? []).length) {
        return (_jsx(EmptyState, { title: "No slots to price", description: "Pricing page slotlar mavjud bo'lganda ishlaydi." }));
    }
    const presets = [90000, 120000, 150000, 200000];
    return (_jsxs("div", { className: "flex flex-col gap-5 pb-24", children: [_jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-5", children: [_jsx("p", { className: "eyebrow", children: "Pricing Control" }), _jsx("h1", { className: "section-title", children: "Narxlar boshqaruvi" }), _jsx("p", { className: "section-copy", children: "Hozircha MVP pricing slot price per hour asosida boshqariladi. Keyin weekend va peak rate qo'shiladi." })] }), _jsx("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: presets.map((price) => (_jsxs("div", { className: "rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4", children: [_jsx("span", { className: "mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]", children: "Preset" }), _jsx("strong", { className: "text-[20px] font-normal text-[#A855F7]", children: price.toLocaleString() })] }, price))) })] }), _jsxs("section", { className: "surface-card p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "eyebrow", children: "Slot Rates" }), _jsx("h2", { className: "section-title", children: "Har bir slot uchun rate" })] }), _jsx("div", { className: "space-y-3", children: slotsQuery.data?.map((slot) => (_jsxs("div", { className: "rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4", children: [_jsx("div", { className: "mb-3 flex items-start justify-between gap-3", children: _jsxs("div", { children: [_jsxs("strong", { className: "block text-[16px] font-normal text-white", children: [slot.name, " (", slot.type.toUpperCase(), ")"] }), _jsxs("span", { className: "mt-1 block font-['Inter'] text-[13px] text-[#9CA3AF]", children: ["Hozirgi rate: ", slot.pricePerHour.toLocaleString(), " so'm / hour"] })] }) }), _jsx("div", { className: "flex flex-wrap gap-2", children: presets.map((price) => (_jsx("button", { type: "button", className: `h-[40px] rounded-[12px] px-4 text-[12px] font-normal ${slot.pricePerHour === price
                                            ? 'bg-[#7C3AED] text-white'
                                            : 'border border-[rgba(255,255,255,0.08)] bg-[#0B0D13] text-white'}`, onClick: () => updateMutation.mutate({
                                            slotId: slot.id,
                                            pricePerHour: price,
                                        }), children: price.toLocaleString() }, price))) })] }, slot.id))) })] })] }));
}
