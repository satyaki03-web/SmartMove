import { describe, expect, it } from 'vitest';
import {
  BROADBAND_LEAD_DAYS,
  CITIES,
  CITY_NORMS,
  DEMO_SCENARIO_VALUES,
  HEALTHY_RESERVE_THRESHOLD,
  MoveInputs,
} from '../src/data/constants';
import { evaluateDepositBenchmark, getCityNorm } from '../src/lib/benchmarks';
import {
  calculateDepositRatio,
  calculateRecoverySimulation,
  calculateShortfallAmount,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  evaluateReserveTone,
  extractNumericMoveValues,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../src/lib/calculations';
import {
  formatReadableDate,
  getChecklistItemDate,
  shiftISODate,
  toLocalISODate,
} from '../src/lib/checklist';
import {
  buildPreSigningScript,
  createDemoScenarioInputs,
  createInitialInputs,
  formatINR,
  formatMultiplier,
} from '../src/lib/formatters';

const makeInputs = (overrides: Partial<MoveInputs> = {}): MoveInputs => ({
  city: 'Bengaluru',
  accommodationType: 'PG / Hostel',
  monthlyRent: '11000',
  depositAsked: '33000',
  brokerageFee: '5500',
  setupCost: '3500',
  availableCash: '55000',
  moveInDate: '2026-06-15',
  ...overrides,
});

describe('calculations', () => {
  it('parses numbers and blanks safely', () => {
    expect(parseNonNegativeNumber('')).toBe(0);
    expect(parseNonNegativeNumber('   ')).toBe(0);
    expect(parseNonNegativeNumber('11000')).toBe(11000);
    expect(parseNonNegativeNumber('-500')).toBe(-500);
    expect(Number.isNaN(parseNonNegativeNumber('abc'))).toBe(true);
    expect(Number.isNaN(parseNonNegativeNumber('Infinity'))).toBe(true);
  });

  it('validates Screen 1 inputs with exact rules', () => {
    expect(validateMoveInputs(makeInputs())).toEqual({});

    const blankErrors = validateMoveInputs(
      makeInputs({ monthlyRent: '', availableCash: '0' })
    );
    expect(blankErrors.monthlyRent).toBe(
      'Enter a monthly rent greater than ₹0 to calculate.'
    );
    expect(blankErrors.availableCash).toBe(
      'Enter your total available move-in cash (greater than ₹0).'
    );

    const negativeErrors = validateMoveInputs(
      makeInputs({ depositAsked: '-1', brokerageFee: '-50', setupCost: 'bad' })
    );
    expect(negativeErrors.depositAsked).toBe('Security deposit cannot be negative.');
    expect(negativeErrors.brokerageFee).toBe('Brokerage fee cannot be negative.');
    expect(negativeErrors.setupCost).toBe('Setup & shifting cost cannot be negative.');
  });

  it('extracts clamped values and calculates total upfront cash and Week-1 reserve', () => {
    const inputs = makeInputs({
      monthlyRent: 'bad',
      depositAsked: '-100',
      brokerageFee: 'bad',
      setupCost: 'bad',
      availableCash: 'bad',
    });
    expect(extractNumericMoveValues(inputs)).toEqual({
      rent: 0,
      deposit: 0,
      brokerage: 0,
      setup: 0,
      availableCash: 0,
    });

    const baseInputs = makeInputs();
    expect(calculateTotalUpfrontCash(baseInputs)).toBe(53000);
    expect(
      calculateTotalUpfrontCash(baseInputs, [
        {
          id: 's1',
          label: 'Unlisted Painting Fee',
          amount: 3000,
          refundability: 'Non-Refundable',
        },
        {
          id: 's2',
          label: 'Gate Fee',
          amount: 1500,
          refundability: 'Non-Refundable',
        },
      ])
    ).toBe(57500);

    expect(calculateWeek1Reserve(55000, 53000)).toBe(2000);
    expect(calculateWeek1Reserve(55000, 57500)).toBe(-2500);
  });

  it('computes deposit ratio, reserve tones, and shortfall amounts including boundary values', () => {
    expect(calculateDepositRatio(33000, 11000)).toBe(3);
    expect(calculateDepositRatio(33000, 0)).toBe(0);

    expect(evaluateReserveTone(-1)).toBe('shortfall');
    expect(evaluateReserveTone(0)).toBe('tight');
    expect(evaluateReserveTone(HEALTHY_RESERVE_THRESHOLD - 1)).toBe('tight');
    expect(evaluateReserveTone(HEALTHY_RESERVE_THRESHOLD)).toBe('healthy');
    expect(evaluateReserveTone(12000)).toBe('healthy');

    expect(calculateShortfallAmount(-2500)).toBe(2500);
    expect(calculateShortfallAmount(0)).toBe(0);
    expect(calculateShortfallAmount(2000)).toBe(0);
  });

  it('computes recovery simulation levers accurately', () => {
    const inputs = makeInputs();
    const charges = [
      {
        id: '1',
        label: 'Unlisted Painting Fee',
        amount: 3000,
        refundability: 'Non-Refundable' as const,
      },
    ];

    const baseline = calculateRecoverySimulation(inputs, charges, {
      waiveHalfSurprise: false,
      splitIntoMonth2: false,
      deferSetup: false,
    });
    expect(baseline.originalTotal).toBe(53000);
    expect(baseline.surpriseTotal).toBe(3000);
    expect(baseline.updatedTotal).toBe(56000);
    expect(baseline.originalReserve).toBe(2000);
    expect(baseline.baseNewReserve).toBe(-1000);
    expect(baseline.lever1Gain).toBe(1500);
    expect(baseline.lever2Gain).toBe(2750);
    expect(baseline.lever3Gain).toBe(1500);
    expect(baseline.totalRecovered).toBe(0);
    expect(baseline.simulatedReserve).toBe(-1000);

    const allLevers = calculateRecoverySimulation(inputs, charges, {
      waiveHalfSurprise: true,
      splitIntoMonth2: true,
      deferSetup: true,
    });
    expect(allLevers.totalRecovered).toBe(5750);
    expect(allLevers.simulatedReserve).toBe(4750);

    const zeroBrokerageSmallSetup = calculateRecoverySimulation(
      makeInputs({ brokerageFee: '0', setupCost: '800' }),
      charges,
      {
        waiveHalfSurprise: false,
        splitIntoMonth2: true,
        deferSetup: true,
      }
    );
    expect(zeroBrokerageSmallSetup.lever2Gain).toBe(1500);
    expect(zeroBrokerageSmallSetup.lever3Gain).toBe(800);
    expect(zeroBrokerageSmallSetup.totalRecovered).toBe(2300);

    const zeroSetup = calculateRecoverySimulation(
      makeInputs({ setupCost: '0' }),
      charges,
      {
        waiveHalfSurprise: false,
        splitIntoMonth2: false,
        deferSetup: true,
      }
    );
    expect(zeroSetup.lever3Gain).toBe(1500);
  });
});

describe('benchmarks', () => {
  it('returns norms for every supported city and accommodation type', () => {
    for (const city of CITIES) {
      expect(getCityNorm(city, 'PG / Hostel')).toEqual(CITY_NORMS[city]['PG / Hostel']);
      expect(getCityNorm(city, 'Shared Flat')).toEqual(CITY_NORMS[city]['Shared Flat']);
    }
  });

  it('flags deposits strictly above city norm max and passes boundary values', () => {
    const kolkataWithin = evaluateDepositBenchmark(
      'Kolkata',
      'PG / Hostel',
      20000,
      10000
    );
    expect(kolkataWithin.ratio).toBe(2);
    expect(kolkataWithin.isAboveNorm).toBe(false);
    expect(kolkataWithin.statusLabel).toBe('Within typical range');

    const kolkataAbove = evaluateDepositBenchmark('Kolkata', 'PG / Hostel', 25000, 10000);
    expect(kolkataAbove.isAboveNorm).toBe(true);
    expect(kolkataAbove.statusLabel).toBe('Above city norm');

    const bengaluruPgAbove = evaluateDepositBenchmark(
      'Bengaluru',
      'PG / Hostel',
      33000,
      11000
    );
    expect(bengaluruPgAbove.isAboveNorm).toBe(true);

    const bengaluruFlatWithin = evaluateDepositBenchmark(
      'Bengaluru',
      'Shared Flat',
      66000,
      11000
    );
    expect(bengaluruFlatWithin.ratio).toBe(6);
    expect(bengaluruFlatWithin.isAboveNorm).toBe(false);
  });
});

describe('checklist dates', () => {
  it('formats local dates and shifts across month, leap-year, and year boundaries', () => {
    expect(toLocalISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(shiftISODate('2026-01-02', BROADBAND_LEAD_DAYS)).toBe('2025-12-28');
    expect(shiftISODate('2026-03-02', BROADBAND_LEAD_DAYS)).toBe('2026-02-25');
    expect(shiftISODate('2024-03-02', BROADBAND_LEAD_DAYS)).toBe('2024-02-26');
    expect(shiftISODate('2026-06-15', 0)).toBe('2026-06-15');
    expect(shiftISODate('', -5)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('formats readable Indian dates and handles missing dates', () => {
    expect(formatReadableDate('')).toBe('Date not set');
    expect(formatReadableDate('invalid')).toBe('Date not set');
    const formatted = getChecklistItemDate('2026-06-15', BROADBAND_LEAD_DAYS);
    expect(formatted).toContain('10');
    expect(formatted).toContain('Jun');
    expect(formatted).toContain('2026');
  });
});

describe('formatters', () => {
  it('formats INR with Indian digit grouping and handles edge cases', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(500)).toBe('₹500');
    expect(formatINR(11000)).toBe('₹11,000');
    expect(formatINR(150000)).toBe('₹1,50,000');
    expect(formatINR(12500000)).toBe('₹1,25,00,000');
    expect(formatINR(-2500)).toBe('-₹2,500');
    expect(formatINR(1234.6)).toBe('₹1,235');
    expect(formatINR(Number.NaN)).toBe('₹0');
    expect(formatINR(Number.POSITIVE_INFINITY)).toBe('₹0');
  });

  it('formats multipliers safely', () => {
    expect(formatMultiplier(3)).toBe('3.0×');
    expect(formatMultiplier(2.56)).toBe('2.6×');
    expect(formatMultiplier(-1)).toBe('0.0×');
    expect(formatMultiplier(Number.NaN)).toBe('0.0×');
  });

  it('builds initial and demo inputs plus pre-signing scripts', () => {
    const initial = createInitialInputs();
    expect(initial.city).toBe('Kolkata');
    expect(initial.monthlyRent).toBe('');
    expect(initial.moveInDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const demo = createDemoScenarioInputs();
    expect(demo.city).toBe(DEMO_SCENARIO_VALUES.city);
    expect(demo.monthlyRent).toBe('11000');

    const emptyChargesScript = buildPreSigningScript('Kolkata', 'Shared Flat', []);
    expect(emptyChargesScript).toContain('Kolkata shared flat');
    expect(emptyChargesScript).toContain('deposit refund timeline');

    const oneChargeScript = buildPreSigningScript('Bengaluru', 'PG / Hostel', [
      {
        id: '1',
        label: 'Unlisted Painting Fee',
        amount: 3000,
        refundability: 'Non-Refundable',
      },
    ]);
    expect(oneChargeScript).toContain('Bengaluru PG');
    expect(oneChargeScript).toContain('₹3,000 Unlisted Painting Fee');

    const multiChargeScript = buildPreSigningScript('Pune', 'Shared Flat', [
      {
        id: '1',
        label: 'Painting Fee',
        amount: 3000,
        refundability: 'Non-Refundable',
      },
      {
        id: '2',
        label: 'Gate Fee',
        amount: 2500,
        refundability: 'Non-Refundable',
      },
    ]);
    expect(multiChargeScript).toContain('₹5,500 (Painting Fee + Gate Fee)');
  });
});
