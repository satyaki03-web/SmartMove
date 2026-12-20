import React, { useState } from 'react';
import {
  AccommodationType,
  CITIES,
  CITY_NORMS,
  City,
  MoveInputs,
} from '../data/constants';
import {
  FormValidationErrors,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../lib/calculations';
import { formatMultiplier } from '../lib/formatters';
import { CurrencyField } from './CurrencyField';

interface Screen1InputsProps {
  inputs: MoveInputs;
  onChangeInputs: (next: MoveInputs) => void;
  onCalculate: () => void;
}

export function Screen1Inputs({
  inputs,
  onChangeInputs,
  onCalculate,
}: Screen1InputsProps) {
  const [errors, setErrors] = useState<FormValidationErrors>({});

  const rentNum = parseNonNegativeNumber(inputs.monthlyRent);
  const depositNum = parseNonNegativeNumber(inputs.depositAsked);
  const hasRatio =
    Number.isFinite(rentNum) &&
    rentNum > 0 &&
    Number.isFinite(depositNum) &&
    depositNum >= 0;
  const depositRatioText = hasRatio
    ? `= ${formatMultiplier(depositNum / rentNum)} monthly rent`
    : undefined;

  const pgNorm = CITY_NORMS[inputs.city]['PG / Hostel'].label;
  const flatNorm = CITY_NORMS[inputs.city]['Shared Flat'].label;

  const updateField = <K extends keyof MoveInputs>(field: K, value: MoveInputs[K]) => {
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    onChangeInputs({ ...inputs, [field]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateMoveInputs(inputs);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onCalculate();
  };

  return (
    <section className="space-y-6" aria-labelledby="screen1-title">
      <div className="space-y-2">
        <h1
          id="screen1-title"
          className="font-display text-[28px] sm:text-[40px] leading-[1.15] font-semibold text-[var(--text)]"
        >
          Check your real Day-0 cash requirement
        </h1>
        <p className="text-[16px] text-[var(--text-muted)] max-w-2xl">
          Verify deposit norms, brokerage, and shifting costs before paying any token
          advance.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="surface-card p-4 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="city-select"
              className="block text-[14px] font-medium text-[var(--text-muted)]"
            >
              City
            </label>
            <select
              id="city-select"
              value={inputs.city}
              onChange={(e) => updateField('city', e.target.value as City)}
              aria-describedby="city-norm-helper"
              className="w-full h-12 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-[16px] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors duration-150"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <p id="city-norm-helper" className="text-[12px] text-[var(--text-muted)]">
              PG norm: {pgNorm} · Shared flat norm: {flatNorm}
            </p>
          </div>

          <div className="space-y-2">
            <span
              id="accommodation-type-label"
              className="block text-[14px] font-medium text-[var(--text-muted)]"
            >
              Accommodation type
            </span>
            <div
              role="radiogroup"
              aria-labelledby="accommodation-type-label"
              className="grid grid-cols-2 gap-2 p-1 rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] h-12"
            >
              {(['PG / Hostel', 'Shared Flat'] as AccommodationType[]).map((type) => {
                const active = inputs.accommodationType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateField('accommodationType', type)}
                    className={`min-w-0 rounded-[6px] px-2 sm:px-3 text-[14px] font-medium flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--text-on-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span className="truncate">{type}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-[var(--text-muted)]">
              Active benchmark: {CITY_NORMS[inputs.city][inputs.accommodationType].label}{' '}
              rent
            </p>
          </div>

          <CurrencyField
            id="monthly-rent"
            label="Monthly rent (₹)"
            value={inputs.monthlyRent}
            placeholder="e.g. 11000"
            error={errors.monthlyRent}
            onChange={(val) => updateField('monthlyRent', val)}
          />

          <CurrencyField
            id="deposit-asked"
            label="Security deposit asked (₹)"
            value={inputs.depositAsked}
            placeholder="e.g. 33000"
            rightHint={depositRatioText}
            error={errors.depositAsked}
            onChange={(val) => updateField('depositAsked', val)}
          />

          <CurrencyField
            id="brokerage-fee"
            label="Brokerage / joining fee (₹)"
            value={inputs.brokerageFee}
            placeholder="0"
            helperText="Defaults to ₹0 if direct owner or zero-brokerage"
            error={errors.brokerageFee}
            onChange={(val) => updateField('brokerageFee', val)}
          />

          <CurrencyField
            id="setup-cost"
            label="Estimated setup & shifting costs (₹)"
            value={inputs.setupCost}
            placeholder="3000"
            helperText="Wi-Fi install, bedding, transport, kitchen basics"
            error={errors.setupCost}
            onChange={(val) => updateField('setupCost', val)}
          />

          <CurrencyField
            id="available-cash"
            label="Total available move-in cash (₹)"
            value={inputs.availableCash}
            placeholder="e.g. 55000"
            helperText="Used to calculate your remaining Week-1 Cash Reserve"
            error={errors.availableCash}
            onChange={(val) => updateField('availableCash', val)}
          />

          <div className="space-y-2">
            <label
              htmlFor="movein-date"
              className="block text-[14px] font-medium text-[var(--text-muted)]"
            >
              Planned move-in date
            </label>
            <input
              id="movein-date"
              type="date"
              value={inputs.moveInDate}
              onChange={(e) => updateField('moveInDate', e.target.value)}
              aria-describedby="movein-date-helper"
              className="w-full min-w-0 max-w-full h-12 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-[16px] text-[var(--text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors duration-150"
            />
            <p id="movein-date-helper" className="text-[12px] text-[var(--text-muted)]">
              Anchors your T-5 to Day-0 move-in checklist dates
            </p>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-20 bg-[var(--bg-surface)] border-t border-[var(--border)] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:static sm:bg-transparent sm:border-t sm:border-[var(--border)] sm:px-0 sm:pb-0 sm:pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="hidden sm:block text-[12px] text-[var(--text-muted)]">
            Tip: Use{' '}
            <span className="font-medium text-[var(--text)]">Sample scenario</span> in the
            header to test a Bengaluru PG move.
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[16px] px-6 py-2.5 flex items-center justify-center transition-colors duration-150 cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Calculate True Move-In Cost
          </button>
        </div>
      </form>
    </section>
  );
}
