import { useMemo, useState } from 'react';
import { MoveInputs, SurpriseCharge } from '../data/constants';
import {
  calculateRecoverySimulation,
  calculateShortfallAmount,
  evaluateReserveTone,
} from '../lib/calculations';
import { buildPreSigningScript, formatINR } from '../lib/formatters';
import { CheckIcon, CopyIcon, WarningIcon } from './Icons';
import { RecoverySimulator } from './RecoverySimulator';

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
    originalTotal,
    surpriseTotal,
    updatedTotal,
    originalReserve,
    totalRecovered,
    simulatedReserve,
  } = simulation;

  const statusTone = evaluateReserveTone(simulatedReserve);
  const shortfallAmount = calculateShortfallAmount(simulatedReserve);

  const scriptMessage = useMemo(
    () => buildPreSigningScript(inputs.city, inputs.accommodationType, surpriseCharges),
    [inputs.city, inputs.accommodationType, surpriseCharges]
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
      <div className="space-y-2">
        <h1
          id="screen5-title"
          className="font-display text-[28px] sm:text-[40px] leading-[1.15] font-semibold text-[var(--text)]"
        >
          Recovery Plan &amp; Pre-Signing Action
        </h1>
        <p className="text-[14px] sm:text-[16px] text-[var(--text-muted)]">
          Compare the signing-day impact, test recovery levers, and confirm terms in
          writing before transferring.
        </p>
      </div>

      {/* Before vs After Two-Column Comparison Card */}
      <div className="surface-card p-4 sm:p-6 space-y-5" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
            Before vs. After Impact
          </h2>
          {surpriseTotal > 0 && (
            <span className="inline-flex items-center rounded-full bg-[var(--warning-bg)] border border-[var(--warning)]/30 px-3 py-1 text-[12px] font-semibold text-[var(--warning-text-on-bg)] tabular-nums">
              ↓ {formatINR(surpriseTotal)} reserve delta
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
            <p className="text-[12px] font-semibold text-[var(--accent-text)]">
              Original estimate
            </p>
            <p className="font-display text-[28px] sm:text-[40px] leading-none font-semibold text-[var(--text)] tabular-nums">
              {formatINR(originalReserve)}
            </p>
            <div className="border-t border-[var(--border)] pt-3 flex items-baseline text-[14px]">
              <span className="text-[var(--text-muted)]">Upfront cash needed</span>
              <span
                aria-hidden="true"
                className="flex-1 border-b border-dotted border-[var(--border)] mx-2 mb-1"
              />
              <span className="font-semibold text-[var(--text)] tabular-nums">
                {formatINR(originalTotal)}
              </span>
            </div>
          </div>

          <div className="rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-semibold text-[var(--accent-text)]">
                Updated Week-1 reserve{totalRecovered > 0 ? ' (simulated)' : ''}
              </p>
              {surpriseTotal > 0 && (
                <span className="text-[12px] font-semibold text-[var(--warning)] tabular-nums">
                  ↓ {formatINR(surpriseTotal)}
                </span>
              )}
            </div>
            <p
              className={`font-display text-[28px] sm:text-[40px] leading-none font-semibold tabular-nums ${
                statusTone === 'shortfall'
                  ? 'text-[var(--warning)]'
                  : statusTone === 'healthy'
                    ? 'text-[var(--healthy)]'
                    : 'text-[var(--text)]'
              }`}
            >
              {formatINR(simulatedReserve)}
            </p>
            <div className="border-t border-[var(--border)] pt-3 flex items-baseline text-[14px]">
              <span className="text-[var(--text-muted)]">Updated Day-0 outlay</span>
              <span
                aria-hidden="true"
                className="flex-1 border-b border-dotted border-[var(--border)] mx-2 mb-1"
              />
              <span className="font-semibold text-[var(--text)] tabular-nums">
                {formatINR(updatedTotal - totalRecovered)}
              </span>
            </div>
          </div>
        </div>

        {statusTone === 'shortfall' ? (
          <div
            role="alert"
            className="rounded-[8px] bg-[var(--warning-bg)] border border-[var(--warning)]/30 p-4 flex items-start gap-3"
          >
            <WarningIcon className="w-5 h-5 text-[var(--warning-text-on-bg)] shrink-0 mt-0.5" />
            <div>
              <p className="text-[16px] font-semibold text-[var(--warning-text-on-bg)]">
                Budget Breach Detected
              </p>
              <p className="text-[14px] text-[var(--text)] mt-0.5 tabular-nums">
                You are short by {formatINR(shortfallAmount)} before Day-0 finishes.
                Toggle one or more recovery levers below before paying.
              </p>
            </div>
          </div>
        ) : statusTone === 'tight' ? (
          <div
            role="status"
            className="rounded-[8px] bg-[var(--warning-bg)] border border-[var(--accent)]/60 p-4 flex items-start gap-3"
          >
            <WarningIcon className="w-5 h-5 text-[var(--warning-text-on-bg)] shrink-0 mt-0.5" />
            <div>
              <p className="text-[16px] font-semibold text-[var(--text)]">
                Tight Week-1 Buffer
              </p>
              <p className="text-[14px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                Your Week-1 reserve is {formatINR(simulatedReserve)} (below the ₹4,000
                comfort mark for Wi-Fi, food &amp; commuting).
              </p>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-[8px] bg-[var(--healthy-bg)] border border-[var(--healthy)]/30 p-4 flex items-start gap-3"
          >
            <CheckIcon className="w-5 h-5 text-[var(--healthy-text-on-bg)] shrink-0 mt-0.5" />
            <div>
              <p className="text-[16px] font-semibold text-[var(--healthy-text-on-bg)]">
                Manageable, But Verify First
              </p>
              <p className="text-[14px] text-[var(--text)] mt-0.5 tabular-nums">
                Your Week-1 reserve stands at {formatINR(simulatedReserve)} (≥ ₹4,000).
                Still get written confirmation on the surprise fee before transferring.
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

      {/* Ready-to-Send Pre-Signing Question Script */}
      <div className="surface-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
              Pre-Signing Question Script
            </h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              Send via WhatsApp or email before transferring any token advance.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMessage}
            className={`min-h-[48px] rounded-[8px] px-5 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
              copied
                ? 'bg-[var(--healthy)] text-[var(--text-on-primary)]'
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

        <blockquote className="rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] p-4 text-[14px] sm:text-[16px] text-[var(--text)] leading-relaxed">
          &ldquo;{scriptMessage}&rdquo;
        </blockquote>
      </div>

      {/* Action Bar: Sticky on mobile, inline on desktop */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-[var(--bg-surface)] border-t border-[var(--border)] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:static sm:bg-transparent sm:border-0 sm:p-0 flex items-center justify-between gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onEditSurprise}
          className="min-w-0 flex-1 sm:flex-initial min-h-[48px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--primary)] text-[var(--primary)] font-medium text-[14px] px-3 sm:px-4 py-2 flex items-center justify-center text-center leading-tight hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <span>Edit Surprise Charge</span>
        </button>

        <button
          type="button"
          onClick={onStartOver}
          className="min-w-0 flex-1 sm:flex-initial min-h-[48px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] sm:text-[16px] px-3 sm:px-6 py-2 flex items-center justify-center text-center leading-tight transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <span>Start New Calculation</span>
        </button>
      </div>
    </section>
  );
}
