import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SectionHeader } from '../components/shared/SectionHeader';
import { useAppStore } from '../store/app-store';
export function WalletPage() {
    const user = useAppStore((state) => state.user);
    return (_jsx("div", { className: "stack-lg", children: _jsxs("section", { className: "panel-surface", children: [_jsx(SectionHeader, { title: "Hamyon va sodiqlik", description: "Hozircha bu bo'limning asosiy ko'rinishi tayyor. Keyingi bosqichda real tranzaksiyalar ulanadi." }), _jsxs("div", { className: "triple-grid", children: [_jsxs("div", { className: "metric-card", children: [_jsx("span", { children: "Sodiqlik ballari" }), _jsx("strong", { children: user?.loyaltyPoints ?? 0 })] }), _jsxs("div", { className: "metric-card", children: [_jsx("span", { children: "Cashback" }), _jsx("strong", { children: "0 so'm" })] }), _jsxs("div", { className: "metric-card", children: [_jsx("span", { children: "Daraja" }), _jsx("strong", { children: "Boshlang'ich" })] })] })] }) }));
}
