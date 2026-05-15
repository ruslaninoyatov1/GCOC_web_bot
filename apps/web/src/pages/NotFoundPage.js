import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
export function NotFoundPage() {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center px-[20px] py-20 text-center", children: [_jsx("div", { className: "mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-line bg-bg-1 text-[32px]", children: "404" }), _jsx("h1", { className: "text-[28px] font-normal text-white mb-2", children: "Sahifa topilmadi" }), _jsx("p", { className: "text-[14px] text-muted mb-8 max-w-sm", children: "Bu yo'l mavjud emas yoki eski link bo'lishi mumkin. Asosiy sahifaga qayting." }), _jsx(Link, { to: "/", className: "flex h-[52px] items-center justify-center rounded-[16px] bg-primary px-8 text-white font-normal", children: "Asosiy sahifa" })] }));
}
