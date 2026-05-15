import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ToastBanner({ notice, onClose }) {
    return (_jsxs("div", { className: `toast-banner toast-${notice.tone ?? 'info'}`, role: "status", "aria-live": "polite", children: [_jsxs("div", { children: [_jsx("strong", { children: (notice.tone ?? 'info').toUpperCase() }), _jsx("p", { children: notice.message })] }), _jsx("button", { type: "button", className: "toast-close-button", onClick: onClose, "aria-label": "Dismiss notification", children: "Close" })] }));
}
