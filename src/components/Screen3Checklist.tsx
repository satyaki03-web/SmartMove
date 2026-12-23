import { useState } from 'react';
import {
  DAY0_CHECKLIST_ITEMS,
  MoveInputs,
  WEEK2_OPTIONAL_ITEMS,
} from '../data/constants';
import { formatReadableDate, getChecklistItemDate, shiftISODate } from '../lib/checklist';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  InfoCircleIcon,
  PlusIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

interface Screen3ChecklistProps {
  inputs: MoveInputs;
  checkedIds: Record<string, boolean>;
  onToggleItem: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}

function formatShortDayMonth(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'TBD';
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function Screen3Checklist({
  inputs,
  checkedIds,
  onToggleItem,
  onBack,
  onNext,
}: Screen3ChecklistProps) {
  const [week2Open, setWeek2Open] = useState(false);

  const completedCount = DAY0_CHECKLIST_ITEMS.filter((item) =>
    Boolean(checkedIds[item.id])
  ).length;
  const totalCount = DAY0_CHECKLIST_ITEMS.length;
  const progressPct = (completedCount / totalCount) * 100;

  return (
    <section className="space-y-6" aria-labelledby="screen3-title">
      <PageHeader
        stepNumber="03"
        eyebrow="DAY-0 CHECKLIST"
        titlePrefix="Get "
        titleHighlight="Day-0"
        titleSuffix=" ready."
        highlightTone="butter"
        titleId="screen3-title"
        subtitle="Handle the essentials before you get the keys. The rest can wait."
        city={inputs.city}
        locality={inputs.locality}
        accommodationType={inputs.accommodationType}
        occupancy={inputs.occupancy}
        moveInDate={inputs.moveInDate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch">
        <div className="lg:col-span-7 space-y-3 order-2 lg:order-1">
          {/* Move-in readiness */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-[17px] font-bold text-[var(--text)]">
                Move-in readiness
              </h2>
              <span
                aria-live="polite"
                className="rounded-full bg-[var(--pastel-lime)] px-3 py-1 text-[12px] font-bold text-[var(--pastel-lime-text)] tabular-nums"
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
              className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden"
            >
              <div
                className="h-full bg-[var(--primary)] transition-colors duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Urgent Day-0 Items */}
          <ul className="space-y-2.5">
            {DAY0_CHECKLIST_ITEMS.map((item) => {
              const isChecked = Boolean(checkedIds[item.id]);
              const shiftedIso = shiftISODate(inputs.moveInDate, item.dayOffset);
              const shortDate = formatShortDayMonth(shiftedIso);
              const fullTargetDate = getChecklistItemDate(
                inputs.moveInDate,
                item.dayOffset
              );
              const inputId = `checklist-${item.id}`;
              const shortOffsetLabel =
                item.dayOffset === 0 ? 'Day-0' : `T${item.dayOffset}`;

              const badgeToneClass =
                item.category === 'Critical'
                  ? 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                  : item.category === 'Financial'
                    ? 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]'
                    : 'bg-[var(--pastel-lavender-soft)] text-[var(--pastel-lavender-text)]';

              return (
                <li key={item.id}>
                  <label
                    htmlFor={inputId}
                    className="surface-card rounded-[20px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-colors duration-150 cursor-pointer"
                  >
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleItem(item.id)}
                      className="peer sr-only"
                    />

                    <span className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                      <span className="w-[58px] shrink-0 text-center space-y-1">
                        <span
                          className={`inline-block w-full rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeToneClass}`}
                        >
                          {shortOffsetLabel}
                        </span>
                        <span className="block text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                          {shortDate}
                        </span>
                        <span className="sr-only">
                          {item.offsetLabel} · {fullTargetDate}
                        </span>
                      </span>

                      <span className="min-w-0 space-y-0.5">
                        <span
                          className={`block text-[14px] sm:text-[15px] font-semibold leading-snug ${
                            isChecked
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="block text-[12px] sm:text-[13px] text-[var(--text-muted)] leading-relaxed">
                          {item.description}
                          {item.id === 'written-receipt' && inputs.occupancy > 1
                            ? ` List all ${inputs.occupancy} occupants and each person's deposit share.`
                            : ''}
                        </span>
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-2 ${
                        isChecked
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--pastel-lime)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-transparent'
                      }`}
                    >
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          {/* Collapsible Can Wait (Week 2+) */}
          <div className="surface-card rounded-[20px] overflow-hidden">
            <button
              type="button"
              aria-expanded={week2Open}
              onClick={() => setWeek2Open((prev) => !prev)}
              className="w-full min-h-[52px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-page)]/60 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
            >
              <span className="flex items-center gap-2.5 text-[14px] font-semibold text-[var(--text)]">
                <ClockIcon className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                <span>Can Wait (Week 2+)</span>
              </span>
              <ChevronDownIcon
                className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-150 ${
                  week2Open ? 'rotate-180' : ''
                }`}
              />
            </button>

            {week2Open && (
              <ul className="border-t border-[var(--border)] divide-y divide-[var(--border)] px-4 sm:px-5 bg-[var(--bg-page)]/40">
                {WEEK2_OPTIONAL_ITEMS.map((opt) => (
                  <li key={opt.title} className="py-3 space-y-0.5">
                    <p className="text-[13px] font-semibold text-[var(--text)]">
                      {opt.title}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">
                      {opt.description}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Surprise Charge Callout */}
          <div className="rounded-[24px] bg-[var(--pastel-blush)] p-5 space-y-3 text-[var(--pastel-blush-text)]">
            <div className="space-y-0.5">
              <h2 className="font-display text-[15px] font-bold">
                Did the quote change?
              </h2>
              <p className="text-[13px]">
                Check the impact of any last-minute fee before you pay.
              </p>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="w-full min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-5 py-2.5 flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <PlusIcon className="w-4 h-4 shrink-0" />
              <span>Broker Added a Surprise Charge?</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[46px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[14px] px-5 py-2 inline-flex items-center justify-center gap-2 hover:bg-white/80 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0" />
              <span>Back to True Cost</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:flex lg:flex-col">
          <LiveSummarySidebar inputs={inputs}>
            <div className="surface-card p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--pastel-butter)] flex items-center justify-center shrink-0">
                  <CalendarIcon className="w-4 h-4 text-[var(--pastel-butter-text)]" />
                </div>
                <h2 className="font-display text-[16px] font-bold text-[var(--text)]">
                  Move-in brief
                </h2>
              </div>

              <div className="flex items-center justify-between text-[13px] border-t border-[var(--border)] pt-3">
                <span className="text-[var(--text-muted)]">Keys and walkthrough</span>
                <span className="font-semibold text-[var(--text)] tabular-nums">
                  {formatReadableDate(inputs.moveInDate)}
                </span>
              </div>

              <p className="flex items-start gap-2 text-[12px] text-[var(--text-muted)]">
                <InfoCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Keep your agreement, receipts and photos together so they&apos;re easy
                  to find later.
                </span>
              </p>
            </div>

            <div className="hidden lg:flex lg:flex-col lg:flex-1 lg:justify-between surface-card p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
                  Schedule overview
                </h3>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Urgent actions grouped by when to finish them before moving in.
                </p>
              </div>

              <div className="space-y-2.5 text-[13px] border-t border-[var(--border)] pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Pre-move checks</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {
                      DAY0_CHECKLIST_ITEMS.filter(
                        (item) => item.dayOffset < 0 && checkedIds[item.id]
                      ).length
                    }{' '}
                    / {DAY0_CHECKLIST_ITEMS.filter((item) => item.dayOffset < 0).length}{' '}
                    done
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Move-in day checks</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {
                      DAY0_CHECKLIST_ITEMS.filter(
                        (item) => item.dayOffset === 0 && checkedIds[item.id]
                      ).length
                    }{' '}
                    / {DAY0_CHECKLIST_ITEMS.filter((item) => item.dayOffset === 0).length}{' '}
                    done
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Optional Week 2+</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {WEEK2_OPTIONAL_ITEMS.length} deferred tasks
                  </span>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--bg-page)] px-3.5 py-2.5 text-[12px] text-[var(--text-muted)]">
                {completedCount === totalCount
                  ? 'All urgent checks are complete—save copies of your receipts and walkthrough video.'
                  : `${totalCount - completedCount} urgent checks remaining before you hand over your move-in payment.`}
              </div>
            </div>
          </LiveSummarySidebar>
        </div>
      </div>
    </section>
  );
}
