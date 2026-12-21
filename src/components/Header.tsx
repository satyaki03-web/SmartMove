import { STEP_META, ScreenStep } from '../data/constants';
import { CheckIcon, FlaskIcon, HouseOutlineIcon, InfoCircleIcon } from './Icons';

interface HeaderProps {
  currentStep: ScreenStep;
  maxVisitedStep: ScreenStep;
  onSelectStep: (step: ScreenStep) => void;
  onLoadDemo: () => void;
  onOpenScope: () => void;
  demoFlash: boolean;
}

export function Header({
  currentStep,
  maxVisitedStep,
  onSelectStep,
  onLoadDemo,
  onOpenScope,
  demoFlash,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-40 md:static bg-white md:bg-[var(--bg-page)] border-b border-[#ECECEF] md:border-b-0 py-3.5">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 md:gap-3">
          <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
            <div
              aria-hidden="true"
              className="w-8 h-8 md:w-9 md:h-9 rounded-[10px] md:rounded-[11px] bg-[#FACC15] flex items-center justify-center shrink-0"
            >
              <HouseOutlineIcon className="w-4 h-4 md:w-5 md:h-5 text-[var(--primary)]" />
            </div>
            <span className="font-display text-[17px] md:text-[18px] font-bold tracking-tight text-[var(--text)] leading-none">
              SmartMove
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadDemo}
              aria-label={demoFlash ? 'Sample loaded' : 'Sample scenario'}
              className={`h-[34px] md:h-auto md:min-h-[38px] rounded-full px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] md:text-[13px] font-semibold border transition-colors duration-150 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                demoFlash
                  ? 'bg-[var(--pastel-lime)] border-[#BEF264] text-[var(--pastel-lime-text)]'
                  : 'bg-[#FEF3A2] border-transparent md:border-[#FDE047] text-[var(--pastel-butter-text)] hover:bg-[#FDE047]/80'
              }`}
            >
              <FlaskIcon className="hidden md:block w-3.5 h-3.5 shrink-0" />
              <span className="md:hidden">{demoFlash ? 'Loaded' : 'Load Demo'}</span>
              <span className="hidden md:inline">
                {demoFlash ? 'Sample loaded' : 'Sample scenario'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenScope}
              aria-label="Prototype Scope"
              className="h-[34px] md:h-auto md:min-h-[38px] rounded-full px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] md:text-[13px] font-semibold bg-white border border-[var(--border)] text-[var(--text)] hover:bg-white/80 transition-colors duration-150 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <InfoCircleIcon className="hidden md:block w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
              <span className="md:hidden">Scope</span>
              <span className="hidden md:inline">Prototype Scope</span>
            </button>
          </div>
        </div>

        {/* Tablet & Desktop centered pill stepper */}
        <nav
          aria-label="Calculator steps"
          className="hidden md:flex justify-center px-4 sm:px-6 lg:px-8 mt-3"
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
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-[13px] flex items-center gap-2 transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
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
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        isCurrent
                          ? 'bg-[var(--pastel-lime)] text-[var(--primary)]'
                          : isCompleted
                            ? 'bg-[var(--pastel-lime)] text-[var(--primary)]'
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

      {/* Mobile Floating Jet Black Bottom Dock (< 768px) */}
      <nav
        aria-label="Mobile calculator steps"
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-[366px] rounded-full bg-[#0B0B0E] p-1.5 shadow-lg"
      >
        <ol className="flex items-center justify-between gap-0.5">
          {STEP_META.map(({ step, mobileLabel }) => {
            const isCurrent = step === currentStep;
            const isReachable = step <= maxVisitedStep;
            return (
              <li key={step} className="flex-auto">
                <button
                  type="button"
                  disabled={!isReachable}
                  onClick={() => isReachable && onSelectStep(step)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-full min-h-[38px] rounded-full px-2.5 py-1.5 text-[12px] inline-flex items-center justify-center whitespace-nowrap leading-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pastel-lime)] ${
                    isCurrent
                      ? 'bg-[#D9FF66] text-[#0B0B0E] font-bold'
                      : isReachable
                        ? 'text-white/90 font-semibold hover:bg-white/10 cursor-pointer'
                        : 'text-white/50 font-medium cursor-not-allowed'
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
