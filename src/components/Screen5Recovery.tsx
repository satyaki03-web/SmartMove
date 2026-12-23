import { useMemo, useState } from 'react';
import { MoveInputs, SurpriseCharge } from '../data/constants';
import {
  calculateFullQuoteUpfrontCash,
  calculateRecoverySimulation,
  calculateShortfallAmount,
  evaluateReserveTone,
} from '../lib/calculations';
import { buildPreSigningScript, formatINR } from '../lib/formatters';
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  InfoCircleIcon,
  MessageSquareIcon,
  WarningIcon,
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
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="screen5-title">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch">
        <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
          {/* Jet Black Before vs After Card */}
          <div className="hero-card p-5 sm:p-6 space-y-4" aria-live="polite">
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
                    ? 'Tight buffer'
                    : 'Shortfall'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[18px] bg-white/10 p-4 space-y-1.5">
                <p className="text-[12px] text-white/70">Before Recovery</p>
                <p className="font-display text-[26px] sm:text-[30px] leading-tight font-extrabold text-white tabular-nums">
                  {formatINR(baseNewReserve)}
                </p>
                <p className="text-[12px] text-white/60 tabular-nums">
                  Updated Total {formatINR(updatedTotal)}
                </p>
              </div>

              <div className="rounded-[18px] bg-white/10 p-4 space-y-1.5">
                <p className="text-[12px] text-white/70">After Recovery</p>
                <p className="font-display text-[26px] sm:text-[30px] leading-tight font-extrabold text-white tabular-nums">
                  {formatINR(simulatedReserve)}
                </p>
                <p className="text-[12px] text-white/60 tabular-nums">
                  Recovered Total {formatINR(updatedTotal - totalRecovered)}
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
                {deltaVsOriginal >= 0
                  ? `+${formatINR(deltaVsOriginal)}`
                  : formatINR(deltaVsOriginal)}
              </span>
              <span className="text-white/70">vs. your original reserve</span>
            </div>

            {statusTone === 'shortfall' ? (
              <div
                role="alert"
                className="rounded-[16px] bg-[var(--pastel-blush)] p-4 flex items-start gap-3 text-[var(--pastel-blush-text)]"
              >
                <WarningIcon className="w-5 h-5 shrink-0 mt-0.5" />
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
                className="rounded-[16px] bg-[var(--pastel-butter)] p-4 flex items-start gap-3 text-[var(--pastel-butter-text)]"
              >
                <WarningIcon className="w-5 h-5 shrink-0 mt-0.5" />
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
                className="rounded-[16px] bg-[var(--pastel-lime)] p-4 flex items-start gap-3 text-[var(--pastel-lime-text)]"
              >
                <CheckIcon className="w-5 h-5 shrink-0 mt-0.5" />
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
            waiveHalfSurprise={waiveHalfSurprise}
            splitIntoMonth2={splitIntoMonth2}
            deferSetup={deferSetup}
            onToggleWaiveHalf={() => setWaiveHalfSurprise((v) => !v)}
            onToggleSplitMonth2={() => setSplitIntoMonth2((v) => !v)}
            onToggleDeferSetup={() => setDeferSetup((v) => !v)}
          />
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:flex lg:flex-col">
          <LiveSummarySidebar
            inputs={inputs}
            overrideTotal={updatedTotal - totalRecovered}
            fullTotalOverride={calculateFullQuoteUpfrontCash(inputs, surpriseCharges)}
            overrideReserve={simulatedReserve}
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

      {/* WhatsApp Pre-Signing Script Card (White + Lavender box on mobile; Lavender + White box on md+) */}
      <div className="rounded-[26px] bg-white md:bg-[var(--pastel-lavender-soft)] border border-[var(--border)] md:border-[var(--pastel-lavender)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[var(--bg-page)] md:bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
              <MessageSquareIcon className="w-4 h-4 text-[#059669]" />
            </div>
            <div>
              <h2 className="font-display text-[17px] font-bold text-[var(--text)]">
                WhatsApp pre-signing script
              </h2>
              <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                Send this before transferring any money.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyMessage}
            className={`self-start sm:self-auto min-h-[42px] rounded-full px-5 py-2 text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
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

        <blockquote className="rounded-[18px] bg-[var(--pastel-lavender-soft)] md:bg-[var(--bg-surface)] border border-[var(--pastel-lavender)]/60 md:border-[var(--border)] p-4 text-[14px] text-[var(--text)] leading-relaxed">
          {scriptMessage}
        </blockquote>
      </div>

      {/* Action Bar & Consumer Helpline Footnote */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap items-center">
          <button
            type="button"
            onClick={onEditSurprise}
            aria-label="Edit Surprise Charge"
            className="min-h-[44px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[13px] px-4 py-2 flex items-center justify-center gap-2 hover:bg-white/80 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <ArrowLeftIcon className="w-4 h-4 shrink-0" />
            <span className="md:hidden">Edit Charge</span>
            <span className="hidden md:inline">Edit Surprise Charge</span>
          </button>

          <button
            type="button"
            onClick={onStartOver}
            aria-label="Start New Calculation"
            className="min-h-[44px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[13px] px-4 sm:px-5 py-2 flex items-center justify-center hover:bg-white/80 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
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
