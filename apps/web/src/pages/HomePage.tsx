import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClubCard } from '../components/cards/ClubCard';
import { SectionHeader } from '../components/shared/SectionHeader';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';
import { getClubs, getPublicAnnouncements } from '../lib/api';

export function HomePage() {
  const clubsQuery = useQuery({
    queryKey: ['clubs', 'home'],
    queryFn: getClubs,
  });
  const bannersQuery = useQuery({
    queryKey: ['announcements', 'public-home'],
    queryFn: getPublicAnnouncements,
  });
  const [bannerIndex, setBannerIndex] = useState(0);

  const clubs = clubsQuery.data ?? [];
  const banners = bannersQuery.data ?? [];
  const vipClubs = clubs.filter((club) => club.isVip).slice(0, 4);

  useEffect(() => {
    if (banners.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setBannerIndex((current) => (current + 1) % banners.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (clubsQuery.isLoading || bannersQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6 px-4 py-8">
        <SkeletonBlock className="h-64 w-full rounded-[32px]" />
        <SkeletonBlock className="h-40 w-full rounded-[24px]" />
        <SkeletonBlock className="h-56 w-full rounded-[24px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-32">
      <section className="surface-card overflow-hidden p-0">
        {banners.length ? (
          <div className="relative min-h-[240px]">
            {banners.map((banner, index) => (
              <article
                key={banner.id}
                className={`absolute inset-0 flex flex-col justify-between p-6 transition-all duration-500 ${
                  index === bannerIndex
                    ? 'opacity-100 translate-x-0'
                    : 'pointer-events-none opacity-0 translate-x-6'
                }`}
                style={{
                  background: banner.imageUrl
                    ? `linear-gradient(135deg, rgba(6,7,10,0.5), rgba(12,14,20,0.92)), url(${banner.imageUrl}) center/cover`
                    : 'linear-gradient(135deg, rgba(139,92,246,0.28), rgba(34,211,238,0.12) 60%, rgba(12,14,20,0.94))',
                }}
              >
                <div className="max-w-[75%]">
                  <p className="eyebrow">Promo banner</p>
                  <h2 className="mt-3 text-[28px] font-normal leading-tight text-white">
                    {banner.title}
                  </h2>
                  <p className="mt-3 text-[14px] leading-7 text-[#d4dbeb]">
                    {banner.message}
                  </p>
                </div>

                {banner.buttonUrl ? (
                  <a
                    href={banner.buttonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="primary-button w-fit"
                  >
                    {banner.buttonText ?? 'Batafsil'}
                  </a>
                ) : null}
              </article>
            ))}

            {banners.length > 1 ? (
              <div className="absolute bottom-4 left-6 flex gap-2">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    type="button"
                    aria-label={`Banner ${index + 1}`}
                    className={`h-2.5 rounded-full transition-all ${
                      index === bannerIndex ? 'w-8 bg-white' : 'w-2.5 bg-white/35'
                    }`}
                    onClick={() => setBannerIndex(index)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="p-6">
            <p className="eyebrow">GameClub OS</p>
            <h2 className="mt-3 text-[28px] font-normal text-white">
              Eng zo'r klubni tanlang va darhol bron qiling
            </h2>
            <p className="mt-3 text-[14px] leading-7 text-[#9CA3AF]">
              VIP klublar, promo bannerlar va bo'sh slotlar birinchi ekranda ko'rinadi.
            </p>
          </div>
        )}
      </section>

      {vipClubs.length ? (
        <section className="stack-md">
          <SectionHeader
            title="VIP va tavsiya etilgan klublar"
            description="VIP badge va yuqori priority score olgan klublar."
          />
          <div className="grid gap-4 md:grid-cols-2">
            {vipClubs.map((club) => (
              <ClubCard key={club.id} club={club} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="stack-md">
        <SectionHeader
          title="Barcha klublar"
          description="Bron qilish uchun klubni tanlang."
          action={
            clubs[0] ? (
              <Link to={`/clubs/${clubs[0].id}`} className="ghost-button !min-h-[44px]">
                Tezkor bron
              </Link>
            ) : undefined
          }
        />

        {clubs.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {clubs.map((club) => (
              <ClubCard key={club.id} club={club} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3 className="section-title">Klublar hali qo'shilmagan</h3>
            <p className="section-copy">Admin panel orqali birinchi klubni qo'shing.</p>
          </div>
        )}
      </section>
    </div>
  );
}
