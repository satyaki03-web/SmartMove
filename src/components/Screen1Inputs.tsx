import React, { useState } from 'react';
import {
  AccommodationType,
  CITIES,
  CITY_NORMS,
  City,
  DISTANCE_OPTIONS,
  DistanceBand,
  LocalityOption,
  MAX_CURRENCY_INPUT,
  MealsOption,
  MoveInputs,
  OCCUPANCY_OPTIONS,
  OccupancyCount,
  QuoteBasis,
} from '../data/constants';
import {
  getCityLocalities,
  getDistanceOption,
  getLocalityOption,
  getMonthlyMealCost,
} from '../lib/benchmarks';
import {
  FormValidationErrors,
  extractNumericMoveValues,
  extractPersonalMoveValues,
  getShareDivisor,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../lib/calculations';
import { formatINR, formatMultiplier } from '../lib/formatters';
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
  const cityLocalities = getCityLocalities(inputs.city);
  const activeLocality = getLocalityOption(inputs.city, inputs.locality);
  const activeRentRange = activeLocality.rentRanges[inputs.accommodationType];
  const { deposit } = extractNumericMoveValues(inputs);
  const { rent: personalRent } = extractPersonalMoveValues(inputs);
  const distanceOption = getDistanceOption(inputs.distanceBand);
  const mealCost = getMonthlyMealCost(inputs.mealsOption, inputs.monthlyMealCost);
  const effectiveMonthlyBurn = personalRent + distanceOption.commuteCost + mealCost;
  const divisor = getShareDivisor(inputs);

  const updateField = <K extends keyof MoveInputs>(field: K, value: MoveInputs[K]) => {
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    onChangeInputs({ ...inputs, [field]: value });
  };

  const handleCityChange = (nextCity: City) => {
    const defaultLocality = getCityLocalities(nextCity)[0];
    onChangeInputs({
      ...inputs,
      city: nextCity,
      locality: defaultLocality.label,
      distanceBand: defaultLocality.defaultDistance,
    });
  };

  const handleLocalityChange = (option: LocalityOption) => {
    onChangeInputs({
      ...inputs,
      locality: option.label,
      distanceBand: option.defaultDistance,
    });
  };

  const handleAccommodationChange = (nextType: AccommodationType) => {
    const nextQuoteBasis: QuoteBasis =
      nextType === 'Shared Flat' && inputs.occupancy > 1 ? 'total' : 'individual';
    const nextMealsOption: MealsOption =
      nextType === 'PG / Hostel' ? 'included' : 'excluded';
    onChangeInputs({
      ...inputs,
      accommodationType: nextType,
      quoteBasis: nextQuoteBasis,
      mealsOption: nextMealsOption,
    });
  };

  const handleOccupancyChange = (nextOccupancy: OccupancyCount) => {
    const nextQuoteBasis: QuoteBasis =
      nextOccupancy === 1
        ? 'individual'
        : inputs.accommodationType === 'Shared Flat'
          ? 'total'
          : 'individual';
    onChangeInputs({
      ...inputs,
      occupancy: nextOccupancy,
      quoteBasis: nextQuoteBasis,
    });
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
        locality={inputs.locality}
        accommodationType={inputs.accommodationType}
        occupancy={inputs.occupancy}
        moveInDate={inputs.moveInDate}
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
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

          {/* Section A: Location & Commute */}
          <div className="space-y-5">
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
                      onClick={() => handleCityChange(city)}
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
                id="locality-select-label"
                className="block text-[13px] font-semibold text-[var(--text)]"
              >
                Locality / micro-market
              </span>
              <div
                role="radiogroup"
                aria-labelledby="locality-select-label"
                aria-describedby="locality-band-helper"
                className="flex flex-wrap gap-1.5 sm:gap-2 lg:gap-1.5"
              >
                {cityLocalities.map((option) => {
                  const active = activeLocality.label === option.label;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleLocalityChange(option)}
                      className={`min-h-[36px] lg:min-h-[34px] rounded-full px-3 py-1.5 lg:px-2.5 lg:py-1.5 text-[12px] sm:text-[12.5px] lg:text-xs lg:whitespace-nowrap border transition-colors duration-150 cursor-pointer inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        active
                          ? 'bg-[#0B0B0E] border-[#0B0B0E] text-white font-semibold'
                          : 'bg-white border-[#E6E6EA] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p
                id="locality-band-helper"
                className="text-[12px] text-[var(--text-muted)] tabular-nums"
              >
                Typical{' '}
                {activeLocality.label === 'Other Area'
                  ? inputs.city
                  : activeLocality.shortName}{' '}
                {inputs.accommodationType === 'PG / Hostel'
                  ? 'PG bed'
                  : 'shared flat share'}
                : {formatINR(activeRentRange.min)}–{formatINR(activeRentRange.max)}/mo
              </p>
            </div>

            <div className="space-y-2">
              <span
                id="distance-select-label"
                className="block text-[13px] font-semibold text-[var(--text)]"
              >
                Distance to college / office
              </span>
              <div
                role="radiogroup"
                aria-labelledby="distance-select-label"
                className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-3 lg:gap-2"
              >
                {DISTANCE_OPTIONS.map((option) => {
                  const active = inputs.distanceBand === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() =>
                        updateField('distanceBand', option.value as DistanceBand)
                      }
                      className={`min-h-[52px] lg:min-h-[48px] rounded-[16px] px-1.5 sm:px-3 py-2 lg:py-1.5 border transition-colors duration-150 cursor-pointer flex flex-col items-center justify-center text-center gap-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        active
                          ? 'bg-[#0B0B0E] border-[#0B0B0E] text-white'
                          : 'bg-white border-[#E6E6EA] text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className="text-[11px] sm:text-[12.5px] font-semibold leading-tight">
                        {option.label}
                      </span>
                      <span
                        className={`text-[10px] sm:text-[11px] tabular-nums leading-tight ${
                          active ? 'text-white/75' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {option.sublabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section B: Stay Setup */}
          <div className="space-y-5 lg:border-t lg:border-[#F0F0F3] lg:pt-4">
            <div className="space-y-5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start">
              <div className="space-y-2 lg:order-2">
                <span
                  id="meals-option-label"
                  className="block text-[13px] font-semibold text-[var(--text)]"
                >
                  Meals (optional)
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="meals-option-label"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-[18px] sm:rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
                >
                  {(
                    [
                      {
                        value: 'included',
                        label: 'Included in rent',
                        sublabel: '₹0/mo extra',
                      },
                      {
                        value: 'excluded',
                        label: 'Not included',
                        sublabel: `+${formatINR(getMonthlyMealCost('excluded', inputs.monthlyMealCost))}/mo`,
                      },
                    ] as Array<{ value: MealsOption; label: string; sublabel: string }>
                  ).map((option) => {
                    const active = inputs.mealsOption === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateField('mealsOption', option.value)}
                        className={`min-h-[44px] min-w-0 rounded-[14px] sm:rounded-full px-2.5 sm:px-3 py-1.5 flex flex-col sm:flex-row lg:flex-col items-center justify-center sm:gap-1.5 lg:gap-0.5 text-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                          active
                            ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                            : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
                        }`}
                      >
                        <span className="text-[12px] sm:text-[13px] leading-tight">
                          {option.label}
                        </span>
                        <span
                          className={`text-[10.5px] sm:text-[11.5px] tabular-nums leading-tight ${
                            active ? 'text-white/75' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          ({option.sublabel})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {inputs.mealsOption === 'excluded' && (
                  <div className="rounded-[14px] bg-[var(--bg-page)] border border-[var(--border)] px-3.5 py-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="monthly-meal-cost"
                      className="text-[12px] font-semibold text-[var(--text)]"
                    >
                      Est. monthly food / mess
                    </label>
                    <div className="flex items-center h-9 w-[122px] shrink-0 rounded-[10px] bg-white border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/20 focus-within:border-[var(--primary)]">
                      <span
                        aria-hidden="true"
                        className="pl-2.5 pr-1 text-[13px] font-medium text-[var(--text-muted)] select-none"
                      >
                        ₹
                      </span>
                      <input
                        id="monthly-meal-cost"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_CURRENCY_INPUT}
                        value={inputs.monthlyMealCost}
                        onChange={(e) => updateField('monthlyMealCost', e.target.value)}
                        placeholder="3000"
                        className="w-full h-full pr-2.5 bg-transparent text-[13.5px] font-semibold text-[var(--text)] tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 lg:order-1">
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
                        onClick={() => handleAccommodationChange(type)}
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
            </div>

            <div className="space-y-2.5">
              <span
                id="occupancy-label"
                className="block text-[13px] font-semibold text-[var(--text)]"
              >
                Occupancy / group size
              </span>
              <div
                role="radiogroup"
                aria-labelledby="occupancy-label"
                className="grid grid-cols-4 gap-1.5 sm:gap-2 lg:grid-cols-4 lg:gap-2"
              >
                {OCCUPANCY_OPTIONS.map((option) => {
                  const active = inputs.occupancy === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleOccupancyChange(option.value)}
                      className={`min-h-[38px] rounded-full px-1.5 sm:px-3 py-1.5 text-[11.5px] sm:text-[13px] border transition-colors duration-150 cursor-pointer flex items-center justify-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        active
                          ? 'bg-[#0B0B0E] border-[#0B0B0E] text-white font-semibold'
                          : 'bg-white border-[#E6E6EA] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {inputs.occupancy > 1 && (
                <div className="space-y-1.5 pt-1">
                  <span
                    id="quote-basis-label"
                    className="block text-[12px] font-semibold text-[var(--text)]"
                  >
                    Entered amounts are:
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="quote-basis-label"
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
                  >
                    {(
                      [
                        { value: 'individual', label: 'My individual share' },
                        {
                          value: 'total',
                          label: `Total quote (split by ${inputs.occupancy})`,
                        },
                      ] as Array<{ value: QuoteBasis; label: string }>
                    ).map((basis) => {
                      const active = inputs.quoteBasis === basis.value;
                      return (
                        <button
                          key={basis.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateField('quoteBasis', basis.value)}
                          className={`min-h-[36px] min-w-0 rounded-full px-2 sm:px-3 text-[11.5px] sm:text-[12.5px] flex items-center justify-center text-center leading-tight transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                            active
                              ? 'bg-[#0B0B0E] text-white font-semibold'
                              : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
                          }`}
                        >
                          <span className="truncate">{basis.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section C: Quoted Amounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 lg:border-t lg:border-[#F0F0F3] lg:pt-4">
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
              helperText={divisor > 1 ? 'Your personal move-in cash' : undefined}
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
            className="flex md:hidden lg:flex w-full min-h-[48px] rounded-full bg-[#0B0B0E] hover:bg-[var(--primary-hover)] text-white font-semibold text-[14px] px-6 py-3 items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <span className="lg:hidden">Calculate True Cost</span>
            <span className="hidden lg:inline">Calculate True Move-In Cost</span>
            <ArrowRightIcon className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="lg:col-span-5 order-1 md:order-2 lg:sticky lg:top-6 lg:space-y-4">
          <LiveSummarySidebar
            inputs={inputs}
            showDetailedLedger
            showSubmitButton
            compactDesktop
          >
            <div className="hidden lg:flex items-center justify-between gap-4 rounded-[22px] bg-white border border-[var(--border)] px-5 py-4 shadow-[var(--shadow-subtle)]">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12px] font-bold text-[var(--text)]">
                  Est. Monthly Burn
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] tabular-nums truncate">
                  {formatINR(personalRent)} rent + {formatINR(distanceOption.commuteCost)}{' '}
                  commute + {formatINR(mealCost)} meals
                </p>
              </div>
              <span className="font-display text-[17px] font-extrabold text-[var(--text)] tabular-nums shrink-0">
                {formatINR(effectiveMonthlyBurn)}/mo
              </span>
            </div>
          </LiveSummarySidebar>
        </div>
      </form>
    </section>
  );
}
