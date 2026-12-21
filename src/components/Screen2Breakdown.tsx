import { MoveInputs } from '../data/constants';
import { evaluateDepositBenchmark } from '../lib/benchmarks';
import { calculateTotalUpfrontCash, extractNumericMoveValues } from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HouseOutlineIcon,
  LockIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  WarningIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

interface Screen2BreakdownProps {
  inputs: MoveInputs;
  onBack: () => void;
  onNext: () => void;
}

export function Screen2Breakdown({ inputs, onBack, onNext }: Screen2BreakdownProps) {
  const { rent, deposit, brokerage, setup } = extractNumericMoveValues(inputs);
  const trueDay0Total = calculateTotalUpfrontCash(inputs);

  const { ratio, norm, isAboveNorm, statusLabel } = evaluateDepositBenchmark(
    inputs.city,
    inputs.accommodationType,
    deposit,
    rent
  );

  const typePlural = inputs.accommodationType === 'PG / Hostel' ? 'PGs' : 'shared flats';

  const breakdownRows = [
    {
      label: 'Security deposit',
      amount: deposit,
      stroke: '#C4B5FD',
      badgeBg: 'bg-[var(--pastel-lavender-soft)] text-[var(--pastel-lavender-text)]',
      icon: 'lock' as const,
    },
    {
      label: "First month's rent",
      amount: rent,
      stroke: '#D9FF66',
      badgeBg: 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]',
      icon: 'house' as const,
    },
    {
      label: 'Brokerage',
      amount: brokerage,
      stroke: '#FEF08A',
      badgeBg: 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]',
      icon: 'receipt' as const,
    },
    {
      label: 'Setup cost',
      amount: setup,
      stroke: '#FECDD3',
      badgeBg: 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]',
      icon: 'setup' as const,
    },
  ];

  const depositSharePct =
    trueDay0Total > 0 ? Math.round((deposit / trueDay0Total) * 100) : 0;

  // Compute SVG donut arc geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <section className="space-y-6" aria-labelledby="screen2-title">
      <PageHeader
        stepNumber="02"
        eyebrow="TRUE COST BREAKDOWN"
        titlePrefix="Know the "
        titleHighlight="true cost."
        highlightTone="butter"
        titleId="screen2-title"
        subtitle="See where your money goes and what you'll have left for your first week."
        city={inputs.city}
        accommodationType={inputs.accommodationType}
        moveInDate={inputs.moveInDate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch">
        <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
          {/* Where the money goes: Donut + Pastel Icon Rows */}
          <div className="surface-card rounded-[28px] md:rounded-[26px] p-5 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-[20px] font-bold text-[var(--text)]">
                Where the money goes
              </h2>
              <p className="text-[13px] text-[var(--text-muted)] tabular-nums">
                The deposit accounts for about {depositSharePct}% of your upfront costs.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-[168px] h-[168px] sm:w-[156px] sm:h-[156px] shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 156 156"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="none"
                    stroke="var(--bg-muted)"
                    strokeWidth="16"
                  />
                  {trueDay0Total > 0 &&
                    breakdownRows.map((item) => {
                      const fraction = item.amount / trueDay0Total;
                      if (fraction <= 0) return null;
                      const segmentLen = fraction * circumference;
                      const dashArray = `${segmentLen} ${circumference - segmentLen}`;
                      const dashOffset = -runningOffset;
                      runningOffset += segmentLen;
                      return (
                        <circle
                          key={item.label}
                          cx="78"
                          cy="78"
                          r={radius}
                          fill="none"
                          stroke={item.stroke}
                          strokeWidth="16"
                          strokeDasharray={dashArray}
                          strokeDashoffset={dashOffset}
                        />
                      );
                    })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="font-display text-[17px] font-bold text-[var(--text)] tabular-nums">
                    {formatINR(trueDay0Total)}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    Day-0 total
                  </span>
                </div>
              </div>

              <ul className="flex-1 w-full space-y-2.5">
                {breakdownRows.map((item) => {
                  const pct =
                    trueDay0Total > 0
                      ? Math.round((item.amount / trueDay0Total) * 100)
                      : 0;
                  return (
                    <li
                      key={item.label}
                      className="rounded-[18px] bg-[var(--bg-page)] px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${item.badgeBg}`}
                        >
                          {item.icon === 'lock' ? (
                            <LockIcon className="w-4 h-4" />
                          ) : item.icon === 'receipt' ? (
                            <ReceiptIcon className="w-4 h-4" />
                          ) : (
                            <HouseOutlineIcon className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[var(--text)] truncate">
                            {item.label}
                          </p>
                          <p className="text-[12px] text-[var(--text-muted)] tabular-nums">
                            {pct}% of total
                          </p>
                        </div>
                      </div>
                      <span className="font-display text-[15px] font-bold text-[var(--text)] tabular-nums shrink-0">
                        {formatINR(item.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* City Deposit Benchmark + Model Tenancy Act Banner */}
          {isAboveNorm ? (
            <div
              role="status"
              className="rounded-[22px] bg-[var(--pastel-blush)] p-5 flex items-start gap-3.5 text-[var(--pastel-blush-text)]"
            >
              <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                <WarningIcon className="w-4 h-4 text-[var(--pastel-blush-text)]" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold">
                    Deposit Alert: Above {inputs.city} {inputs.accommodationType} Norm
                  </h3>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold">
                    {statusLabel}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed">
                  {inputs.city} {typePlural} typically ask{' '}
                  <span className="font-semibold">{norm.label}</span>; you&apos;re being
                  asked{' '}
                  <span className="font-semibold tabular-nums">
                    {ratio.toFixed(1)} months
                  </span>{' '}
                  ({formatINR(deposit)}). India&apos;s Model Tenancy Act, 2021 sets a
                  two-month residential security deposit guideline. Ask to cap at{' '}
                  {norm.max}× rent or split the extra month into Month 2.
                </p>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-[22px] bg-[#E5F7A3] p-5 flex items-start gap-3.5 text-[var(--pastel-lime-text)]"
            >
              <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                <ShieldCheckIcon className="w-4 h-4 text-[var(--pastel-lime-text)]" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold">
                    Deposit Within Typical {inputs.city} Norm
                  </h3>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold">
                    {statusLabel}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed">
                  {inputs.accommodationType} guide: {norm.label} ({ratio.toFixed(1)}{' '}
                  months quoted). India&apos;s Model Tenancy Act, 2021 uses a two-month
                  residential deposit benchmark—still confirm refund timelines in writing
                  before paying.
                </p>
              </div>
            </div>
          )}

          {/* Action Pill Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={onBack}
              className="shrink-0 min-h-[48px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[12.5px] md:text-[14px] px-3 sm:px-4 md:px-5 py-2.5 inline-flex items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap hover:bg-white/80 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
              <span className="md:hidden">Back to Inputs</span>
              <span className="hidden md:inline">Edit Inputs</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="View My Day-0 Checklist"
              className="flex-1 min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[12.5px] md:text-[14px] px-3 sm:px-4 md:px-6 py-2.5 inline-flex items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="md:hidden">Open Day-0 Checklist</span>
              <span className="hidden md:inline">View My Day-0 Checklist</span>
              <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:flex lg:flex-col">
          <LiveSummarySidebar
            inputs={inputs}
            title="True cost summary"
            subtitleText={`${inputs.city} · ${inputs.accommodationType}`}
          >
            <div className="hidden lg:flex lg:flex-col lg:flex-1 lg:justify-between surface-card p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
                  Deposit &amp; cash check
                </h3>
                <p className="text-[12px] text-[var(--text-muted)]">
                  How your upfront cash splits between deposit and immediate move-in
                  costs.
                </p>
              </div>

              <div className="space-y-2.5 text-[13px] border-t border-[var(--border)] pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">
                    {inputs.city} norm cap ({norm.max}×)
                  </span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {formatINR(rent * norm.max)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Non-deposit move costs</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {formatINR(rent + brokerage + setup)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">
                    Recommended Week-1 floor
                  </span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    ₹4,000
                  </span>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--bg-page)] px-3.5 py-2.5 text-[12px] text-[var(--text-muted)]">
                {isAboveNorm
                  ? `Asking to cap your deposit at ${norm.max}× frees ${formatINR(Math.max(0, deposit - rent * norm.max))} for Week 1.`
                  : 'Deposit sits within local norms—confirm refund timeline in writing before paying.'}
              </div>
            </div>
          </LiveSummarySidebar>
        </div>
      </div>
    </section>
  );
}
