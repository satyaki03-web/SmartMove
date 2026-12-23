import {
  AccommodationType,
  CITY_LOCALITIES,
  CITY_NORMS,
  City,
  CityNormRange,
  DISTANCE_OPTIONS,
  DistanceBand,
  DistanceOption,
  HEALTHY_RESERVE_THRESHOLD,
  LocalityOption,
  MAX_CURRENCY_INPUT,
  MealsOption,
} from '../data/constants';
import { calculateDepositRatio, parseNonNegativeNumber } from './calculations';
import { formatINR, formatMultiplier } from './formatters';

export interface DepositBenchmarkResult {
  ratio: number;
  norm: CityNormRange;
  isAboveNorm: boolean;
  statusLabel: 'Above city norm' | 'Within typical range';
}

export type LocalityRentStatus = 'below' | 'within' | 'upper' | 'above';

export interface LocalityRentEvaluation {
  localityOption: LocalityOption;
  range: { min: number; max: number };
  status: LocalityRentStatus;
  badgeLabel: string;
  summaryText: string;
}

export type QuoteGradeLetter = 'A' | 'B' | 'C';

export interface QuoteGradeResult {
  grade: QuoteGradeLetter;
  title: string;
  explanation: string;
}

/**
 * Retrieves the sample deposit norm range for a given city and accommodation type.
 * Formula: lookup CITY_NORMS[city][accommodationType]
 *
 * @param city - Selected Indian city.
 * @param accommodationType - Selected accommodation type ('PG / Hostel' or 'Shared Flat').
 * @returns Norm range object containing min, max, and label.
 */
export function getCityNorm(
  city: City,
  accommodationType: AccommodationType
): CityNormRange {
  return CITY_NORMS[city][accommodationType];
}

/**
 * Evaluates whether the asked security deposit exceeds the city norm ceiling.
 * Formula: isAboveNorm = (deposit / rent) > CITY_NORMS[city][type].max
 *
 * @param city - Selected Indian city.
 * @param accommodationType - Selected accommodation type.
 * @param deposit - Security deposit asked in INR.
 * @param rent - Monthly rent in INR.
 * @returns Benchmark evaluation including ratio, norm range, flag boolean, and status label.
 */
export function evaluateDepositBenchmark(
  city: City,
  accommodationType: AccommodationType,
  deposit: number,
  rent: number
): DepositBenchmarkResult {
  const ratio = calculateDepositRatio(deposit, rent);
  const norm = getCityNorm(city, accommodationType);
  const isAboveNorm = ratio > norm.max;
  return {
    ratio,
    norm,
    isAboveNorm,
    statusLabel: isAboveNorm ? 'Above city norm' : 'Within typical range',
  };
}

/**
 * Returns the locality presets configured for a given city.
 *
 * @param city - Selected Indian city.
 * @returns Array of LocalityOption records for the city.
 */
export function getCityLocalities(city: City): LocalityOption[] {
  return CITY_LOCALITIES[city];
}

/**
 * Resolves a LocalityOption for a city and locality label, falling back to the city's default zone.
 *
 * @param city - Selected Indian city.
 * @param locality - Locality label string.
 * @returns Matching LocalityOption or first locality for the city.
 */
export function getLocalityOption(city: City, locality: string): LocalityOption {
  const options = CITY_LOCALITIES[city];
  return options.find((item) => item.label === locality) ?? options[0];
}

/**
 * Resolves the distance & monthly commute cost configuration for a distance band.
 *
 * @param distanceBand - Selected distance category ('walking' | 'nearby' | 'farther').
 * @returns DistanceOption with label and estimated monthly commute cost.
 */
export function getDistanceOption(distanceBand: DistanceBand): DistanceOption {
  return (
    DISTANCE_OPTIONS.find((item) => item.value === distanceBand) ?? DISTANCE_OPTIONS[1]
  );
}

/**
 * Extracts non-negative monthly meal cost when meals are not included in rent.
 * Formula: mealsOption === 'excluded' ? max(0, parseNonNegativeNumber(monthlyMealCost) || 0) : 0
 *
 * @param mealsOption - Whether meals are included in rent or excluded.
 * @param monthlyMealCost - Raw numeric string for estimated monthly food/mess cost.
 * @returns Monthly meal cost in INR.
 */
export function getMonthlyMealCost(
  mealsOption: MealsOption,
  monthlyMealCost: string
): number {
  if (mealsOption === 'included') return 0;
  return Math.min(
    MAX_CURRENCY_INPUT,
    Math.max(0, parseNonNegativeNumber(monthlyMealCost) || 0)
  );
}

/**
 * Evaluates a user's per-person monthly rent against the selected locality's illustrative range.
 *
 * @param city - Selected Indian city.
 * @param locality - Selected locality label.
 * @param accommodationType - Selected accommodation type.
 * @param perPersonRent - User's monthly rent share in INR.
 * @returns Evaluation with status, badge label, range, and explanatory sentence.
 */
export function evaluateLocalityRent(
  city: City,
  locality: string,
  accommodationType: AccommodationType,
  perPersonRent: number
): LocalityRentEvaluation {
  const localityOption = getLocalityOption(city, locality);
  const range = localityOption.rentRanges[accommodationType];
  const areaLabel =
    localityOption.label === 'Other Area' ? city : localityOption.shortName;
  const typeNoun = accommodationType === 'PG / Hostel' ? 'PGs' : 'shared flat shares';
  const rangeText = `${formatINR(range.min)}–${formatINR(range.max)}`;

  if (perPersonRent <= 0) {
    return {
      localityOption,
      range,
      status: 'within',
      badgeLabel: 'Illustrative band',
      summaryText: `Typical ${areaLabel} ${typeNoun}: ${rangeText}/mo.`,
    };
  }

  if (perPersonRent > range.max) {
    return {
      localityOption,
      range,
      status: 'above',
      badgeLabel: 'Above locality range',
      summaryText: `Quoted ${formatINR(perPersonRent)} is above typical ${areaLabel} ${typeNoun} (${rangeText}).`,
    };
  }

  if (perPersonRent >= range.min + (range.max - range.min) * 0.75) {
    return {
      localityOption,
      range,
      status: 'upper',
      badgeLabel: 'Upper end',
      summaryText: `Quoted ${formatINR(perPersonRent)} is at the upper end of typical ${areaLabel} ${typeNoun} (${rangeText}).`,
    };
  }

  if (perPersonRent < range.min) {
    return {
      localityOption,
      range,
      status: 'below',
      badgeLabel: 'Below typical',
      summaryText: `Quoted ${formatINR(perPersonRent)} is below typical ${areaLabel} ${typeNoun} (${rangeText})—verify room and utility inclusions.`,
    };
  }

  return {
    localityOption,
    range,
    status: 'within',
    badgeLabel: 'Within locality range',
    summaryText: `Within typical ${areaLabel} ${typeNoun} range (${rangeText}).`,
  };
}

/**
 * Evaluates a live deterministic SmartMove Quote Grade (A / B / C) from deposit, reserve, and locality rent.
 *
 * @param params - City, accommodation type, deposit benchmark, Week-1 reserve, per-person rent, and locality rent evaluation.
 * @returns QuoteGradeResult with grade letter, status title, and trigger-specific explanation.
 */
export function evaluateQuoteGrade({
  city,
  accommodationType,
  depositBenchmark,
  week1Reserve,
  perPersonRent,
  localityRent,
}: {
  city: City;
  accommodationType: AccommodationType;
  depositBenchmark: DepositBenchmarkResult;
  week1Reserve: number;
  perPersonRent: number;
  localityRent: LocalityRentEvaluation;
}): QuoteGradeResult {
  const { ratio, norm, isAboveNorm } = depositBenchmark;
  const isOtherArea = localityRent.localityOption.label === 'Other Area';
  const rentExceedsLocalityBand = !isOtherArea && perPersonRent > localityRent.range.max;

  if (week1Reserve <= 0 || (isAboveNorm && week1Reserve < HEALTHY_RESERVE_THRESHOLD)) {
    let explanation: string;
    if (isAboveNorm && week1Reserve <= 0) {
      explanation = `${formatMultiplier(ratio)} deposit exceeds ${city} ${accommodationType} norm and leaves ${week1Reserve === 0 ? '₹0' : formatINR(week1Reserve)} Week-1 reserve — pause token and negotiate before paying.`;
    } else if (isAboveNorm) {
      explanation = `${formatMultiplier(ratio)} deposit exceeds ${city} ${accommodationType} norm and leaves a tight ${formatINR(week1Reserve)} Week-1 reserve — negotiate before paying a token.`;
    } else {
      explanation = `Day-0 upfront costs leave ${week1Reserve === 0 ? '₹0' : formatINR(week1Reserve)} Week-1 cash reserve — pause token and lower upfront cash before paying.`;
    }

    return {
      grade: 'C',
      title: 'High Risk — Pause Token',
      explanation,
    };
  }

  if (
    !isAboveNorm &&
    week1Reserve >= HEALTHY_RESERVE_THRESHOLD &&
    !rentExceedsLocalityBand
  ) {
    const areaText = isOtherArea
      ? `${city} norms`
      : `${localityRent.localityOption.shortName} range`;
    return {
      grade: 'A',
      title: 'Safe to Proceed',
      explanation: `${formatMultiplier(ratio)} deposit is within ${city} norm, rent fits ${areaText}, and your ${formatINR(week1Reserve)} Week-1 reserve is healthy.`,
    };
  }

  let explanation: string;
  if (isAboveNorm) {
    explanation = `${formatMultiplier(ratio)} deposit exceeds ${city} ${accommodationType} norm (${norm.label}), even with a ${formatINR(week1Reserve)} Week-1 reserve — ask for a deposit cap in writing.`;
  } else if (week1Reserve < HEALTHY_RESERVE_THRESHOLD) {
    explanation = `Deposit fits ${city} norm, but your ${formatINR(week1Reserve)} Week-1 reserve is tight (under ₹4,000) — confirm zero hidden fees before paying.`;
  } else {
    explanation = `Quoted ${formatINR(perPersonRent)} rent sits above typical ${localityRent.localityOption.shortName} rates (${formatINR(localityRent.range.min)}–${formatINR(localityRent.range.max)}) — verify utility and meal inclusions first.`;
  }

  return {
    grade: 'B',
    title: 'Verify First',
    explanation,
  };
}
