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
  extractNumericMoveValues,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../lib/calculations';
import { formatMultiplier } from '../lib/formatters';
import { CurrencyField } from './CurrencyField';
import {
  ArrowRightIcon,
  BedIcon,
  HouseOutlineIcon,
  InfoCircleIcon,
  MapPinIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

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
    ? `${formatMultiplier(depositNum / rentNum)} rent`
    : undefined;

  const pgNorm = CITY_NORMS[inputs.city]['PG / Hostel'].label;
  const flatNorm = CITY_NORMS[inputs.city]['Shared Flat'].label;
  const { deposit } = extractNumericMoveValues(inputs);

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
      <PageHeader
        stepNumber="01"
        eyebrow="MOVE INPUTS"
        titlePrefix="Plan your "
        titleHighlight="move."
        highlightTone="butter"
        titleId="screen1-title"
        subtitle="See what it really costs to move into a PG or shared flat, before you pay."
        city={inputs.city}
        accommodationType={inputs.accommodationType}
        moveInDate={inputs.moveInDate}
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch"
      >
        <div className="lg:col-span-7 order-2 md:order-1 surface-card rounded-[28px] md:rounded-[26px] p-5 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-[20px] font-bold text-[var(--text)]">
              Move details
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">
              Pick your destination and enter the amounts you&apos;ve been quoted.
            </p>
          </div>

          <div className="space-y-2">
            <span
              id="city-select-label"
              className="block text-[13px] font-semibold text-[var(--text)]"
            >
              Destination city
            </span>
            <div
              role="radiogroup"
              aria-labelledby="city-select-label"
              aria-describedby="city-norm-helper"
              className="flex flex-wrap gap-2"
            >
              {CITIES.map((city: City) => {
                const active = inputs.city === city;
                return (
                  <button
                    key={city}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateField('city', city)}
                    className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-[13px] border transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                      active
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                        : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {active && (
                      <MapPinIcon className="w-3.5 h-3.5 text-[var(--pastel-butter)] shrink-0" />
                    )}
                    <span>{city}</span>
                  </button>
                );
              })}
            </div>
            <p id="city-norm-helper" className="text-[12px] text-[var(--text-muted)]">
              PG norm: {pgNorm} · Shared flat norm: {flatNorm}
            </p>
          </div>

          <div className="space-y-2">
            <span
              id="accommodation-type-label"
              className="block text-[13px] font-semibold text-[var(--text)]"
            >
              Accommodation type
            </span>
            <div
              role="radiogroup"
              aria-labelledby="accommodation-type-label"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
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
                    className={`min-h-[40px] min-w-0 rounded-full px-3 text-[13px] flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                        : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
                    }`}
                  >
                    {type === 'PG / Hostel' ? (
                      <BedIcon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? 'text-[var(--pastel-butter)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      />
                    ) : (
                      <HouseOutlineIcon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? 'text-[var(--pastel-butter)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      />
                    )}
                    <span className="truncate">{type}</span>
                  </button>
                );
              })}
            </div>
            <p className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]">
              <InfoCircleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Active benchmark:{' '}
                {CITY_NORMS[inputs.city][inputs.accommodationType].label} rent
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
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
              highlighted={deposit > 0}
              error={errors.depositAsked}
              onChange={(val) => updateField('depositAsked', val)}
            />

            <CurrencyField
              id="brokerage-fee"
              label="Brokerage / joining fee (₹)"
              value={inputs.brokerageFee}
              placeholder="0"
              helperText="₹0 if direct owner or zero-brokerage"
              error={errors.brokerageFee}
              onChange={(val) => updateField('brokerageFee', val)}
            />

            <CurrencyField
              id="setup-cost"
              label="Estimated setup & shifting costs (₹)"
              value={inputs.setupCost}
              placeholder="3000"
              helperText="Wi-Fi, bedding, transport & basics"
              error={errors.setupCost}
              onChange={(val) => updateField('setupCost', val)}
            />

            <CurrencyField
              id="available-cash"
              label="Total available move-in cash (₹)"
              value={inputs.availableCash}
              placeholder="e.g. 55000"
              error={errors.availableCash}
              onChange={(val) => updateField('availableCash', val)}
            />

            <div className="space-y-1.5">
              <div className="min-h-[22px] flex items-center">
                <label
                  htmlFor="movein-date"
                  className="block text-[13px] font-semibold text-[var(--text)]"
                >
                  Planned move-in date
                </label>
              </div>
              <input
                id="movein-date"
                type="date"
                value={inputs.moveInDate}
                onChange={(e) => updateField('moveInDate', e.target.value)}
                aria-describedby="movein-date-helper"
                className="w-full min-w-0 max-w-full h-11 rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-[15px] font-semibold text-[var(--text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-colors duration-150"
              />
              <p id="movein-date-helper" className="text-[12px] text-[var(--text-muted)]">
                Anchors your T-5 to Day-0 checklist dates
              </p>
            </div>
          </div>

          <p className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] pt-1">
            <InfoCircleIcon className="w-4 h-4 shrink-0" />
            <span>Include only the cash you can access by move-in day.</span>
          </p>

          <button
            type="submit"
            className="md:hidden w-full min-h-[48px] rounded-full bg-[#0B0B0E] hover:bg-[var(--primary-hover)] text-white font-semibold text-[14px] px-6 py-3 flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <span>Calculate True Cost</span>
            <ArrowRightIcon className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="lg:col-span-5 order-1 md:order-2 lg:flex lg:flex-col">
          <LiveSummarySidebar inputs={inputs} showDetailedLedger showSubmitButton />
        </div>
      </form>
    </section>
  );
}
