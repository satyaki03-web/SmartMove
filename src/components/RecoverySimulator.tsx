import { RecoverySimulationResult } from '../lib/calculations';
import { formatINR } from '../lib/formatters';

interface RecoverySimulatorProps {
  simulation: RecoverySimulationResult;
  hasBrokerage: boolean;
  waiveHalfSurprise: boolean;
  splitIntoMonth2: boolean;
  deferSetup: boolean;
  onToggleWaiveHalf: () => void;
  onToggleSplitMonth2: () => void;
  onToggleDeferSetup: () => void;
}

export function RecoverySimulator({
  simulation,
  hasBrokerage,
  waiveHalfSurprise,
  splitIntoMonth2,
  deferSetup,
  onToggleWaiveHalf,
  onToggleSplitMonth2,
  onToggleDeferSetup,
}: RecoverySimulatorProps) {
  const { lever1Gain, lever2Gain, lever3Gain, totalRecovered } = simulation;

  const levers = [
    {
      checked: waiveHalfSurprise,
      toggle: onToggleWaiveHalf,
      title: 'Negotiate 50% off unlisted fee',
      desc: `Adds back 50% of surprise fee (${formatINR(lever1Gain)})`,
      gain: lever1Gain,
      pillClass: 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]',
    },
    {
      checked: splitIntoMonth2,
      toggle: onToggleSplitMonth2,
      title: hasBrokerage
        ? 'Split brokerage into Month-2 rent'
        : 'Split fee into Month-2 rent',
      desc: hasBrokerage
        ? `Defers 50% of brokerage to next month, freeing Day-0 cash (${formatINR(lever2Gain)})`
        : `Defers 50% of the surprise fee to next month, freeing Day-0 cash (${formatINR(lever2Gain)})`,
      gain: lever2Gain,
      pillClass: 'bg-[var(--pastel-lavender)] text-[var(--pastel-lavender-text)]',
    },
    {
      checked: deferSetup,
      toggle: onToggleDeferSetup,
      title: 'Defer non-urgent room setup to Week 2',
      desc:
        lever3Gain > 0
          ? `Shifts up to ${formatINR(lever3Gain)} of setup costs.`
          : 'No upfront setup costs entered to defer.',
      gain: lever3Gain,
      pillClass: 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]',
    },
  ];

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl md:rounded-[26px] shadow-[var(--shadow-card)] p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display text-[19px] md:text-[20px] font-bold text-[var(--text)]">
            Rebalance your buffer
          </h2>
          <p className="text-[14px] md:text-[13px] text-[var(--text-muted)]">
            See how much cash you could keep on move-in day.
          </p>
        </div>
        {totalRecovered > 0 && (
          <span className="inline-flex items-center rounded-full bg-[var(--pastel-lime)] px-3 py-1 text-[12px] font-bold text-[var(--pastel-lime-text)] tabular-nums">
            +{formatINR(totalRecovered)} recovered
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        {levers.map((lever) => (
          <button
            key={lever.title}
            type="button"
            role="switch"
            aria-checked={lever.checked}
            onClick={lever.toggle}
            className="w-full min-h-[64px] py-3 px-3.5 md:py-3.5 md:px-4 rounded-[18px] bg-[var(--bg-page)] border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-between gap-3 text-left transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <div className="min-w-0 pr-2">
              <p className="text-[14px] font-semibold text-[var(--text)]">
                {lever.title}
              </p>
              <p className="text-[12.5px] md:text-[12px] text-[var(--text-muted)] mt-0.5 leading-snug">
                {lever.desc}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold tabular-nums shrink-0 ${lever.pillClass}`}
              >
                +{formatINR(lever.gain)}
              </span>

              <span
                aria-hidden="true"
                className={`w-11 h-6 rounded-full p-0.5 flex items-center shrink-0 transition-colors duration-200 ${
                  lever.checked ? 'bg-[var(--primary)]' : 'bg-[#9CA3AF] dark:bg-[#3A3A46]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-[var(--bg-surface)] dark:bg-[#0B0B0E] shadow-[var(--shadow-subtle)] transition-transform duration-200 ease-out ${
                    lever.checked ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-[16px] bg-[var(--pastel-lime)] px-4 py-3 flex items-center justify-between gap-3 text-[var(--pastel-lime-text)]">
        <span className="text-[13px] font-bold">Cash freed for Week 1</span>
        <span className="font-display text-[15px] font-extrabold tabular-nums">
          +{formatINR(totalRecovered)}
        </span>
      </div>

      <p className="flex items-start gap-2 text-[12px] text-[var(--text-muted)]">
        <span aria-hidden="true" className="font-bold">
          ⓘ
        </span>
        <span>
          Recovery depends on the other party agreeing. Keep the updated terms in writing.
        </span>
      </p>
    </div>
  );
}
