import { HEALTHY_RESERVE_THRESHOLD } from '../data/constants';
import { formatINR } from '../lib/formatters';

interface ReserveTrajectoryChartProps {
  originalReserve: number;
  baseNewReserve: number;
  simulatedReserve: number;
  totalRecovered: number;
}

interface ChartBarItem {
  key: string;
  label: string;
  value: number;
  barClass: string;
  valueClass: string;
}

export function ReserveTrajectoryChart({
  originalReserve,
  baseNewReserve,
  simulatedReserve,
  totalRecovered,
}: ReserveTrajectoryChartProps) {
  const safeThreshold = HEALTHY_RESERVE_THRESHOLD;

  const rawMax = Math.max(
    originalReserve,
    baseNewReserve,
    simulatedReserve,
    safeThreshold,
    0
  );
  const rawMin = Math.min(originalReserve, baseNewReserve, simulatedReserve, 0);

  // Add slight headroom so bars and reference lines never sit flush against edges
  const domainMax = rawMax > 0 ? Math.ceil(rawMax * 1.06) : safeThreshold;
  const domainMin = rawMin < 0 ? Math.floor(rawMin * 1.12) : 0;
  const span = Math.max(domainMax - domainMin, 1);

  const valueToTopPct = (val: number) => ((domainMax - val) / span) * 100;
  const zeroTopPct = valueToTopPct(0);
  const safeTopPct = valueToTopPct(safeThreshold);
  const labelsClose = Math.abs(zeroTopPct - safeTopPct) < 16;

  const withFeeBarClass =
    baseNewReserve < 0
      ? 'bg-[#FFD6E0] border-[1.5px] border-[#FB7185]'
      : baseNewReserve < safeThreshold
        ? 'bg-[#FEF3A2] border border-[#FDE047]'
        : 'bg-[#E4E4EA] border border-[#D4D4DD]';

  const recoveredBarClass =
    simulatedReserve >= safeThreshold
      ? 'bg-[#D9FF66] border border-[#BEF264]'
      : simulatedReserve > 0
        ? 'bg-[#FEF3A2] border border-[#FDE047]'
        : 'bg-[#FFD6E0] border border-[#FDA4AF]';

  const bars: ChartBarItem[] = [
    {
      key: 'original',
      label: 'Original',
      value: originalReserve,
      barClass: 'bg-[#DDD6FE] border border-[#C4B5FD]',
      valueClass: 'text-[var(--text)]',
    },
    {
      key: 'with-fee',
      label: 'With Fee',
      value: baseNewReserve,
      barClass: withFeeBarClass,
      valueClass:
        baseNewReserve < 0 ? 'text-[var(--pastel-blush-text)]' : 'text-[var(--text)]',
    },
    {
      key: 'recovered',
      label: 'Recovered',
      value: simulatedReserve,
      barClass: recoveredBarClass,
      valueClass:
        simulatedReserve <= 0
          ? 'text-[var(--pastel-blush-text)]'
          : simulatedReserve >= safeThreshold
            ? 'text-[var(--pastel-lime-text)]'
            : 'text-[var(--text)]',
    },
  ];

  return (
    <div className="hidden lg:flex lg:flex-col lg:flex-1 bg-[var(--bg-surface)] rounded-3xl p-5 border border-[#E6E6EA] shadow-[var(--shadow-subtle)] space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
          Reserve impact
        </h3>
        {totalRecovered > 0 ? (
          <span className="inline-flex items-center rounded-full bg-[#D9FF66] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pastel-lime-text)] tabular-nums">
            +{formatINR(totalRecovered)} freed
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-[var(--bg-page)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
            No levers active
          </span>
        )}
      </div>

      {/* Diverging 3-Bar Chart */}
      <div className="flex-1 flex flex-col min-h-[196px]">
        <div className="flex items-stretch gap-2 flex-1 min-h-[176px]">
          {/* Left Y-Axis Reference Labels */}
          <div
            aria-hidden="true"
            className="w-[46px] shrink-0 relative my-[22px] select-none"
          >
            <span
              className="absolute right-0 text-[10px] font-semibold text-[#64748B] tabular-nums leading-none whitespace-nowrap"
              style={{
                top: `${safeTopPct}%`,
                transform: labelsClose ? 'translateY(-115%)' : 'translateY(-50%)',
              }}
            >
              ₹4k safe
            </span>
            <span
              className="absolute right-0 text-[10px] font-bold text-[#475569] tabular-nums leading-none whitespace-nowrap"
              style={{
                top: `${zeroTopPct}%`,
                transform: 'translateY(-50%)',
              }}
            >
              ₹0
            </span>
          </div>

          {/* Plot Canvas */}
          <div className="flex-1 min-w-0 relative">
            <div className="absolute inset-x-0 top-[22px] bottom-[22px]">
              {/* ₹4k Safe Reference Line */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-dashed border-[#CBD5E1] pointer-events-none"
                style={{ top: `${safeTopPct}%` }}
              />

              {/* Crisp ₹0 Baseline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 h-[1.5px] bg-[#94A3B8]/60 pointer-events-none z-20"
                style={{ top: `${zeroTopPct}%` }}
              />

              {/* 3 Vertical Diverging Bars */}
              <div className="grid grid-cols-3 gap-3 h-full relative z-10">
                {bars.map((bar) => {
                  const isNegative = bar.value < 0;
                  const isZero = bar.value === 0;
                  const rawHeightPct = (Math.abs(bar.value) / span) * 100;
                  const barHeightPct = isZero ? 0 : Math.max(rawHeightPct, 4);
                  const topPct = isNegative
                    ? zeroTopPct
                    : Math.max(0, zeroTopPct - barHeightPct);

                  return (
                    <div key={bar.key} className="relative h-full">
                      {isZero ? (
                        <div
                          className="absolute left-1/2 -translate-x-1/2 w-full max-w-[44px] h-[3px] rounded-full bg-[#CBD5E1] transition-all duration-300 ease-out"
                          style={{ top: `calc(${zeroTopPct}% - 1.5px)` }}
                        />
                      ) : (
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 w-full max-w-[44px] transition-all duration-300 ease-out ${
                            isNegative ? 'rounded-b-[10px]' : 'rounded-t-[10px]'
                          } ${bar.barClass}`}
                          style={{
                            top: `${topPct}%`,
                            height: `${barHeightPct}%`,
                          }}
                        />
                      )}

                      {/* Value Label above positive/zero bars or below negative bars */}
                      <span
                        className={`absolute left-1/2 -translate-x-1/2 text-[11px] font-bold tabular-nums whitespace-nowrap transition-all duration-300 ease-out ${bar.valueClass}`}
                        style={
                          isNegative
                            ? { top: `calc(${topPct + barHeightPct}% + 4px)` }
                            : { bottom: `calc(${100 - topPct}% + 4px)` }
                        }
                      >
                        {formatINR(bar.value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* X-Axis Labels */}
        <div className="pl-[54px] grid grid-cols-3 gap-3 text-center pt-1 shrink-0">
          {bars.map((bar) => (
            <span
              key={bar.key}
              className="text-[11px] font-semibold text-[var(--text-muted)] truncate"
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
