import { Link } from 'react-router-dom';
import { StatusBadge } from '../shared/StatusBadge';
import { ClubSummary } from '../../types/domain';

type Props = {
  club: ClubSummary;
};

export function ClubCard({ club }: Props) {
  return (
    <Link to={`/clubs/${club.id}`} className="club-card group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-3 z-10">
        <StatusBadge status={club.isActive ? 'open' : 'closed'} label={club.isActive ? 'Ochiq' : 'Yopiq'} />
      </div>

      <div className="flex flex-col gap-4">
        <div className="space-y-1">
          <p className="eyebrow !text-[10px] !tracking-[0.2em] opacity-70">KIBERSPORT MARKAZI</p>
          <h3 className="text-[20px] font-normal text-white group-hover:text-[var(--purple-bright)] transition-colors">
            {club.name}
          </h3>
          <p className="font-['Inter'] text-[13px] text-[var(--text-muted)] ">
            {club.address}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.01)] rounded-xl px-2">
          <div className="text-center">
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">Reyting</span>
            <strong className="text-[14px] text-[var(--cyan)]">{Number(club.ratingAvg || 0).toFixed(1)}</strong>
          </div>
          <div className="text-center border-x border-[rgba(255,255,255,0.05)]">
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">PC / PS</span>
            <strong className="text-[14px] text-white">{club.slotCount}</strong>
          </div>
          <div className="text-center">
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">Holat</span>
            <strong className="text-[14px] text-[var(--success)]">Tayyor</strong>
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] font-normal">
          <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{club.openTime} - {club.closeTime}</span>
          </div>
          <span className="text-[var(--purple-bright)] font-normal uppercase tracking-widest text-[10px]">
            KO'RISH
          </span>
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[var(--purple-bright)] to-[var(--cyan)] group-hover:w-full transition-all duration-500" />
    </Link>
  );
}


