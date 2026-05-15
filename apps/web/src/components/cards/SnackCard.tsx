import type { ReactNode } from 'react';
import { StatusBadge } from '../shared/StatusBadge';
import { Snack, SnackVariant } from '../../types/domain';

type Props = {
  snack: Snack;
  quantities: Record<string, number>;
  onChange: (id: string, nextQuantity: number) => void;
};

function SnackVisual({ snackName }: { snackName: string }) {
  const name = snackName.toLowerCase();

  const frame = (icon: ReactNode, accentClass: string) => (
    <div
      className={`grid h-[64px] w-[64px] place-items-center rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[linear-gradient(180deg,rgba(17,20,28,0.96),rgba(11,13,19,0.98))] ${accentClass}`}
    >
      {icon}
    </div>
  );

  if (name.includes('cola') || name.includes('pepsi') || name.includes('fanta') || name.includes('water')) {
    return frame(
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2h4" />
        <path d="M9 2v3a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V2" />
        <path d="M8 6h8l-1.2 13.2A2 2 0 0 1 12.8 21h-1.6a2 2 0 0 1-1.99-1.8Z" />
        <path d="M9.5 10.5c1 .8 4 .8 5 0" />
      </svg>,
      'text-[#06B6D4]',
    );
  }

  if (name.includes('chips') || name.includes('lays')) {
    return frame(
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 4h10l-1 16H8Z" />
        <path d="M9 8h6" />
        <path d="M10 12h4" />
      </svg>,
      'text-[#F59E0B]',
    );
  }

  if (name.includes('burger')) {
    return frame(
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 10a7 7 0 0 1 14 0Z" />
        <path d="M4 14h16" />
        <path d="M6 18h12" />
        <path d="M7 14v4" />
        <path d="M17 14v4" />
      </svg>,
      'text-[#EF4444]',
    );
  }

  return frame(
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12" />
      <path d="M7 7h10" />
      <path d="M8 11h8" />
      <path d="M9 15h6" />
      <path d="M10 19h4" />
    </svg>,
    'text-[#A855F7]',
  );
}

function QuantityControls({ 
  id, 
  quantity, 
  stock, 
  onChange 
}: { 
  id: string; 
  quantity: number; 
  stock: number; 
  onChange: (id: string, q: number) => void 
}) {
  const isOutOfStock = stock <= 0;
  
  return (
    <div className="flex shrink-0 items-center gap-1.5 rounded-[14px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-1.5 py-1.5">
      <button
        type="button"
        className="grid h-[30px] w-[30px] place-items-center rounded-[10px] border border-[rgba(255,255,255,0.08)] bg-[#11141C] text-white transition-all hover:border-[rgba(168,85,247,0.24)] disabled:opacity-30"
        onClick={() => onChange(id, Math.max(quantity - 1, 0))}
        disabled={quantity === 0}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
        </svg>
      </button>

      <div className="min-w-[20px] text-center">
        <span className="block text-[15px] font-normal leading-none text-white">{quantity}</span>
      </div>

      <button
        type="button"
        className="grid h-[30px] w-[30px] place-items-center rounded-[10px] bg-[#7C3AED] text-white shadow-[0_0_14px_rgba(124,58,237,0.32)] transition-all hover:bg-[#6D28D9] disabled:opacity-30"
        onClick={() => onChange(id, Math.min(quantity + 1, stock))}
        disabled={quantity >= stock || isOutOfStock}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

export function SnackCard({ snack, quantities, onChange }: Props) {
  const hasVariants = snack.variants && snack.variants.length > 0;
  
  return (
    <article className="group relative overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.06)] bg-[linear-gradient(180deg,rgba(21,25,35,0.98),rgba(12,16,24,0.98))] p-4 shadow-[0_16px_36px_rgba(0,0,0,0.24)] transition-all hover:border-[rgba(168,85,247,0.2)]">
      <div className="absolute right-[-26px] top-[-26px] h-[96px] w-[96px] rounded-full bg-[rgba(124,58,237,0.1)] blur-[72px]" />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <SnackVisual snackName={snack.name} />
          <div className="min-w-0 flex-1">
            <h3 className=" text-[18px] font-normal tracking-tight text-white">{snack.name}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#8B93A7] ">
              {snack.description ?? "Premium sifatdagi mahsulot."}
            </p>
          </div>
        </div>

        {!hasVariants ? (
          <div className="flex items-center justify-between gap-4 mt-2 pt-4 border-t border-white/5">
            <div>
               <span className="block text-[10px] font-normal uppercase tracking-widest text-[#6B7280]">Narxi</span>
               <strong className="text-[16px] text-white">{Number(snack.price).toLocaleString()} <span className="text-[10px] opacity-60">uzs</span></strong>
            </div>
            <QuantityControls 
              id={snack.id} 
              quantity={quantities[snack.id] ?? 0} 
              stock={snack.stockQuantity} 
              onChange={onChange} 
            />
          </div>
        ) : (
          <div className="space-y-3 mt-2 pt-4 border-t border-white/5">
             <p className="text-[11px] font-normal uppercase tracking-widest text-[#4B5563]">Hajm / Turini tanlang</p>
             <div className="grid grid-cols-1 gap-2">
                {snack.variants.map(variant => (
                   <div key={variant.id} className="flex items-center justify-between rounded-2xl bg-[#0B0D13]/60 border border-white/5 p-3">
                      <div className="flex flex-col">
                         <span className="text-[14px] font-normal text-white">{variant.name}</span>
                         <span className="text-[12px] text-[var(--purple-bright)] font-normal">{Number(variant.price).toLocaleString()} <span className="text-[10px] opacity-60">uzs</span></span>
                      </div>
                      <QuantityControls 
                        id={variant.id} 
                        quantity={quantities[variant.id] ?? 0} 
                        stock={variant.stockQuantity} 
                        onChange={onChange} 
                      />
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>
    </article>
  );
}


