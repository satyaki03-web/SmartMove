import { LockIcon } from './Icons';

interface FooterProps {
  onOpenInfo: () => void;
}

export function Footer({ onOpenInfo }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-black/8 dark:border-white/10 bg-[var(--bg-page)] text-[var(--text-muted)]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-10 text-center md:text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Row 1: Brand & tagline */}
          <div>
            <p className="text-xs leading-snug whitespace-nowrap">
              <strong className="font-display font-semibold text-[var(--text)]">
                SmartMove
              </strong>{' '}
              <span aria-hidden="true" className="mx-1 text-[var(--border-strong)]">
                ·
              </span>{' '}
              <span>True-Cost Move Calculator</span>
            </p>
            <p className="mt-1.5 inline-flex items-center justify-center md:justify-start gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <LockIcon className="w-3 h-3 shrink-0" />
              <span>Illustrative city benchmarks · Confirm terms in writing</span>
            </p>
          </div>

          {/* Row 2: Legal / help links (pill chips on mobile, clean inline on desktop) */}
          <div className="mt-0 flex flex-wrap items-center justify-center md:justify-end gap-2 md:gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={onOpenInfo}
              className="px-2.5 py-1.5 md:p-0 rounded-full md:rounded bg-black/[0.04] dark:bg-white/[0.06] md:bg-transparent md:dark:bg-transparent text-[11px] md:text-xs font-medium text-zinc-700 dark:text-zinc-300 md:text-[var(--text-muted)] md:hover:text-[var(--text)] underline-offset-4 md:hover:underline transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              How it works &amp; Privacy
            </button>
            <span className="px-2.5 py-1.5 md:p-0 rounded-full md:rounded-none bg-black/[0.04] dark:bg-white/[0.06] md:bg-transparent md:dark:bg-transparent text-[11px] md:text-xs font-medium text-zinc-700 dark:text-zinc-300 md:text-[var(--text-muted)] whitespace-nowrap">
              Model Tenancy Act, 2021
            </span>
            <a
              href="https://consumerhelpline.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 md:p-0 rounded-full md:rounded bg-black/[0.04] dark:bg-white/[0.06] md:bg-transparent md:dark:bg-transparent text-[11px] md:text-xs font-medium text-zinc-700 dark:text-zinc-300 md:text-[var(--text-muted)] md:hover:text-[var(--text)] underline-offset-4 md:hover:underline transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="md:hidden">NCH 1915</span>
              <span className="hidden md:inline">NCH 1915 (consumerhelpline.gov.in)</span>
            </a>
          </div>
        </div>

        {/* Row 3: Privacy & copyright */}
        <p className="mt-4 md:mt-3 space-y-1 md:space-y-0 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          <span className="block md:inline">
            No login · Calculated locally in your browser
          </span>
          <span aria-hidden="true" className="hidden md:inline mx-1.5">
            ·
          </span>
          <span className="block md:inline whitespace-nowrap">© 2026 SmartMove</span>
        </p>
      </div>
    </footer>
  );
}
