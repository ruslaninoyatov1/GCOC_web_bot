import { jsx as _jsx } from "react/jsx-runtime";
export function SkeletonBlock({ className = '' }) {
    return _jsx("div", { className: `skeleton-block ${className}`.trim(), "aria-hidden": "true" });
}
