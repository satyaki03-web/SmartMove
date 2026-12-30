import { useState } from 'react';
import {
  DAY0_CHECKLIST_ITEMS,
  MoveInputs,
  WEEK2_OPTIONAL_ITEMS,
} from '../data/constants';
import {
  formatReadableDate,
  formatShortIndianDate,
  getChecklistItemDate,
  shiftISODate,
} from '../lib/checklist';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircle2Icon,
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

  const preMoveItems = DAY0_CHECKLIST_ITEMS.filter((item) => item.dayOffset < 0);
  const preMoveDone = preMoveItems.filter((item) => Boolean(checkedIds[item.id])).length;
  const preMoveTotal = preMoveItems.length;
  const preMovePct =
    preMoveTotal > 0 ? Math.round((preMoveDone / preMoveTotal) * 100) : 0;

  const day0Items = DAY0_CHECKLIST_ITEMS.filter((item) => item.dayOffset === 0);
  const day0Done = day0Items.filter((item) => Boolean(checkedIds[item.id])).length;
  const day0Total = day0Items.length;
  const day0Pct = day0Total > 0 ? Math.round((day0Done / day0Total) * 100) : 0;
  const remainingCount = totalCount - completedCount;

  return (
    <section className="space-y-5 md:space-y-6" aria-labelledby="screen3-title">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 xl:gap-8 items-start lg:items-start">
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          {/* Unified Move-in readiness card (Header + Progress + Items + Week 2+ Accordion) */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-[24px] md:rounded-[26px] p-4 sm:p-5 shadow-[var(--shadow-card)] space-y-3.5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2Icon className="w-4 h-4 text-[var(--text)] shrink-0" />
                  <h2 className="font-display text-[17px] md:text-[18px] font-bold text-[var(--text)]">
                    Move-in readiness
                  </h2>
                </div>
                <span
                  aria-live="polite"
                  className="rounded-full bg-[#D9FF66] px-3 py-1 text-[11.5px] font-bold text-[#0B0B0E] tabular-nums shrink-0 whitespace-nowrap"
                >
                  {completedCount} of {totalCount} urgent checks done
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Checklist completion"
                aria-valuemin={0}
                aria-valuemax={totalCount}
                aria-valuenow={completedCount}
                className="w-full h-1.5 md:h-2 rounded-full bg-[#F4F4F6] dark:bg-[var(--bg-muted)] overflow-hidden"
              >
                <div
                  className="h-full bg-[#D9FF66] transition-all duration-300 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Urgent Day-0 Items */}
            <ul className="space-y-2.5">
              {DAY0_CHECKLIST_ITEMS.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                const shiftedIso = shiftISODate(inputs.moveInDate, item.dayOffset);
                const shortDate = formatShortIndianDate(shiftedIso);
                const fullTargetDate = getChecklistItemDate(
                  inputs.moveInDate,
                  item.dayOffset
                );
                const inputId = `checklist-${item.id}`;
                const shortOffsetLabel =
                  item.dayOffset === 0 ? 'Day-0' : `T${item.dayOffset}`;

                const badgeToneClass =
                  item.dayOffset < 0
                    ? 'bg-[#FEF3A2] text-[#0B0B0E]'
                    : 'bg-[#EDE9FE] dark:bg-[#DDD6FE] text-[#3B2878] dark:text-[#0B0B0E]';

                return (
                  <li key={item.id}>
                    <label
                      htmlFor={inputId}
                      className="min-h-[56px] rounded-[18px] bg-[var(--bg-page)] border border-[var(--border)] px-3.5 sm:px-4 py-3 hover:border-[var(--border-strong)] flex items-center justify-between gap-3 md:gap-4 transition-colors duration-150 cursor-pointer"
                    >
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleItem(item.id)}
                        className="peer sr-only"
                      />

                      <span className="order-1 w-[56px] shrink-0 text-center space-y-1">
                        <span
                          className={`inline-block w-full rounded-full px-2 py-0.5 text-[11px] font-bold text-center ${badgeToneClass}`}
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

                      <span className="order-2 min-w-0 flex-1 space-y-0.5">
                        <span
                          className={`block text-[14px] sm:text-[15px] font-semibold leading-snug ${
                            isChecked
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="block text-[12.5px] sm:text-[13px] text-[var(--text-muted)] leading-relaxed">
                          {item.description}
                          {item.id === 'written-receipt' && inputs.occupancy > 1
                            ? ` List all ${inputs.occupancy} occupants and each person's deposit share.`
                            : ''}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`order-3 shrink-0 w-7 h-7 rounded-full flex items-center justify-center border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-2 ${
                          isChecked
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--pastel-lime)] dark:text-[#0B0B0E]'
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

            {/* Collapsible Can Wait (Week 2+) inside unified readiness card */}
            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                aria-expanded={week2Open}
                onClick={() => setWeek2Open((prev) => !prev)}
                className="w-full min-h-[46px] px-1 py-2 flex items-center justify-between gap-3 text-left hover:opacity-85 transition-opacity duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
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
                <ul className="drawer-enter mt-2 border-t border-[var(--border)] divide-y divide-[var(--border)] px-3 rounded-[16px] bg-[var(--bg-page)]">
                  {WEEK2_OPTIONAL_ITEMS.map((opt) => (
                    <li key={opt.title} className="py-3 space-y-0.5">
                      <p className="text-[13.5px] font-semibold text-[var(--text)]">
                        {opt.title}
                      </p>
                      <p className="text-[12.5px] text-[var(--text-muted)]">
                        {opt.description}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Surprise Charge Callout */}
          <div className="rounded-[24px] bg-[var(--pastel-blush)] dark:bg-[#2A1419] dark:border dark:border-[#FB7185]/45 p-4 md:p-5 space-y-3 text-[#881337] dark:text-[#FECDD3]">
            <div className="space-y-0.5">
              <h2 className="font-display text-[15px] font-bold">
                Did the quote change?
              </h2>
              <p className="text-[13.5px] md:text-[13px]">
                Check the impact of any last-minute fee before you pay.
              </p>
            </div>
            <button
              type="button"
              onClick={onNext}
              aria-label="Broker Added a Surprise Charge?"
              className="w-full min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[13px] sm:text-[14px] px-4 py-3.5 flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <PlusIcon className="w-4 h-4 text-[#FB7185] shrink-0" />
              <span className="sm:hidden">Add Surprise Charge</span>
              <span className="hidden sm:inline">Broker Added a Surprise Charge?</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[46px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[14px] px-5 py-2 inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-muted)] transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0" />
              <span>Back to True Cost</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-20 self-start space-y-4">
          <LiveSummarySidebar inputs={inputs} compactDesktop>
            <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-3 h-fit">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--pastel-butter)] flex items-center justify-center shrink-0">
                  <CalendarIcon className="w-4 h-4 text-[#422006] dark:text-[#0B0B0E]" />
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

              <p className="rounded-[14px] bg-[#FEFCE8] dark:bg-[#241E0B] border border-[#FDE68A]/70 dark:border-[#FACC15]/25 p-3 flex items-start gap-2 text-[12px] text-[#713F12] dark:text-[#FEF08A]">
                <InfoCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Keep your agreement, receipts and photos together so it&apos;s easy to
                  find later.
                </span>
              </p>
            </div>

            <div className="hidden lg:block surface-card p-5 space-y-3.5 h-fit">
              <div className="space-y-1">
                <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
                  Schedule overview
                </h3>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Urgent actions grouped by when to finish them before moving in.
                </p>
              </div>

              <div className="border-t border-[var(--border)] my-1" />

              <div className="space-y-3 text-[13px]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[var(--text-muted)]">Pre-move checks</span>
                    <span className="font-bold text-[var(--text)] tabular-nums">
                      {preMoveDone} / {preMoveTotal} done
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FACC15] transition-all duration-300 ease-out"
                      style={{ width: `${preMovePct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[var(--text-muted)]">Move-in day checks</span>
                    <span className="font-bold text-[var(--text)] tabular-nums">
                      {day0Done} / {day0Total} done
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#8B5CF6] dark:bg-[#A78BFA] transition-all duration-300 ease-out"
                      style={{ width: `${day0Pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                    <ClockIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Optional Week 2+</span>
                  </span>
                  <span className="rounded-full bg-[var(--bg-page)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {WEEK2_OPTIONAL_ITEMS.length} deferred tasks
                  </span>
                </div>
              </div>

              {remainingCount === 0 ? (
                <div className="rounded-xl bg-[var(--pastel-lime)]/80 dark:bg-[#19260D] border border-[#BEF264]/50 dark:border-[#BEF264]/35 p-3 mt-1 text-[12px] font-semibold text-[#1A2E05] dark:text-[#D9FF66]">
                  All urgent checks completed ✓
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--bg-page)] p-3 mt-1 text-[12px] text-[var(--text-muted)]">
                  {remainingCount} urgent {remainingCount === 1 ? 'check' : 'checks'}{' '}
                  remaining before you hand over your move-in payment.
                </div>
              )}
            </div>
          </LiveSummarySidebar>
        </div>
      </div>
    </section>
  );
}
