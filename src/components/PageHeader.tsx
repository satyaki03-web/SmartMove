import { AccommodationType, City, OccupancyCount } from '../data/constants';
import { formatReadableDate } from '../lib/checklist';
import { MapPinIcon } from './Icons';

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
  highlightTone = 'butter',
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
          <span className="inline-flex items-center justify-center rounded-full bg-[#FEF3A2] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pastel-butter-text)] tabular-nums">
            {stepNumber}
          </span>
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--text-muted)]">
            {eyebrow}
          </span>
        </div>

        <h1
          id={titleId}
          className="font-display text-[34px] md:text-[42px] tracking-[-0.025em] md:tracking-[-0.02em] leading-[1.12] md:leading-[1.15] font-extrabold text-[var(--text)]"
        >
          {titlePrefix}
          <span
            className={`inline-block px-2 md:px-2.5 py-0.5 rounded-[10px] md:rounded-[14px] ${
              highlightTone === 'blush'
                ? 'bg-[var(--pastel-blush)] text-[var(--text)]'
                : highlightTone === 'lime'
                  ? 'bg-[#D9FF66] md:bg-[var(--pastel-butter)] text-[var(--text)]'
                  : 'bg-[#FEF3A2] text-[var(--text)]'
            }`}
          >
            {titleHighlight}
          </span>
          {titleSuffix}
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[var(--text-muted)] max-w-2xl">
          {subtitle}
        </p>
      </div>

      <div className="hidden sm:block self-start md:self-auto rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border)] px-4 py-2.5 shadow-[var(--shadow-subtle)] shrink-0">
        <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text)]">
          <MapPinIcon className="w-4 h-4 text-[#B45309] shrink-0" />
          <span>
            {city}
            {showLocality ? ` · ${locality}` : ''}
          </span>
        </div>
        <p className="text-[12px] text-[var(--text-muted)] mt-0.5 tabular-nums">
          {accommodationType}
          {occupancy > 1 ? ` (${occupancy}-sharing)` : ''} ·{' '}
          {formatReadableDate(moveInDate)}
        </p>
      </div>
    </div>
  );
}
