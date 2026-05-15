import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function SectionHeader({ title, description, action }) {
    return (_jsxs("div", { className: "section-header", children: [_jsxs("div", { children: [_jsx("h2", { children: title }), description ? _jsx("p", { children: description }) : null] }), action] }));
}
