import { MoveInputs } from '../data/constants';
import { evaluateDepositBenchmark } from '../lib/benchmarks';
import {
  calculateShortfallAmount,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  evaluateReserveTone,
  extractNumericMoveValues,
} from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import { WarningIcon } from './Icons';

interface Screen2BreakdownProps {
  inputs: MoveInputs;
  onBack: () => void;
  onNext: () => void;
}

export function Screen2Breakdown({ inputs, onBack, onNext }: Screen2BreakdownProps) {
  const { rent, deposit, brokerage, setup, availableCash } =
    extractNumericMoveValues(inputs);

  const trueDay0Total = calculateTotalUpfrontCash(inputs);
  const week1Reserve = calculateWeek1Reserve(availableCash, trueDay0Total);
  const reserveTone = evaluateReserveTone(week1Reserve);
  const shortfall = calculateShortfallAmount(week1Reserve);

  const { ratio, norm, isAboveNorm, statusLabel } = evaluateDepositBenchmark(
    inputs.city,
    inputs.accommodationType,
    deposit,
    rent
  );

  const typePlural = inputs.accommodationType === 'PG / Hostel' ? 'PGs' : 'shared flats';

  const ledgerItems = [
    { label: 'Security deposit asked', amount: deposit },
    { label: "First month's rent", amount: rent },
    { label: 'Brokerage or joining fee', amount: brokerage },
    { label: 'Estimated setup & shifting costs', amount: setup },
  ];

  return (
    <section className="space-y-6" aria-labelledby="screen2-title">
      <div className="space-y-2">
        <h1
          id="screen2-title"
          className="font-display text-[28px] sm:text-[40px] leading-[1.15] font-semibold text-[var(--text)]"
        >
          True-Cost Breakdown &amp; Benchmark Flag
        </h1>
        <p className="text-[14px] text-[var(--text-muted)] tabular-nums">
          {inputs.city} · {inputs.accommodationType} · Available cash{' '}
          {formatINR(availableCash)}
        </p>
      </div>

      {/* Two Hero Figure Cards (no 3-equal-cards-in-a-row, no stripes, no icons) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="surface-card p-6 space-y-2" aria-live="polite">
          <p className="text-[12px] font-semibold text-[var(--accent-text)]">
            Total upfront cash needed
          </p>
          <p className="font-display text-[28px] sm:text-[40px] leading-none font-semibold text-[var(--text)] tabular-nums">
            {formatINR(trueDay0Total)}
          </p>
          <p className="text-[12px] text-[var(--text-muted)]">
            Rent + Deposit + Brokerage + Setup
          </p>
        </div>

        <div className="surface-card p-6 space-y-2" aria-live="polite">
          <p className="text-[12px] font-semibold text-[var(--accent-text)]">
            Remaining Week-1 reserve
          </p>
          <p
            className={`font-display text-[28px] sm:text-[40px] leading-none font-semibold tabular-nums ${
              reserveTone === 'shortfall'
                ? 'text-[var(--warning)]'
                : reserveTone === 'healthy'
                  ? 'text-[var(--healthy)]'
                  : 'text-[var(--text)]'
            }`}
          >
            {formatINR(week1Reserve)}
          </p>
          <p className="text-[12px] text-[var(--text-muted)] tabular-nums">
            {reserveTone === 'healthy'
              ? 'Healthy Week-1 buffer (≥ ₹4,000)'
              : reserveTone === 'tight'
                ? 'Tight buffer (< ₹4,000) · watch for hidden fees'
                : `Shortfall of ${formatINR(shortfall)} before move-in`}
          </p>
        </div>
      </div>

      {/* Deposit Ratio & City Benchmark Card */}
      <div className="surface-card p-6 space-y-4" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
              Deposit benchmark check
            </h2>
            <p className="text-[14px] text-[var(--text-muted)] tabular-nums">
              Asked:{' '}
              <span className="font-semibold text-[var(--text)]">
                {ratio.toFixed(1)} months
              </span>{' '}
              · {inputs.city} {inputs.accommodationType} norm: {norm.label}
            </p>
          </div>
          <span
            className={`inline-block rounded-full px-3 py-1 text-[12px] font-semibold ${
              isAboveNorm
                ? 'bg-[var(--warning-bg)] text-[var(--warning-text-on-bg)] border border-[var(--warning)]/30'
                : 'bg-[var(--healthy-bg)] text-[var(--healthy-text-on-bg)] border border-[var(--healthy)]/30'
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {isAboveNorm ? (
          <div
            role="status"
            className="rounded-[8px] bg-[var(--warning-bg)] border border-[var(--warning)]/30 p-4 flex items-start gap-3"
          >
            <WarningIcon className="w-5 h-5 text-[var(--warning-text-on-bg)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-sans text-[16px] font-semibold text-[var(--warning-text-on-bg)]">
                Deposit Alert: Above {inputs.city} {inputs.accommodationType} Norm
              </h3>
              <p className="text-[14px] text-[var(--text)] leading-relaxed">
                {inputs.city} {typePlural} typically ask{' '}
                <span className="font-semibold">{norm.label}</span>; you&apos;re being
                asked{' '}
                <span className="font-semibold tabular-nums">
                  {ratio.toFixed(1)} months
                </span>{' '}
                ({formatINR(deposit)}).
              </p>
              <p className="text-[14px] font-medium text-[var(--warning-text-on-bg)] pt-0.5">
                Negotiation tip: Ask to cap the deposit at {norm.max}× rent or split the
                extra month across Month 2.
              </p>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-[8px] bg-[var(--healthy-bg)] border border-[var(--healthy)]/30 p-4 space-y-1"
          >
            <h3 className="font-sans text-[16px] font-semibold text-[var(--healthy-text-on-bg)]">
              Deposit Within Typical {inputs.city} Norm
            </h3>
            <p className="text-[14px] text-[var(--text)] leading-relaxed">
              At{' '}
              <span className="font-semibold tabular-nums">
                {ratio.toFixed(1)} months
              </span>
              , this aligns with the typical {norm.label} benchmark for {inputs.city}{' '}
              {typePlural}. Still confirm exact deduction &amp; refund timelines in
              writing before paying.
            </p>
          </div>
        )}
      </div>

      {/* Cost Ledger */}
      <div className="surface-card p-6 space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
            Upfront Cost Ledger
          </h2>
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            Share of total cash needed
          </span>
        </div>

        <ul className="space-y-3">
          {ledgerItems.map((item) => {
            const pct = trueDay0Total > 0 ? (item.amount / trueDay0Total) * 100 : 0;
            return (
              <li
                key={item.label}
                className="flex items-baseline gap-2 text-[14px] sm:text-[16px]"
              >
                <span className="text-[var(--text)] min-w-0">{item.label}</span>
                <span
                  aria-hidden="true"
                  className="flex-1 border-b border-dotted border-[var(--border)] mx-1 mb-1 min-w-[12px]"
                />
                <span className="text-[12px] text-[var(--text-muted)] tabular-nums shrink-0">
                  {pct.toFixed(0)}%
                </span>
                <span className="font-semibold text-[var(--text)] tabular-nums shrink-0">
                  {formatINR(item.amount)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="border-t-2 border-[var(--border)] pt-4 flex items-baseline justify-between gap-4">
          <span className="text-[16px] font-semibold text-[var(--text)]">
            Total upfront cash
          </span>
          <span className="font-display text-[28px] font-semibold text-[var(--text)] tabular-nums">
            {formatINR(trueDay0Total)}
          </span>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 bg-[var(--bg-surface)] border-t border-[var(--border)] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:static sm:bg-transparent sm:border-0 sm:p-0 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--primary)] text-[var(--primary)] font-medium text-[14px] px-4 py-2 flex items-center justify-center hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          Edit Inputs
        </button>

        <button
          type="button"
          onClick={onNext}
          className="min-w-0 flex-1 sm:flex-initial min-h-[48px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] sm:text-[16px] px-4 sm:px-6 py-2 flex items-center justify-center text-center leading-tight transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          View My Day-0 Checklist
        </button>
      </div>
    </section>
  );
}
