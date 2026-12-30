import { HEALTHY_RESERVE_THRESHOLD } from '../data/constants';
import { formatINR } from '../lib/formatters';

interface ReserveTrajectoryChartProps {
  originalReserve: number;
  baseNewReserve: number;
  simulatedReserve: number;
  totalRecovered: number;
}

interface ChartBarItem {
  key: 'original' | 'with-fee' | 'recovered';
  label: string;
  value: number;
  barClass: string;
  pillClass: string;
  isHatched?: boolean;
  hasActiveGlow?: boolean;
}

export function ReserveTrajectoryChart({
  originalReserve,
  baseNewReserve,
  simulatedReserve,
  totalRecovered,
}: ReserveTrajectoryChartProps) {
  const safeThreshold = HEALTHY_RESERVE_THRESHOLD;
  const surpriseFee = Math.max(0, originalReserve - baseNewReserve);
  const safeCleared = simulatedReserve >= safeThreshold;
  const moreNeeded = Math.max(0, safeThreshold - simulatedReserve);

  // Auto-scale Y-axis across negative-only, crossing ₹0, or positive-only datasets
  const dataMax = Math.max(
    originalReserve,
    baseNewReserve,
    simulatedReserve,
    safeThreshold
  );
  const dataMin = Math.min(originalReserve, baseNewReserve, simulatedReserve, 0);
  const roughSpan = Math.max(dataMax - dataMin, safeThreshold);

  const topPad = Math.max(1400, Math.round(roughSpan * 0.24));
  const bottomPad =
    dataMin < 0
      ? Math.max(1500, Math.round(roughSpan * 0.25))
      : Math.max(1100, Math.round(roughSpan * 0.16));

  const domainMax = dataMax + topPad;
  const domainMin = dataMin < 0 ? dataMin - bottomPad : -bottomPad;
  const span = Math.max(domainMax - domainMin, 1);

  const valueToTopPct = (val: number) => ((domainMax - val) / span) * 100;
  const zeroTopPct = valueToTopPct(0);
  const safeTopPct = valueToTopPct(safeThreshold);
  const labelsClose = Math.abs(zeroTopPct - safeTopPct) < 13;

  const recoveredBarClass = safeCleared
    ? 'bg-gradient-to-b from-[#D9FF66] to-[#A3E635] border-2 border-[#0B0B0E] dark:border-[#D9FF66]'
    : simulatedReserve >= 0
      ? 'bg-gradient-to-b from-[#FEF3A2] to-[#FACC15] border-2 border-[#CA8A04]'
      : 'bg-gradient-to-b from-[#FFD6E0] to-[#FB7185] border-2 border-[#E11D48]';

  const recoveredPillClass = safeCleared
    ? 'bg-[#D9FF66] text-[#0B0B0E] border-[#0B0B0E]/20'
    : simulatedReserve >= 0
      ? 'bg-[#FEF3A2] dark:bg-[#241E0B] text-[#422006] dark:text-[#FEF08A] border-[#CA8A04]/40'
      : 'bg-white dark:bg-[#1E1E24] text-[#881337] dark:text-[#FDA4AF] border-[#FB7185]/45';

  const bars: ChartBarItem[] = [
    {
      key: 'original',
      label: 'Original',
      value: originalReserve,
      barClass: 'bg-gradient-to-b from-[#DDD6FE] to-[#C4B5FD] border-2 border-[#7C3AED]',
      pillClass:
        originalReserve < 0
          ? 'bg-white dark:bg-[#1E1E24] text-[#881337] dark:text-[#FDA4AF] border-[#FB7185]/45'
          : 'bg-white dark:bg-[#1E1E24] text-[#0B0B0E] dark:text-white border-black/10 dark:border-white/15',
    },
    {
      key: 'with-fee',
      label: 'With Fee',
      value: baseNewReserve,
      barClass:
        'bg-gradient-to-b from-[#FFE4E8] to-[#FFD6E0] dark:from-[#FFE4E8]/90 dark:to-[#FFD6E0]/85 border-2 border-[#E11D48]',
      pillClass:
        baseNewReserve < 0
          ? 'bg-white dark:bg-[#1E1E24] text-[#881337] dark:text-[#FDA4AF] border-[#E11D48]/45'
          : 'bg-white dark:bg-[#1E1E24] text-[#0B0B0E] dark:text-white border-black/10 dark:border-white/15',
      isHatched: true,
    },
    {
      key: 'recovered',
      label: 'Recovered',
      value: simulatedReserve,
      barClass: recoveredBarClass,
      pillClass: recoveredPillClass,
      hasActiveGlow: totalRecovered > 0,
    },
  ];

  // Progress meter tracking recovery from With Fee toward ₹4,000 safe buffer
  const targetDistance = Math.max(1, safeThreshold - Math.min(baseNewReserve, 0));
  const progressPct = safeCleared
    ? 100
    : simulatedReserve <= baseNewReserve
      ? Math.max(
          0,
          Math.min(99, Math.round((Math.max(simulatedReserve, 0) / safeThreshold) * 100))
        )
      : Math.max(
          8,
          Math.min(
            99,
            Math.round(
              ((simulatedReserve - Math.min(baseNewReserve, 0)) / targetDistance) * 100
            )
          )
        );

  return (
    <div className="hidden lg:block surface-card p-5 space-y-3.5 self-start h-fit">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
            Reserve impact
          </h3>
          <p className="text-[11.5px] text-[var(--text-muted)]">
            Before fee → after fee → with active levers
          </p>
        </div>

        {totalRecovered <= 0 ? (
          <span className="inline-flex items-center rounded-full bg-[var(--bg-page)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] whitespace-nowrap shrink-0">
            No levers active
          </span>
        ) : safeCleared ? (
          <span className="inline-flex items-center rounded-full bg-[#D9FF66] px-2.5 py-0.5 text-[11px] font-bold text-[#0B0B0E] whitespace-nowrap shrink-0">
            Safe zone cleared ✓
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-[#D9FF66] px-2.5 py-0.5 text-[11px] font-bold text-[#0B0B0E] tabular-nums whitespace-nowrap shrink-0">
            +{formatINR(totalRecovered)} freed
          </span>
        )}
      </div>

      {/* Compact Fixed Buffer Waterfall & Risk Zones Chart */}
      <div className="h-[290px] flex flex-col">
        {/* Delta Step Badges between Bars */}
        <div className="pl-[52px] h-7 relative shrink-0">
          {surpriseFee > 0 && (
            <div className="absolute left-1/3 -translate-x-1/2 top-1/2 -translate-y-1/2 z-20">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--pastel-blush-soft)] border border-[#FDA4AF] dark:border-[#FB7185]/45 px-2 py-0.5 text-[10px] font-bold text-[#881337] dark:text-[#FDA4AF] tabular-nums whitespace-nowrap">
                <span>−{formatINR(surpriseFee)} fee</span>
                <span aria-hidden="true">→</span>
              </span>
            </div>
          )}

          <div className="absolute left-2/3 -translate-x-1/2 top-1/2 -translate-y-1/2 z-20">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums whitespace-nowrap border transition-colors duration-300 ${
                totalRecovered > 0
                  ? 'bg-[#D9FF66] border-[#0B0B0E]/20 text-[#0B0B0E]'
                  : 'bg-[var(--bg-page)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              <span>
                {totalRecovered > 0 ? `+${formatINR(totalRecovered)} freed` : '₹0'}
              </span>
              {totalRecovered > 0 && <span aria-hidden="true">→</span>}
            </span>
          </div>
        </div>

        {/* Plot Canvas + Left Y-Axis */}
        <div className="flex-1 min-h-0 flex items-stretch gap-2">
          {/* Y-Axis Labels */}
          <div aria-hidden="true" className="w-[44px] shrink-0 relative select-none">
            <span
              className="absolute right-0 text-[10px] font-semibold text-[#4D7C0F] dark:text-[#BEF264] tabular-nums leading-none whitespace-nowrap"
              style={{
                top: `${safeTopPct}%`,
                transform: labelsClose ? 'translateY(-120%)' : 'translateY(-50%)',
              }}
            >
              ₹4k safe
            </span>
            <span
              className="absolute right-0 text-[10px] font-bold text-[#0B0B0E]/75 dark:text-white/80 tabular-nums leading-none whitespace-nowrap"
              style={{
                top: `${zeroTopPct}%`,
                transform: 'translateY(-50%)',
              }}
            >
              ₹0
            </span>
          </div>

          {/* Risk Zone Plot Canvas */}
          <div className="flex-1 min-w-0 relative rounded-[16px] overflow-hidden border border-[var(--border)]">
            {/* Risk Zone 1: SAFE >= ₹4,000 */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bg-[#D9FF66]/20 dark:bg-[#D9FF66]/[0.08] pointer-events-none"
              style={{ height: `${Math.max(0, safeTopPct)}%` }}
            >
              <span className="absolute top-1.5 right-2 text-[9px] font-bold tracking-wider uppercase text-[#3F6212]/75 dark:text-[#D9FF66]/70">
                SAFE ≥₹4k
              </span>
            </div>

            {/* Risk Zone 2: TIGHT ₹0 to ₹3,999 */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bg-[#FEF3A2]/25 dark:bg-[#FEF3A2]/[0.06] pointer-events-none"
              style={{
                top: `${safeTopPct}%`,
                height: `${Math.max(0, zeroTopPct - safeTopPct)}%`,
              }}
            >
              <span className="absolute top-1.5 right-2 text-[9px] font-bold tracking-wider uppercase text-[#854D0E]/65 dark:text-[#FEF08A]/55">
                TIGHT
              </span>
            </div>

            {/* Risk Zone 3: BREACH < ₹0 */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 bg-[#FFD6E0]/30 dark:bg-[#FB7185]/[0.08] pointer-events-none"
              style={{ top: `${zeroTopPct}%` }}
            >
              <span className="absolute bottom-1.5 right-2 text-[9px] font-bold tracking-wider uppercase text-[#9F1239]/70 dark:text-[#FDA4AF]/65">
                BREACH &lt;₹0
              </span>
            </div>

            {/* ₹4k Safe Dashed Threshold */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-[#65A30D]/55 dark:border-[#D9FF66]/45 pointer-events-none z-10"
              style={{ top: `${safeTopPct}%` }}
            />

            {/* Strong ₹0 Baseline */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 h-[1.5px] bg-[#0B0B0E]/40 dark:bg-white/35 pointer-events-none z-20"
              style={{ top: `${zeroTopPct}%` }}
            />

            {/* 3 Waterfall Bars */}
            <div className="grid grid-cols-3 gap-3 h-full px-3 relative z-30">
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
                        className="absolute left-1/2 -translate-x-1/2 w-full max-w-[68px] h-[3px] rounded-full bg-[#0B0B0E]/50 dark:bg-white/50 transition-all duration-500 ease-out"
                        style={{ top: `calc(${zeroTopPct}% - 1.5px)` }}
                      />
                    ) : (
                      <div
                        className={`absolute left-1/2 -translate-x-1/2 w-full max-w-[68px] overflow-hidden transition-all duration-500 ease-out ${
                          isNegative ? 'rounded-b-[10px]' : 'rounded-t-[10px]'
                        } ${bar.barClass} ${
                          bar.hasActiveGlow
                            ? 'ring-4 ring-[#D9FF66]/35 dark:ring-[#D9FF66]/25 shadow-sm'
                            : ''
                        }`}
                        style={{
                          top: `${topPct}%`,
                          height: `${barHeightPct}%`,
                        }}
                      >
                        {bar.isHatched && (
                          <svg
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                          >
                            <defs>
                              <pattern
                                id="smartmove-fee-hatch"
                                width="8"
                                height="8"
                                patternUnits="userSpaceOnUse"
                                patternTransform="rotate(45)"
                              >
                                <line
                                  x1="0"
                                  y1="0"
                                  x2="0"
                                  y2="8"
                                  stroke="rgba(225, 29, 72, 0.14)"
                                  strokeWidth="2.5"
                                />
                              </pattern>
                            </defs>
                            <rect
                              width="100%"
                              height="100%"
                              fill="url(#smartmove-fee-hatch)"
                            />
                          </svg>
                        )}
                      </div>
                    )}

                    {/* Floating High-Contrast Value Pill */}
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums shadow-sm border whitespace-nowrap transition-all duration-500 ease-out z-40 ${bar.pillClass}`}
                      style={
                        isNegative
                          ? { top: `calc(${topPct + barHeightPct}% + 6px)` }
                          : { bottom: `calc(${100 - topPct}% + 6px)` }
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

        {/* X-Axis Labels */}
        <div className="pl-[52px] grid grid-cols-3 gap-3 text-center pt-2 shrink-0">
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

      {/* Compact Bottom Milestone Bar */}
      <div className="rounded-xl bg-[var(--bg-page)] border border-[var(--border)] px-3 py-2.5 flex items-center justify-between gap-3">
        {safeCleared ? (
          <span className="text-[11.5px] font-bold text-[#1A2E05] dark:text-[#D9FF66]">
            ₹4k Week-1 target cleared ✓
          </span>
        ) : (
          <span className="text-[11.5px] font-medium text-[var(--text-muted)] tabular-nums">
            <strong className="font-bold text-[var(--text)]">
              {formatINR(moreNeeded)}
            </strong>{' '}
            more needed to reach ₹4k safe
          </span>
        )}

        <div
          aria-hidden="true"
          className="w-24 h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden shrink-0"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              safeCleared
                ? 'bg-[#84CC16] dark:bg-[#D9FF66]'
                : simulatedReserve >= 0
                  ? 'bg-[#FACC15]'
                  : 'bg-[#FB7185]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
