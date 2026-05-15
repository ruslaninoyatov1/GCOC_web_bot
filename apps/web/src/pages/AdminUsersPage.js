import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Search, Plus, Wallet, ChevronRight, History, Trash2 } from 'lucide-react';
import { getUsers, topUpUserBalance, deleteUser } from '../lib/api';
import { useAppStore } from '../store/app-store';
export function AdminUsersPage() {
    const token = useAppStore((state) => state.token);
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [topUpAmount, setTopUpAmount] = useState('');
    const [description, setDescription] = useState('');
    const usersQuery = useQuery({
        queryKey: ['admin-users'],
        queryFn: () => getUsers(token),
        enabled: !!token,
    });
    const topUpMutation = useMutation({
        mutationFn: (data) => topUpUserBalance(data.userId, data.amount, data.description, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            setSelectedUser(null);
            setTopUpAmount('');
            setDescription('');
            alert('Balans muvaffaqiyatli to\'ldirildi!');
        },
        onError: (error) => {
            alert('Xatolik: ' + error.message);
        }
    });
    const deleteMutation = useMutation({
        mutationFn: (userId) => deleteUser(userId, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            alert('Foydalanuvchi o\'chirildi');
        },
        onError: (error) => {
            alert('Xatolik: ' + error.message);
        }
    });
    const filteredUsers = usersQuery.data?.filter(user => user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.includes(searchTerm));
    const handleTopUp = (e) => {
        e.preventDefault();
        if (!selectedUser || !topUpAmount)
            return;
        topUpMutation.mutate({
            userId: selectedUser.id,
            amount: Number(topUpAmount),
            description: description || 'Balansni to\'ldirish (Admin)'
        });
    };
    return (_jsxs("div", { className: "space-y-8", children: [_jsx("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: _jsxs("div", { children: [_jsx("h1", { className: "text-[28px] font-normal text-white", children: "Foydalanuvchilar" }), _jsx("p", { className: "text-[14px] text-[#6B7280] mt-1", children: "Mijozlar ro'yxati va balansni boshqarish" })] }) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-8", children: [_jsxs("div", { className: "lg:col-span-2 space-y-6", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-4 top-1/2 -translate-y-1/2 text-[#4B5563]", size: 20 }), _jsx("input", { type: "text", placeholder: "Ism, foydalanuvchi nomi yoki telefon bo'yicha qidirish...", className: "h-[56px] w-full rounded-2xl border border-white/5 bg-[#121620] pl-12 pr-6 text-white outline-none focus:border-[var(--purple-bright)] transition-all", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value) })] }), _jsx("div", { className: "surface-card overflow-hidden", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left", children: [_jsx("thead", { className: "border-b border-white/5 bg-white/[0.02]", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]", children: "Foydalanuvchi" }), _jsx("th", { className: "px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]", children: "Telefon" }), _jsx("th", { className: "px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]", children: "Balans" }), _jsx("th", { className: "px-6 py-4 text-[12px] font-normal uppercase tracking-widest text-[#6B7280]", children: "Amallar" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: usersQuery.isLoading ? ([1, 2, 3, 4, 5].map(i => (_jsx("tr", { className: "animate-pulse", children: _jsx("td", { colSpan: 4, className: "px-6 py-4", children: _jsx("div", { className: "h-12 w-full rounded-xl bg-white/5" }) }) }, i)))) : filteredUsers?.map((user) => (_jsxs("tr", { className: "hover:bg-white/[0.02] transition-colors", children: [_jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "h-10 w-10 rounded-full bg-gradient-to-br from-[var(--purple)] to-[var(--cyan)] flex items-center justify-center text-white font-bold", children: user.firstName?.[0] ?? 'U' }), _jsxs("div", { children: [_jsxs("p", { className: "text-[14px] font-normal text-white", children: [user.firstName, " ", user.lastName] }), _jsxs("p", { className: "text-[12px] text-[#6B7280]", children: ["@", user.username] })] })] }) }), _jsx("td", { className: "px-6 py-4 text-[14px] text-[#9CA3AF]", children: user.phone || '-' }), _jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Wallet, { size: 14, className: "text-[#F59E0B]" }), _jsxs("span", { className: "text-[14px] font-normal text-white", children: [Number(user.balance).toLocaleString(), " GC"] })] }) }), _jsx("td", { className: "px-6 py-4", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("button", { onClick: () => setSelectedUser(user), className: "flex items-center gap-1.5 text-[13px] text-[var(--purple-bright)] hover:underline", children: ["To'ldirish ", _jsx(ChevronRight, { size: 14 })] }), _jsx("button", { onClick: () => {
                                                                            if (confirm(`${user.firstName}ni o'chirib tashlamoqchimisiz?`)) {
                                                                                deleteMutation.mutate(user.id);
                                                                            }
                                                                        }, className: "p-2 rounded-lg text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors", title: "O'chirish", children: _jsx(Trash2, { size: 16 }) })] }) })] }, user.id))) })] }) }) })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "surface-card p-8", children: [_jsxs("div", { className: "flex items-center gap-3 mb-8", children: [_jsx("div", { className: "h-10 w-10 rounded-xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center", children: _jsx(Plus, { size: 20 }) }), _jsx("h2", { className: "text-[18px] font-normal text-white", children: "Balansni to'ldirish" })] }), selectedUser ? (_jsxs("form", { onSubmit: handleTopUp, className: "space-y-6", children: [_jsxs("div", { className: "rounded-2xl bg-white/5 p-4 border border-white/5", children: [_jsx("p", { className: "text-[11px] text-[#6B7280] uppercase tracking-widest mb-1", children: "Tanlangan foydalanuvchi" }), _jsxs("p", { className: "text-[15px] text-white", children: [selectedUser.firstName, " ", selectedUser.lastName] }), _jsxs("p", { className: "text-[12px] text-[var(--purple-bright)] mt-1", children: ["Hozirgi balans: ", Number(selectedUser.balance).toLocaleString(), " GC"] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[12px] text-[#6B7280] uppercase tracking-widest pl-1", children: "Summa (GC)" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "number", required: true, placeholder: "Masalan: 10000", className: "h-[54px] w-full rounded-2xl border border-white/5 bg-[#0B0D13] pl-5 pr-12 text-white outline-none focus:border-[var(--purple-bright)] transition-all", value: topUpAmount, onChange: (e) => setTopUpAmount(e.target.value) }), _jsx("span", { className: "absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-[#4B5563]", children: "GC" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[12px] text-[#6B7280] uppercase tracking-widest pl-1", children: "Izoh (ixtiyoriy)" }), _jsx("textarea", { placeholder: "To'lov turi yoki sababi...", className: "w-full rounded-2xl border border-white/5 bg-[#0B0D13] p-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all min-h-[100px] resize-none", value: description, onChange: (e) => setDescription(e.target.value) })] }), _jsxs("div", { className: "flex gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: () => setSelectedUser(null), className: "flex-1 h-[56px] rounded-2xl bg-white/5 text-white text-[15px] font-normal hover:bg-white/10 transition-all", children: "Bekor qilish" }), _jsx("button", { type: "submit", disabled: topUpMutation.isPending, className: "flex-[2] h-[56px] rounded-2xl bg-[var(--purple)] text-white text-[15px] font-normal shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all disabled:opacity-50", children: topUpMutation.isPending ? 'Saqlanmoqda...' : 'To\'ldirish' })] })] })) : (_jsxs("div", { className: "py-20 text-center flex flex-col items-center", children: [_jsx("div", { className: "h-16 w-16 rounded-full bg-white/5 flex items-center justify-center text-[#4B5563] mb-4", children: _jsx(Users, { size: 32 }) }), _jsx("p", { className: "text-[14px] text-[#6B7280] max-w-[180px]", children: "Balansni to'ldirish uchun ro'yxatdan foydalanuvchini tanlang" })] }))] }), _jsxs("div", { className: "surface-card p-8", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6", children: [_jsx(History, { size: 18, className: "text-[#6B7280]" }), _jsx("h3", { className: "text-[16px] font-normal text-white", children: "Oxirgi amallar" })] }), _jsx("p", { className: "text-[13px] text-[#6B7280] text-center py-4", children: "Hozircha amallar yo'q" })] })] })] })] }));
}
