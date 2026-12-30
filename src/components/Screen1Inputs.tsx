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
  MEAL_QUALITY_OPTIONS,
  MealQualityGrade,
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
  getMealQualityOption,
  getMonthlyMealCost,
} from '../lib/benchmarks';
import {
  FormValidationErrors,
  extractPersonalMoveValues,
  getShareDivisor,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../lib/calculations';
import { formatReadableDate } from '../lib/checklist';
import { formatINR, formatMultiplier } from '../lib/formatters';
import { CurrencyField } from './CurrencyField';
import {
  ArrowRightIcon,
  BedDoubleIcon,
  Building2Icon,
  CalendarIcon,
  InfoCircleIcon,
  MapPinIcon,
  UsersIcon,
  UtensilsIcon,
  WarningIcon,
} from './Icons';
import { LiveSummarySidebar } from './LiveSummarySidebar';
import { PageHeader } from './PageHeader';

interface Screen1InputsProps {
  inputs: MoveInputs;
  onChangeInputs: (next: MoveInputs) => void;
  onCalculate: () => void;
}

type SetupBreakdownKey = 'transport' | 'bedding' | 'wifi' | 'basics';
type SetupBreakdownState = Record<SetupBreakdownKey, string>;

const EMPTY_SETUP_BREAKDOWN: SetupBreakdownState = {
  transport: '',
  bedding: '',
  wifi: '',
  basics: '',
};

const SETUP_BREAKDOWN_FIELDS: Array<{
  key: SetupBreakdownKey;
  label: string;
  placeholder: string;
}> = [
  { key: 'transport', label: 'Transport / Auto', placeholder: 'e.g. 800' },
  { key: 'bedding', label: 'Bedding & Mattress', placeholder: 'e.g. 1200' },
  { key: 'wifi', label: 'Wi-Fi / Router', placeholder: 'e.g. 600' },
  { key: 'basics', label: 'Room Basics', placeholder: 'e.g. 400' },
];

export function Screen1Inputs({
  inputs,
  onChangeInputs,
  onCalculate,
}: Screen1InputsProps) {
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [showSetupBreakdown, setShowSetupBreakdown] = useState(false);
  const [setupBreakdown, setSetupBreakdown] =
    useState<SetupBreakdownState>(EMPTY_SETUP_BREAKDOWN);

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

  const cityLocalities = getCityLocalities(inputs.city);
  const activeLocality = getLocalityOption(inputs.city, inputs.locality);
  const activeRentRange = activeLocality.rentRanges[inputs.accommodationType];
  const { rent: personalRent } = extractPersonalMoveValues(inputs);
  const activeNorm = CITY_NORMS[inputs.city][inputs.accommodationType];
  const isDepositHighlighted =
    hasRatio && (depositNum / rentNum > 2 || depositNum / rentNum > activeNorm.max);
  const distanceOption = getDistanceOption(inputs.distanceBand);
  const includedExtraCost = getMonthlyMealCost(
    'included',
    inputs.monthlyMealCost,
    inputs.includedExtraFoodCost
  );
  const excludedFoodCost = getMonthlyMealCost('excluded', inputs.monthlyMealCost);
  const mealCost = getMonthlyMealCost(
    inputs.mealsOption,
    inputs.monthlyMealCost,
    inputs.includedExtraFoodCost
  );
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

  const handleMealQualitySelect = (grade: MealQualityGrade) => {
    const option = getMealQualityOption(grade);
    onChangeInputs({
      ...inputs,
      mealQualityGrade: grade,
      includedExtraFoodCost: String(option.suggestedCost),
    });
  };

  const handleSetupCostManualChange = (val: string) => {
    setSetupBreakdown(EMPTY_SETUP_BREAKDOWN);
    updateField('setupCost', val);
  };

  const handleSetupBreakdownChange = (key: SetupBreakdownKey, val: string) => {
    const nextBreakdown = { ...setupBreakdown, [key]: val };
    setSetupBreakdown(nextBreakdown);

    const hasAnyValue = Object.values(nextBreakdown).some((item) => item.trim() !== '');
    if (!hasAnyValue) {
      updateField('setupCost', '');
      return;
    }

    const total = Object.values(nextBreakdown).reduce((sum, raw) => {
      const parsed = parseNonNegativeNumber(raw);
      return sum + (Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
    }, 0);
    updateField('setupCost', String(Math.min(MAX_CURRENCY_INPUT, total)));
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
    <section className="space-y-5 md:space-y-6" aria-labelledby="screen1-title">
      <PageHeader
        stepNumber="01"
        eyebrow="MOVE INPUTS"
        titlePrefix="Plan your "
        titleHighlight="PG"
        titleSuffix=" move."
        highlightTone="lime"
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
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 xl:gap-8 items-start lg:items-start"
      >
        <div className="lg:col-span-7 order-2 md:order-1 bg-[var(--bg-surface)] border border-[var(--border)] rounded-[24px] md:rounded-[26px] p-4 sm:p-6 lg:p-5 shadow-[var(--shadow-card)] space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-[19px] md:text-[20px] font-bold text-[var(--text)]">
              Move details
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">
              Pick your destination and enter the amounts you&apos;ve been quoted.
            </p>
          </div>

          <div className="space-y-4 md:space-y-5">
            {/* Destination City */}
            <div className="space-y-2">
              <span
                id="city-select-label"
                className="flex items-center gap-1.5 text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
              >
                <MapPinIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <span>Destination city</span>
              </span>
              <div
                role="radiogroup"
                aria-labelledby="city-select-label"
                aria-describedby="city-norm-helper"
                className="flex overflow-x-auto gap-2 whitespace-nowrap no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible md:pb-0"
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
                      className={`min-h-[44px] md:min-h-[38px] shrink-0 rounded-full px-4 md:px-3.5 py-1.5 text-[14px] md:text-[13px] border transition-all duration-150 active:scale-[0.98] cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        active
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                          : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {active && (
                        <MapPinIcon className="w-3.5 h-3.5 text-[#FACC15] dark:text-[#0B0B0E] shrink-0" />
                      )}
                      <span>{city}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accommodation Type */}
            <div className="space-y-2">
              <span
                id="accommodation-type-label"
                className="flex items-center gap-1.5 text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
              >
                <Building2Icon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <span>Accommodation type</span>
              </span>
              <div
                role="radiogroup"
                aria-labelledby="accommodation-type-label"
                className="grid grid-cols-2 gap-2 md:gap-1.5 p-1 rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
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
                      className={`min-h-[44px] md:min-h-[40px] min-w-0 rounded-full px-3 text-[13.5px] md:text-[13px] flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                        active
                          ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                          : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
                      }`}
                    >
                      {type === 'PG / Hostel' ? (
                        <BedDoubleIcon
                          className={`w-4 h-4 shrink-0 ${
                            active
                              ? 'text-[#FACC15] dark:text-[#0B0B0E]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        />
                      ) : (
                        <Building2Icon
                          className={`w-4 h-4 shrink-0 ${
                            active
                              ? 'text-[#FB7185] dark:text-[#E11D48]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        />
                      )}
                      <span className="truncate">{type}</span>
                    </button>
                  );
                })}
              </div>
              <p
                id="city-norm-helper"
                className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]"
              >
                <InfoCircleIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {inputs.city} {inputs.accommodationType} norm: {activeNorm.label}
                </span>
              </p>
            </div>

            {/* Quoted Amounts + Planned Move-In Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
              <CurrencyField
                id="monthly-rent"
                label="Monthly rent (₹)"
                value={inputs.monthlyRent}
                placeholder="e.g. 8500"
                error={errors.monthlyRent}
                onChange={(val) => updateField('monthlyRent', val)}
              />

              <CurrencyField
                id="deposit-asked"
                label="Security deposit asked (₹)"
                value={inputs.depositAsked}
                placeholder="e.g. 17000"
                rightHint={depositRatioText}
                highlighted={isDepositHighlighted}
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
                headerAction={
                  <button
                    type="button"
                    onClick={() => setShowSetupBreakdown((prev) => !prev)}
                    aria-expanded={showSetupBreakdown}
                    aria-controls="setup-cost-breakdown"
                    className="min-h-[32px] px-1 text-[12px] md:text-[11.5px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)] underline underline-offset-4 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded"
                  >
                    {showSetupBreakdown ? 'Hide breakdown' : 'Break down?'}
                  </button>
                }
                error={errors.setupCost}
                onChange={handleSetupCostManualChange}
              />

              {showSetupBreakdown && (
                <div
                  id="setup-cost-breakdown"
                  className="drawer-enter md:col-span-2 border-t border-[var(--border)] pt-3.5 md:rounded-[16px] md:bg-[var(--bg-page)] md:border md:p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12.5px] md:text-[12px] font-semibold text-[var(--text)]">
                      Optional setup breakdown (auto-sums above)
                    </p>
                    <span className="text-[12px] md:text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                      Total: {formatINR(parseNonNegativeNumber(inputs.setupCost) || 0)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                    {SETUP_BREAKDOWN_FIELDS.map((item) => (
                      <div key={item.key} className="space-y-1">
                        <label
                          htmlFor={`setup-breakdown-${item.key}`}
                          className="block text-[11.5px] md:text-[11px] font-medium text-[var(--text-muted)]"
                        >
                          {item.label}
                        </label>
                        <div className="flex items-center h-11 md:h-9 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/20 focus-within:border-[var(--primary)]">
                          <span
                            aria-hidden="true"
                            className="pl-2.5 pr-1 text-[13px] md:text-[12px] font-medium text-[var(--text-muted)] select-none"
                          >
                            ₹
                          </span>
                          <input
                            id={`setup-breakdown-${item.key}`}
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={MAX_CURRENCY_INPUT}
                            value={setupBreakdown[item.key]}
                            placeholder={item.placeholder}
                            onChange={(e) =>
                              handleSetupBreakdownChange(item.key, e.target.value)
                            }
                            className="w-full h-full pr-2 bg-transparent text-base md:text-[13px] font-semibold text-[var(--text)] tabular-nums placeholder:font-normal placeholder:text-[var(--text-muted)]/60 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <CurrencyField
                id="available-cash"
                label="Total available move-in cash (₹)"
                value={inputs.availableCash}
                placeholder="e.g. 28000"
                helperText={divisor > 1 ? 'Your personal move-in cash' : undefined}
                error={errors.availableCash}
                onChange={(val) => updateField('availableCash', val)}
              />

              <div className="space-y-1.5">
                <div className="min-h-[24px] flex items-center justify-between gap-2">
                  <label
                    htmlFor="movein-date"
                    className="flex items-center gap-1.5 text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
                  >
                    <CalendarIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <span>Planned move-in date</span>
                  </label>
                  <span className="text-[12px] md:text-[11.5px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {formatReadableDate(inputs.moveInDate)}
                  </span>
                </div>
                <input
                  id="movein-date"
                  type="date"
                  value={inputs.moveInDate}
                  onChange={(e) => updateField('moveInDate', e.target.value)}
                  aria-describedby="movein-date-helper"
                  className="w-full min-w-0 max-w-full h-12 md:h-11 rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border)] px-3.5 text-base md:text-[15px] font-semibold text-[var(--text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-colors duration-150"
                />
                <p
                  id="movein-date-helper"
                  className="text-[12.5px] md:text-[12px] text-[var(--text-muted)]"
                >
                  Anchors your T-5 to Day-0 checklist dates
                </p>
              </div>
            </div>

            {/* Context Controls: Locality, Occupancy, Distance, Meals */}
            <div className="space-y-4 md:space-y-5 border-t border-[var(--border)] pt-4">
              {/* Locality / Micro-Market */}
              <div className="space-y-2">
                <span
                  id="locality-select-label"
                  className="block text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
                >
                  Locality / micro-market
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="locality-select-label"
                  aria-describedby="locality-band-helper"
                  className="flex overflow-x-auto gap-2 whitespace-nowrap no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible md:gap-2 lg:gap-1.5 md:pb-0"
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
                        className={`min-h-[44px] md:min-h-[36px] lg:min-h-[34px] shrink-0 rounded-full px-3.5 md:px-3 lg:px-2.5 py-1.5 text-[13px] md:text-[12.5px] lg:text-xs whitespace-nowrap border transition-all duration-150 active:scale-[0.98] cursor-pointer inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                          active
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                            : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                <p
                  id="locality-band-helper"
                  className="text-[12.5px] md:text-[12px] text-[var(--text-muted)] tabular-nums"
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

              {/* Occupancy / Group Size */}
              <div className="space-y-2.5 border-t border-[var(--border)] pt-4 md:border-t-0 md:pt-0">
                <span
                  id="occupancy-label"
                  className="flex items-center gap-1.5 text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
                >
                  <UsersIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span>Occupancy / group size</span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="occupancy-label"
                  className="grid grid-cols-4 gap-2 md:gap-2"
                >
                  {OCCUPANCY_OPTIONS.map((option) => {
                    const active = inputs.occupancy === option.value;
                    const shortMobileLabel =
                      option.value === 1 ? 'Solo' : String(option.value);
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={option.label}
                        onClick={() => handleOccupancyChange(option.value)}
                        className={`min-h-[44px] md:min-h-[38px] rounded-full px-2 sm:px-3 py-1.5 text-[13.5px] md:text-[13px] border transition-all duration-150 active:scale-[0.98] cursor-pointer flex items-center justify-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                          active
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                            : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span className="md:hidden">{shortMobileLabel}</span>
                        <span className="hidden md:inline">{option.label}</span>
                      </button>
                    );
                  })}
                </div>

                {inputs.occupancy > 1 && (
                  <div className="space-y-1.5 pt-1">
                    <span
                      id="quote-basis-label"
                      className="block text-[12.5px] md:text-[12px] font-semibold text-[var(--text)]"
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
                            className={`min-h-[44px] md:min-h-[36px] min-w-0 rounded-full px-2 sm:px-3 text-[12px] md:text-[12.5px] flex items-center justify-center text-center leading-tight transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                              active
                                ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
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

              {/* Distance to College / Office */}
              <div className="space-y-2 border-t border-[var(--border)] pt-4 md:border-t-0 md:pt-0">
                <span
                  id="distance-select-label"
                  className="block text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
                >
                  Distance to college / office
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="distance-select-label"
                  className="grid grid-cols-3 gap-2"
                >
                  {DISTANCE_OPTIONS.map((option) => {
                    const active = inputs.distanceBand === option.value;
                    const shortCost =
                      option.commuteCost === 0
                        ? '₹0'
                        : `₹${Math.round(option.commuteCost / 1000)}k`;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`${option.label} · ${option.sublabel}`}
                        onClick={() =>
                          updateField('distanceBand', option.value as DistanceBand)
                        }
                        className={`min-h-[50px] lg:min-h-[48px] rounded-2xl md:rounded-[16px] px-2 md:px-3 py-2 lg:py-1.5 border transition-all duration-150 active:scale-[0.98] cursor-pointer flex flex-col items-center justify-center text-center gap-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                          active
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span className="md:hidden text-[12px] font-semibold leading-tight">
                          {option.distanceHint} · {shortCost}
                        </span>
                        <span className="hidden md:block text-[12.5px] font-semibold leading-tight">
                          {option.label}
                        </span>
                        <span
                          className={`hidden md:block text-[11px] tabular-nums leading-tight ${
                            active ? 'opacity-75' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {option.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Meals Toggle */}
              <div className="space-y-2 border-t border-[var(--border)] pt-4 md:border-t-0 md:pt-0">
                <span
                  id="meals-option-label"
                  className="flex items-center gap-1.5 text-[14px] md:text-[13px] font-semibold text-[var(--text)]"
                >
                  <UtensilsIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span>Meals (optional)</span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="meals-option-label"
                  className="grid grid-cols-2 gap-2 md:gap-1.5 p-1 rounded-2xl md:rounded-full bg-[var(--bg-page)] border border-[var(--border)]"
                >
                  {(
                    [
                      {
                        value: 'included',
                        label: 'Included in rent',
                        sublabel:
                          includedExtraCost > 0
                            ? `+${formatINR(includedExtraCost)}/mo extra`
                            : '₹0/mo extra',
                      },
                      {
                        value: 'excluded',
                        label: 'Not included',
                        sublabel: `+${formatINR(excludedFoodCost)}/mo`,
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
                        className={`min-h-[44px] min-w-0 rounded-xl md:rounded-full px-2.5 md:px-3 py-1.5 flex flex-col items-center justify-center text-center transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                          active
                            ? 'bg-[var(--primary)] text-[var(--text-on-primary)] font-semibold'
                            : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
                        }`}
                      >
                        <span className="text-[13px] leading-tight">{option.label}</span>
                        <span
                          className={`text-[11px] tabular-nums leading-tight ${
                            active ? 'opacity-80' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          ({option.sublabel})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Meal Quality (Self-check) or Est Monthly Food */}
              {inputs.mealsOption === 'included' ? (
                <div className="border-t border-[var(--border)] pt-4 md:rounded-[18px] md:bg-[var(--bg-page)] md:border md:p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      id="meal-quality-label"
                      className="text-[13.5px] md:text-[12.5px] font-semibold text-[var(--text)]"
                    >
                      Meal Quality (Self-check)
                    </span>
                    <span className="rounded-full bg-[var(--bg-muted)] md:bg-[var(--bg-surface)] md:border md:border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                      Monthly burn only
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-labelledby="meal-quality-label"
                    className="grid grid-cols-2 gap-2.5 md:gap-1.5"
                  >
                    {MEAL_QUALITY_OPTIONS.map((option) => {
                      const active = inputs.mealQualityGrade === option.grade;
                      return (
                        <button
                          key={option.grade}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleMealQualitySelect(option.grade)}
                          className={`min-h-[48px] rounded-[12px] px-3 py-2 border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                            active
                              ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--text-on-primary)]'
                              : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block text-[12.5px] md:text-[12px] font-semibold leading-snug">
                              {option.pillLabel}
                            </span>
                            <span
                              className={`block text-[11px] leading-tight ${
                                active ? 'opacity-75' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              ({option.hint})
                            </span>
                          </span>
                          <span
                            className={`text-[12px] md:text-[11.5px] font-bold tabular-nums shrink-0 ${
                              active ? 'opacity-90' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {formatINR(option.suggestedCost)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {inputs.mealQualityGrade === 'D' && (
                    <p
                      role="status"
                      className="rounded-[12px] bg-[var(--pastel-butter-tint)] border border-[#FDE047] dark:border-[#FACC15]/40 px-3 py-2 text-[12.5px] md:text-[12px] font-medium text-[#422006] dark:text-[#FEF08A] flex items-center gap-2"
                    >
                      <WarningIcon className="w-4 h-4 shrink-0" />
                      <span>
                        Meals marked &apos;included&apos; may still require outside food.
                      </span>
                    </p>
                  )}

                  <div className="pt-1 md:rounded-[14px] md:bg-[var(--bg-surface)] md:border md:border-[var(--border)] md:px-3.5 md:py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <label
                        htmlFor="included-extra-food-cost"
                        className="text-[13.5px] md:text-[12.5px] font-semibold text-[var(--text)]"
                      >
                        Extra outside-food budget (₹/mo)
                      </label>
                      <span className="hidden md:inline rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                        Suggested · editable
                      </span>
                    </div>
                    <div className="flex items-center h-11 md:h-9 w-[132px] md:w-[124px] shrink-0 rounded-[12px] md:rounded-[10px] bg-[var(--bg-surface)] md:bg-[var(--bg-page)] border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/20 focus-within:border-[var(--primary)]">
                      <span
                        aria-hidden="true"
                        className="pl-2.5 pr-1 text-[14px] md:text-[13px] font-medium text-[var(--text-muted)] select-none"
                      >
                        ₹
                      </span>
                      <input
                        id="included-extra-food-cost"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_CURRENCY_INPUT}
                        value={inputs.includedExtraFoodCost}
                        onChange={(e) =>
                          updateField('includedExtraFoodCost', e.target.value)
                        }
                        placeholder="0"
                        className="w-full h-full pr-2.5 bg-transparent text-base md:text-[13.5px] font-semibold text-[var(--text)] tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>

                  <p className="hidden md:block text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                    Suggested estimate assumes ~₹125 per outside meal across 4 weeks
                    (e.g., B ≈ 2 meals/wk, C ≈ 4/wk, D ≈ 6+/wk). Edit freely — not a fixed
                    fee or verified PG rating.
                  </p>
                </div>
              ) : (
                <div className="border-t border-[var(--border)] pt-4 md:rounded-[14px] md:bg-[var(--bg-page)] md:border md:px-3.5 md:py-2.5 flex items-center justify-between gap-3">
                  <label
                    htmlFor="monthly-meal-cost"
                    className="text-[14px] md:text-[12.5px] font-semibold text-[var(--text)]"
                  >
                    Est. monthly food / mess
                  </label>
                  <div className="flex items-center h-11 md:h-9 w-[132px] md:w-[124px] shrink-0 rounded-[12px] md:rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/20 focus-within:border-[var(--primary)]">
                    <span
                      aria-hidden="true"
                      className="pl-2.5 pr-1 text-[14px] md:text-[13px] font-medium text-[var(--text-muted)] select-none"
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
                      className="w-full h-full pr-2.5 bg-transparent text-base md:text-[13.5px] font-semibold text-[var(--text)] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <p className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] pt-1">
              <InfoCircleIcon className="w-4 h-4 shrink-0" />
              <span>Include only the cash you can access by move-in day.</span>
            </p>

            <button
              type="submit"
              aria-label="Calculate True Move-In Cost"
              className="flex w-full min-h-[48px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[15px] md:text-[14px] px-6 py-3 items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="md:hidden">Calculate True Cost</span>
              <span className="hidden md:inline">Calculate True Move-In Cost</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 md:order-2 lg:sticky lg:top-20 self-start space-y-4">
          <LiveSummarySidebar inputs={inputs} showDetailedLedger compactDesktop>
            <div className="hidden lg:flex items-center justify-between gap-4 rounded-[22px] bg-[var(--bg-surface)] border border-[var(--border)] px-5 py-4 shadow-[var(--shadow-subtle)]">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12px] font-bold text-[var(--text)]">
                  Est. Monthly Burn
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] tabular-nums truncate">
                  {formatINR(personalRent)} rent + {formatINR(distanceOption.commuteCost)}{' '}
                  commute + {formatINR(mealCost)}{' '}
                  {inputs.mealsOption === 'included' ? 'extra food' : 'meals'}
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
