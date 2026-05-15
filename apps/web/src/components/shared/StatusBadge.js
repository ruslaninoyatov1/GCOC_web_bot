import { jsx as _jsx } from "react/jsx-runtime";
const toneMap = {
    available: 'status-live',
    open: 'status-live',
    live: 'status-live',
    completed: 'status-live',
    success: 'status-live',
    active: 'status-active',
    confirmed: 'status-confirmed',
    checked_in: 'status-pending',
    reserved: 'status-pending',
    warning: 'status-pending',
    maintenance: 'status-danger',
    closed: 'status-danger',
    cancelled: 'status-danger',
    no_show: 'status-danger',
    danger: 'status-danger',
};
export function StatusBadge({ status, label, className }) {
    const toneClass = toneMap[status] ?? 'status-pending';
    return (_jsx("span", { className: `status-pill ${toneClass} ${className ?? ''}`.trim(), children: label ?? status.replaceAll('_', ' ') }));
}
