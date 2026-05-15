import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/shared/EmptyState';
import {
  getClubs,
  getMonthlyStats,
  getSnackStats,
  getSlotStats,
  getTodayStats,
  getWeeklyStats,
} from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminStatisticsPage() {
  const token = useAppStore((state) => state.token);
  const user = useAppStore((state) => state.user);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-stats'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';

  const todayQuery = useQuery({
    queryKey: ['stats-today', clubId, token],
    queryFn: () => getTodayStats(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  const weeklyQuery = useQuery({
    queryKey: ['stats-weekly', clubId, token],
    queryFn: () => getWeeklyStats(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  const monthlyQuery = useQuery({
    queryKey: ['stats-monthly', clubId, token],
    queryFn: () => getMonthlyStats(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  const slotQuery = useQuery({
    queryKey: ['stats-slots', clubId, token],
    queryFn: () => getSlotStats(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  const snackQuery = useQuery({
    queryKey: ['stats-snacks', clubId, token],
    queryFn: () => getSnackStats(clubId, token!),
    enabled: Boolean(token && clubId),
  });

  if (user?.role === 'user') {
    return (
      <EmptyState
        title="Admin only page"
        description="Statistics sahifasi faqat admin va super admin uchun ochiladi."
      />
    );
  }

  const weeklyMaxRevenue = Math.max(
    ...(weeklyQuery.data?.series.map((item) => item.revenue) ?? [1]),
  );
  const monthlyMaxRevenue = Math.max(
    ...(monthlyQuery.data?.series.map((item) => item.revenue) ?? [1]),
  );

  return (
    <div className="flex flex-col gap-5 pb-24">
      <section className="surface-card p-5">
        <div className="mb-5">
          <p className="eyebrow">Analytics Deck</p>
          <h1 className="section-title">Statistika dashboard</h1>
          <p className="section-copy">
            Revenue, booking oqimi, slot performance va snack sales bir ko'rishda.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: 'Bugungi tushum',
              value: `${(todayQuery.data?.revenue ?? 0).toLocaleString()} so'm`,
              tone: 'text-[#F59E0B]',
            },
            {
              label: 'Bronlar',
              value: `${todayQuery.data?.bookingCount ?? 0}`,
              tone: 'text-white',
            },
            {
              label: 'Tugallangan',
              value: `${todayQuery.data?.completedBookingCount ?? 0}`,
              tone: 'text-[#10B981]',
            },
            {
              label: 'Kelmaganlar %',
              value: `${todayQuery.data?.noShowRate ?? 0}%`,
              tone: 'text-[#EF4444]',
            },
          ].map((item) => (
            <div key={item.label} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4">
              <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">{item.label}</span>
              <strong className={`text-[24px] font-normal ${item.tone}`}>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="surface-card p-5">
          <div className="mb-4">
            <p className="eyebrow">7 Kunlik O'zgarish</p>
            <h2 className="section-title">Haftalik tushum</h2>
          </div>
          <div className="space-y-4">
            {(weeklyQuery.data?.series ?? []).map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-[14px] font-normal text-white">{item.label}</span>
                  <strong className="text-[13px] font-normal text-[#F59E0B]">{item.revenue.toLocaleString()} so'm</strong>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#11141C]">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#A855F7_0%,#7C3AED_100%)]"
                    style={{ width: `${(item.revenue / weeklyMaxRevenue) * 100}%` }}
                  />
                </div>
                <p className="mt-2 mb-0 font-['Inter'] text-[12px] leading-6 text-[#9CA3AF]">
                  {item.bookings} bron . {item.completed} tugallangan . {item.noShow} kelmadi
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="surface-card p-5">
          <div className="mb-4">
            <p className="eyebrow">30 Kunlik O'zgarish</p>
            <h2 className="section-title">Oylik tushum</h2>
          </div>
          <div className="space-y-4">
            {(monthlyQuery.data?.series ?? []).slice(-10).map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-[14px] font-normal text-white">{item.label}</span>
                  <strong className="text-[13px] font-normal text-[#06B6D4]">{item.revenue.toLocaleString()} so'm</strong>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#11141C]">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#06B6D4_0%,#10B981_100%)]"
                    style={{ width: `${(item.revenue / monthlyMaxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="surface-card p-5">
          <div className="mb-4">
            <p className="eyebrow">Joylar unumdorligi</p>
            <h2 className="section-title">Eng faol joylar</h2>
          </div>
          <div className="space-y-3">
            {(slotQuery.data ?? []).slice(0, 6).map((slot) => (
              <div key={slot.slotId} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <strong className="block text-[14px] font-normal text-white">
                      {slot.slotName} ({slot.slotType})
                    </strong>
                    <span className="mt-1 block font-['Inter'] text-[12px] text-[#9CA3AF]">
                      {slot.usageCount} sessiya . {slot.totalMinutes} daq
                    </span>
                  </div>
                  <strong className="text-[13px] font-normal text-[#A855F7]">
                    {slot.revenue.toLocaleString()} so'm
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="surface-card p-5">
          <div className="mb-4">
            <p className="eyebrow">Snacklar unumdorligi</p>
            <h2 className="section-title">Ko'p sotilgan snacklar</h2>
          </div>
          <div className="space-y-3">
            {(snackQuery.data?.topSnacks ?? []).slice(0, 6).map((snack) => (
              <div key={snack.snackId} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <strong className="block text-[14px] font-normal text-white">{snack.snackName}</strong>
                    <span className="mt-1 block font-['Inter'] text-[12px] text-[#9CA3AF]">
                      {snack.quantity} ta sotilgan
                    </span>
                  </div>
                  <strong className="text-[13px] font-normal text-[#F59E0B]">
                    {snack.revenue.toLocaleString()} so'm
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="surface-card p-5">
        <div className="mb-4">
          <p className="eyebrow">Ombor nazorati</p>
          <h2 className="section-title">Kam qolgan mahsulotlar</h2>
        </div>
        {(snackQuery.data?.lowStock ?? []).length ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {snackQuery.data?.lowStock.map((snack) => (
              <div key={snack.id} className="rounded-[18px] border border-[rgba(239,68,68,0.18)] bg-[rgba(239,68,68,0.08)] px-4 py-4">
                <strong className="block text-[15px] font-normal text-white">{snack.name}</strong>
                <span className="mt-2 block text-[13px] font-normal text-[#EF4444]">{snack.stockQuantity} ta qolgan</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Hammasi joyida"
            description="Kam qolgan mahsulotlar yo'q."
          />
        )}
      </section>
    </div>
  );
}


