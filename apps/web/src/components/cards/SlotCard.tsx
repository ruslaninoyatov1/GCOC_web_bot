import { StatusBadge } from '../shared/StatusBadge';
import { SlotLiveView } from '../../types/domain';

type Props = {
  slot: SlotLiveView;
  selected: boolean;
  onSelect: (slot: SlotLiveView) => void;
  joystickCount: number;
  onJoystickChange: (count: number) => void;
};

export function SlotCard({ slot, selected, onSelect, joystickCount, onJoystickChange }: Props) {
  const joystickOptions = Array.from({ length: slot.joystickCount }, (_, i) => i + 1);

  return (
    <div
      className={`relative flex flex-col gap-3 p-4 rounded-[24px] border transition-all duration-300 overflow-hidden ${
        selected 
          ? 'bg-[var(--purple)]/10 border-[var(--purple)]' 
          : 'bg-[#121620]/60 border-white/[0.04] hover:border-[var(--purple)]/30'
      }`}
    >
      <div 
        className="flex justify-between items-start cursor-pointer"
        onClick={() => onSelect(slot)}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-normal text-[var(--cyan)] uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-[var(--cyan)]/5 border border-[var(--cyan)]/10">
              {slot.type === 'pc' ? 'PC' : 'PS'}
            </span>
            {selected && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--purple)] text-white shadow-[0_0_10px_rgba(124,58,237,0.5)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </span>
            )}
          </div>
          <h3 className="text-[18px] font-normal text-white tracking-tight">
            {slot.name}
          </h3>
        </div>
        <StatusBadge status={slot.status} />
      </div>

      <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-1 p-2.5 rounded-[18px] bg-[#0B0D13]/50 border border-white/[0.03]">
        <div className="flex flex-col min-w-0">
          <span className="text-[7px] text-[#6B7280] font-normal uppercase tracking-wider mb-0.5">Narx</span>
          <div className="flex items-baseline gap-0.5 ">
            <strong className="text-[12px] text-white font-normal">{slot.pricePerHour.toLocaleString()}</strong>
            <span className="text-[7px] text-[#6B7280] font-normal">uzs/s</span>
          </div>
        </div>
        <div className="flex flex-col border-x border-white/[0.06] px-2 min-w-0">
          <span className="text-[7px] text-[#6B7280] font-normal uppercase tracking-wider mb-0.5">Odam</span>
          <strong className="text-[12px] text-white font-normal">{slot.maxPlayers} ta</strong>
        </div>
        <div className="flex flex-col items-end min-w-0 pl-1">
          <span className="text-[7px] text-[#6B7280] font-normal uppercase tracking-wider mb-0.5">Joys.</span>
          <strong className="text-[12px] text-white font-normal">{slot.joystickCount} ta</strong>
        </div>
      </div>

      {!selected && (
        <div className="flex items-center justify-center py-1 rounded-xl bg-white/[0.02] border border-dashed border-white/5">
           <span className="text-[9px] font-normal text-[#4B5563] uppercase tracking-widest">Tanlash uchun bosing</span>
        </div>
      )}

      {selected && (
        <div className="mt-1 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--purple)]/20 to-transparent" />
          
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[9px] font-normal uppercase tracking-widest text-[#9CA3AF]">Joystiklar soni</label>
              <div className="flex items-baseline gap-1">
                <span className="text-[11px] font-normal text-[var(--purple-bright)]">{(slot.pricePerHour * joystickCount).toLocaleString()}</span>
                <span className="text-[7px] font-normal text-[var(--purple-bright)] opacity-60">uzs</span>
              </div>
            </div>
            
            <div className="flex gap-1.5">
              {joystickOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={(e) => {
                    e.stopPropagation();
                    onJoystickChange(opt);
                  }}
                  className={`flex-1 h-9 rounded-[10px] border font-normal text-[12px] transition-all ${
                    joystickCount === opt
                      ? 'bg-[var(--purple)] border-[var(--purple)] text-white shadow-[0_0_15px_rgba(124,58,237,0.3)]'
                      : 'bg-white/5 border-white/5 text-[#9CA3AF] hover:bg-white/10'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className={`absolute bottom-0 left-0 h-[2px] transition-all duration-500 ${selected ? 'w-full bg-[var(--purple)]' : 'w-0'}`} />
    </div>
  );
}


