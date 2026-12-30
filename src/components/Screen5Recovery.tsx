import { useMemo, useState } from 'react';
import { MoveInputs, SurpriseCharge } from '../data/constants';
import {
  calculateFullQuoteUpfrontCash,
  calculateRecoverySimulation,
  calculateShortfallAmount,
  evaluateReserveTone,
  extractPersonalMoveValues,
} from '../lib/calculations';
import { buildPreSigningScript, formatINR } from '../lib/formatters';
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  CheckIcon,
  CopyIcon,
  InfoCircleIcon,
  MessageSquareIcon,
  ShieldAlertIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';
import { RecoverySimulator } from './RecoverySimulator';
import { ReserveTrajectoryChart } from './ReserveTrajectoryChart';

interface Screen5RecoveryProps {
  inputs: MoveInputs;
  surpriseCharges: SurpriseCharge[];
  onEditSurprise: () => void;
  onStartOver: () => void;
}

export function Screen5Recovery({
  inputs,
  surpriseCharges,
  onEditSurprise,
  onStartOver,
}: Screen5RecoveryProps) {
  const [waiveHalfSurprise, setWaiveHalfSurprise] = useState(false);
  const [splitIntoMonth2, setSplitIntoMonth2] = useState(false);
  const [deferSetup, setDeferSetup] = useState(false);
  const [copied, setCopied] = useState(false);

  const simulation = useMemo(
    () =>
      calculateRecoverySimulation(inputs, surpriseCharges, {
        waiveHalfSurprise,
        splitIntoMonth2,
        deferSetup,
      }),
    [inputs, surpriseCharges, waiveHalfSurprise, splitIntoMonth2, deferSetup]
  );

  const {
    originalReserve,
    updatedTotal,
    baseNewReserve,
    totalRecovered,
    simulatedReserve,
  } = simulation;

  const { brokerage } = extractPersonalMoveValues(inputs);
  const statusTone = evaluateReserveTone(simulatedReserve);
  const shortfallAmount = calculateShortfallAmount(simulatedReserve);
  const deltaVsOriginal = simulatedReserve - originalReserve;

  const scriptMessage = useMemo(
    () =>
      buildPreSigningScript(
        inputs.city,
        inputs.accommodationType,
        surpriseCharges,
        inputs.occupancy,
        inputs.locality
      ),
    [
      inputs.city,
      inputs.accommodationType,
      surpriseCharges,
      inputs.occupancy,
      inputs.locality,
    ]
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(scriptMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = scriptMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard errors when browser blocks fallback copy
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section className="space-y-5 md:space-y-6" aria-labelledby="screen5-title">
      <PageHeader
        stepNumber="05"
        eyebrow="RECOVERY PLAN"
        titlePrefix="Get your "
        titleHighlight="buffer back."
        highlightTone="lime"
        titleId="screen5-title"
        subtitle="Choose what to negotiate or delay, then confirm the terms in writing."
        city={inputs.city}
        locality={inputs.locality}
        accommodationType={inputs.accommodationType}
        occupancy={inputs.occupancy}
        moveInDate={inputs.moveInDate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 xl:gap-8 items-start lg:items-start">
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          {/* Second Jet Black Card: Week-1 Reserve */}
          <div
            className="hero-card rounded-[24px] md:rounded-[26px] p-4 sm:p-5 space-y-4"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[18px] font-bold text-white">
                Week-1 reserve
              </h2>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                  statusTone === 'healthy'
                    ? 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                    : statusTone === 'tight'
                      ? 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]'
                      : 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
                }`}
              >
                {statusTone === 'healthy'
                  ? 'Manageable'
                  : statusTone === 'tight'
                    ? 'Tight'
                    : 'Breach'}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[16px] bg-white/10 p-3 sm:p-3.5 space-y-1">
                  <p className="text-[11.5px] text-white/70">Original Reserve</p>
                  <p className="font-display text-[20px] sm:text-[24px] leading-tight font-extrabold text-white tabular-nums">
                    {formatINR(originalReserve)}
                  </p>
                </div>

                <div className="rounded-[16px] bg-white/10 p-3 sm:p-3.5 space-y-1">
                  <p className="text-[11.5px] text-white/70">New Reserve</p>
                  <p className="font-display text-[20px] sm:text-[24px] leading-tight font-extrabold text-white tabular-nums">
                    {formatINR(simulatedReserve)}
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-white/10 px-3.5 py-3 flex items-center justify-between gap-3">
                <p className="text-[12px] text-white/70">Updated Total</p>
                <p className="font-display text-[20px] sm:text-[22px] leading-tight font-extrabold text-white tabular-nums">
                  {formatINR(updatedTotal - totalRecovered)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span
                className={`rounded-full px-2.5 py-0.5 font-bold tabular-nums ${
                  deltaVsOriginal >= 0
                    ? 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                    : 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
                }`}
              >
                {deltaVsOriginal === 0
                  ? '₹0'
                  : deltaVsOriginal > 0
                    ? `+${formatINR(deltaVsOriginal)}`
                    : formatINR(deltaVsOriginal)}
              </span>
              <span className="text-white/70">vs. your original reserve</span>
              {totalRecovered > 0 && (
                <span className="md:hidden rounded-full bg-[#D9FF66] text-[#0B0B0E] px-2.5 py-0.5 font-bold tabular-nums">
                  +{formatINR(totalRecovered)} cash freed
                </span>
              )}
            </div>

            {statusTone === 'shortfall' ? (
              <div
                role="alert"
                className="rounded-[16px] bg-[var(--pastel-blush)] dark:bg-[#2A1419] dark:border dark:border-[#FB7185]/45 p-4 flex items-start gap-3 text-[#881337] dark:text-[#FECDD3]"
              >
                <ShieldAlertIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-bold">Budget Breach Detected</p>
                  <p className="text-[12px] mt-0.5 tabular-nums">
                    You are short by {formatINR(shortfallAmount)} before Day-0 finishes.
                    Toggle recovery levers below before paying.
                  </p>
                </div>
              </div>
            ) : statusTone === 'tight' ? (
              <div
                role="status"
                className="rounded-[16px] bg-[var(--pastel-butter)] dark:bg-[#241E0B] dark:border dark:border-[#FACC15]/45 p-4 flex items-start gap-3 text-[#422006] dark:text-[#FEF08A]"
              >
                <ShieldAlertIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-bold">Tight Week-1 Buffer</p>
                  <p className="text-[12px] mt-0.5 tabular-nums">
                    Your Week-1 reserve is {formatINR(simulatedReserve)} (below the ₹4,000
                    comfort mark for Wi-Fi, food &amp; commuting).
                  </p>
                </div>
              </div>
            ) : (
              <div
                role="status"
                className="rounded-[16px] bg-[var(--pastel-lime)] dark:bg-[#162608] dark:border dark:border-[#A3E635]/45 p-4 flex items-start gap-3 text-[#1A2E05] dark:text-[#D9FF66]"
              >
                <CheckCircle2Icon className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-bold">Manageable, But Verify First</p>
                  <p className="text-[12px] mt-0.5 tabular-nums">
                    Your Week-1 reserve stands at {formatINR(simulatedReserve)} (≥
                    ₹4,000). Still get written confirmation on the surprise fee before
                    transferring.
                  </p>
                </div>
              </div>
            )}
          </div>

          <RecoverySimulator
            simulation={simulation}
            hasBrokerage={brokerage > 0}
            waiveHalfSurprise={waiveHalfSurprise}
            splitIntoMonth2={splitIntoMonth2}
            deferSetup={deferSetup}
            onToggleWaiveHalf={() => setWaiveHalfSurprise((v) => !v)}
            onToggleSplitMonth2={() => setSplitIntoMonth2((v) => !v)}
            onToggleDeferSetup={() => setDeferSetup((v) => !v)}
          />
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-20 self-start space-y-4">
          <LiveSummarySidebar
            inputs={inputs}
            overrideTotal={updatedTotal - totalRecovered}
            fullTotalOverride={calculateFullQuoteUpfrontCash(inputs, surpriseCharges)}
            overrideReserve={simulatedReserve}
            compactDesktop
            subtitleText={
              totalRecovered > 0
                ? 'Updated outlay after recovery levers'
                : 'Rent, deposit, brokerage and setup'
            }
          >
            <ReserveTrajectoryChart
              originalReserve={originalReserve}
              baseNewReserve={baseNewReserve}
              simulatedReserve={simulatedReserve}
              totalRecovered={totalRecovered}
            />
          </LiveSummarySidebar>
        </div>
      </div>

      {/* WhatsApp Pre-Signing Script Card */}
      <div className="rounded-[24px] md:rounded-[26px] bg-[#F5F3FF] dark:bg-[#1B1829] border border-[#DDD6FE]/70 dark:border-[#A78BFA]/35 p-4 sm:p-6 space-y-3.5 shadow-[var(--shadow-card)]">
        <div className="space-y-3.5 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white dark:bg-[var(--bg-surface)] flex items-center justify-center shrink-0 shadow-xs">
              <MessageSquareIcon className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
            </div>
            <div>
              <h2 className="font-display text-[17px] font-bold text-[var(--text)]">
                WhatsApp pre-signing script
              </h2>
              <p className="text-[13px] md:text-[12px] text-[var(--text-muted)] mt-0.5">
                Send this before transferring any money.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCopyMessage}
              className={`min-h-[44px] md:min-h-[40px] rounded-full px-5 py-2 text-[14px] md:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                copied
                  ? 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                  : 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)]'
              }`}
            >
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4 shrink-0" />
                  <span>Copy Message</span>
                </>
              )}
            </button>
          </div>
        </div>

        <blockquote className="rounded-[18px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border)] p-4 text-[14px] text-[var(--text)] leading-relaxed">
          {scriptMessage}
        </blockquote>
      </div>

      {/* Action Bar & Consumer Helpline Footnote */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap items-center">
          <button
            type="button"
            onClick={onEditSurprise}
            aria-label="Edit Surprise Charge"
            className="min-h-[46px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[13px] px-4 py-2 flex items-center justify-center gap-2 whitespace-nowrap hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <ArrowLeftIcon className="w-4 h-4 shrink-0" />
            <span className="md:hidden">Edit Charge</span>
            <span className="hidden md:inline">Edit Surprise Charge</span>
          </button>

          <button
            type="button"
            onClick={onStartOver}
            aria-label="Start New Calculation"
            className="min-h-[46px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[13px] px-4 sm:px-5 py-2 flex items-center justify-center whitespace-nowrap hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <span className="md:hidden">New Calculation</span>
            <span className="hidden md:inline">Start New Calculation</span>
          </button>
        </div>

        <p className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]">
          <InfoCircleIcon className="w-3.5 h-3.5 shrink-0" />
          <span>
            For unresolved hidden-fee or deposit disputes: National Consumer Helpline
            (1915).
          </span>
        </p>
      </div>
    </section>
  );
}
