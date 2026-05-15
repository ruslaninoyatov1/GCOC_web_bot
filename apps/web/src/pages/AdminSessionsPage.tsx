import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  extendSession,
  finishSession,
  getActiveSessions,
  getClubs,
  pauseSession,
  resumeSession,
} from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminSessionsPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'admin-sessions'],
    queryFn: getClubs,
  });

  const clubId = clubsQuery.data?.[0]?.id ?? 'demo-club';

  const sessionsQuery = useQuery({
    queryKey: ['admin-sessions', clubId, token],
    queryFn: () => getActiveSessions(clubId, token!),
    enabled: Boolean(clubId && token),
    refetchInterval: 30_000,
  });

  const sessionStats = useMemo(() => {
    const items = sessionsQuery.data ?? [];
    return {
      live: items.length,
      paused: items.filter((item) => item.status === 'paused').length,
      overtime: items.filter((item) => item.isOvertime).length,
      totalRevenue: items.reduce((sum, item) => sum + item.totalPrice, 0),
    };
  }, [sessionsQuery.data]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-sessions', clubId] });
    await queryClient.invalidateQueries({ queryKey: ['admin-dashboard-sessions', clubId] });
    await queryClient.invalidateQueries({ queryKey: ['admin-bookings', clubId] });
  };

  const pauseMutation = useMutation({
    mutationFn: (sessionId: string) => pauseSession(sessionId, token!),
    onSuccess: async (session) => {
      setNotice({ message: `${session.slot.name} to'xtatildi.`, tone: 'warning' });
      await refresh();
    },
  });

  const resumeMutation = useMutation({
    mutationFn: (sessionId: string) => resumeSession(sessionId, token!),
    onSuccess: async (session) => {
      setNotice({ message: `${session.slot.name} davom ettirildi.`, tone: 'success' });
      await refresh();
    },
  });

  const extendMutation = useMutation({
    mutationFn: (payload: { sessionId: string; minutes: 30 | 60 }) =>
      extendSession(payload.sessionId, payload.minutes, token!),
    onSuccess: async (session) => {
      setNotice({ message: `${session.slot.name} vaqti uzaytirildi.`, tone: 'info' });
      await refresh();
    },
  });

  const finishMutation = useMutation({
    mutationFn: (sessionId: string) => finishSession(sessionId, token!),
    onSuccess: async (session) => {
      setNotice({ message: `${session.slot.name} yakunlandi.`, tone: 'success' });
      await refresh();
    },
  });

  return (
    <div className="flex flex-col gap-5 pb-24">
      <section className="surface-card p-5">
        <div className="mb-5">
          <p className="eyebrow">Session Command</p>
          <h1 className="section-title">Faol sessiyalar</h1>
          <p className="section-copy">
            Timer, extension, pause va finish oqimlari shu yerda. Kassa va floor control uchun markaziy ko‘rinish.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Live', value: `${sessionStats.live}`, tone: 'text-[#10B981]' },
            { label: 'Paused', value: `${sessionStats.paused}`, tone: 'text-[#F59E0B]' },
            { label: 'Overtime', value: `${sessionStats.overtime}`, tone: 'text-[#EF4444]' },
            { label: 'Running total', value: `${sessionStats.totalRevenue.toLocaleString()} so'm`, tone: 'text-white' },
          ].map((item) => (
            <div key={item.label} className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] px-4 py-4">
              <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">
                {item.label}
              </span>
              <strong className={`text-[24px] font-normal ${item.tone}`}>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>

      {(sessionsQuery.data ?? []).length ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {sessionsQuery.data?.map((session) => (
            <article
              key={session.id}
              className="surface-card relative overflow-hidden p-5"
            >
              <div className="absolute right-[-60px] top-[-50px] h-[160px] w-[160px] rounded-full bg-[rgba(124,58,237,0.12)] blur-[90px]" />
              <div className="relative z-10">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-1 text-[11px] font-normal uppercase tracking-[0.18em] text-[#A855F7]">
                      {session.user.firstName} . {session.slot.type.toUpperCase()}
                    </p>
                    <h3 className="m-0 text-[20px] font-normal text-white">{session.slot.name}</h3>
                  </div>
                  <span
                    className={`rounded-full px-3 py-2 text-[11px] font-normal uppercase ${
                      session.status === 'active'
                        ? 'bg-[rgba(16,185,129,0.12)] text-[#10B981]'
                        : 'bg-[rgba(245,158,11,0.12)] text-[#F59E0B]'
                    }`}
                  >
                    {session.status === 'active' ? 'Faol' : 'To‘xtatilgan'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
                    <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">Qoldi</span>
                    <strong className={`text-[22px] font-normal ${session.remainingTimeMinutes <= 5 ? 'text-[#EF4444]' : 'text-white'}`}>
                      {session.remainingTimeMinutes > 0 ? `${session.remainingTimeMinutes} daq` : 'VAQTI TUGADI'}
                    </strong>
                  </div>
                  <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
                    <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">Extra</span>
                    <strong className="text-[22px] font-normal text-[#A855F7]">{session.extraMinutes} daq</strong>
                  </div>
                  <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
                    <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">Narx</span>
                    <strong className="text-[18px] font-normal text-[#F59E0B]">{session.totalPrice.toLocaleString()} so'm</strong>
                  </div>
                  <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[#11141C] p-4">
                    <span className="mb-2 block text-[12px] font-normal uppercase tracking-[0.16em] text-[#6B7280]">Overtime</span>
                    <strong className={`text-[18px] font-normal ${session.isOvertime ? 'text-[#EF4444]' : 'text-[#10B981]'}`}>
                      {session.isOvertime ? 'Ha' : 'Yo‘q'}
                    </strong>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="h-[44px] rounded-[14px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] text-[13px] font-normal text-white"
                    onClick={() =>
                      session.status === 'active'
                        ? pauseMutation.mutate(session.id)
                        : resumeMutation.mutate(session.id)
                    }
                  >
                    {session.status === 'active' ? 'To‘xtatish' : 'Davom ettirish'}
                  </button>
                  <button
                    type="button"
                    className="h-[44px] rounded-[14px] border border-[rgba(168,85,247,0.18)] bg-[rgba(124,58,237,0.12)] text-[13px] font-normal text-white"
                    onClick={() => extendMutation.mutate({ sessionId: session.id, minutes: 30 })}
                  >
                    +30 daq
                  </button>
                  <button
                    type="button"
                    className="h-[44px] rounded-[14px] border border-[rgba(168,85,247,0.18)] bg-[rgba(124,58,237,0.12)] text-[13px] font-normal text-white"
                    onClick={() => extendMutation.mutate({ sessionId: session.id, minutes: 60 })}
                  >
                    +1 soat
                  </button>
                  <button
                    type="button"
                    className="h-[44px] rounded-[14px] bg-[rgba(239,68,68,0.88)] text-[13px] font-normal text-white"
                    onClick={() => finishMutation.mutate(session.id)}
                  >
                    Yakunlash
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="surface-card p-8 text-center">
          <h3 className="mb-2 text-[18px] font-normal text-white">Faol sessiyalar yo'q</h3>
          <p className="m-0 font-['Inter'] text-[14px] leading-7 text-[#9CA3AF]">
            Check-in qilingan userlar session start bo‘lganda shu yerda ko‘rinadi.
          </p>
        </div>
      )}
    </div>
  );
}


