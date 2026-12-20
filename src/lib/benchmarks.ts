import { AccommodationType, CITY_NORMS, City, CityNormRange } from '../data/constants';
import { calculateDepositRatio } from './calculations';

export interface DepositBenchmarkResult {
  ratio: number;
  norm: CityNormRange;
  isAboveNorm: boolean;
  statusLabel: 'Above city norm' | 'Within typical range';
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
