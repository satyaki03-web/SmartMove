import { RecoverySimulationResult } from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import { CheckIcon } from './Icons';

interface RecoverySimulatorProps {
  simulation: RecoverySimulationResult;
  waiveHalfSurprise: boolean;
  splitIntoMonth2: boolean;
  deferSetup: boolean;
  onToggleWaiveHalf: () => void;
  onToggleSplitMonth2: () => void;
  onToggleDeferSetup: () => void;
}

export function RecoverySimulator({
  simulation,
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
      title: 'Negotiate 50% off or waive unlisted non-refundable charge',
      desc: `Adds back 50% of surprise fee (${formatINR(lever1Gain)})`,
      gain: lever1Gain,
    },
    {
      checked: splitIntoMonth2,
      toggle: onToggleSplitMonth2,
      title: 'Split brokerage/surprise charge into Month-2 rent',
      desc: `Defers 50% to Month 2, freeing Day-0 cash (${formatINR(lever2Gain)})`,
      gain: lever2Gain,
    },
    {
      checked: deferSetup,
      toggle: onToggleDeferSetup,
      title: 'Defer non-urgent room setup purchases to Week 2',
      desc: `Adds back ${formatINR(lever3Gain)} to your immediate Day-0 reserve`,
      gain: lever3Gain,
    },
  ];

  return (
    <div className="surface-card p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
          Buffer Recovery Simulator
        </h2>
        {totalRecovered > 0 && (
          <span className="inline-flex items-center rounded-full bg-[var(--healthy-bg)] border border-[var(--healthy)]/30 px-2.5 py-0.5 text-[12px] font-semibold text-[var(--healthy-text-on-bg)] tabular-nums">
            +{formatINR(totalRecovered)} recovered
          </span>
        )}
      </div>

      <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-[8px] overflow-hidden">
        {levers.map((lever) => (
          <button
            key={lever.title}
            type="button"
            role="switch"
            aria-checked={lever.checked}
            onClick={lever.toggle}
            className="w-full min-h-[60px] px-4 py-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-page)]/60 flex items-center justify-between gap-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                aria-hidden="true"
                className={`mt-0.5 w-5 h-5 rounded-[4px] flex items-center justify-center shrink-0 border transition-colors duration-150 ${
                  lever.checked
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--text-muted)] text-transparent'
                }`}
              >
                <CheckIcon className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] sm:text-[16px] font-semibold text-[var(--text)]">
                  {lever.title}
                </p>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                  {lever.desc}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums shrink-0 border ${
                lever.checked
                  ? 'bg-[var(--healthy-bg)] border-[var(--healthy)]/30 text-[var(--healthy-text-on-bg)]'
                  : 'bg-[var(--bg-page)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              +{formatINR(lever.gain)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
