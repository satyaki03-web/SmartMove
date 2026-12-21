export type City = 'Kolkata' | 'Bengaluru' | 'Pune' | 'Mumbai' | 'Delhi NCR';

export type AccommodationType = 'PG / Hostel' | 'Shared Flat';

export type ScreenStep = 1 | 2 | 3 | 4 | 5;

export type ChargeRefundability = 'Non-Refundable' | 'Refundable';

export interface MoveInputs {
  city: City;
  accommodationType: AccommodationType;
  monthlyRent: string;
  depositAsked: string;
  brokerageFee: string;
  setupCost: string;
  availableCash: string;
  moveInDate: string;
}

export interface SurpriseCharge {
  id: string;
  label: string;
  amount: number;
  refundability: ChargeRefundability;
}

export interface ChecklistItemDef {
  id: string;
  dayOffset: number;
  offsetLabel: string;
  category: 'Critical' | 'Financial' | 'Proof' | 'Receipt';
  title: string;
  description: string;
}

export interface CityNormRange {
  min: number;
  max: number;
  label: string;
}

export const HEALTHY_RESERVE_THRESHOLD = 4000;
export const BROADBAND_LEAD_DAYS = -5;
export const LOCKIN_CHECK_LEAD_DAYS = -3;
export const HIDDEN_FEES_CHECK_LEAD_DAYS = -2;
export const DEFAULT_MOVE_IN_OFFSET_DAYS = 7;
export const DEFAULT_SETUP_COST = '3000';
export const DEFAULT_BROKERAGE_FEE = '0';

export const RECOVERY_WAIVE_RATE = 0.5;
export const RECOVERY_SPLIT_RATE = 0.5;
export const RECOVERY_DEFER_SETUP_CAP = 1500;

export const MAX_CURRENCY_INPUT = 100000000;
export const MAX_LABEL_LENGTH = 60;

export const DEMO_SCENARIO_VALUES = {
  city: 'Bengaluru' as City,
  accommodationType: 'PG / Hostel' as AccommodationType,
  monthlyRent: '11000',
  depositAsked: '33000',
  brokerageFee: '5500',
  setupCost: '3500',
  availableCash: '55000',
};

export const CITIES: City[] = ['Kolkata', 'Bengaluru', 'Pune', 'Mumbai', 'Delhi NCR'];

export const CITY_NORMS: Record<City, Record<AccommodationType, CityNormRange>> = {
  Kolkata: {
    'PG / Hostel': { min: 1, max: 2, label: '1–2 mo' },
    'Shared Flat': { min: 2, max: 3, label: '2–3 mo' },
  },
  Bengaluru: {
    'PG / Hostel': { min: 1, max: 2, label: '1–2 mo' },
    'Shared Flat': { min: 4, max: 6, label: '4–6 mo' },
  },
  Pune: {
    'PG / Hostel': { min: 1, max: 2, label: '1–2 mo' },
    'Shared Flat': { min: 2, max: 3, label: '2–3 mo' },
  },
  Mumbai: {
    'PG / Hostel': { min: 2, max: 3, label: '2–3 mo' },
    'Shared Flat': { min: 3, max: 6, label: '3–6 mo' },
  },
  'Delhi NCR': {
    'PG / Hostel': { min: 1, max: 2, label: '1–2 mo' },
    'Shared Flat': { min: 2, max: 3, label: '2–3 mo' },
  },
};

export const SURPRISE_PRESETS: Array<{
  label: string;
  amount: number;
  refundability: ChargeRefundability;
}> = [
  { label: 'Painting & Room Prep Fee', amount: 3000, refundability: 'Non-Refundable' },
  { label: 'Society Move-In / Gate Fee', amount: 2500, refundability: 'Non-Refundable' },
  { label: 'Agreement & KYC Processing', amount: 1500, refundability: 'Non-Refundable' },
  {
    label: 'Mandatory Mattress / Setup',
    amount: 2000,
    refundability: 'Non-Refundable',
  },
];

export const STEP_META: Array<{ step: ScreenStep; label: string; mobileLabel: string }> =
  [
    { step: 1, label: '1. Inputs', mobileLabel: 'Inputs' },
    { step: 2, label: '2. True Cost', mobileLabel: 'Cost' },
    { step: 3, label: '3. Day-0 Plan', mobileLabel: 'Plan' },
    { step: 4, label: '4. Surprise Fee', mobileLabel: 'Fees' },
    { step: 5, label: '5. Recovery', mobileLabel: 'Recover' },
  ];

export const WEEK2_OPTIONAL_ITEMS: Array<{ title: string; description: string }> = [
  {
    title: 'Address Updates & Admin',
    description:
      'Update Aadhaar, bank, employer HR, and food/parcel delivery addresses after settling in.',
  },
  {
    title: 'Optional Room Purchases',
    description:
      'Buy extra storage racks, curtains, desk lamps, or kitchen upgrades once Week-1 cash clears.',
  },
];

export const DAY0_CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'broadband',
    dayOffset: BROADBAND_LEAD_DAYS,
    offsetLabel: 'T-5 Days',
    category: 'Critical',
    title: 'Pre-book Broadband / Fiber Wi-Fi',
    description: 'Avoid a 3–5 day connectivity blackout on arrival.',
  },
  {
    id: 'lockin-refund',
    dayOffset: LOCKIN_CHECK_LEAD_DAYS,
    offsetLabel: 'T-3 Days',
    category: 'Financial',
    title: 'Verify Lock-In, Notice Period & Refund Timeline',
    description: 'Get deposit deduction rules on WhatsApp/email before paying the token.',
  },
  {
    id: 'zero-hidden',
    dayOffset: HIDDEN_FEES_CHECK_LEAD_DAYS,
    offsetLabel: 'T-2 Days',
    category: 'Financial',
    title: 'Confirm Zero Hidden Charges',
    description:
      'Ask explicitly about painting, maintenance, key, or society move-in fees.',
  },
  {
    id: 'meter-photos',
    dayOffset: 0,
    offsetLabel: 'Day 0',
    category: 'Proof',
    title: 'Capture Timestamped Electricity & Water Meter Photos',
    description: 'Prevents inflated first-month utility bills.',
  },
  {
    id: 'walkthrough-video',
    dayOffset: 0,
    offsetLabel: 'Day 0',
    category: 'Proof',
    title: 'Record a 60-Second Room Walkthrough Video',
    description: 'Document existing wall marks, AC, geyser, and furniture wear.',
  },
  {
    id: 'written-receipt',
    dayOffset: 0,
    offsetLabel: 'Day 0',
    category: 'Receipt',
    title: 'Collect Written Payment Receipt',
    description:
      'Ensure UPI/bank transfer memo clearly mentions "Refundable Security Deposit".',
  },
];

export const PROTOTYPE_SCOPE_INCLUDED = [
  'Upfront fee breakdown (rent, deposit, brokerage & shifting costs)',
  'City deposit benchmarking across Kolkata, Bengaluru, Pune, Mumbai & Delhi NCR',
  'Date-based Day-0 checklist anchored to your planned move-in date',
  'Signing-day surprise-fee stress test & interactive budget recovery simulator',
];

export const PROTOTYPE_SCOPE_OUT_OF_SCOPE = [
  'PDF lease OCR scanner',
  'Direct broadband / mover booking',
  'Roommate expense splitting',
];
