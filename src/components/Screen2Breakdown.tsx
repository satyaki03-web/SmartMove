import { useState } from 'react';
import { MoveInputs } from '../data/constants';
import {
  evaluateDepositBenchmark,
  evaluateLocalityRent,
  evaluateQuoteGrade,
  getDistanceOption,
  getMealQualityOption,
  getMonthlyMealCost,
} from '../lib/benchmarks';
import {
  calculateFullQuoteUpfrontCash,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  extractPersonalMoveValues,
} from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BedDoubleIcon,
  Building2Icon,
  CheckCircle2Icon,
  ChevronDownIcon,
  HouseOutlineIcon,
  LockIcon,
  MapPinIcon,
  ReceiptIcon,
  ShieldAlertIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

interface Screen2BreakdownProps {
  inputs: MoveInputs;
  onBack: () => void;
  onNext: () => void;
}

export function Screen2Breakdown({ inputs, onBack, onNext }: Screen2BreakdownProps) {
  const [showGradeWhy, setShowGradeWhy] = useState(false);
  const [showExactCalc, setShowExactCalc] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(min-width: 1024px)').matches;
    }
    return false;
  });
  const [showBurnDetail, setShowBurnDetail] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(min-width: 768px)').matches;
    }
    return false;
  });

  const {
    divisor,
    rent,
    deposit,
    brokerage,
    setup,
    availableCash,
    fullRent,
    fullDeposit,
    fullBrokerage,
    fullSetup,
  } = extractPersonalMoveValues(inputs);
  const trueDay0Total = calculateTotalUpfrontCash(inputs);
  const fullQuoteTotal = calculateFullQuoteUpfrontCash(inputs);
  const week1Reserve = calculateWeek1Reserve(availableCash, trueDay0Total);

  const depositBenchmark = evaluateDepositBenchmark(
    inputs.city,
    inputs.accommodationType,
    fullDeposit,
    fullRent
  );
  const { ratio, norm, isAboveNorm, statusLabel } = depositBenchmark;

  const localityRentCheck = evaluateLocalityRent(
    inputs.city,
    inputs.locality,
    inputs.accommodationType,
    rent
  );
  const quoteGrade = evaluateQuoteGrade({
    city: inputs.city,
    accommodationType: inputs.accommodationType,
    depositBenchmark,
    week1Reserve,
    perPersonRent: rent,
    localityRent: localityRentCheck,
  });
  const distanceOption = getDistanceOption(inputs.distanceBand);
  const mealCost = getMonthlyMealCost(
    inputs.mealsOption,
    inputs.monthlyMealCost,
    inputs.includedExtraFoodCost
  );
  const mealQuality = getMealQualityOption(inputs.mealQualityGrade);
  const effectiveMonthlyCost = rent + distanceOption.commuteCost + mealCost;
  const heroSubtitle = `${inputs.city} · ${inputs.accommodationType}`;

  const typePlural = inputs.accommodationType === 'PG / Hostel' ? 'PGs' : 'shared flats';

  const breakdownRows = [
    {
      label: 'Security deposit',
      description: 'Typically refundable when vacating, minus agreed deductions.',
      amount: deposit,
      stroke: '#C4B5FD',
      rowBg: 'bg-[#F5F3FF] dark:bg-[#1E1A30]',
      badgeBg: 'bg-[var(--pastel-lavender-soft)] text-[#3B2878] dark:text-[#DDD6FE]',
      icon: 'lock' as const,
    },
    {
      label: "First month's rent",
      description: 'Covers Month 1 stay (used as you live there, non-refundable).',
      amount: rent,
      stroke: '#D9FF66',
      rowBg: 'bg-[#F4FCE3] dark:bg-[#17260D]',
      badgeBg: 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]',
      icon: 'house' as const,
    },
    {
      label: 'Brokerage',
      description: 'One-time fee, usually non-refundable.',
      amount: brokerage,
      stroke: '#FEF08A',
      rowBg: 'bg-[#FEFCE8] dark:bg-[#241E0B]',
      badgeBg: 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]',
      icon: 'receipt' as const,
    },
    {
      label: 'Setup cost',
      description: 'Day-0 essentials like bedding, transport & Wi-Fi (spent upfront).',
      amount: setup,
      stroke: '#FECDD3',
      rowBg: 'bg-[#FFF1F2] dark:bg-[#2A1419]',
      badgeBg: 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]',
      icon: 'setup' as const,
    },
  ];

  const depositSharePct =
    trueDay0Total > 0 ? Math.round((deposit / trueDay0Total) * 100) : 0;
  const spentUpfrontAmount = rent + brokerage + setup;
  const spentUpfrontPct = trueDay0Total > 0 ? 100 - depositSharePct : 0;

  // Compute SVG donut arc geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <section className="space-y-5 md:space-y-6" aria-labelledby="screen2-title">
      <PageHeader
        stepNumber="02"
        eyebrow="TRUE COST BREAKDOWN"
        titlePrefix="Know the "
        titleHighlight="true cost."
        highlightTone="butter"
        titleId="screen2-title"
        subtitle="See where your money goes and what you'll have left for your first week."
        city={inputs.city}
        locality={inputs.locality}
        accommodationType={inputs.accommodationType}
        occupancy={inputs.occupancy}
        moveInDate={inputs.moveInDate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 xl:gap-8 items-start lg:items-start">
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          {/* Where the money goes: Donut + 4 Pastel-Tinted Cost Row Cards */}
          <div className="surface-card rounded-[24px] md:rounded-[26px] p-4 sm:p-6 lg:p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-[19px] md:text-[20px] font-bold text-[var(--text)]">
                Where the money goes
              </h2>
              <p className="text-[14px] md:text-[13px] text-[var(--text-muted)] tabular-nums">
                The deposit accounts for about {depositSharePct}% of your upfront costs.
              </p>
              {divisor > 1 && (
                <p className="text-[12px] font-medium text-[var(--text-muted)] tabular-nums">
                  Your 1/{divisor} share ·{' '}
                  {inputs.accommodationType === 'Shared Flat'
                    ? 'Full flat total'
                    : 'Full quote total'}
                  : {formatINR(fullQuoteTotal)}
                </p>
              )}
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
                          className="transition-all duration-300 ease-out"
                        />
                      );
                    })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="font-display text-[18px] sm:text-[19px] leading-tight font-extrabold text-[var(--text)] tabular-nums">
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
                      className={`rounded-[18px] ${item.rowBg} border border-[var(--border)] px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${item.badgeBg}`}
                        >
                          {item.icon === 'lock' ? (
                            <LockIcon className="w-4 h-4" />
                          ) : item.icon === 'receipt' ? (
                            <ReceiptIcon className="w-4 h-4" />
                          ) : item.icon === 'house' ? (
                            inputs.accommodationType === 'PG / Hostel' ? (
                              <BedDoubleIcon className="w-4 h-4" />
                            ) : (
                              <Building2Icon className="w-4 h-4" />
                            )
                          ) : (
                            <HouseOutlineIcon className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <p className="text-[14px] font-semibold text-[var(--text)]">
                              {item.label}
                            </p>
                            <p className="text-[11.5px] text-[var(--text-muted)] tabular-nums">
                              {pct}% of total
                            </p>
                          </div>
                          <p className="text-[12.5px] md:text-[11.5px] leading-snug text-[var(--text-muted)] mt-0.5">
                            {item.description}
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

            {/* Recoverable later vs Spent upfront 2-part summary */}
            <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-[16px] bg-[var(--pastel-lavender-soft)] dark:bg-[#1E1A30] border border-[var(--pastel-lavender)]/60 dark:border-[#A78BFA]/35 px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[var(--text)]">
                    Recoverable later (Deposit)
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Returned on exit (less deductions)
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display text-[14px] font-bold text-[var(--text)] tabular-nums">
                    {formatINR(deposit)}
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {depositSharePct}%
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--bg-page)] border border-[var(--border)] px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[var(--text)]">
                    Spent upfront (Rent + Brokerage + Setup)
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Covers stay, fees &amp; Day-0 basics
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display text-[14px] font-bold text-[var(--text)] tabular-nums">
                    {formatINR(spentUpfrontAmount)}
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {spentUpfrontPct}%
                  </p>
                </div>
              </div>
            </div>

            {/* Collapsible Exact Calculation Drawer */}
            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={() => setShowExactCalc((v) => !v)}
                aria-expanded={showExactCalc}
                aria-controls="exact-calculation-panel"
                className="w-full min-h-[44px] flex items-center justify-between gap-3 py-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
              >
                <span className="text-[14px] md:text-[13px] font-semibold text-[var(--text)]">
                  See exact calculation
                </span>
                <ChevronDownIcon
                  className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-150 shrink-0 ${
                    showExactCalc ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showExactCalc && (
                <div
                  id="exact-calculation-panel"
                  className="drawer-enter mt-2 border-t border-[var(--border)] pt-3 md:rounded-[16px] md:bg-[var(--bg-page)] md:border md:p-4 space-y-3 text-[13px] md:text-[12px]"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[var(--text)]">
                      Day-0 Cash = Rent + Deposit + Brokerage + Setup
                    </p>
                    <p className="text-[var(--text-muted)] tabular-nums">
                      {formatINR(rent)} + {formatINR(deposit)} + {formatINR(brokerage)} +{' '}
                      {formatINR(setup)} ={' '}
                      <strong className="text-[var(--text)]">
                        {formatINR(trueDay0Total)}
                      </strong>
                    </p>
                    {divisor > 1 && (
                      <p className="text-[11.5px] text-[var(--text-muted)] tabular-nums pt-0.5">
                        Whole quote ÷ {divisor}: Rent {formatINR(fullRent)} ÷ {divisor} ={' '}
                        {formatINR(rent)} · Deposit {formatINR(fullDeposit)} ÷ {divisor} ={' '}
                        {formatINR(deposit)} · Brokerage {formatINR(fullBrokerage)} ÷{' '}
                        {divisor} = {formatINR(brokerage)} · Setup {formatINR(fullSetup)}{' '}
                        ÷ {divisor} = {formatINR(setup)}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5 space-y-0.5">
                    <p className="font-semibold text-[var(--text)]">
                      Week-1 Reserve = Available Cash − Day-0 Cash
                    </p>
                    <p className="text-[var(--text-muted)] tabular-nums">
                      {formatINR(availableCash)} − {formatINR(trueDay0Total)} ={' '}
                      <strong className="text-[var(--text)]">
                        {formatINR(week1Reserve)}
                      </strong>
                    </p>
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5 space-y-0.5">
                    <p className="font-semibold text-[var(--text)]">
                      Deposit Multiple = Deposit ÷ Rent
                    </p>
                    <p className="text-[var(--text-muted)] tabular-nums">
                      {formatINR(fullDeposit)} ÷ {formatINR(fullRent)} ={' '}
                      <strong className="text-[var(--text)]">{ratio.toFixed(1)}×</strong>{' '}
                      (vs. {inputs.city} {inputs.accommodationType} norm {norm.label} ·
                      MTA 2021 2-month residential guide)
                    </p>
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5 space-y-0.5">
                    <p className="font-semibold text-[var(--text)]">
                      Effective Monthly Burn = Rent + Commute + Extra/Backup Food
                    </p>
                    <p className="text-[var(--text-muted)] tabular-nums">
                      {formatINR(rent)} + {formatINR(distanceOption.commuteCost)} +{' '}
                      {formatINR(mealCost)} ={' '}
                      <strong className="text-[var(--text)]">
                        {formatINR(effectiveMonthlyCost)}/mo
                      </strong>
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Note: Effective Monthly Burn does NOT affect Day-0 cash or Week-1
                      reserve.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Standalone Deposit Benchmark Callout Card */}
          {isAboveNorm ? (
            <div
              role="status"
              className="rounded-[22px] bg-[var(--pastel-blush)] dark:bg-[#2A1419] dark:border dark:border-[#FB7185]/45 p-5 flex items-start gap-3.5 text-[#881337] dark:text-[#FECDD3] shadow-[var(--shadow-subtle)]"
            >
              <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                <ShieldAlertIcon className="w-4 h-4 text-[#881337] dark:text-[#FDA4AF]" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold">
                    The quoted deposit exceeds the illustrative {inputs.city} norm.
                  </h3>
                  <span className="rounded-full bg-white/80 dark:bg-[#FFD6E0] dark:text-[#0B0B0E] px-2.5 py-0.5 text-[11px] font-bold">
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
              className="rounded-[22px] bg-[#E5F7A3] dark:bg-[#19260D] dark:border dark:border-[#BEF264]/40 p-5 flex items-start gap-3.5 text-[#1A2E05] dark:text-[#ECFCCB] shadow-[var(--shadow-subtle)]"
            >
              <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                <CheckCircle2Icon className="w-4 h-4 text-[#1A2E05] dark:text-[#BEF264]" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold">
                    The quoted deposit does not exceed the illustrative {inputs.city}{' '}
                    norm.
                  </h3>
                  <span className="rounded-full bg-white/80 dark:bg-[#D9FF66] dark:text-[#0B0B0E] px-2.5 py-0.5 text-[11px] font-bold">
                    {statusLabel}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed tabular-nums">
                  {inputs.accommodationType} guide: {norm.label}. The Model Tenancy Act,
                  2021 uses a two-month residential deposit benchmark.{' '}
                  {ratio > 2
                    ? `Your quote is ${formatINR(Math.max(0, deposit - rent * 2))} above it. Check local rules and whether they apply to your agreement.`
                    : 'Still confirm refund timelines in writing before paying.'}
                </p>
              </div>
            </div>
          )}

          {/* Live SmartMove Quote Grade Strip */}
          <div
            role="status"
            className="surface-card rounded-2xl md:rounded-[22px] p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
              <span
                className={`self-start sm:self-auto shrink-0 rounded-full px-3.5 py-1.5 font-display text-[13px] font-extrabold tracking-tight whitespace-nowrap text-[#0B0B0E] inline-flex items-center gap-1.5 ${
                  quoteGrade.grade === 'A'
                    ? 'bg-[#D9FF66]'
                    : quoteGrade.grade === 'B'
                      ? 'bg-[#FEF3A2]'
                      : 'bg-[#FFD6E0]'
                }`}
              >
                {quoteGrade.grade === 'A' ? (
                  <CheckCircle2Icon className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldAlertIcon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>Grade {quoteGrade.grade}</span>
              </span>

              <div className="min-w-0 space-y-0.5 flex-1">
                <p className="font-display text-[15px] font-bold text-[var(--text)] leading-snug">
                  {quoteGrade.title}
                </p>
                <p className="text-[12.5px] sm:text-[13px] text-[var(--text-muted)] leading-relaxed tabular-nums">
                  {quoteGrade.explanation}
                </p>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={() => setShowGradeWhy((v) => !v)}
                aria-expanded={showGradeWhy}
                aria-controls="quote-grade-why-panel"
                className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-[13px] md:text-[12px] font-semibold text-[var(--text)] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
              >
                <span>Why Quote Grade {quoteGrade.grade}?</span>
                <ChevronDownIcon
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    showGradeWhy ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showGradeWhy && (
                <ul
                  id="quote-grade-why-panel"
                  className="drawer-enter mt-2 border-t border-[var(--border)] pt-3 md:rounded-[14px] md:bg-[var(--bg-page)] md:border md:p-3 space-y-2 text-[13px] md:text-[12px]"
                >
                  {quoteGrade.triggers.map((trigger) => (
                    <li
                      key={trigger.label}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3"
                    >
                      <span className="font-semibold text-[var(--text)] shrink-0">
                        {trigger.label}
                      </span>
                      <span
                        className={`tabular-nums sm:text-right ${
                          trigger.status === 'risk'
                            ? 'text-[#881337] dark:text-[#FDA4AF] font-medium'
                            : trigger.status === 'warn'
                              ? 'text-[#713F12] dark:text-[#FDE047] font-medium'
                              : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {trigger.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Compact Locality & Commute Reality Card */}
          <div className="surface-card rounded-2xl md:rounded-[22px] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--pastel-lavender-soft)] flex items-center justify-center shrink-0">
                  <MapPinIcon className="w-4 h-4 text-[#3B2878] dark:text-[#DDD6FE]" />
                </div>
                <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
                  Locality &amp; commute reality
                </h3>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  localityRentCheck.status === 'above'
                    ? 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
                    : localityRentCheck.status === 'upper' ||
                        localityRentCheck.status === 'below'
                      ? 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]'
                      : 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                }`}
              >
                {localityRentCheck.badgeLabel}
              </span>
            </div>

            <p className="text-[14px] md:text-[13px] text-[var(--text)] leading-relaxed tabular-nums">
              {localityRentCheck.summaryText}
            </p>

            <div className="border-t border-[var(--border)] pt-2 md:rounded-[16px] md:bg-[var(--bg-page)] md:border-t-0 md:px-4 md:py-3 space-y-2">
              <button
                type="button"
                onClick={() => setShowBurnDetail((v) => !v)}
                aria-expanded={showBurnDetail}
                aria-controls="monthly-burn-detail-panel"
                className="w-full min-h-[44px] md:min-h-0 flex items-center justify-between gap-3 text-left cursor-pointer md:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
              >
                <span className="text-[14px] md:text-[13px] font-semibold text-[var(--text)]">
                  Effective Monthly Burn
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <span className="font-display text-[16px] font-extrabold text-[var(--text)] tabular-nums">
                    {formatINR(effectiveMonthlyCost)}/mo
                  </span>
                  <ChevronDownIcon
                    className={`md:hidden w-4 h-4 text-[var(--text-muted)] transition-transform duration-150 shrink-0 ${
                      showBurnDetail ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {showBurnDetail && (
                <div
                  id="monthly-burn-detail-panel"
                  className="drawer-enter space-y-2 pb-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12.5px] md:text-[11.5px] text-[var(--text-muted)] leading-relaxed tabular-nums">
                      {formatINR(rent)} rent + {formatINR(distanceOption.commuteCost)}{' '}
                      commute +{' '}
                      {inputs.mealsOption === 'included'
                        ? mealCost === 0
                          ? '₹0 meals (included)'
                          : `${formatINR(mealCost)} extra food`
                        : `${formatINR(mealCost)} food`}{' '}
                      = {formatINR(effectiveMonthlyCost)}/mo
                    </p>
                    {inputs.mealsOption === 'included' && (
                      <span className="rounded-full bg-[var(--bg-muted)] md:bg-[var(--bg-surface)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] whitespace-nowrap">
                        Meal check: Grade {mealQuality.grade} · {mealQuality.shortTitle}
                      </span>
                    )}
                  </div>

                  {distanceOption.commuteCost > 0 && (
                    <p className="text-[12.5px] md:text-[12px] text-[var(--text-muted)] leading-relaxed tabular-nums">
                      Staying {distanceOption.distanceHint} away adds ~
                      {formatINR(distanceOption.commuteCost)}/mo in daily auto/Metro
                      fare—factor this in when comparing against a walking-distance
                      option.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Pill Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto shrink-0 min-h-[48px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[14px] px-5 py-2.5 inline-flex items-center justify-center gap-2 whitespace-nowrap hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0" />
              <span className="md:hidden">Back to Inputs</span>
              <span className="hidden md:inline">Edit Inputs</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="View My Day-0 Checklist"
              className="w-full sm:flex-1 min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-6 py-2.5 inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="md:hidden">Open Day-0 Checklist</span>
              <span className="hidden md:inline">View My Day-0 Checklist</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-20 self-start space-y-4">
          <LiveSummarySidebar
            inputs={inputs}
            title="True cost summary"
            icon="wallet"
            subtitleText={heroSubtitle}
            compactDesktop
          >
            <div className="hidden lg:block surface-card p-5 space-y-3.5 h-fit">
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
