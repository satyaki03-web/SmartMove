export type City = 'Kolkata' | 'Bengaluru' | 'Pune' | 'Mumbai' | 'Delhi NCR';

export type AccommodationType = 'PG / Hostel' | 'Shared Flat';

export type OccupancyCount = 1 | 2 | 3 | 4;

export type QuoteBasis = 'individual' | 'total';

export type DistanceBand = 'walking' | 'nearby' | 'farther';

export type MealsOption = 'included' | 'excluded';

export type ScreenStep = 1 | 2 | 3 | 4 | 5;

export type ChargeRefundability = 'Non-Refundable' | 'Refundable';

export interface MoveInputs {
  city: City;
  locality: string;
  distanceBand: DistanceBand;
  mealsOption: MealsOption;
  monthlyMealCost: string;
  accommodationType: AccommodationType;
  occupancy: OccupancyCount;
  quoteBasis: QuoteBasis;
  monthlyRent: string;
  depositAsked: string;
  brokerageFee: string;
  setupCost: string;
  availableCash: string;
  moveInDate: string;
}

export interface LocalityOption {
  label: string;
  shortName: string;
  defaultDistance: DistanceBand;
  rentRanges: Record<AccommodationType, { min: number; max: number }>;
}

export interface DistanceOption {
  value: DistanceBand;
  label: string;
  sublabel: string;
  commuteCost: number;
  distanceHint: string;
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
export const DEFAULT_MONTHLY_MEAL_COST = '3000';

export const RECOVERY_WAIVE_RATE = 0.5;
export const RECOVERY_SPLIT_RATE = 0.5;
export const RECOVERY_DEFER_SETUP_CAP = 1500;

export const MAX_CURRENCY_INPUT = 100000000;
export const MAX_LABEL_LENGTH = 60;

export const OCCUPANCY_OPTIONS: Array<{ value: OccupancyCount; label: string }> = [
  { value: 1, label: 'Solo (1)' },
  { value: 2, label: '2 People' },
  { value: 3, label: '3 People' },
  { value: 4, label: '4 People' },
];

export const DISTANCE_OPTIONS: DistanceOption[] = [
  {
    value: 'walking',
    label: 'Walking (0–1 km)',
    sublabel: '₹0/mo commute',
    commuteCost: 0,
    distanceHint: '0–1 km',
  },
  {
    value: 'nearby',
    label: 'Nearby (2–4 km)',
    sublabel: '₹1,000/mo est.',
    commuteCost: 1000,
    distanceHint: '2–4 km',
  },
  {
    value: 'farther',
    label: 'Farther (4+ km)',
    sublabel: '₹2,000/mo est.',
    commuteCost: 2000,
    distanceHint: '4+ km',
  },
];

export const CITY_LOCALITIES: Record<City, LocalityOption[]> = {
  Kolkata: [
    {
      label: 'Sector V (IT/College Hub)',
      shortName: 'Sector V',
      defaultDistance: 'walking',
      rentRanges: {
        'PG / Hostel': { min: 6000, max: 9500 },
        'Shared Flat': { min: 8000, max: 14000 },
      },
    },
    {
      label: 'Karunamoyee / Sec II',
      shortName: 'Karunamoyee',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6000, max: 8000 },
        'Shared Flat': { min: 7500, max: 12000 },
      },
    },
    {
      label: 'Kestopur / New Town',
      shortName: 'Kestopur',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 3500, max: 7000 },
        'Shared Flat': { min: 5000, max: 9500 },
      },
    },
    {
      label: 'Other Area',
      shortName: 'Other Area',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 5000, max: 9000 },
        'Shared Flat': { min: 7000, max: 13000 },
      },
    },
  ],
  Bengaluru: [
    {
      label: 'Koramangala / Indiranagar',
      shortName: 'Koramangala / Indiranagar',
      defaultDistance: 'walking',
      rentRanges: {
        'PG / Hostel': { min: 10000, max: 16000 },
        'Shared Flat': { min: 14000, max: 24000 },
      },
    },
    {
      label: 'BTM / HSR Layout',
      shortName: 'BTM / HSR Layout',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 8000, max: 13000 },
        'Shared Flat': { min: 11000, max: 19000 },
      },
    },
    {
      label: 'Electronic City / Whitefield',
      shortName: 'Electronic City / Whitefield',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6500, max: 11500 },
        'Shared Flat': { min: 9000, max: 16000 },
      },
    },
    {
      label: 'Other Area',
      shortName: 'Other Area',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 7500, max: 13000 },
        'Shared Flat': { min: 10000, max: 18000 },
      },
    },
  ],
  Pune: [
    {
      label: 'Hinjewadi / Viman Nagar',
      shortName: 'Hinjewadi / Viman Nagar',
      defaultDistance: 'walking',
      rentRanges: {
        'PG / Hostel': { min: 7500, max: 12500 },
        'Shared Flat': { min: 10000, max: 17000 },
      },
    },
    {
      label: 'Wakad / Kharadi',
      shortName: 'Wakad / Kharadi',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6500, max: 11000 },
        'Shared Flat': { min: 8500, max: 15000 },
      },
    },
    {
      label: 'Kothrud / Camp',
      shortName: 'Kothrud / Camp',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6000, max: 10500 },
        'Shared Flat': { min: 8000, max: 14000 },
      },
    },
    {
      label: 'Other Area',
      shortName: 'Other Area',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6500, max: 11000 },
        'Shared Flat': { min: 8500, max: 15000 },
      },
    },
  ],
  Mumbai: [
    {
      label: 'Andheri / Powai',
      shortName: 'Andheri / Powai',
      defaultDistance: 'walking',
      rentRanges: {
        'PG / Hostel': { min: 12000, max: 20000 },
        'Shared Flat': { min: 17000, max: 30000 },
      },
    },
    {
      label: 'Bandra / Lower Parel',
      shortName: 'Bandra / Lower Parel',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 15000, max: 26000 },
        'Shared Flat': { min: 22000, max: 38000 },
      },
    },
    {
      label: 'Thane / Navi Mumbai',
      shortName: 'Thane / Navi Mumbai',
      defaultDistance: 'farther',
      rentRanges: {
        'PG / Hostel': { min: 7500, max: 13000 },
        'Shared Flat': { min: 10000, max: 18000 },
      },
    },
    {
      label: 'Other Area',
      shortName: 'Other Area',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 10000, max: 18000 },
        'Shared Flat': { min: 14000, max: 25000 },
      },
    },
  ],
  'Delhi NCR': [
    {
      label: 'North/South Campus',
      shortName: 'North/South Campus',
      defaultDistance: 'walking',
      rentRanges: {
        'PG / Hostel': { min: 8500, max: 14500 },
        'Shared Flat': { min: 11000, max: 19000 },
      },
    },
    {
      label: 'Gurugram / Cyber City',
      shortName: 'Gurugram / Cyber City',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 9000, max: 15000 },
        'Shared Flat': { min: 12000, max: 22000 },
      },
    },
    {
      label: 'Noida / Laxmi Nagar',
      shortName: 'Noida / Laxmi Nagar',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 6000, max: 10500 },
        'Shared Flat': { min: 7500, max: 14000 },
      },
    },
    {
      label: 'Other Area',
      shortName: 'Other Area',
      defaultDistance: 'nearby',
      rentRanges: {
        'PG / Hostel': { min: 7000, max: 12500 },
        'Shared Flat': { min: 9500, max: 17000 },
      },
    },
  ],
};

export const DEMO_SCENARIO_VALUES = {
  city: 'Bengaluru' as City,
  locality: 'BTM / HSR Layout',
  distanceBand: 'nearby' as DistanceBand,
  mealsOption: 'included' as MealsOption,
  monthlyMealCost: DEFAULT_MONTHLY_MEAL_COST,
  accommodationType: 'PG / Hostel' as AccommodationType,
  occupancy: 1 as OccupancyCount,
  quoteBasis: 'individual' as QuoteBasis,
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
  'Solo & shared occupancy (1–4 people) personal Day-0 share calculator',
  'Illustrative city & locality zone benchmarks + distance commute estimate',
  'Optional meal-cost monthly burn check & objective Quote Grade (A / B / C)',
  'Date-based Day-0 checklist anchored to your planned move-in date',
  'Signing-day surprise-fee stress test & interactive budget recovery simulator',
];

export const PROTOTYPE_SCOPE_OUT_OF_SCOPE = [
  'Verified Grade A / B / C partner PG & shared-flat directory (excluded from MVP to keep quotes neutral and avoid unverified listings)',
  'PDF lease OCR scanner',
  'Live GPS map routing & real-time PG listing prices',
  'Direct broadband / mover booking',
  'Ongoing monthly roommate bill/expense splitting',
];
