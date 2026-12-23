import { HouseOutlineIcon, ShieldCheckIcon } from './Icons';

interface FooterProps {
  onOpenScope: () => void;
}

export function Footer({ onOpenScope }: FooterProps) {
  return (
    <footer className="border-t border-[#E6E6EA] bg-[var(--bg-page)] mt-auto text-[#64748B]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-28 md:pb-10">
        {/* Row 1: Brand & References */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-2.5">
            <div
              aria-hidden="true"
              className="w-7 h-7 rounded-[9px] bg-[#FACC15] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0"
            >
              <HouseOutlineIcon className="w-4 h-4 text-[#0B0B0E]" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold tracking-tight text-[#0B0B0E] leading-tight">
                SmartMove
              </p>
              <p className="text-xs text-[#64748B] leading-snug">
                True-Cost Move Calculator · PG &amp; Shared-Flat Edition
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#64748B]">
            <button
              type="button"
              onClick={onOpenScope}
              className="hover:text-[#0B0B0E] underline-offset-4 hover:underline transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
            >
              Prototype Scope
            </button>
            <span aria-hidden="true" className="text-[#CBD5E1]">
              ·
            </span>
            <span>Model Tenancy Act, 2021</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">
              ·
            </span>
            <a
              href="https://consumerhelpline.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B0B0E] underline-offset-4 hover:underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
            >
              NCH 1915 (consumerhelpline.gov.in)
            </a>
          </div>
        </div>

        {/* Row 2: Trust Badge, Disclaimer & Copyright */}
        <div className="border-t border-[#ECECEF] pt-4 mt-4 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <ShieldCheckIcon className="w-3.5 h-3.5 shrink-0" />
              <span>No login · Calculated locally in your browser</span>
            </p>
            <p className="text-[11px] leading-relaxed text-[#71717A]">
              City &amp; locality figures are illustrative benchmarks for planning, not
              legal or financial advice. Verify final rent, deposit, and refund terms in
              writing before transferring a token.
            </p>
          </div>

          <p className="text-xs font-medium text-[#64748B] shrink-0">© 2026 SmartMove</p>
        </div>
      </div>
    </footer>
  );
}
