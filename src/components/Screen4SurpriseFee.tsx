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
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  extractNumericMoveValues,
} from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import { WarningIcon } from './Icons';
import { SurpriseFeePreview } from './SurpriseFeePreview';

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

  const { availableCash } = extractNumericMoveValues(inputs);
  const originalDay0Total = calculateTotalUpfrontCash(inputs);
  const originalReserve = calculateWeek1Reserve(availableCash, originalDay0Total);

  const addedTotal = surpriseCharges.reduce((sum, c) => sum + c.amount, 0);
  const draftAmount = Number(amountInput.trim());
  const validDraftAmount =
    amountInput.trim() !== '' && Number.isFinite(draftAmount) && draftAmount > 0
      ? Math.round(draftAmount)
      : 0;

  const previewSurpriseTotal = addedTotal + validDraftAmount;
  const previewReserve = originalReserve - previewSurpriseTotal;

  const handlePresetClick = (preset: (typeof SURPRISE_PRESETS)[number]) => {
    setChargeName(preset.label);
    setAmountInput(String(preset.amount));
    setRefundability(preset.refundability);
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
      if (trimmedName && Number.isFinite(parsedAmount) && parsedAmount > 0) {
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
      <div className="rounded-[12px] bg-[var(--warning-bg)] border border-[var(--warning)]/30 p-5 flex items-start gap-3.5">
        <WarningIcon className="w-5 h-5 text-[var(--warning-text-on-bg)] shrink-0 mt-1" />
        <div className="space-y-1">
          <h1
            id="screen4-title"
            className="font-display text-[20px] sm:text-[28px] leading-tight font-semibold text-[var(--text)]"
          >
            Unexpected Signing-Day Charge?
          </h1>
          <p className="text-[14px] text-[var(--text-muted)] leading-relaxed">
            Log it here before you transfer money to see the real impact on your Week-1
            buffer.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 surface-card p-4 sm:p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-[var(--accent-text)]">
                Quick-fill presets
              </p>
              <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
                Common Signing-Day Charges
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SURPRISE_PRESETS.map((preset) => {
                const isSelected =
                  chargeName === preset.label && Number(amountInput) === preset.amount;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`min-h-[48px] w-full rounded-[8px] px-3.5 py-2.5 text-[14px] font-medium border transition-colors duration-150 cursor-pointer flex items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                      isSelected
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-page)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <span className="leading-snug">{preset.label}</span>
                    <span
                      className={`tabular-nums font-semibold shrink-0 ${
                        isSelected
                          ? 'text-[var(--text-on-primary)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {formatINR(preset.amount)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddCharge} noValidate className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="surprise-charge-name"
                className="block text-[14px] font-medium text-[var(--text-muted)]"
              >
                Charge name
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
                placeholder="e.g. Unlisted Painting Fee"
                aria-invalid={Boolean(error && !chargeName.trim())}
                aria-describedby={
                  error ? 'surprise-charge-error' : 'surprise-name-helper'
                }
                className="w-full h-12 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-[16px] text-[var(--text)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors duration-150"
              />
              <p
                id="surprise-name-helper"
                className="text-[12px] text-[var(--text-muted)]"
              >
                Up to {MAX_LABEL_LENGTH} characters
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="surprise-charge-amount"
                  className="block text-[14px] font-medium text-[var(--text-muted)]"
                >
                  Amount demanded (₹)
                </label>
                <div className="flex items-stretch h-12 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)] focus-within:border-[var(--primary)] transition-colors duration-150">
                  <span
                    aria-hidden="true"
                    className="flex items-center justify-center px-3.5 bg-[var(--bg-page)] border-r border-[var(--border)] text-[14px] font-semibold text-[var(--text-muted)] select-none"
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
                    placeholder="3000"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'surprise-charge-error' : undefined}
                    className="w-full h-full px-3.5 bg-transparent text-[16px] text-[var(--text)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span
                  id="charge-type-label"
                  className="block text-[14px] font-medium text-[var(--text-muted)]"
                >
                  Charge type
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="charge-type-label"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] h-12"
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
                          className={`min-w-0 rounded-[6px] px-1.5 sm:px-2 text-[12px] font-medium transition-colors duration-150 cursor-pointer truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                            active
                              ? type === 'Non-Refundable'
                                ? 'bg-[var(--warning)] text-[var(--text-on-primary)]'
                                : 'bg-[var(--healthy)] text-[var(--text-on-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div
                id="surprise-charge-error"
                role="alert"
                className="rounded-[8px] bg-[var(--warning-bg)] border border-[var(--warning)]/30 px-3.5 py-2.5 text-[12px] font-medium text-[var(--warning-text-on-bg)] flex items-center gap-2"
              >
                <WarningIcon className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--primary)] text-[var(--primary)] font-semibold text-[14px] px-4 flex items-center justify-center hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              Add Surprise Charge to List
            </button>
          </form>
        </div>

        <SurpriseFeePreview
          originalReserve={originalReserve}
          previewSurpriseTotal={previewSurpriseTotal}
          previewReserve={previewReserve}
          hasDraftAmount={validDraftAmount > 0}
          addedTotal={addedTotal}
          surpriseCharges={surpriseCharges}
          onRemoveCharge={onRemoveCharge}
        />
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
          onClick={handleProceed}
          className="min-w-0 flex-1 sm:flex-initial min-h-[48px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] sm:text-[16px] px-4 sm:px-5 py-2 flex items-center justify-center text-center leading-tight transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          Recalculate Budget &amp; Recovery Plan
        </button>
      </div>
    </section>
  );
}
