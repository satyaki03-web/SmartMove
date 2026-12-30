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
import { HeroRouteMap } from './HeroRouteMap';
import {
  CheckCircle2Icon,
  ReceiptIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  WalletIcon,
} from './Icons';

interface LiveSummarySidebarProps {
  inputs: MoveInputs;
  surpriseCharges?: SurpriseCharge[];
  title?: string;
  icon?: 'receipt' | 'wallet';
  showDetailedLedger?: boolean;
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
  icon = 'receipt',
  showDetailedLedger = false,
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
    <aside className="space-y-4 h-fit" aria-live="polite">
      {/* Jet Black Hero Summary Card */}
      <div
        className={`hero-card relative overflow-hidden rounded-[24px] md:rounded-[26px] p-4 md:p-5 space-y-3.5 md:space-y-4 ${
          compactDesktop ? 'lg:p-5 lg:space-y-4' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 md:gap-3">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[var(--pastel-butter)] flex items-center justify-center shrink-0 shadow-xs">
              {icon === 'wallet' ? (
                <WalletIcon className="w-4 h-4 text-[#0B0B0E]" />
              ) : (
                <ReceiptIcon className="w-4 h-4 text-[#0B0B0E]" />
              )}
            </div>
            <h2 className="font-display text-[15px] md:text-[16px] font-bold text-white">
              {title}
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[var(--pastel-lime)] animate-pulse"
            />
            <span>LIVE</span>
          </span>
        </div>

        <div className="relative border-t border-white/10 pt-3.5 md:pt-4 min-h-[104px] flex items-end justify-between gap-3">
          <HeroRouteMap className="absolute right-0 bottom-0 w-[210px] sm:w-[240px] h-[115px] lg:w-[260px] lg:h-[125px] lg:right-2 lg:top-1/2 lg:-translate-y-1/2 lg:bottom-auto z-0 opacity-95" />

          <div className="relative z-10 space-y-1 min-w-0">
            <p className="text-[12px] font-medium text-white/75">
              {divisor > 1 ? 'Your True Day-0 Cash Needed' : 'True Day-0 Cash Needed'}
            </p>
            <p className="font-display text-[34px] sm:text-[42px] leading-tight font-extrabold text-white tabular-nums">
              {formatINR(displayTotal)}
            </p>
            {divisor > 1 ? (
              <p className="text-[12px] text-white/75 tabular-nums">
                Your 1/{divisor} share · {fullQuoteLabel}: {formatINR(displayFullTotal)}
              </p>
            ) : (
              <p className="text-[12px] text-white/75">
                {subtitleText ?? 'Rent, deposit, brokerage and setup'}
              </p>
            )}
          </div>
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
                  className="h-full bg-[var(--pastel-butter)] transition-all duration-300 ease-out"
                  style={{ width: `${normRatioPct}%` }}
                />
                {benchmark.isAboveNorm && normRatioPct < 100 && (
                  <div
                    className="h-full bg-[var(--pastel-blush)] transition-all duration-300 ease-out"
                    style={{ width: `${100 - normRatioPct}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Equal-Width 2-Column Gradient Pastel Bento KPI Cards */}
      <div className="grid grid-cols-2 gap-3 items-stretch">
        <div
          className={`rounded-[20px] md:rounded-[24px] p-3.5 md:p-5 flex flex-col justify-between space-y-2.5 md:space-y-4 shadow-[var(--shadow-subtle)] transition-colors duration-200 ${
            reserveTone === 'shortfall'
              ? 'bg-gradient-to-br from-[#FFE4E8] to-[#FFD6E0] dark:from-[#FFD6E0] dark:to-[#FECDD3] text-[var(--pastel-blush-text)]'
              : reserveTone === 'tight'
                ? 'bg-gradient-to-br from-[#FFF3B0] to-[#FEF3A2] dark:from-[#FEF3A2] dark:to-[#FDE047] text-[var(--pastel-butter-text)]'
                : 'bg-gradient-to-br from-[#D9FF66] to-[#E8FF99] dark:from-[#D9FF66] dark:to-[#BEF264] text-[var(--pastel-lime-text)]'
          }`}
        >
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border-[1.5px] border-[#0B0B0E]/25 bg-white/55 text-[#0B0B0E] flex items-center justify-center shadow-xs shrink-0">
            {reserveTone === 'healthy' ? (
              <CheckCircle2Icon className="w-4 h-4" />
            ) : reserveTone === 'tight' ? (
              <ShieldCheckIcon className="w-4 h-4" />
            ) : (
              <ShieldAlertIcon className="w-4 h-4" />
            )}
          </div>

          <div className="space-y-0.5 min-w-0">
            <p className="text-[11.5px] md:text-[12px] font-medium opacity-85 truncate">
              Week-1 Cash Reserve
            </p>
            <p className="font-display text-[21px] md:text-[26px] leading-tight font-extrabold tabular-nums truncate">
              {formatINR(displayReserve)}
            </p>
            <p className="text-[11px] font-semibold opacity-90">
              {availableCash === 0
                ? 'Enter cash'
                : reserveTone === 'healthy'
                  ? 'Manageable'
                  : reserveTone === 'tight'
                    ? 'Tight'
                    : 'Breach'}
            </p>
          </div>
        </div>

        <div
          className={`rounded-[20px] md:rounded-[24px] p-3.5 md:p-5 flex flex-col justify-between space-y-2.5 md:space-y-4 shadow-[var(--shadow-subtle)] transition-colors duration-200 ${
            benchmark.isAboveNorm
              ? 'bg-gradient-to-br from-[#FFE4E8] to-[#FFD6E0] dark:from-[#FFD6E0] dark:to-[#FECDD3] text-[var(--pastel-blush-text)]'
              : 'bg-gradient-to-br from-[#EDE9FE] to-[#E0E7FF] dark:from-[#DDD6FE] dark:to-[#C4B5FD] text-[var(--pastel-lavender-text)]'
          }`}
        >
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border-[1.5px] border-[#0B0B0E]/25 bg-white/55 text-[#0B0B0E] flex items-center justify-center shadow-xs shrink-0">
            <TrendingUpIcon className="w-4 h-4" />
          </div>

          <div className="space-y-0.5 min-w-0">
            <p className="text-[11.5px] md:text-[12px] font-medium opacity-85 truncate">
              Deposit vs. City Norm
            </p>
            <p className="font-display text-[21px] md:text-[26px] leading-tight font-extrabold tabular-nums truncate">
              {formatMultiplier(benchmark.ratio)} rent
            </p>
            <p className="text-[11px] font-semibold opacity-90 truncate">
              {benchmark.norm.label} illustrative norm
            </p>
          </div>
        </div>
      </div>

      {children}
    </aside>
  );
}
