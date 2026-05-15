import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { EmptyState } from './EmptyState';
import { useAppStore } from '../../store/app-store';

export function AdminRouteGuard() {
  const location = useLocation();
  const user = useAppStore((state) => state.user);
  const bootstrapped = useAppStore((state) => state.bootstrapped);

  if (!bootstrapped) {
    return (
      <EmptyState
        title="Checking admin access"
        description="App bootstrap tugashi bilan admin huquqlari tekshiriladi."
      />
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role === 'user') {
    return (
      <EmptyState
        title="Admin access required"
        description="Bu bo'lim faqat admin yoki super admin uchun ochiladi."
      />
    );
  }

  return <Outlet />;
}


