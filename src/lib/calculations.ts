import {
  HEALTHY_RESERVE_THRESHOLD,
  MAX_CURRENCY_INPUT,
  MoveInputs,
  RECOVERY_DEFER_SETUP_CAP,
  RECOVERY_SPLIT_RATE,
  RECOVERY_WAIVE_RATE,
  SurpriseCharge,
} from '../data/constants';

export interface FormValidationErrors {
  monthlyRent?: string;
  depositAsked?: string;
  brokerageFee?: string;
  setupCost?: string;
  availableCash?: string;
}

export type ReserveTone = 'healthy' | 'tight' | 'shortfall';

export interface RecoverySimulationResult {
  originalTotal: number;
  surpriseTotal: number;
  updatedTotal: number;
  originalReserve: number;
  baseNewReserve: number;
  lever1Gain: number;
  lever2Gain: number;
  lever3Gain: number;
  totalRecovered: number;
  simulatedReserve: number;
}

/**
 * Parses a numeric input string into a finite number, returning 0 for blank input.
 * Formula: trim(value) === '' ? 0 : (Number.isFinite(Number(value)) ? Number(value) : NaN)
 *
 * @param value - Raw string value from a numeric input control.
 * @returns Parsed number, 0 if empty, or NaN if non-numeric.
 */
export function parseNonNegativeNumber(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  const cleaned = trimmed.replace(/,/g, '');
  if (!cleaned) return NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Validates Screen 1 move-in input fields using the application's validation rules.
 * Formula: flags monthlyRent <= 0, availableCash <= 0, or any negative cost field.
 *
 * @param inputs - Move-in form values as strings.
 * @returns Map of field names to inline error messages (empty object when valid).
 */
export function validateMoveInputs(inputs: MoveInputs): FormValidationErrors {
  const nextErrors: FormValidationErrors = {};

  const rent = parseNonNegativeNumber(inputs.monthlyRent);
  if (!inputs.monthlyRent.trim() || !Number.isFinite(rent) || rent <= 0) {
    nextErrors.monthlyRent = 'Enter a monthly rent greater than ₹0 to calculate.';
  } else if (rent > MAX_CURRENCY_INPUT) {
    nextErrors.monthlyRent = 'Monthly rent cannot exceed ₹10,00,00,000.';
  }

  const deposit = parseNonNegativeNumber(inputs.depositAsked);
  if (!Number.isFinite(deposit) || deposit < 0) {
    nextErrors.depositAsked = 'Security deposit cannot be negative.';
  } else if (deposit > MAX_CURRENCY_INPUT) {
    nextErrors.depositAsked = 'Security deposit cannot exceed ₹10,00,00,000.';
  }

  const brokerage = parseNonNegativeNumber(inputs.brokerageFee);
  if (!Number.isFinite(brokerage) || brokerage < 0) {
    nextErrors.brokerageFee = 'Brokerage fee cannot be negative.';
  } else if (brokerage > MAX_CURRENCY_INPUT) {
    nextErrors.brokerageFee = 'Brokerage fee cannot exceed ₹10,00,00,000.';
  }

  const setup = parseNonNegativeNumber(inputs.setupCost);
  if (!Number.isFinite(setup) || setup < 0) {
    nextErrors.setupCost = 'Setup & shifting cost cannot be negative.';
  } else if (setup > MAX_CURRENCY_INPUT) {
    nextErrors.setupCost = 'Setup & shifting cost cannot exceed ₹10,00,00,000.';
  }

  const cash = parseNonNegativeNumber(inputs.availableCash);
  if (!inputs.availableCash.trim() || !Number.isFinite(cash) || cash <= 0) {
    nextErrors.availableCash =
      'Enter your total available move-in cash (greater than ₹0).';
  } else if (cash > MAX_CURRENCY_INPUT) {
    nextErrors.availableCash = 'Available move-in cash cannot exceed ₹10,00,00,000.';
  }

  return nextErrors;
}

/**
 * Extracts clamped non-negative numeric values from MoveInputs.
 * Formula: max(0, parseNonNegativeNumber(field) || 0) for each numeric field.
 *
 * @param inputs - Raw MoveInputs form state.
 * @returns Object containing numeric rent, deposit, brokerage, setup, and availableCash.
 */
export function extractNumericMoveValues(inputs: MoveInputs) {
  const rent = Math.max(0, parseNonNegativeNumber(inputs.monthlyRent) || 0);
  const deposit = Math.max(0, parseNonNegativeNumber(inputs.depositAsked) || 0);
  const brokerage = Math.max(0, parseNonNegativeNumber(inputs.brokerageFee) || 0);
  const setup = Math.max(0, parseNonNegativeNumber(inputs.setupCost) || 0);
  const availableCash = Math.max(0, parseNonNegativeNumber(inputs.availableCash) || 0);
  return { rent, deposit, brokerage, setup, availableCash };
}

/**
 * Computes the active cost-splitting divisor for shared occupancy quotes.
 * Formula: occupancy > 1 && quoteBasis === 'total' ? occupancy : 1
 *
 * @param inputs - Occupancy count and quote basis selection.
 * @returns Integer divisor between 1 and 4.
 */
export function getShareDivisor(
  inputs: Pick<MoveInputs, 'occupancy' | 'quoteBasis'>
): number {
  return inputs.occupancy > 1 && inputs.quoteBasis === 'total' ? inputs.occupancy : 1;
}

/**
 * Divides a quoted amount by the occupancy share divisor, rounded to nearest rupee.
 * Formula: divisor > 1 ? Math.round(amount / divisor) : amount
 *
 * @param amount - Full quoted amount in INR.
 * @param divisor - Number of people splitting the quote.
 * @returns Personal share amount in INR.
 */
export function divideByShare(amount: number, divisor: number): number {
  return divisor > 1 ? Math.round(amount / divisor) : amount;
}

/**
 * Extracts personal-share move-in values while keeping availableCash strictly personal.
 * Formula: divides rent, deposit, brokerage, and setup by getShareDivisor(inputs).
 *
 * @param inputs - Raw MoveInputs form state.
 * @returns Personal-share and full-quote numeric values plus active divisor.
 */
export function extractPersonalMoveValues(inputs: MoveInputs) {
  const { rent, deposit, brokerage, setup, availableCash } =
    extractNumericMoveValues(inputs);
  const divisor = getShareDivisor(inputs);
  return {
    divisor,
    rent: divideByShare(rent, divisor),
    deposit: divideByShare(deposit, divisor),
    brokerage: divideByShare(brokerage, divisor),
    setup: divideByShare(setup, divisor),
    availableCash,
    fullRent: rent,
    fullDeposit: deposit,
    fullBrokerage: brokerage,
    fullSetup: setup,
  };
}

/**
 * Calculates the full unsplit quoted Day-0 cash required including optional surprise charges.
 * Formula: fullUpfront = deposit + rent + brokerage + setup + sum(surpriseCharges)
 *
 * @param inputs - Move-in form values.
 * @param surpriseCharges - Optional list of signing-day surprise charges.
 * @returns Full quoted upfront cash in INR.
 */
export function calculateFullQuoteUpfrontCash(
  inputs: MoveInputs,
  surpriseCharges: SurpriseCharge[] = []
): number {
  const { rent, deposit, brokerage, setup } = extractNumericMoveValues(inputs);
  const surpriseTotal = surpriseCharges.reduce((sum, c) => sum + c.amount, 0);
  return rent + deposit + brokerage + setup + surpriseTotal;
}

/**
 * Calculates personal Day-0 upfront cash required including optional surprise charges.
 * Formula: totalUpfront = (rent + deposit + brokerage + setup + surprise) split by divisor
 *
 * @param inputs - Move-in form values.
 * @param surpriseCharges - Optional list of signing-day surprise charges.
 * @returns Personal Day-0 upfront cash in INR.
 */
export function calculateTotalUpfrontCash(
  inputs: MoveInputs,
  surpriseCharges: SurpriseCharge[] = []
): number {
  const { divisor, rent, deposit, brokerage, setup } = extractPersonalMoveValues(inputs);
  const fullSurpriseTotal = surpriseCharges.reduce((sum, c) => sum + c.amount, 0);
  const personalSurpriseTotal = divideByShare(fullSurpriseTotal, divisor);
  return rent + deposit + brokerage + setup + personalSurpriseTotal;
}

/**
 * Calculates remaining Week-1 cash reserve after upfront and surprise charges.
 * Formula: week1Reserve = availableCash - totalUpfront
 *
 * @param availableCash - Total cash available in INR.
 * @param totalOutlay - Combined Day-0 upfront cash and surprise fees in INR.
 * @returns Remaining reserve (negative indicates a shortfall).
 */
export function calculateWeek1Reserve(
  availableCash: number,
  totalOutlay: number
): number {
  return availableCash - totalOutlay;
}

/**
 * Calculates the deposit-to-rent multiplier ratio.
 * Formula: ratio = rent > 0 ? deposit / rent : 0
 *
 * @param deposit - Security deposit asked in INR.
 * @param rent - Monthly rent in INR.
 * @returns Deposit ratio in months of rent.
 */
export function calculateDepositRatio(deposit: number, rent: number): number {
  return rent > 0 ? deposit / rent : 0;
}

/**
 * Classifies the Week-1 reserve into healthy, tight, or shortfall tone.
 * Formula: reserve < 0 ? 'shortfall' : reserve < 4000 ? 'tight' : 'healthy'
 *
 * @param reserve - Remaining Week-1 cash reserve in INR.
 * @returns ReserveTone status string.
 */
export function evaluateReserveTone(reserve: number): ReserveTone {
  if (reserve < 0) return 'shortfall';
  if (reserve < HEALTHY_RESERVE_THRESHOLD) return 'tight';
  return 'healthy';
}

/**
 * Calculates the absolute shortfall amount when reserve is negative.
 * Formula: shortfall = reserve < 0 ? Math.abs(reserve) : 0
 *
 * @param reserve - Remaining Week-1 cash reserve in INR.
 * @returns Positive shortfall amount in INR, or 0 if reserve is non-negative.
 */
export function calculateShortfallAmount(reserve: number): number {
  return reserve < 0 ? Math.abs(reserve) : 0;
}

/**
 * Computes Before/After recovery metrics and interactive lever gains.
 * Formula: simulatedReserve = (availableCash - (originalTotal + surpriseTotal)) + sum(enabledLevers)
 *
 * @param inputs - Move-in form values.
 * @param surpriseCharges - Added signing-day surprise charges.
 * @param options - Active state of the three recovery simulator levers.
 * @returns Complete recovery breakdown and simulated Week-1 reserve.
 */
export function calculateRecoverySimulation(
  inputs: MoveInputs,
  surpriseCharges: SurpriseCharge[],
  options: {
    waiveHalfSurprise: boolean;
    splitIntoMonth2: boolean;
    deferSetup: boolean;
  }
): RecoverySimulationResult {
  const { divisor, rent, deposit, brokerage, setup, availableCash } =
    extractPersonalMoveValues(inputs);

  const originalTotal = rent + deposit + brokerage + setup;
  const fullSurpriseTotal = surpriseCharges.reduce((sum, c) => sum + c.amount, 0);
  const surpriseTotal = divideByShare(fullSurpriseTotal, divisor);
  const updatedTotal = originalTotal + surpriseTotal;

  const originalReserve = availableCash - originalTotal;
  const baseNewReserve = availableCash - updatedTotal;

  const lever1Gain = Math.round(surpriseTotal * RECOVERY_WAIVE_RATE);
  const lever2Gain =
    brokerage > 0
      ? Math.round(brokerage * RECOVERY_SPLIT_RATE)
      : Math.max(0, surpriseTotal - lever1Gain);
  const lever3Gain = Math.min(RECOVERY_DEFER_SETUP_CAP, Math.max(0, setup));

  const totalRecovered =
    (options.waiveHalfSurprise ? lever1Gain : 0) +
    (options.splitIntoMonth2 ? lever2Gain : 0) +
    (options.deferSetup ? lever3Gain : 0);

  const simulatedReserve = baseNewReserve + totalRecovered;

  return {
    originalTotal,
    surpriseTotal,
    updatedTotal,
    originalReserve,
    baseNewReserve,
    lever1Gain,
    lever2Gain,
    lever3Gain,
    totalRecovered,
    simulatedReserve,
  };
}
