import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  Monitor, 
  ChevronRight,
  Calendar,
  Zap,
  ArrowUpRight,
  Settings
} from 'lucide-react';
import {
  getActiveSessions,
  getAdminBookings,
  getClubs,
  getLiveSlots,
  getSnackStats,
  getTodayStats,
} from '../lib/api';
import { useAppStore } from '../store/app-store';

function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  color,
}: {
  label: string;
  value: string;
  icon: any;
  trend?: string;
  color: 'purple' | 'cyan' | 'green' | 'orange';
}) {
  const colors = {
    purple: 'text-[var(--purple-bright)] bg-[var(--purple)]/10 border-[var(--purple)]/20',
    cyan: 'text-[var(--cyan)] bg-[var(--cyan)]/10 border-[var(--cyan)]/20',
    green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  };

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/5 bg-[#0B0D13] p-6 transition-all hover:border-white/10">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-normal text-[#6B7280]">{label}</p>
          <h3 className="mt-1 text-[28px] font-normal tracking-tight text-white">{value}</h3>
          
          {trend && (
            <div className="mt-4 flex items-center gap-1.5 text-[12px] font-normal text-emerald-400">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10">
                <TrendingUp className="h-3 w-3" />
              </div>
              {trend} <span className="font-normal text-[#4B5563]">o'sish</span>
            </div>
          )}
        </div>
        
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const token = useAppStore((state) => state.token);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-dashboard'],
    queryFn: getClubs,
  });

  const club = clubsQuery.data?.[0];
  const clubId = club?.id ?? '';

  const todayQuery = useQuery({
    queryKey: ['admin-dashboard-today', clubId, token],
    queryFn: () => getTodayStats(clubId, token!),
    enabled: Boolean(clubId && token),
  });

  const bookingsQuery = useQuery({
    queryKey: ['admin-dashboard-bookings', clubId, token],
    queryFn: () => getAdminBookings(clubId, token!),
    enabled: Boolean(clubId && token),
  });

  const sessionsQuery = useQuery({
    queryKey: ['admin-dashboard-sessions', clubId, token],
    queryFn: () => getActiveSessions(clubId, token!),
    enabled: Boolean(clubId && token),
  });

  const slotsQuery = useQuery({
    queryKey: ['admin-dashboard-slots', clubId],
    queryFn: () => getLiveSlots(clubId),
    enabled: Boolean(clubId),
  });

  const snacksQuery = useQuery({
    queryKey: ['admin-dashboard-snacks', clubId, token],
    queryFn: () => getSnackStats(clubId, token!),
    enabled: Boolean(clubId && token),
  });

  const upcomingBookings = useMemo(
    () =>
      bookingsQuery.data?.filter((booking) =>
        ['confirmed', 'checked_in'].includes(booking.status),
      ) ?? [],
    [bookingsQuery.data],
  );

  const availableSlots = slotsQuery.data?.filter((slot) => slot.status === 'available') ?? [];

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Top Welcome Bar */}
      <section className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[28px] font-normal tracking-tight text-white">Salom, Admin 👋</h1>
          <p className="text-[14px] text-[#9CA3AF]">Klubingizning hozirgi holati va statistikasi.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#0B0D13] px-4 py-2.5 text-[13px] font-normal text-white">
            <Calendar className="h-4 w-4 text-[var(--purple-bright)]" />
            {new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <button className="h-10 w-10 items-center justify-center rounded-xl border border-white/5 bg-[#0B0D13] text-white hover:bg-white/5 hidden sm:flex">
             <Zap className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Primary Stats */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Bugungi tushum"
          value={`${(todayQuery.data?.revenue ?? 0).toLocaleString()} so'm`}
          icon={TrendingUp}
          trend="+12.5%"
          color="orange"
        />
        <StatCard
          label="Faol o'yinchilar"
          value={`${sessionsQuery.data?.length ?? 0} kishi`}
          icon={Users}
          color="green"
        />
        <StatCard
          label="O'rtacha vaqt"
          value={`${todayQuery.data?.averageSessionDurationMinutes ?? 0} min`}
          icon={Clock}
          color="purple"
        />
        <StatCard
          label="Bo'sh zonalar"
          value={`${availableSlots.length} ta`}
          icon={Monitor}
          color="cyan"
        />
      </section>

      {/* Secondary Content Area */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]">
        {/* Main Feed */}
        <div className="space-y-8">
          {/* Quick Shortcuts */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'QR Skaner', to: '/admin/qr-scanner', icon: Zap, color: 'text-purple-400 bg-purple-500/10' },
              { label: 'Yangi bron', to: '/admin/bookings', icon: Calendar, color: 'text-emerald-400 bg-emerald-500/10' },
              { label: 'Slotlar', to: '/admin/slots', icon: Monitor, color: 'text-cyan-400 bg-cyan-500/10' },
              { label: 'Sozlamalar', to: '/admin/settings', icon: Settings, color: 'text-orange-400 bg-orange-500/10' },
            ].map((item) => (
              <Link 
                key={item.label}
                to={item.to}
                className="flex flex-col items-center gap-3 rounded-[24px] border border-white/5 bg-[#0B0D13] p-5 transition-all hover:bg-[#121620]"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="text-[13px] font-normal text-white">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Bookings Queue */}
          <div className="rounded-[28px] border border-white/5 bg-[#0B0D13]">
            <div className="flex items-center justify-between border-b border-white/5 px-8 py-6">
              <h3 className="text-[18px] font-normal text-white">Yaqinlashayotgan bronlar</h3>
              <Link to="/admin/bookings" className="text-[13px] font-normal text-[var(--purple-bright)] hover:underline">
                Barchasi
              </Link>
            </div>
            
            <div className="divide-y divide-white/5 px-4">
               {upcomingBookings.slice(0, 5).map((booking) => (
                 <div key={booking.id} className="flex items-center justify-between py-5 px-4">
                   <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-[14px] font-normal text-white">
                        {booking.user?.firstName?.[0] ?? 'M'}
                      </div>
                      <div>
                         <p className="text-[15px] font-normal text-white">{booking.user?.firstName ?? 'Mehmon'}</p>
                         <p className="text-[12px] text-[#6B7280]">{booking.slot.name} • {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                   </div>
                   <span className={`rounded-full px-2.5 py-1 text-[10px] font-normal uppercase tracking-tighter ${
                     booking.status === 'checked_in' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--purple)]/10 text-[var(--purple-bright)]'
                   }`}>
                     {booking.status}
                   </span>
                 </div>
               ))}
               {!upcomingBookings.length && (
                 <div className="py-12 text-center text-[#4B5563]">Hozircha bronlar yo'q</div>
               )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
           {/* Device Status */}
           <div className="rounded-[28px] border border-white/5 bg-[#0B0D13] p-6">
              <h3 className="mb-6 text-[16px] font-normal text-white">Uskunalar holati</h3>
              <div className="space-y-3">
                 {slotsQuery.data?.slice(0, 8).map(slot => (
                   <div key={slot.id} className="flex items-center justify-between rounded-xl bg-white/5 p-3.5">
                      <div className="flex items-center gap-3">
                         <div className={`h-2 w-2 rounded-full ${
                           slot.status === 'available' ? 'bg-emerald-500' : 
                           slot.status === 'maintenance' ? 'bg-orange-500' : 'bg-red-500'
                         }`} />
                         <span className="text-[14px] font-normal text-white">{slot.name}</span>
                      </div>
                      <span className="text-[11px] font-normal text-[#6B7280] uppercase tracking-widest">{slot.type}</span>
                   </div>
                 ))}
              </div>
           </div>

           {/* Inventory Stats */}
           <div className="rounded-[28px] border border-white/5 bg-[#0B0D13] p-6">
              <h3 className="mb-6 text-[16px] font-normal text-white">Ommabop mahsulotlar</h3>
              <div className="space-y-5">
                 {(snacksQuery.data?.topSnacks ?? []).slice(0, 4).map((snack, idx) => (
                    <div key={snack.snackId} className="flex items-center justify-between">
                       <span className="text-[14px] font-normal text-[#9CA3AF]">{idx+1}. {snack.snackName}</span>
                       <span className="text-[14px] font-normal text-white">{snack.quantity} ta</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}


