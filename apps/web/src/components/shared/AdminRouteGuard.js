import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { EmptyState } from './EmptyState';
import { useAppStore } from '../../store/app-store';
export function AdminRouteGuard() {
    const location = useLocation();
    const user = useAppStore((state) => state.user);
    const bootstrapped = useAppStore((state) => state.bootstrapped);
    if (!bootstrapped) {
        return (_jsx(EmptyState, { title: "Checking admin access", description: "App bootstrap tugashi bilan admin huquqlari tekshiriladi." }));
    }
    if (!user) {
        return _jsx(Navigate, { to: "/admin/login", replace: true, state: { from: location.pathname } });
    }
    if (user.role === 'user') {
        return (_jsx(EmptyState, { title: "Admin access required", description: "Bu bo'lim faqat admin yoki super admin uchun ochiladi." }));
    }
    return _jsx(Outlet, {});
}
