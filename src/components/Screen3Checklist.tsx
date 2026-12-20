import { DAY0_CHECKLIST_ITEMS } from '../data/constants';
import { formatReadableDate, getChecklistItemDate } from '../lib/checklist';
import { CalendarIcon, CheckIcon, WarningIcon } from './Icons';

interface Screen3ChecklistProps {
  moveInDate: string;
  checkedIds: Record<string, boolean>;
  onToggleItem: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Screen3Checklist({
  moveInDate,
  checkedIds,
  onToggleItem,
  onBack,
  onNext,
}: Screen3ChecklistProps) {
  const completedCount = DAY0_CHECKLIST_ITEMS.filter((item) =>
    Boolean(checkedIds[item.id])
  ).length;
  const totalCount = DAY0_CHECKLIST_ITEMS.length;
  const progressPct = (completedCount / totalCount) * 100;

  return (
    <section className="space-y-6" aria-labelledby="screen3-title">
      <div className="space-y-2">
        <h1
          id="screen3-title"
          className="font-display text-[28px] sm:text-[40px] leading-[1.15] font-semibold text-[var(--text)]"
        >
          Day-0 Move-In Checklist
        </h1>
        <p className="text-[14px] text-[var(--text-muted)]">
          Anchored to your planned move-in on{' '}
          <span className="font-semibold text-[var(--text)]">
            {formatReadableDate(moveInDate)}
          </span>
        </p>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-sans text-[14px] font-semibold text-[var(--text)]">
              Critical move-in checks
            </h2>
            <span
              aria-live="polite"
              className="text-[14px] font-semibold text-[var(--text-muted)] tabular-nums"
            >
              {completedCount} of {totalCount} done
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Checklist completion"
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-valuenow={completedCount}
            className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden"
          >
            <div
              className="h-full bg-[var(--primary)] transition-colors duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <ul className="divide-y divide-[var(--border)]">
          {DAY0_CHECKLIST_ITEMS.map((item) => {
            const isChecked = Boolean(checkedIds[item.id]);
            const targetDate = getChecklistItemDate(moveInDate, item.dayOffset);
            const isCritical = item.category === 'Critical';
            const inputId = `checklist-${item.id}`;

            return (
              <li key={item.id}>
                <label
                  htmlFor={inputId}
                  className="w-full min-h-[64px] px-4 sm:px-6 py-4 flex items-start gap-3.5 text-left hover:bg-[var(--bg-page)]/60 transition-colors duration-150 cursor-pointer"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleItem(item.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded-[4px] flex items-center justify-center shrink-0 border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-2 ${
                      isChecked
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--text-muted)] text-transparent'
                    }`}
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </span>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-4">
                      <span
                        className={`text-[16px] font-semibold leading-snug ${
                          isChecked
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text)]'
                        }`}
                      >
                        {item.title}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full px-2.5 py-0.5 text-[12px] font-medium tabular-nums sm:whitespace-nowrap shrink-0 ${
                          isCritical && !isChecked
                            ? 'bg-[var(--warning-bg)] text-[var(--warning-text-on-bg)] border border-[var(--warning)]/30'
                            : 'bg-[var(--bg-page)] text-[var(--text-muted)] border border-[var(--border)]'
                        }`}
                      >
                        <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {item.offsetLabel} · {targetDate}
                        </span>
                      </span>
                    </div>

                    <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 bg-[var(--bg-surface)] border-t border-[var(--border)] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:static sm:bg-transparent sm:border-0 sm:p-0 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--primary)] text-[var(--primary)] font-medium text-[14px] px-4 py-2 flex items-center justify-center hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          className="min-w-0 flex-1 sm:flex-initial min-h-[48px] rounded-[8px] bg-[var(--warning)] hover:opacity-90 text-[var(--text-on-primary)] font-semibold text-[14px] sm:text-[16px] px-4 sm:px-5 py-2 flex items-center justify-center gap-2 text-center leading-tight transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--warning)]"
        >
          <WarningIcon className="w-4 h-4 shrink-0" />
          <span>+ Broker Added a Surprise Charge?</span>
        </button>
      </div>
    </section>
  );
}
