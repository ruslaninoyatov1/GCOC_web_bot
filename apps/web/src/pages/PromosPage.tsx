import { Link } from 'react-router-dom';

export function PromosPage() {
  // Demo promos removed as requested. In the future, these can be fetched from the API.
  const promos: any[] = [];

  return (
    <div className="flex flex-col gap-6 px-4 pb-40">
      <header className="py-6 border-b border-white/5">
        <p className="eyebrow">Maxsus takliflar</p>
        <h1 className="text-[34px] font-normal tracking-tight text-white">Aksiyalar</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#9CA3AF]">
          Klubdagi eksklyuziv chegirmalar va combo paketlarni kuzatib boring.
        </p>
      </header>

      <div className="space-y-4">
        {promos.length > 0 ? (
          promos.map((promo, idx) => (
            <article 
              key={idx} 
              className="group relative overflow-hidden rounded-[32px] border border-white/5 bg-[#121620]/60 p-6 transition-all hover:border-white/10"
            >
              <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10 blur-[40px]" style={{ backgroundColor: promo.accent }} />
              
              <div className="relative z-10 flex items-start gap-5">
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[20px] bg-white/5 border border-white/5 text-[24px] shadow-inner">
                  {promo.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="text-[18px] font-normal text-white group-hover:text-[var(--purple-bright)] transition-colors">{promo.title}</h3>
                  <p className="text-[14px] leading-relaxed text-[#9CA3AF]">{promo.description}</p>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#121620] border border-white/5 text-[var(--purple-bright)] opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4Z"/></svg>
            </div>
            <h3 className="text-[18px] font-normal text-white mb-2">Hozircha aksiyalar yo'q</h3>
            <p className="text-[14px] text-[#6B7280]">Yangi takliflar paydo bo'lishi bilan shu yerda ko'rinadi.</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-[104px] left-0 right-0 z-40 px-6">
        <Link
          to="/booking/slots"
          className="flex h-[64px] w-full items-center justify-center rounded-[22px] bg-[#7C3AED] text-[17px] font-normal text-white shadow-[0_0_35px_rgba(124,58,237,0.4)]"
        >
          Hoziroq bron qilish
        </Link>
      </div>
    </div>
  );
}


