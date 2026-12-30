import { AccommodationType, City, OccupancyCount } from '../data/constants';
import { formatReadableDate } from '../lib/checklist';
import { CalendarIcon, MapPinIcon } from './Icons';

interface PageHeaderProps {
  stepNumber: string;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  highlightTone?: 'butter' | 'blush' | 'lime';
  titleId: string;
  subtitle: string;
  city: City;
  locality?: string;
  accommodationType: AccommodationType;
  occupancy?: OccupancyCount;
  moveInDate: string;
}

export function PageHeader({
  stepNumber,
  eyebrow,
  titlePrefix,
  titleHighlight,
  titleSuffix = '',
  highlightTone = 'lime',
  titleId,
  subtitle,
  city,
  locality,
  accommodationType,
  occupancy = 1,
  moveInDate,
}: PageHeaderProps) {
  const showLocality = Boolean(locality && locality !== 'Other Area');

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center rounded-full bg-[#FEF3A2] px-2.5 py-0.5 text-[11px] font-bold text-[#0B0B0E] tabular-nums shadow-xs">
            {stepNumber}
          </span>
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--text-muted)]">
            {eyebrow}
          </span>
        </div>

        <h1
          id={titleId}
          className="font-display text-[32px] sm:text-[36px] md:text-[42px] tracking-[-0.025em] md:tracking-[-0.02em] leading-[1.12] md:leading-[1.15] font-extrabold text-[var(--text)]"
        >
          {titlePrefix}
          <span
            className={`inline-block px-2 md:px-2.5 py-0.5 rounded-[10px] md:rounded-[14px] text-[#0B0B0E] ${
              highlightTone === 'blush'
                ? 'bg-[var(--pastel-blush)]'
                : highlightTone === 'lime'
                  ? 'bg-[#D9FF66]'
                  : 'bg-[#FEF3A2]'
            }`}
          >
            {titleHighlight}
          </span>
          {titleSuffix}
        </h1>
        <p className="text-[14px] md:text-[15px] text-[var(--text-muted)] max-w-2xl">
          {subtitle}
        </p>
      </div>

      <div className="hidden sm:block self-start md:self-auto rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border)] px-4 py-2.5 shadow-[var(--shadow-subtle)] shrink-0">
        <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text)]">
          <MapPinIcon className="w-4 h-4 text-[#B45309] dark:text-[#FACC15] shrink-0" />
          <span>
            {city}
            {showLocality ? ` · ${locality}` : ''}
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] mt-0.5 tabular-nums">
          <span>
            {accommodationType}
            {occupancy > 1 ? ` (${occupancy}-sharing)` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{formatReadableDate(moveInDate)}</span>
        </p>
      </div>
    </div>
  );
}
