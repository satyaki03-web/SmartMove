import { MoveInputs, SurpriseCharge } from '../data/constants';
import { evaluateDepositBenchmark } from '../lib/benchmarks';
import {
  calculateFullQuoteUpfrontCash,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  evaluateReserveTone,
  extractPersonalMoveValues,
} from '../lib/calculations';
import { formatINR, formatMultiplier } from '../lib/formatters';
import {
  CheckIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  WarningIcon,
} from './Icons';

interface LiveSummarySidebarProps {
  inputs: MoveInputs;
  surpriseCharges?: SurpriseCharge[];
  title?: string;
  showDetailedLedger?: boolean;
  showSubmitButton?: boolean;
  overrideTotal?: number;
  overrideReserve?: number;
  fullTotalOverride?: number;
  subtitleText?: string;
  compactDesktop?: boolean;
  children?: React.ReactNode;
}

export function LiveSummarySidebar({
  inputs,
  surpriseCharges = [],
  title = 'Live Day-0 Estimate',
  showDetailedLedger = false,
  showSubmitButton = false,
  overrideTotal,
  overrideReserve,
  fullTotalOverride,
  subtitleText,
  compactDesktop = false,
  children,
}: LiveSummarySidebarProps) {
  const {
    divisor,
    rent,
    deposit,
    brokerage,
    setup,
    availableCash,
    fullRent,
    fullDeposit,
  } = extractPersonalMoveValues(inputs);

  const computedTotal = calculateTotalUpfrontCash(inputs, surpriseCharges);
  const displayTotal = overrideTotal ?? computedTotal;
  const computedFullTotal = calculateFullQuoteUpfrontCash(inputs, surpriseCharges);
  const displayFullTotal = fullTotalOverride ?? computedFullTotal;
  const computedReserve = calculateWeek1Reserve(availableCash, displayTotal);
  const displayReserve = overrideReserve ?? computedReserve;
  const reserveTone = evaluateReserveTone(displayReserve);

  const benchmark = evaluateDepositBenchmark(
    inputs.city,
    inputs.accommodationType,
    fullDeposit,
    fullRent
  );

  const normRatioPct = Math.min(
    100,
    benchmark.ratio > 0
      ? (benchmark.norm.max / Math.max(benchmark.ratio, benchmark.norm.max)) * 100
      : 100
  );

  const fullQuoteLabel =
    inputs.accommodationType === 'Shared Flat' ? 'Full flat total' : 'Full quote total';

  return (
    <aside
      className={`space-y-4 ${compactDesktop ? '' : 'lg:h-full lg:flex lg:flex-col'}`}
      aria-live="polite"
    >
      {/* Jet Black Hero Summary Card */}
      <div
        className={`hero-card rounded-3xl md:rounded-[26px] p-5 md:p-6 space-y-4 md:space-y-5 ${
          compactDesktop
            ? 'lg:p-6 lg:space-y-4'
            : showDetailedLedger
              ? 'lg:flex-1 lg:flex lg:flex-col lg:justify-between'
              : ''
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[var(--pastel-butter)] flex items-center justify-center shrink-0">
              <ReceiptIcon className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <h2 className="font-display text-[15px] md:text-[16px] font-bold text-white">
              {title}
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--pastel-lime)]" />
            <span>LIVE</span>
          </span>
        </div>

        <div className="border-t border-white/10 pt-4 space-y-1">
          <p className="text-[12px] font-medium text-white/70">
            {divisor > 1 ? 'Your True Day-0 Cash Needed' : 'True Day-0 Cash Needed'}
          </p>
          <p className="font-display text-[36px] sm:text-[42px] leading-tight font-extrabold text-white tabular-nums">
            {formatINR(displayTotal)}
          </p>
          {divisor > 1 ? (
            <p className="text-[12px] text-white/65 tabular-nums">
              Your 1/{divisor} share · {fullQuoteLabel}: {formatINR(displayFullTotal)}
            </p>
          ) : (
            <p className="text-[12px] text-white/60">
              {subtitleText ?? 'Rent, deposit, brokerage and setup'}
            </p>
          )}
        </div>

        {showDetailedLedger && (
          <div className="hidden md:block border-t border-white/10 pt-4 space-y-2 text-[13px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/70">First month&apos;s rent</span>
              <span className="font-semibold text-white tabular-nums">
                {formatINR(rent)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/70">Security deposit</span>
              <span className="font-semibold text-white tabular-nums">
                {formatINR(deposit)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/70">Brokerage</span>
              <span className="font-semibold text-white tabular-nums">
                {formatINR(brokerage)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/70">Setup cost</span>
              <span className="font-semibold text-white tabular-nums">
                {formatINR(setup)}
              </span>
            </div>

            <div className="pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-white/75">Deposit-to-rent</span>
                <span className="font-semibold text-[var(--pastel-butter)] tabular-nums">
                  {formatMultiplier(benchmark.ratio)} asked
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                <div
                  className="h-full bg-[var(--pastel-butter)]"
                  style={{ width: `${normRatioPct}%` }}
                />
                {benchmark.isAboveNorm && normRatioPct < 100 && (
                  <div
                    className="h-full bg-[var(--pastel-blush)]"
                    style={{ width: `${100 - normRatioPct}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {showSubmitButton && (
          <button
            type="submit"
            className={`hidden md:flex ${
              compactDesktop ? 'lg:hidden' : ''
            } w-full min-h-[48px] rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-page)] text-[var(--primary)] font-bold text-[14px] px-5 py-3 items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pastel-lime)]`}
          >
            Calculate True Move-In Cost
          </button>
        )}
      </div>

      {/* Equal-Width 2-Column Pastel Bento KPI Cards */}
      <div className="grid grid-cols-2 gap-3 items-stretch">
        <div
          className={`rounded-[24px] p-4 sm:p-5 flex flex-col justify-between space-y-4 ${
            reserveTone === 'shortfall'
              ? 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
              : reserveTone === 'tight'
                ? 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]'
                : 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
          }`}
        >
          <div className="w-8 h-8 rounded-full border border-current/25 flex items-center justify-center">
            {reserveTone === 'healthy' ? (
              <CheckIcon className="w-4 h-4" />
            ) : reserveTone === 'tight' ? (
              <ShieldCheckIcon className="w-4 h-4" />
            ) : (
              <WarningIcon className="w-4 h-4" />
            )}
          </div>

          <div className="space-y-0.5 min-w-0">
            <p className="text-[12px] font-medium opacity-85 truncate">
              Week-1 Cash Reserve
            </p>
            <p className="font-display text-[24px] sm:text-[26px] leading-tight font-extrabold tabular-nums truncate">
              {formatINR(displayReserve)}
            </p>
            <p className="text-[11px] font-semibold opacity-90">
              {availableCash === 0
                ? 'Enter cash'
                : reserveTone === 'healthy'
                  ? 'Manageable'
                  : reserveTone === 'tight'
                    ? 'Tight buffer'
                    : 'Shortfall'}
            </p>
          </div>
        </div>

        <div
          className={`rounded-[24px] p-4 sm:p-5 flex flex-col justify-between space-y-4 ${
            benchmark.isAboveNorm
              ? 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
              : 'bg-[var(--pastel-lavender)] text-[var(--pastel-lavender-text)]'
          }`}
        >
          <div className="w-8 h-8 rounded-full border border-current/25 flex items-center justify-center">
            <TrendingUpIcon className="w-4 h-4" />
          </div>

          <div className="space-y-0.5 min-w-0">
            <p className="text-[12px] font-medium opacity-85 truncate">
              Deposit vs. City Norm
            </p>
            <p className="font-display text-[24px] sm:text-[26px] leading-tight font-extrabold tabular-nums truncate">
              {formatMultiplier(benchmark.ratio)} rent
            </p>
            <p className="text-[11px] font-semibold opacity-90">
              {benchmark.norm.label} illustrative norm
            </p>
          </div>
        </div>
      </div>

      {children}
    </aside>
  );
}
