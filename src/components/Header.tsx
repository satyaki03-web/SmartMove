import { useState } from 'react';
import { STEP_META, ScreenStep } from '../data/constants';
import { CheckIcon, HouseOutlineIcon, MoonIcon, RotateCcwIcon, SunIcon } from './Icons';

export type ThemeMode = 'light' | 'dark';

interface HeaderProps {
  currentStep: ScreenStep;
  maxVisitedStep: ScreenStep;
  theme: ThemeMode;
  hasEnteredData: boolean;
  onSelectStep: (step: ScreenStep) => void;
  onToggleTheme: () => void;
  onReset: () => void;
}

export function Header({
  currentStep,
  maxVisitedStep,
  theme,
  hasEnteredData,
  onSelectStep,
  onToggleTheme,
  onReset,
}: HeaderProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const isDark = theme === 'dark';
  const showResetConfirm = confirmingReset && hasEnteredData;

  const handleResetClick = () => {
    if (!hasEnteredData) {
      setConfirmingReset(false);
      onReset();
      return;
    }
    setConfirmingReset(true);
  };

  const handleConfirmReset = () => {
    setConfirmingReset(false);
    onReset();
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/95 backdrop-blur-md border-b border-[var(--border)] py-3 md:py-3.5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              aria-hidden="true"
              className="w-8 h-8 md:w-9 md:h-9 rounded-[10px] md:rounded-[11px] bg-[#FACC15] flex items-center justify-center shrink-0 shadow-xs"
            >
              <HouseOutlineIcon className="w-4 h-4 md:w-5 md:h-5 text-[#0B0B0E]" />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-[17px] md:text-[18px] font-extrabold tracking-tight text-[var(--text)] leading-none truncate">
                SmartMove
              </span>
              <span className="block text-[11px] sm:text-[11.5px] font-medium text-[var(--text-muted)] leading-tight mt-0.5 truncate">
                <span className="min-[400px]:hidden">PG &amp; Flat Cost Calculator</span>
                <span className="hidden min-[400px]:inline">
                  PG &amp; Shared-Flat Cost Calculator
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showResetConfirm ? (
              <div
                role="group"
                aria-label="Confirm calculator reset"
                className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-1 shadow-[var(--shadow-subtle)]"
              >
                <span className="hidden sm:inline pl-2.5 pr-1 text-[12px] font-semibold text-[var(--text)] whitespace-nowrap">
                  Reset inputs?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  aria-label="Confirm reset calculator"
                  className="min-h-[32px] rounded-full px-3 text-[12px] font-bold bg-[#FFD6E0] hover:bg-[#FECDD3] text-[#881337] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  aria-label="Cancel reset"
                  className="min-h-[32px] rounded-full px-2.5 text-[12px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-muted)] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleResetClick}
                aria-label="Reset calculator"
                className="min-h-[40px] md:min-h-0 md:h-[36px] rounded-full px-3.5 text-[13px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text)] hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 leading-none shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <RotateCcwIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              className="min-h-[40px] min-w-[40px] md:min-h-0 md:h-[36px] md:w-[36px] rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text)] hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer inline-flex items-center justify-center shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {isDark ? (
                <SunIcon className="w-4 h-4 shrink-0" />
              ) : (
                <MoonIcon className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Desktop centered pill stepper */}
        <nav
          aria-label="Calculator steps"
          className="hidden md:flex justify-center max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-3"
        >
          <ol className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] p-1.5 shadow-[var(--shadow-subtle)]">
            {STEP_META.map(({ step, label }) => {
              const isCurrent = step === currentStep;
              const isCompleted = step < currentStep;
              const isReachable = step <= maxVisitedStep;
              const cleanLabel = label.replace(/^\d+\.\s*/, '');

              return (
                <li key={step}>
                  <button
                    type="button"
                    disabled={!isReachable}
                    onClick={() => isReachable && onSelectStep(step)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-[13px] flex items-center gap-2 transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                      isCurrent
                        ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold cursor-default'
                        : isCompleted
                          ? 'text-[var(--text)] font-medium hover:bg-[var(--bg-page)] cursor-pointer'
                          : isReachable
                            ? 'text-[var(--text-muted)] font-medium hover:text-[var(--text)] cursor-pointer'
                            : 'text-[var(--text-muted)] font-medium opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums transition-colors duration-150 ${
                        isCurrent || isCompleted
                          ? 'bg-[var(--pastel-lime)] text-[#0B0B0E]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isCompleted ? <CheckIcon className="w-3 h-3" /> : step}
                    </span>
                    <span>{cleanLabel}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      {/* Soft fade backdrop underneath floating pill (< 768px) */}
      <div
        aria-hidden="true"
        className="md:hidden fixed bottom-0 inset-x-0 h-24 pointer-events-none z-40 bg-gradient-to-t from-[var(--bg-page)] via-[var(--bg-page)]/85 to-transparent"
      />

      {/* Centered Floating Bottom Pill Navigation (< 768px) */}
      <nav
        aria-label="Mobile calculator steps"
        className="md:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[390px]"
      >
        <ol className="w-full grid grid-cols-5 items-center rounded-full bg-[#0B0B0E] p-1.5 shadow-[0_14px_34px_rgba(11,11,14,0.28)] border border-white/10">
          {STEP_META.map(({ step, mobileLabel }) => {
            const isCurrent = step === currentStep;
            const isReachable = step <= maxVisitedStep;

            return (
              <li key={step} className="min-w-0">
                <button
                  type="button"
                  disabled={!isReachable}
                  onClick={() => isReachable && onSelectStep(step)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-full min-h-[42px] rounded-full px-1 py-1.5 text-[12px] flex items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9FF66] ${
                    isCurrent
                      ? 'bg-[#D9FF66] text-[#0B0B0E] font-bold shadow-xs'
                      : isReachable
                        ? 'text-white/90 font-medium hover:text-white cursor-pointer'
                        : 'text-white/40 font-medium cursor-not-allowed'
                  }`}
                >
                  {mobileLabel}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
