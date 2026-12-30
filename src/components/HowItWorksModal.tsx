import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-black/50"
      role="presentation"
      onClick={onClose}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-it-works-modal-title"
        className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border)] rounded-t-[26px] sm:rounded-[26px] p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:pb-6 space-y-5 max-h-[85dvh] overflow-y-auto shadow-[var(--shadow-card)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="how-it-works-modal-title"
              className="font-display text-[20px] font-bold text-[var(--text)]"
            >
              How it works &amp; Privacy
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">
              Transparent PG &amp; shared-flat move math · Calculated locally in your
              browser
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close How it works & Privacy modal"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="rounded-[20px] bg-[var(--pastel-lime)] p-4 space-y-1.5 text-[#0B0B0E]">
            <h3 className="font-display text-[14px] font-bold">
              What SmartMove Calculates
            </h3>
            <p className="text-[13px] leading-relaxed">
              <strong>Day-0 Cash</strong> totals first month&apos;s rent, security
              deposit, brokerage, and shifting/setup costs (divided by occupancy when
              splitting a shared quote). <strong>Week-1 Cash Reserve</strong> tracks
              available cash minus Day-0 cash against a ₹4,000 comfort floor, while{' '}
              <strong>Effective Monthly Burn</strong> estimates ongoing monthly rent,
              commute, and meal costs separately.
            </p>
          </div>

          <div className="rounded-[20px] bg-[var(--bg-page)] border border-[var(--border)] p-4 space-y-3 text-[13px] text-[var(--text-muted)]">
            <div>
              <h3 className="font-display text-[14px] font-bold text-[var(--text)]">
                Quote Grade &amp; Illustrative City Benchmarks
              </h3>
              <p className="mt-1 leading-relaxed">
                Quotes are rated <strong>Grade A</strong> (Safe to Proceed),{' '}
                <strong>Grade B</strong> (Verify First), or <strong>Grade C</strong> (High
                Risk — Pause Token) using your deposit-to-rent ratio vs. illustrative city
                norms (Kolkata, Bengaluru, Pune, Mumbai, Delhi NCR), Week-1 reserve, and
                locality rent bands. Always confirm room, utility, and meal inclusions in
                writing.
              </p>
            </div>

            <div className="border-t border-[var(--border)] pt-2.5">
              <h3 className="font-display text-[14px] font-bold text-[var(--text)]">
                Model Tenancy Act, 2021 &amp; NCH 1915
              </h3>
              <p className="mt-1 leading-relaxed">
                The Model Tenancy Act, 2021 uses a 2-month residential security deposit
                guideline. For unresolved hidden-fee or deposit refund disputes, contact
                India&apos;s National Consumer Helpline (1915) at{' '}
                <a
                  href="https://consumerhelpline.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--text)] underline underline-offset-2"
                >
                  consumerhelpline.gov.in
                </a>
                .
              </p>
            </div>

            <div className="border-t border-[var(--border)] pt-2.5">
              <h3 className="font-display text-[14px] font-bold text-[var(--text)]">
                Local-Browser Privacy
              </h3>
              <p className="mt-1 leading-relaxed">
                Runs 100% locally in your browser with no login, no accounts, and zero
                data sent to or stored on servers (only your Light / Dark theme preference
                is saved in local storage).
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-6 py-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
