import { startTransition, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ToastBanner } from '../shared/ToastBanner';
import { useBootstrapApp } from '../../hooks/useBootstrapApp';
import { useRealtime } from '../../hooks/useRealtime';
import { useAppStore } from '../../store/app-store';
import { getMyNotifications, getClubs } from '../../lib/api';

const tabs = [
  {
    to: '/',
    label: 'Asosiy',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    to: '/booking/slots',
    label: 'Bron',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  { to: '/qr', label: 'QR', isQr: true },
  {
    to: '/bookings',
    label: 'Bronlarim',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 9V5.2A1.2 1.2 0 0 1 3.2 4h17.6A1.2 1.2 0 0 1 22 5.2V9" />
        <path d="M22 15v3.8a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 18.8V15" />
        <path d="M2 9c1.1 0 2 1.34 2 3s-.9 3-2 3" />
        <path d="M22 9c-1.1 0-2 1.34-2 3s.9 3 2 3" />
      </svg>
    ),
  },
  {
    to: '/profile',
    label: 'Profil',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export function AppLayout() {
  const location = useLocation();
  const { isBootstrapping } = useBootstrapApp();
  useRealtime();

  const token = useAppStore((state) => state.token);
  const user = useAppStore((state) => state.user);
  const clearNotice = useAppStore((state) => state.clearNotice);
  const notice = useAppStore((state) => state.notice);
  const notifications = useAppStore((state) => state.notifications);
  const syncNotifications = useAppStore((state) => state.syncNotifications);
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const notificationsQuery = useQuery({
    queryKey: ['my-notifications-layout', token],
    queryFn: () => getMyNotifications(token!),
    enabled: Boolean(token),
  });

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'layout'],
    queryFn: getClubs,
  });
  const club = clubsQuery.data?.[0];

  useEffect(() => {
    if (notificationsQuery.data) {
      syncNotifications(notificationsQuery.data);
    }
  }, [notificationsQuery.data, syncNotifications]);

  useEffect(() => {
    startTransition(() => {
      clearNotice();
    });
  }, [location.pathname, clearNotice]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => clearNotice(), 4200);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  return (
    <div className="app-frame">
      <div className="scanline" />
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-logo overflow-hidden flex items-center justify-center bg-transparent border-none scale-125 ml-1">
            <img src="/images/logo.png" alt="Logo" className="h-12 w-12 object-contain filter drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]" />
          </div>
          <div className="flex flex-col">
            <h1 className="brand-title !whitespace-normal !overflow-visible">{club?.name || 'GCOS'}</h1>
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[var(--cyan)] animate-pulse" />
              <p className="brand-subtitle">KIBERSPORT TIZIMI</p>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <Link to="/notifications" className="header-icon-button" aria-label="Bildirishnomalar">
            <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6.3 8A5.7 5.7 0 0 1 12 2.5 5.7 5.7 0 0 1 17.7 8c0 5.2 2.1 7.1 2.1 7.1H4.2S6.3 13.2 6.3 8Z" />
              <path d="M10 19a2.2 2.2 0 0 0 4 0" />
            </svg>
            {unreadCount > 0 ? <span className="header-icon-dot" /> : null}
          </Link>
          <Link to="/profile" className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-2xl hover:bg-white/10 transition-all active:scale-[0.98]">
            <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-[#F59E0B] to-[#FCD34D] flex items-center justify-center text-[#92400E] shadow-[0_0_12px_rgba(245,158,11,0.3)]">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            </div>
            <span className="text-[14px] font-normal text-white">
              {Number(user?.balance ?? 0).toLocaleString()} <span className="text-[10px] text-[#6B7280]">GC</span>
            </span>
          </Link>
        </div>
      </header>

      {notice ? <ToastBanner notice={notice} onClose={clearNotice} /> : null}

      <main className="page-shell">
        {isBootstrapping ? (
          <div className="surface-card p-4">
            <p className="eyebrow">Sinxronlash</p>
            <p className="section-copy !mt-2">Profil va jonli ma'lumotlar yuklanmoqda. Ilova ochilishi bloklanmaydi.</p>
          </div>
        ) : null}
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {tabs.map((tab) => {
          if (tab.isQr) {
            return (
              <NavLink key={tab.to} to={tab.to} className="bottom-nav-link qr-nav-link">
                <div className="qr-nav-shell">
                  <div className="qr-nav-core">
                    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h6v6H4z" />
                      <path d="M14 4h6v6h-6z" />
                      <path d="M4 14h6v6H4z" />
                      <path d="M15 15h1v1h-1z" />
                      <path d="M19 15h1v1h-1z" />
                      <path d="M15 19h1v1h-1z" />
                      <path d="M17 17h3v3h-3z" />
                    </svg>
                  </div>
                </div>
                <span>QR</span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `bottom-nav-link ${isActive ? 'bottom-nav-link-active' : ''}`
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}


