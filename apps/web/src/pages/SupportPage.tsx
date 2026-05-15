import { useQuery } from '@tanstack/react-query';
import { getClubs } from '../lib/api';
import { SkeletonBlock } from '../components/shared/SkeletonBlock';

export function SupportPage() {
  const clubsQuery = useQuery({
    queryKey: ['clubs', 'support'],
    queryFn: getClubs,
  });

  const club = clubsQuery.data?.[0];

  if (clubsQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6 px-4 py-8">
        <SkeletonBlock className="h-40 w-full rounded-[28px]" />
        <SkeletonBlock className="h-40 w-full rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-6 border-b border-white/5">
        <p className="eyebrow">Aloqa va qo'llab-quvvatlash</p>
        <h1 className="text-[34px] font-normal tracking-tight text-white">Yordam markazi</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9CA3AF]">
          Bron, check-in yoki texnik masalalarda muammo bo'lsa, biz bilan bog'laning.
        </p>
      </header>

      <div className="space-y-4">
        {club ? (
          <>
            <div className="flex items-center gap-5 rounded-[28px] border border-white/5 bg-[#121620]/60 p-6 transition-all hover:bg-[#121620]">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-white/5 border border-white/5 shadow-inner text-[var(--cyan)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.27-2.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <div className="space-y-1">
                <span className="block text-[11px] font-normal uppercase tracking-widest text-[#6B7280]">Klub telefoni</span>
                <strong className="block text-[18px] font-normal text-white">{club.phone ?? 'Mavjud emas'}</strong>
              </div>
            </div>

            <div className="flex items-center gap-5 rounded-[28px] border border-white/5 bg-[#121620]/60 p-6 transition-all hover:bg-[#121620]">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-white/5 border border-white/5 shadow-inner text-[var(--purple-bright)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div className="space-y-1">
                <span className="block text-[11px] font-normal uppercase tracking-widest text-[#6B7280]">Ish tartibi</span>
                <strong className="block text-[18px] font-normal text-white">{club.openTime} — {club.closeTime}</strong>
              </div>
            </div>

            <div className="flex items-center gap-5 rounded-[28px] border border-white/5 bg-[#121620]/60 p-6 transition-all hover:bg-[#121620]">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-white/5 border border-white/5 shadow-inner text-[var(--orange)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div className="space-y-1">
                <span className="block text-[11px] font-normal uppercase tracking-widest text-[#6B7280]">Manzil</span>
                <strong className="block text-[16px] font-normal text-white">{club.address}</strong>
              </div>
            </div>

            {club.telegramUsername && (
              <a 
                href={`https://t.me/${club.telegramUsername.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-5 rounded-[28px] border border-[rgba(0,136,204,0.2)] bg-[#0088cc]/10 p-6 transition-all hover:bg-[#0088cc]/20 group"
              >
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-[#0088cc]/20 text-[#0088cc] shadow-lg group-hover:scale-110 transition-transform">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21.43 3.61a1.66 1.66 0 0 0-1.84-.13L3.11 11.23c-1.12.5-1.07 2.1.08 2.53l4.5 1.7 1.7 5.5c.23.75 1.18.96 1.7.38l2.64-2.9 4.9 3.6c.74.55 1.83.15 2.03-.76l3.5-16.5c.18-.84-.33-1.67-1.23-1.67zM16.43 14l-6.3-4.6-1.1 5.4 7.4-6.8-6.4 7.2" fill="currentColor"/></svg>
                </div>
                <div className="space-y-1">
                  <span className="block text-[11px] font-normal uppercase tracking-widest text-[#0088cc] opacity-80">Admin bilan bog'lanish</span>
                  <strong className="block text-[18px] font-normal text-white">@{club.telegramUsername.replace('@', '')}</strong>
                </div>
              </a>
            )}

            {club.telegramChannel && (
              <a 
                href={club.telegramChannel.startsWith('http') ? club.telegramChannel : `https://t.me/${club.telegramChannel.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-5 rounded-[28px] border border-[rgba(139,92,246,0.2)] bg-[var(--purple)]/10 p-6 transition-all hover:bg-[var(--purple)]/20 group"
              >
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-[var(--purple)]/20 text-[var(--purple-bright)] shadow-lg group-hover:scale-110 transition-transform">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15.82-1.05 6.08-1.51 8.52-.19 1.03-.57 1.38-.94 1.41-.8.07-1.41-.54-2.18-1.05-1.21-.79-1.89-1.28-3.06-2.05-1.36-.89-.48-1.38.3-2.18.2-.21 3.73-3.42 3.81-3.72.01-.04.02-.18-.06-.25s-.2-.05-.29-.03c-.12.03-2.1 1.34-5.91 3.91-.56.38-1.06.57-1.51.56-.49-.01-1.44-.28-2.14-.51-.86-.28-1.54-.43-1.48-.91.03-.25.38-.51 1.05-.78 4.12-1.79 6.87-2.98 8.24-3.55 3.92-1.63 4.73-1.92 5.27-1.93.12 0 .38.03.55.17.14.12.18.28.2.44.02.16.02.33 0 .5z" fill="currentColor"/></svg>
                </div>
                <div className="space-y-1">
                  <span className="block text-[11px] font-normal uppercase tracking-widest text-[var(--purple-bright)] opacity-80">Klub kanali</span>
                  <strong className="block text-[18px] font-normal text-white">Telegram kanalga o'tish</strong>
                </div>
              </a>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
            </div>
            <h3 className="text-[18px] font-normal text-white mb-2">Ma'lumotlar yo'q</h3>
            <p className="text-[14px] text-[#6B7280]">Klub ma'lumotlari kiritilishi bilan shu yerda ko'rinadi.</p>
          </div>
        )}
      </div>
    </div>
  );
}


