import { useState } from 'react';
import { Link } from 'react-router-dom';
import { openInExternalBrowser } from '../lib/telegram';
import { useAppStore } from '../store/app-store';
import { deleteAccount } from '../lib/api';

function ProfileMetric({
  label,
  value,
  tone = 'default',
  icon,
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
}) {
  const toneClasses = {
    default: 'text-white border-white/5 bg-white/5',
    success: 'text-[#10B981] border-[#10B981]/10 bg-[#10B981]/5',
    warning: 'text-[#F59E0B] border-[#F59E0B]/10 bg-[#F59E0B]/5',
    danger: 'text-[#EF4444] border-[#EF4444]/10 bg-[#EF4444]/5',
  };

  return (
    <div className={`rounded-[24px] border p-5 transition-all hover:bg-white/[0.08] ${toneClasses[tone]}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon && <span className="opacity-60">{icon}</span>}
        <span className="text-[10px] font-normal uppercase tracking-widest opacity-60">{label}</span>
      </div>
      <strong className="block text-[15px] font-normal leading-tight">{value}</strong>
    </div>
  );
}

export function ProfilePage() {
  const user = useAppStore((state) => state.user);
  const token = useAppStore((state) => state.token);
  const logout = useAppStore((state) => state.logout);
  const [isDeleting, setIsDeleting] = useState(false);
  const initials = `${user?.firstName?.[0] ?? 'G'}${user?.lastName?.[0] ?? ''}`;

  const handleDeleteAccount = async () => {
    if (!window.confirm('Haqiqatan ham profilingizni va barcha ma’lumotlaringizni butunlay o‘chirib tashlamoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccount(token!);
      logout();
      window.location.href = '/';
    } catch (error) {
      alert('Xatolik yuz berdi: ' + (error instanceof Error ? error.message : 'Noma’lum xato'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <section className="relative mt-4 overflow-hidden rounded-[32px] border border-white/5 bg-[#121620] p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--purple)]/10 blur-[80px]" />
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="relative mb-6">
            <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-[var(--purple-bright)] bg-[#0B0D13] shadow-[0_0_40px_rgba(139,92,246,0.3)]">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <span className="text-[36px] font-normal text-white">{initials}</span>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full border-4 border-[#121620] bg-[#10B981] shadow-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
          </div>

          <p className="eyebrow !text-[var(--cyan)]">Tizim foydalanuvchisi</p>
          <h2 className="text-[32px] font-normal tracking-tight text-white mb-1">
            {user?.firstName ?? 'Mehmon'} {user?.lastName ?? ''}
          </h2>
          <p className="text-[15px] font-normal text-[#9CA3AF]">@{user?.username ?? 'gcos_player'}</p>
        </div>

        <div className="relative z-10 mt-8 rounded-2xl border border-white/5 bg-white/5 p-5">
           <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-normal text-[#6B7280] uppercase tracking-widest">Sodiqlik darajasi</span>
              <span className="text-[12px] font-normal text-[var(--purple-bright)]">{user?.registrationCompleted ? 'PRO' : 'NEW'}</span>
           </div>
           <div className="h-2 w-full rounded-full bg-[#0B0D13] overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[var(--purple)] to-[var(--cyan)] transition-all duration-1000" style={{ width: user?.registrationCompleted ? '85%' : '20%' }} />
           </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <ProfileMetric
          label="Sodiqlik"
          value={`${user?.loyaltyPoints ?? 0} ball`}
          tone="warning"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}
        />
        <ProfileMetric
          label="Rol"
          value={user?.role === 'user' ? 'O\'yinchi' : 'Admin'}
          tone="success"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
        />
        <ProfileMetric label="Telefon" value={user?.phone ?? '-'} />
        <ProfileMetric label="ID" value={user?.telegramId ?? '-'} />
      </section>

      <section className="surface-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="eyebrow">Musobaqalar</p>
            <h3 className="text-[22px] font-normal text-white">GCOS Turnirlari</h3>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-[var(--purple)]/10 text-[var(--purple-bright)] flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55.47.98.97 1.21C11.47 18.44 12 19 12 19s.53-.56 1.03-.79c.5-.23.97-.66.97-1.21v-2.34"/><path d="M12 2.5A2.5 2.5 0 0 0 9.5 5V9a2.5 2.5 0 0 0 5 0V5a2.5 2.5 0 0 0-2.5-2.5Z"/></svg>
          </div>
        </div>
        
        <p className="text-[14px] text-[#9CA3AF] mb-6 leading-relaxed">
          O'z mahoratingizni ko'rsating va qimmatbaho sovg'alarni yutib oling. Barcha faol turnirlar shu yerda.
        </p>

        <Link
          to="/tournaments"
          className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-[16px] font-normal text-white transition-all active:scale-[0.98] hover:bg-white/10"
        >
          Musobaqalarda qatnashish
        </Link>
      </section>

      {user?.role !== 'user' && (
        <section className="surface-card p-6">
          <div className="mb-6">
            <p className="eyebrow">Boshqaruv</p>
            <h3 className="text-[22px] font-normal text-white">Administrator paneli</h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Link
              to="/admin"
              className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-[var(--purple)] text-[16px] font-normal text-white shadow-[0_0_30px_rgba(124,58,237,0.3)]"
            >
              Panelni ochish
            </Link>
            
            <button
              onClick={() => openInExternalBrowser('/admin/qr-scanner')}
              className="h-[54px] w-full rounded-2xl bg-white/5 border border-white/10 text-[14px] font-normal text-white"
            >
              QR Skaner (External)
            </button>
          </div>
        </section>
      )}

      <footer className="mt-4 flex flex-col gap-4">
        <button
          onClick={logout}
          className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-white/5 border border-white/5 text-[15px] font-normal text-white transition-all active:scale-[0.98]"
        >
          Tizimdan chiqish
        </button>
        
        <button
          onClick={handleDeleteAccount}
          disabled={isDeleting}
          className="flex h-[60px] w-full items-center justify-center rounded-2xl border border-red-500/10 bg-red-500/5 text-[15px] font-normal text-red-500 transition-all active:scale-[0.98] hover:bg-red-500/10"
        >
          {isDeleting ? 'O\'chirilmoqda...' : 'Profilni butunlay o\'chirish'}
        </button>
      </footer>
    </div>
  );
}


