import { useEffect, useRef, useState } from 'react';
import { STEP_META, ScreenStep } from '../data/constants';
import { CheckIcon, HouseOutlineIcon, MoreVerticalIcon } from './Icons';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const activeStepMeta = STEP_META.find((s) => s.step === currentStep) ?? STEP_META[0];
  const shortTitle = activeStepMeta.label.replace(/^\d+\.\s*/, '');

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border)]">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-[8px] bg-[var(--accent)] flex items-center justify-center shrink-0"
          >
            <HouseOutlineIcon className="w-5 h-5 text-[#14181F]" />
          </div>
          <div className="min-w-0">
            <span className="font-display text-[20px] leading-tight font-semibold text-[var(--text)] block truncate">
              SmartMove
            </span>
            <p className="text-[12px] text-[var(--text-muted)] truncate">
              True-Cost Move Calculator · PG &amp; Shared-Flat Edition
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadDemo}
            className={`min-h-[44px] rounded-[8px] px-4 py-2 text-[14px] font-medium border transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
              demoFlash
                ? 'bg-[var(--healthy-bg)] border-[var(--healthy)] text-[var(--healthy-text-on-bg)]'
                : 'bg-[var(--bg-surface)] border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--bg-page)]'
            }`}
          >
            {demoFlash ? 'Sample loaded' : 'Sample scenario'}
          </button>

          <button
            type="button"
            onClick={onOpenScope}
            className="min-h-[44px] rounded-[8px] px-4 py-2 text-[14px] font-medium bg-[var(--bg-surface)] border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Prototype Scope
          </button>
        </div>

        <div ref={menuRef} className="relative sm:hidden shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Open menu"
            className="min-h-[44px] min-w-[44px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <MoreVerticalIcon className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-52 surface-card p-1.5 z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onLoadDemo();
                  setMenuOpen(false);
                }}
                className="w-full min-h-[44px] rounded-[8px] px-3 py-2 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--bg-page)] flex items-center text-left cursor-pointer transition-colors duration-150"
              >
                {demoFlash ? 'Sample loaded' : 'Sample scenario'}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenScope();
                  setMenuOpen(false);
                }}
                className="w-full min-h-[44px] rounded-[8px] px-3 py-2 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--bg-page)] flex items-center text-left cursor-pointer transition-colors duration-150"
              >
                Prototype Scope
              </button>
            </div>
          )}
        </div>
      </div>

      <nav
        aria-label="Calculator steps"
        className="border-t border-[var(--border)] bg-[var(--bg-page)]"
      >
        <div className="hidden sm:block max-w-[1120px] mx-auto px-4 sm:px-8">
          <ol className="grid grid-cols-5 gap-2">
            {STEP_META.map(({ step, label }) => {
              const isCurrent = step === currentStep;
              const isCompleted = step < currentStep;
              const isReachable = step <= maxVisitedStep;
              const cleanLabel = label.replace(/^\d+\.\s*/, '');

              return (
                <li key={step} className="min-w-0">
                  <button
                    type="button"
                    disabled={!isReachable}
                    onClick={() => isReachable && onSelectStep(step)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`w-full min-w-0 min-h-[44px] px-2 md:px-3 py-2.5 text-[14px] font-medium flex items-center justify-center gap-2 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] ${
                      isCurrent
                        ? 'border-[var(--accent)] text-[var(--text)] font-semibold cursor-default'
                        : isCompleted
                          ? 'border-transparent text-[var(--text)] hover:border-[var(--border)] cursor-pointer'
                          : isReachable
                            ? 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer'
                            : 'border-transparent text-[var(--text-muted)] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[12px] font-semibold flex items-center justify-center shrink-0 tabular-nums border ${
                        isCurrent
                          ? 'border-[var(--accent)] text-[var(--accent-text)]'
                          : isCompleted
                            ? 'border-[var(--healthy)] bg-[var(--healthy-bg)] text-[var(--healthy-text-on-bg)]'
                            : 'border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isCompleted ? <CheckIcon className="w-3 h-3" /> : step}
                    </span>
                    <span className="truncate">{cleanLabel}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="sm:hidden px-4 py-2.5 space-y-2">
          <div className="flex items-center justify-between text-[14px] font-medium text-[var(--text)] tabular-nums">
            <span>
              Step {currentStep} of 5 · {shortTitle}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Calculator progress"
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={currentStep}
            className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden"
          >
            <div
              className="h-full bg-[var(--primary)] transition-colors duration-150"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>
      </nav>
    </header>
  );
}
