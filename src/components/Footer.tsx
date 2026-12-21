import { LockIcon } from './Icons';

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-page)] mt-auto pb-28 md:pb-0">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[var(--text-muted)] text-center sm:text-left">
        <p>
          <span className="font-semibold text-[var(--text)]">SmartMove</span> / True-Cost
          Move Calculator · Team Vector Doom (Satyaki Mukherjee, Shayan Saha &amp; Sayon
          Nath)
        </p>
        <p className="flex items-center gap-1.5 shrink-0">
          <LockIcon className="w-3.5 h-3.5 shrink-0" />
          <span>Demo numbers are illustrative</span>
        </p>
      </div>
    </footer>
  );
}
