import {
  AccommodationType,
  City,
  DEFAULT_BROKERAGE_FEE,
  DEFAULT_MOVE_IN_OFFSET_DAYS,
  DEFAULT_SETUP_COST,
  DEMO_SCENARIO_VALUES,
  MoveInputs,
  SurpriseCharge,
} from '../data/constants';
import { toLocalISODate } from './checklist';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Formats an amount in Indian Rupees with Indian digit grouping (lakhs/thousands).
 * Formula: rounded < 0 ? `-₹${enIN(|rounded|)}` : `₹${enIN(rounded)}`
 *
 * @param amount - Monetary amount in INR.
 * @returns Formatted INR currency string (e.g. '₹49,500' or '-₹2,500').
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount);
  if (rounded < 0) {
    return `-₹${inrFormatter.format(Math.abs(rounded))}`;
  }
  return `₹${inrFormatter.format(rounded)}`;
}

/**
 * Formats a deposit-to-rent ratio multiplier to one decimal place.
 * Formula: `${ratio.toFixed(1)}×` (or '0.0×' for invalid/negative inputs)
 *
 * @param ratio - Deposit-to-rent ratio.
 * @returns Multiplier string such as '3.0×'.
 */
export function formatMultiplier(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio < 0) return '0.0×';
  return `${ratio.toFixed(1)}×`;
}

/**
 * Creates the initial blank-rent MoveInputs state anchored 7 days from today.
 * Formula: moveInDate = today + DEFAULT_MOVE_IN_OFFSET_DAYS (7 days)
 *
 * @returns Initial MoveInputs object.
 */
export function createInitialInputs(): MoveInputs {
  const sevenDaysOut = new Date();
  sevenDaysOut.setDate(sevenDaysOut.getDate() + DEFAULT_MOVE_IN_OFFSET_DAYS);
  return {
    city: 'Kolkata',
    accommodationType: 'PG / Hostel',
    monthlyRent: '',
    depositAsked: '',
    brokerageFee: DEFAULT_BROKERAGE_FEE,
    setupCost: DEFAULT_SETUP_COST,
    availableCash: '',
    moveInDate: toLocalISODate(sevenDaysOut),
  };
}

/**
 * Creates the pre-filled Bengaluru PG sample scenario anchored 7 days from today.
 * Formula: returns DEMO_SCENARIO_VALUES with moveInDate = today + 7 days
 *
 * @returns Sample MoveInputs object for demo walkthroughs.
 */
export function createDemoScenarioInputs(): MoveInputs {
  const sevenDaysOut = new Date();
  sevenDaysOut.setDate(sevenDaysOut.getDate() + DEFAULT_MOVE_IN_OFFSET_DAYS);
  return {
    ...DEMO_SCENARIO_VALUES,
    moveInDate: toLocalISODate(sevenDaysOut),
  };
}

/**
 * Generates a polite, firm pre-signing question message from city, type, and surprise fees.
 * Formula: interpolates city, type label, and formatted surprise fee sum/labels into message template
 *
 * @param city - Selected Indian city.
 * @param accommodationType - Selected accommodation type.
 * @param charges - List of added signing-day surprise charges.
 * @returns Ready-to-send message string for broker/landlord confirmation.
 */
export function buildPreSigningScript(
  city: City,
  accommodationType: AccommodationType,
  charges: SurpriseCharge[]
): string {
  const totalSurprise = charges.reduce((sum, c) => sum + c.amount, 0);
  const typeLabel = accommodationType === 'PG / Hostel' ? 'PG' : 'shared flat';

  if (charges.length === 0) {
    return `Hi, before I transfer the token for the ${city} ${typeLabel}, could you please confirm the exact deposit refund timeline and confirm in writing that there are no additional move-in or maintenance charges? I want to finalize my full move-in budget cleanly today.`;
  }

  const chargePhrase =
    charges.length === 1
      ? `${formatINR(charges[0].amount)} ${charges[0].label}`
      : `${formatINR(totalSurprise)} (${charges.map((c) => c.label).join(' + ')})`;

  return `Hi, before I transfer the token for the ${city} ${typeLabel}, could you please confirm in writing that the newly mentioned ${chargePhrase} is mandatory and clarify the exact deposit refund timeline? I want to finalize my full move-in budget cleanly today.`;
}
