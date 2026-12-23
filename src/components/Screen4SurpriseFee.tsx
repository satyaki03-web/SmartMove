import React, { useState } from 'react';
import {
  ChargeRefundability,
  MAX_CURRENCY_INPUT,
  MAX_LABEL_LENGTH,
  MoveInputs,
  SURPRISE_PRESETS,
  SurpriseCharge,
} from '../data/constants';
import {
  calculateFullQuoteUpfrontCash,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  divideByShare,
  evaluateReserveTone,
  extractPersonalMoveValues,
} from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  InfoCircleIcon,
  ReceiptIcon,
  WarningIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

interface Screen4SurpriseFeeProps {
  inputs: MoveInputs;
  surpriseCharges: SurpriseCharge[];
  onAddCharge: (charge: SurpriseCharge) => void;
  onRemoveCharge: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Screen4SurpriseFee({
  inputs,
  surpriseCharges,
  onAddCharge,
  onRemoveCharge,
  onBack,
  onNext,
}: Screen4SurpriseFeeProps) {
  const [chargeName, setChargeName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [refundability, setRefundability] =
    useState<ChargeRefundability>('Non-Refundable');
  const [error, setError] = useState<string | null>(null);

  const { divisor, availableCash } = extractPersonalMoveValues(inputs);
  const originalDay0Total = calculateTotalUpfrontCash(inputs);
  const originalFullTotal = calculateFullQuoteUpfrontCash(inputs);
  const originalReserve = calculateWeek1Reserve(availableCash, originalDay0Total);

  const addedFullTotal = surpriseCharges.reduce((sum, c) => sum + c.amount, 0);
  const addedPersonalTotal = divideByShare(addedFullTotal, divisor);
  const draftAmount = Number(amountInput.trim());
  const validDraftAmount =
    amountInput.trim() !== '' &&
    Number.isFinite(draftAmount) &&
    draftAmount > 0 &&
    draftAmount <= MAX_CURRENCY_INPUT
      ? Math.round(draftAmount)
      : 0;

  const isDuplicateLabel = (label: string) =>
    surpriseCharges.some(
      (c) => c.label.trim().toLowerCase() === label.trim().toLowerCase()
    );

  const draftContributes =
    validDraftAmount > 0 && (!chargeName.trim() || !isDuplicateLabel(chargeName));
  const previewFullSurpriseTotal =
    addedFullTotal + (draftContributes ? validDraftAmount : 0);
  const previewPersonalSurpriseTotal = divideByShare(previewFullSurpriseTotal, divisor);
  const previewTotal = originalDay0Total + previewPersonalSurpriseTotal;
  const previewFullTotal = originalFullTotal + previewFullSurpriseTotal;
  const previewReserve = originalReserve - previewPersonalSurpriseTotal;
  const previewTone = evaluateReserveTone(previewReserve);

  const handlePresetClick = (preset: (typeof SURPRISE_PRESETS)[number]) => {
    setChargeName(preset.label);
    setAmountInput(String(preset.amount));
    setRefundability(preset.refundability);
    if (isDuplicateLabel(preset.label)) {
      setError(`"${preset.label}" is already in your added surprise charges list.`);
      return;
    }
    setError(null);
  };

  const handleAddCharge = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = chargeName.trim();
    const parsedAmount = Number(amountInput.trim());

    if (!trimmedName) {
      setError('Enter the name of the surprise charge (or pick a preset above).');
      return;
    }

    if (!amountInput.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a surprise charge amount greater than ₹0.');
      return;
    }

    if (parsedAmount > MAX_CURRENCY_INPUT) {
      setError('Enter a surprise charge amount up to ₹10,00,00,000.');
      return;
    }

    if (isDuplicateLabel(trimmedName)) {
      setError(`"${trimmedName}" is already in your added surprise charges list.`);
      return;
    }

    onAddCharge({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: trimmedName,
      amount: Math.round(parsedAmount),
      refundability,
    });

    setChargeName('');
    setAmountInput('');
    setRefundability('Non-Refundable');
    setError(null);
  };

  const handleProceed = () => {
    if (surpriseCharges.length === 0) {
      const trimmedName = chargeName.trim();
      const parsedAmount = Number(amountInput.trim());
      if (
        trimmedName &&
        Number.isFinite(parsedAmount) &&
        parsedAmount > MAX_CURRENCY_INPUT
      ) {
        setError('Enter a surprise charge amount up to ₹10,00,00,000.');
        return;
      }
      if (
        trimmedName &&
        Number.isFinite(parsedAmount) &&
        parsedAmount > 0 &&
        parsedAmount <= MAX_CURRENCY_INPUT
      ) {
        onAddCharge({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: trimmedName,
          amount: Math.round(parsedAmount),
          refundability,
        });
        setChargeName('');
        setAmountInput('');
        setError(null);
        onNext();
        return;
      }

      setError(
        'Add at least one surprise charge greater than ₹0 (or click a preset chip above) to run the recovery plan.'
      );
      return;
    }

    setError(null);
    onNext();
  };

  return (
    <section className="space-y-6" aria-labelledby="screen4-title">
      <PageHeader
        stepNumber="04"
        eyebrow="SURPRISE FEE"
        titlePrefix="A new fee "
        titleHighlight="just dropped?"
        highlightTone="blush"
        titleId="screen4-title"
        subtitle="Check how extra charges affect the cash you'll have left after move-in."
        city={inputs.city}
        locality={inputs.locality}
        accommodationType={inputs.accommodationType}
        occupancy={inputs.occupancy}
        moveInDate={inputs.moveInDate}
      />

      {/* Top Unplanned Cost Alert Banner */}
      <div className="rounded-[20px] bg-[var(--pastel-blush-soft)] border border-[#FECDD3] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-9 h-9 rounded-full bg-[var(--pastel-blush)] flex items-center justify-center shrink-0">
            <WarningIcon className="w-4 h-4 text-[var(--pastel-blush-text)]" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[14px] font-bold text-[var(--pastel-blush-text)] tabular-nums">
              A new charge isn&apos;t part of your original {formatINR(originalDay0Total)}{' '}
              plan.
            </p>
            <p className="text-[12px] sm:text-[13px] text-[var(--pastel-blush-text)]/85">
              Ask what the fee covers and get an itemised quote before agreeing to pay.
            </p>
          </div>
        </div>
        <span className="self-start sm:self-center rounded-full bg-[var(--bg-surface)] border border-[#FECDD3] px-3 py-1 text-[11px] font-bold tracking-wider text-[var(--pastel-blush-text)] whitespace-nowrap shrink-0">
          UNPLANNED COST
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-start">
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          <div className="surface-card rounded-[28px] md:rounded-[26px] p-5 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-[20px] font-bold text-[var(--text)]">
                Add the unexpected charge
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Choose a common fee or enter the amount you were quoted.
              </p>
            </div>

            {/* Selectable Preset Rows matching PNG */}
            <div className="space-y-2">
              <span className="block text-[13px] font-semibold text-[var(--text)]">
                Quick-fill fees
              </span>
              <div className="space-y-2">
                {SURPRISE_PRESETS.map((preset) => {
                  const isAdded = isDuplicateLabel(preset.label);
                  const isSelected =
                    chargeName === preset.label && Number(amountInput) === preset.amount;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className={`w-full min-h-[54px] rounded-[18px] px-3.5 sm:px-4 py-2.5 border transition-colors duration-150 cursor-pointer flex items-center justify-between gap-2.5 sm:gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        isSelected
                          ? 'bg-[var(--pastel-blush-soft)] border-[#FDA4AF] text-[var(--pastel-blush-text)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
                              : 'bg-[var(--pastel-butter-tint)] text-[#B45309]'
                          }`}
                        >
                          <ReceiptIcon className="w-4 h-4" />
                        </span>
                        <span className="text-[13px] sm:text-[14px] font-semibold leading-snug break-words">
                          {preset.label}
                        </span>
                      </span>

                      <span className="flex items-center gap-2 shrink-0">
                        {isAdded && (
                          <span className="rounded-full bg-[var(--pastel-lime)] px-2 py-0.5 text-[11px] font-bold text-[var(--pastel-lime-text)]">
                            Added
                          </span>
                        )}
                        <span className="text-[14px] font-bold tabular-nums">
                          {formatINR(preset.amount)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleAddCharge}
              noValidate
              className="space-y-4 pt-2 border-t border-[var(--border)]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="surprise-charge-name"
                    className="block text-[13px] font-semibold text-[var(--text)]"
                  >
                    <span className="md:hidden">Custom charge name</span>
                    <span className="hidden md:inline">Charge name</span>
                  </label>
                  <input
                    id="surprise-charge-name"
                    type="text"
                    maxLength={MAX_LABEL_LENGTH}
                    value={chargeName}
                    onChange={(e) => {
                      setChargeName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Key replacement"
                    aria-invalid={Boolean(error && !chargeName.trim())}
                    aria-describedby={
                      error ? 'surprise-charge-error' : 'surprise-name-helper'
                    }
                    className="w-full h-11 rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-[14px] font-medium text-[var(--text)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-colors duration-150"
                  />
                  <p
                    id="surprise-name-helper"
                    className="text-[11px] text-[var(--text-muted)]"
                  >
                    Up to {MAX_LABEL_LENGTH} characters
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="surprise-charge-amount"
                    className="block text-[13px] font-semibold text-[var(--text)]"
                  >
                    <span className="md:hidden">Amount quoted</span>
                    <span className="hidden md:inline">Amount demanded (₹)</span>
                  </label>
                  <div className="flex items-center h-11 rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/20 focus-within:border-[var(--primary)] transition-colors duration-150">
                    <span
                      aria-hidden="true"
                      className="pl-3.5 pr-1.5 text-[14px] font-medium text-[var(--text-muted)] select-none"
                    >
                      ₹
                    </span>
                    <input
                      id="surprise-charge-amount"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_CURRENCY_INPUT}
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="0"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'surprise-charge-error' : undefined}
                      className="w-full h-full pr-3.5 bg-transparent text-[14px] font-semibold text-[var(--text)] tabular-nums placeholder:font-normal placeholder:text-[var(--text-muted)]/60 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="radiogroup"
                  aria-label="Charge type"
                  className="inline-grid grid-cols-2 gap-1 p-1 rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
                >
                  {(['Non-Refundable', 'Refundable'] as ChargeRefundability[]).map(
                    (type) => {
                      const active = refundability === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setRefundability(type)}
                          className={`min-h-[36px] rounded-full px-3.5 text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                            active
                              ? 'bg-[var(--primary)] text-[var(--text-on-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    }
                  )}
                </div>

                <button
                  type="submit"
                  aria-label="Add Surprise Charge to List"
                  className="min-h-[40px] rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-[13px] px-4 flex items-center justify-center hover:bg-[var(--bg-page)] hover:border-[var(--border-strong)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <span className="md:hidden">+ Add Charge</span>
                  <span className="hidden md:inline">Add Surprise Charge to List</span>
                </button>
              </div>

              {error && (
                <div
                  id="surprise-charge-error"
                  role="alert"
                  className="rounded-[12px] bg-[var(--pastel-blush)] px-3.5 py-2.5 text-[12px] font-semibold text-[var(--pastel-blush-text)] flex items-center gap-2"
                >
                  <WarningIcon className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </form>

            {surpriseCharges.length > 0 && (
              <div className="space-y-2 border-t border-[var(--border)] pt-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[var(--text)]">
                    Added surprise charges ({surpriseCharges.length})
                  </span>
                  <span className="font-bold text-[var(--pastel-blush-text)] tabular-nums">
                    {formatINR(addedFullTotal)}
                    {divisor > 1 && (
                      <span className="font-medium text-[var(--text-muted)]">
                        {' '}
                        (Your share: {formatINR(addedPersonalTotal)})
                      </span>
                    )}
                  </span>
                </div>

                <ul className="space-y-2">
                  {surpriseCharges.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-[14px] bg-[var(--bg-page)] border border-[var(--border)] px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[var(--text)] truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {item.refundability}
                          {divisor > 1
                            ? ` · Your share: ${formatINR(divideByShare(item.amount, divisor))}`
                            : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[13px] font-bold text-[var(--pastel-blush-text)] tabular-nums">
                          {formatINR(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveCharge(item.id)}
                          aria-label={`Remove ${item.label}`}
                          className="min-h-[36px] min-w-[36px] -mr-1.5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--pastel-blush-text)] hover:bg-[var(--pastel-blush)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                        >
                          <CloseIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <InfoCircleIcon className="w-4 h-4 shrink-0" />
              <span>
                Ask whether the fee is mandatory, refundable, or already covered by your
                deposit.
              </span>
            </p>

            {/* Week-1 reserve preview bar */}
            <div
              className={`rounded-[16px] px-4 py-3 flex items-center justify-between gap-3 font-semibold text-[14px] ${
                previewTone === 'healthy'
                  ? 'bg-[var(--pastel-lime)] text-[var(--pastel-lime-text)]'
                  : previewTone === 'tight'
                    ? 'bg-[var(--pastel-butter)] text-[var(--pastel-butter-text)]'
                    : 'bg-[var(--pastel-blush)] text-[var(--pastel-blush-text)]'
              }`}
            >
              <span>Week-1 reserve preview</span>
              <span className="font-display text-[16px] font-extrabold tabular-nums">
                {formatINR(previewReserve)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleProceed}
              aria-label="Recalculate Budget & Recovery Plan"
              className="w-full min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-6 py-3 flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="md:hidden">Recalculate &amp; Recover</span>
              <span className="hidden md:inline">
                Recalculate Budget &amp; Recovery Plan
              </span>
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
              <span>Back to Day-0 Plan</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 lg:self-start lg:sticky lg:top-6 lg:h-auto lg:space-y-4">
          <LiveSummarySidebar
            inputs={inputs}
            overrideTotal={previewTotal}
            fullTotalOverride={previewFullTotal}
            overrideReserve={previewReserve}
            compactDesktop
            subtitleText={
              previewPersonalSurpriseTotal > 0
                ? 'Original plan + surprise charges'
                : 'Rent, deposit, brokerage and setup'
            }
          >
            <div className="hidden lg:block surface-card p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-[15px] font-bold text-[var(--text)]">
                  Fee impact ledger
                </h3>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Live comparison against your baseline Day-0 estimate before signing.
                </p>
              </div>

              <div className="space-y-2.5 text-[13px] border-t border-[var(--border)] pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Baseline Day-0 plan</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {formatINR(originalDay0Total)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">
                    Surprise charges queued
                  </span>
                  <span className="font-semibold text-[var(--pastel-blush-text)] tabular-nums">
                    +{formatINR(previewPersonalSurpriseTotal)}
                    {divisor > 1 && previewFullSurpriseTotal > 0
                      ? ` (${formatINR(previewFullSurpriseTotal)} full)`
                      : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-2.5">
                  <span className="font-semibold text-[var(--text)]">
                    Updated Day-0 total
                  </span>
                  <span className="font-bold text-[var(--text)] tabular-nums">
                    {formatINR(previewTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Original reserve</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {formatINR(originalReserve)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Projected reserve</span>
                  <span
                    className={`font-bold tabular-nums ${
                      previewReserve < 0
                        ? 'text-[var(--pastel-blush-text)]'
                        : 'text-[var(--text)]'
                    }`}
                  >
                    {formatINR(previewReserve)}
                  </span>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--bg-page)] px-3.5 py-2.5 mt-4 text-[12px] text-[var(--text-muted)]">
                {previewPersonalSurpriseTotal > 0
                  ? 'Proceed to Step 5 to simulate waiving, splitting, or deferring costs.'
                  : 'Pick a quick-fill preset or enter a custom fee on the left to test its impact.'}
              </div>
            </div>
          </LiveSummarySidebar>
        </div>
      </div>
    </section>
  );
}
