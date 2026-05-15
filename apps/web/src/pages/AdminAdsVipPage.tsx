import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import {
  createAdminAnnouncement,
  getAdminAnnouncements,
  getClubs,
  updateClub,
} from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminAdsVipPage() {
  const token = useAppStore((state) => state.token);
  const setNotice = useAppStore((state) => state.setNotice);
  const queryClient = useQueryClient();
  const [selectedClubId, setSelectedClubId] = useState('');
  const [isVip, setIsVip] = useState(false);
  const [priorityScore, setPriorityScore] = useState(0);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    message: '',
    buttonText: '',
    buttonUrl: '',
  });

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'ads-vip-admin'],
    queryFn: getClubs,
  });
  const announcementsQuery = useQuery({
    queryKey: ['announcements', 'admin'],
    queryFn: () => getAdminAnnouncements(token!),
    enabled: Boolean(token),
  });

  const selectedClub =
    clubsQuery.data?.find((club) => club.id === selectedClubId) ?? null;

  const vipMutation = useMutation({
    mutationFn: (payload: { id: string; isVip: boolean; priorityScore: number }) =>
      updateClub(
        payload.id,
        {
          isVip: payload.isVip,
          priorityScore: payload.priorityScore,
        },
        token!,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clubs'] });
      setNotice({ tone: 'success', message: "VIP va priority sozlamalari saqlandi." });
    },
    onError: (error) => {
      setNotice({
        tone: 'danger',
        message: error instanceof Error ? error.message : "VIP sozlamalarini saqlab bo'lmadi.",
      });
    },
  });

  const bannerMutation = useMutation({
    mutationFn: () =>
      createAdminAnnouncement(
        {
          title: bannerForm.title,
          message: bannerForm.message,
          buttonText: bannerForm.buttonText || undefined,
          buttonUrl: bannerForm.buttonUrl || undefined,
        },
        token!,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['announcements'] });
      void queryClient.invalidateQueries({ queryKey: ['announcements', 'public-home'] });
      setBannerForm({ title: '', message: '', buttonText: '', buttonUrl: '' });
      setNotice({ tone: 'success', message: 'Yangi promo banner yaratildi.' });
    },
    onError: (error) => {
      setNotice({
        tone: 'danger',
        message: error instanceof Error ? error.message : 'Banner yaratishda xatolik.',
      });
    },
  });

  return (
    <div className="stack-lg">
      <section className="panel-surface">
        <SectionHeader
          title="Reklama va VIP"
          description="VIP statuslar, prioritetli ro'yxatlar va promo-aksiyalarni boshqarish bo'limi."
        />
        <div className="card-grid">
          <div className="metric-card">
            <span>VIP belgilari</span>
            <strong>{clubsQuery.data?.filter((club) => club.isVip).length ?? 0} ta</strong>
          </div>
          <div className="metric-card">
            <span>Prioritetli ro'yxat</span>
            <strong>{clubsQuery.data?.filter((club) => club.priorityScore > 0).length ?? 0} ta</strong>
          </div>
          <div className="metric-card">
            <span>Banner reklamalar</span>
            <strong>{announcementsQuery.data?.length ?? 0} ta</strong>
          </div>
        </div>
      </section>

      <section className="surface-card p-6">
        <SectionHeader
          title="VIP va prioritetli listing"
          description="Club'ni VIP qilish va userflow ro'yxatida yuqoriga chiqarish."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <select
              className="w-full rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              value={selectedClubId}
              onChange={(event) => {
                const clubId = event.target.value;
                setSelectedClubId(clubId);
                const club = clubsQuery.data?.find((item) => item.id === clubId);
                setIsVip(Boolean(club?.isVip));
                setPriorityScore(club?.priorityScore ?? 0);
              }}
            >
              <option value="">Klubni tanlang</option>
              {clubsQuery.data?.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>

            <label className="flex items-center justify-between rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
              <span className="text-sm text-white">VIP badge yoqilsin</span>
              <input
                type="checkbox"
                checked={isVip}
                onChange={(event) => setIsVip(event.target.checked)}
              />
            </label>

            <label className="block rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
              <span className="mb-2 block text-sm text-[#9CA3AF]">Priority score</span>
              <input
                type="number"
                min={0}
                value={priorityScore}
                onChange={(event) => setPriorityScore(Number(event.target.value))}
                className="w-full bg-transparent text-white outline-none"
              />
            </label>

            <button
              type="button"
              className="primary-button w-full"
              disabled={!selectedClubId || vipMutation.isPending}
              onClick={() => {
                if (!selectedClubId) return;
                vipMutation.mutate({
                  id: selectedClubId,
                  isVip,
                  priorityScore,
                });
              }}
            >
              {vipMutation.isPending ? 'Saqlanmoqda...' : 'VIP sozlamalarni saqlash'}
            </button>
          </div>

          <div className="rounded-[24px] border border-[var(--line-light)] bg-white/[0.03] p-5">
            <p className="eyebrow">Tanlangan club preview</p>
            <h3 className="mt-3 text-[24px] text-white">
              {selectedClub?.name ?? 'Klub tanlanmagan'}
            </h3>
            <p className="mt-2 text-sm leading-7 text-[#9CA3AF]">
              {selectedClub
                ? `${selectedClub.address}. VIP ${isVip ? 'yoqilgan' : "o'chirilgan"}, priority ${priorityScore}.`
                : "Chap tomondan club tanlab, userflowdagi ko'rinishini sozlang."}
            </p>
          </div>
        </div>
      </section>

      <section className="surface-card p-6">
        <SectionHeader
          title="Banner reklama yaratish"
          description="Userflow boshida carousel ko'rinishida chiqadigan promo banner."
        />

        <div className="mt-6 grid gap-4">
          <input
            value={bannerForm.title}
            onChange={(event) => setBannerForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Banner sarlavhasi"
            className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
          <textarea
            rows={4}
            value={bannerForm.message}
            onChange={(event) => setBannerForm((prev) => ({ ...prev, message: event.target.value }))}
            placeholder="Promo matni"
            className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={bannerForm.buttonText}
              onChange={(event) => setBannerForm((prev) => ({ ...prev, buttonText: event.target.value }))}
              placeholder="Button matni"
              className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
            <input
              value={bannerForm.buttonUrl}
              onChange={(event) => setBannerForm((prev) => ({ ...prev, buttonUrl: event.target.value }))}
              placeholder="https://..."
              className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </div>

          <button
            type="button"
            className="primary-button w-full md:w-fit"
            disabled={bannerMutation.isPending || !bannerForm.title || !bannerForm.message}
            onClick={() => bannerMutation.mutate()}
          >
            {bannerMutation.isPending ? 'Yaratilmoqda...' : 'Banner yaratish'}
          </button>
        </div>
      </section>

      <section className="surface-card p-6">
        <SectionHeader
          title="Faol promo bannerlar"
          description="Userflow carousel'da chiqayotgan so'nggi bannerlar."
        />

        <div className="mt-6 grid gap-4">
          {announcementsQuery.data?.length ? (
            announcementsQuery.data.map((announcement) => (
              <article
                key={announcement.id}
                className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[18px] text-white">{announcement.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[#9CA3AF]">
                      {announcement.message}
                    </p>
                    {announcement.buttonText ? (
                      <div className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--purple-bright)]">
                        CTA: {announcement.buttonText}
                      </div>
                    ) : null}
                  </div>
                  <div className="text-right text-xs text-[#9CA3AF]">
                    <div>{announcement.sentCount}/{announcement.recipientCount}</div>
                    <div>{new Date(announcement.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <h3 className="section-title">Bannerlar hali yo'q</h3>
              <p className="section-copy">Yuqoridagi forma orqali birinchi promo bannerni yarating.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
