import { describe, expect, it } from 'vitest';
import {
  BROADBAND_LEAD_DAYS,
  CITIES,
  CITY_NORMS,
  DAY0_CHECKLIST_ITEMS,
  HEALTHY_RESERVE_THRESHOLD,
  MoveInputs,
  SURPRISE_PRESETS,
} from '../src/data/constants';
import {
  evaluateDepositBenchmark,
  evaluateLocalityRent,
  evaluateQuoteGrade,
  getCityLocalities,
  getCityNorm,
  getDistanceOption,
  getLocalityOption,
  getMealQualityOption,
  getMonthlyMealCost,
} from '../src/lib/benchmarks';
import {
  calculateDepositRatio,
  calculateFullQuoteUpfrontCash,
  calculateRecoverySimulation,
  calculateShortfallAmount,
  calculateTotalUpfrontCash,
  calculateWeek1Reserve,
  divideByShare,
  evaluateReserveTone,
  extractNumericMoveValues,
  extractPersonalMoveValues,
  getShareDivisor,
  parseNonNegativeNumber,
  validateMoveInputs,
} from '../src/lib/calculations';
import {
  formatReadableDate,
  formatShortIndianDate,
  getChecklistItemDate,
  shiftISODate,
  toLocalISODate,
} from '../src/lib/checklist';
import {
  buildPreSigningScript,
  createInitialInputs,
  formatINR,
  formatMultiplier,
} from '../src/lib/formatters';

const makeInputs = (overrides: Partial<MoveInputs> = {}): MoveInputs => ({
  city: 'Bengaluru',
  locality: 'BTM / HSR Layout',
  distanceBand: 'nearby',
  mealsOption: 'included',
  mealQualityGrade: 'A',
  includedExtraFoodCost: '0',
  monthlyMealCost: '3000',
  accommodationType: 'PG / Hostel',
  occupancy: 1,
  quoteBasis: 'individual',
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
    expect(zeroSetup.lever3Gain).toBe(0);
    expect(zeroSetup.totalRecovered).toBe(0);
  });

  it('splits shared quote costs by occupancy while keeping availableCash personal', () => {
    expect(getShareDivisor({ occupancy: 1, quoteBasis: 'total' })).toBe(1);
    expect(getShareDivisor({ occupancy: 3, quoteBasis: 'individual' })).toBe(1);
    expect(getShareDivisor({ occupancy: 3, quoteBasis: 'total' })).toBe(3);

    expect(divideByShare(10000, 1)).toBe(10000);
    expect(divideByShare(10000, 3)).toBe(3333);

    const sharedInputs = makeInputs({
      accommodationType: 'Shared Flat',
      occupancy: 3,
      quoteBasis: 'total',
      monthlyRent: '30000',
      depositAsked: '150000',
      brokerageFee: '15000',
      setupCost: '3000',
      availableCash: '80000',
    });

    expect(extractPersonalMoveValues(sharedInputs)).toEqual({
      divisor: 3,
      rent: 10000,
      deposit: 50000,
      brokerage: 5000,
      setup: 1000,
      availableCash: 80000,
      fullRent: 30000,
      fullDeposit: 150000,
      fullBrokerage: 15000,
      fullSetup: 3000,
    });

    const surprise = [
      {
        id: 's1',
        label: 'Painting Fee',
        amount: 3000,
        refundability: 'Non-Refundable' as const,
      },
    ];

    expect(calculateFullQuoteUpfrontCash(sharedInputs)).toBe(198000);
    expect(calculateTotalUpfrontCash(sharedInputs)).toBe(66000);
    expect(calculateFullQuoteUpfrontCash(sharedInputs, surprise)).toBe(201000);
    expect(calculateTotalUpfrontCash(sharedInputs, surprise)).toBe(67000);

    const sharedSim = calculateRecoverySimulation(sharedInputs, surprise, {
      waiveHalfSurprise: true,
      splitIntoMonth2: false,
      deferSetup: false,
    });
    expect(sharedSim.originalTotal).toBe(66000);
    expect(sharedSim.surpriseTotal).toBe(1000);
    expect(sharedSim.originalReserve).toBe(14000);
    expect(sharedSim.baseNewReserve).toBe(13000);
    expect(sharedSim.lever1Gain).toBe(500);
    expect(sharedSim.simulatedReserve).toBe(13500);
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

  it('evaluates locality rent bands and distance commute options across all branches', () => {
    for (const city of CITIES) {
      const localities = getCityLocalities(city);
      expect(localities.length).toBeGreaterThanOrEqual(4);
      expect(getLocalityOption(city, 'Nonexistent Zone')).toEqual(localities[0]);
    }

    expect(getDistanceOption('walking').commuteCost).toBe(0);
    expect(getDistanceOption('nearby').commuteCost).toBe(1000);
    expect(getDistanceOption('farther').commuteCost).toBe(2000);

    const blankRent = evaluateLocalityRent(
      'Kolkata',
      'Sector V (IT/College Hub)',
      'PG / Hostel',
      0
    );
    expect(blankRent.badgeLabel).toBe('Illustrative band');
    expect(blankRent.summaryText).toContain('Typical Sector V PGs: ₹6,000–₹9,500/mo.');

    const belowRent = evaluateLocalityRent(
      'Kolkata',
      'Karunamoyee / Sec II',
      'PG / Hostel',
      5000
    );
    expect(belowRent.status).toBe('below');

    const withinRent = evaluateLocalityRent(
      'Kolkata',
      'Sector V (IT/College Hub)',
      'PG / Hostel',
      7500
    );
    expect(withinRent.status).toBe('within');
    expect(withinRent.summaryText).toContain('Within typical Sector V PGs range');

    const upperRent = evaluateLocalityRent(
      'Kolkata',
      'Karunamoyee / Sec II',
      'PG / Hostel',
      8000
    );
    expect(upperRent.status).toBe('upper');
    expect(upperRent.summaryText).toContain(
      'Quoted ₹8,000 is at the upper end of typical Karunamoyee PGs (₹6,000–₹8,000).'
    );

    const aboveRent = evaluateLocalityRent(
      'Kolkata',
      'Kestopur / New Town',
      'Shared Flat',
      11000
    );
    expect(aboveRent.status).toBe('above');
    expect(aboveRent.summaryText).toContain('above typical Kestopur shared flat shares');

    const otherAreaRent = evaluateLocalityRent(
      'Kolkata',
      'Other Area',
      'PG / Hostel',
      7000
    );
    expect(otherAreaRent.summaryText).toContain('Within typical Kolkata PGs range');
  });

  it('extracts monthly meal costs (including meal quality extra food) and grades quotes A, B, or C deterministically', () => {
    expect(getMealQualityOption('A')).toMatchObject({ grade: 'A', suggestedCost: 0 });
    expect(getMealQualityOption('B')).toMatchObject({ grade: 'B', suggestedCost: 1000 });
    expect(getMealQualityOption('C')).toMatchObject({ grade: 'C', suggestedCost: 2000 });
    expect(getMealQualityOption('D')).toMatchObject({ grade: 'D', suggestedCost: 3000 });

    expect(getMonthlyMealCost('included', '3500')).toBe(0);
    expect(getMonthlyMealCost('included', '3500', '1000')).toBe(1000);
    expect(getMonthlyMealCost('included', '3500', 'bad')).toBe(0);
    expect(getMonthlyMealCost('included', '3500', '999999999')).toBe(100000000);
    expect(getMonthlyMealCost('excluded', '3500')).toBe(3500);
    expect(getMonthlyMealCost('excluded', '')).toBe(0);
    expect(getMonthlyMealCost('excluded', '-500')).toBe(0);

    // Day-0 upfront cash and Week-1 reserve never include Meal Quality extra food
    const gradeAInputs = makeInputs({
      mealQualityGrade: 'A',
      includedExtraFoodCost: '0',
    });
    const gradeDInputs = makeInputs({
      mealQualityGrade: 'D',
      includedExtraFoodCost: '3000',
    });
    expect(calculateTotalUpfrontCash(gradeDInputs)).toBe(
      calculateTotalUpfrontCash(gradeAInputs)
    );
    expect(calculateWeek1Reserve(55000, calculateTotalUpfrontCash(gradeDInputs))).toBe(
      calculateWeek1Reserve(55000, calculateTotalUpfrontCash(gradeAInputs))
    );

    const kolkataWithinDep = evaluateDepositBenchmark(
      'Kolkata',
      'PG / Hostel',
      16000,
      8000
    );
    const kolkataAboveDep = evaluateDepositBenchmark(
      'Kolkata',
      'PG / Hostel',
      24000,
      8000
    );
    const karunamoyeeWithinRent = evaluateLocalityRent(
      'Kolkata',
      'Karunamoyee / Sec II',
      'PG / Hostel',
      8000
    );
    const karunamoyeeAboveRent = evaluateLocalityRent(
      'Kolkata',
      'Karunamoyee / Sec II',
      'PG / Hostel',
      9500
    );
    const otherAreaRent = evaluateLocalityRent(
      'Kolkata',
      'Other Area',
      'PG / Hostel',
      12000
    );

    // Grade C cases
    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataAboveDep,
        week1Reserve: 0,
        perPersonRent: 8000,
        localityRent: karunamoyeeWithinRent,
      }).grade
    ).toBe('C');

    const gradeCWithTriggers = evaluateQuoteGrade({
      city: 'Kolkata',
      accommodationType: 'PG / Hostel',
      depositBenchmark: kolkataAboveDep,
      week1Reserve: 1500,
      perPersonRent: 8000,
      localityRent: karunamoyeeWithinRent,
    });
    expect(gradeCWithTriggers).toMatchObject({
      grade: 'C',
      title: 'High Risk — Pause Token',
    });
    expect(gradeCWithTriggers.triggers).toHaveLength(3);
    expect(gradeCWithTriggers.triggers[0]).toMatchObject({
      label: 'Deposit multiple',
      status: 'risk',
    });

    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataWithinDep,
        week1Reserve: -500,
        perPersonRent: 8000,
        localityRent: karunamoyeeWithinRent,
      }).grade
    ).toBe('C');

    // Grade A cases
    const gradeAWithTriggers = evaluateQuoteGrade({
      city: 'Kolkata',
      accommodationType: 'PG / Hostel',
      depositBenchmark: kolkataWithinDep,
      week1Reserve: 4000,
      perPersonRent: 8000,
      localityRent: karunamoyeeWithinRent,
    });
    expect(gradeAWithTriggers).toMatchObject({
      grade: 'A',
      title: 'Safe to Proceed',
    });
    expect(gradeAWithTriggers.triggers.every((t) => t.status === 'ok')).toBe(true);

    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataWithinDep,
        week1Reserve: 6000,
        perPersonRent: 12000,
        localityRent: otherAreaRent,
      }).grade
    ).toBe('A');

    // Grade B cases
    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataAboveDep,
        week1Reserve: 5000,
        perPersonRent: 8000,
        localityRent: karunamoyeeWithinRent,
      })
    ).toMatchObject({ grade: 'B', title: 'Verify First' });

    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataWithinDep,
        week1Reserve: 2500,
        perPersonRent: 8000,
        localityRent: karunamoyeeWithinRent,
      }).grade
    ).toBe('B');

    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: kolkataWithinDep,
        week1Reserve: 5000,
        perPersonRent: 9500,
        localityRent: karunamoyeeAboveRent,
      }).grade
    ).toBe('B');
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

  it('formats readable Indian dates as DD MMM YYYY and handles missing/invalid dates', () => {
    expect(formatReadableDate('')).toBe('Date not set');
    expect(formatReadableDate('invalid')).toBe('Date not set');
    expect(formatReadableDate('2027-01-04')).toBe('04 Jan 2027');
    expect(formatShortIndianDate('')).toBe('TBD');
    expect(formatShortIndianDate('2027-01-04')).toBe('04 Jan');
    expect(getChecklistItemDate('2026-06-15', BROADBAND_LEAD_DAYS)).toBe('10 Jun 2026');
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

  it('builds initial inputs plus pre-signing scripts', () => {
    const initial = createInitialInputs();
    expect(initial.city).toBe('Kolkata');
    expect(initial.monthlyRent).toBe('');
    expect(initial.setupCost).toBe('');
    expect(initial.mealQualityGrade).toBe('A');
    expect(initial.includedExtraFoodCost).toBe('0');
    expect(initial.moveInDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);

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

    const sharedScript = buildPreSigningScript('Bengaluru', 'Shared Flat', [], 3);
    expect(sharedScript).toContain('Bengaluru shared flat (3-sharing)');

    const localityScript = buildPreSigningScript(
      'Kolkata',
      'PG / Hostel',
      [],
      1,
      'Karunamoyee / Sec II'
    );
    expect(localityScript).toContain('for the Karunamoyee PG in Kolkata');
  });

  it('rejects extreme currency values above MAX_CURRENCY_INPUT and clamps meal cost', () => {
    const extremeErrors = validateMoveInputs(
      makeInputs({
        monthlyRent: '100000001',
        depositAsked: '100000001',
        brokerageFee: '100000001',
        setupCost: '100000001',
        availableCash: '100000001',
      })
    );
    expect(extremeErrors.monthlyRent).toBe('Monthly rent cannot exceed ₹10,00,00,000.');
    expect(extremeErrors.depositAsked).toBe(
      'Security deposit cannot exceed ₹10,00,00,000.'
    );
    expect(extremeErrors.brokerageFee).toBe('Brokerage fee cannot exceed ₹10,00,00,000.');
    expect(extremeErrors.setupCost).toBe(
      'Setup & shifting cost cannot exceed ₹10,00,00,000.'
    );
    expect(extremeErrors.availableCash).toBe(
      'Available move-in cash cannot exceed ₹10,00,00,000.'
    );
    expect(getMonthlyMealCost('excluded', '999999999')).toBe(100000000);
  });

  it('verifies Scenario A, Scenario B (Grade A), Scenario C (3-person split), and cross-year 2027-01-04 checklist dates', () => {
    // Scenario A: Kolkata -> Karunamoyee / Sec II -> Nearby -> Meals Included -> PG / Hostel -> Solo
    const scenarioA = makeInputs({
      city: 'Kolkata',
      locality: 'Karunamoyee / Sec II',
      distanceBand: 'nearby',
      mealsOption: 'included',
      accommodationType: 'PG / Hostel',
      occupancy: 1,
      quoteBasis: 'individual',
      monthlyRent: '8000',
      depositAsked: '24000',
      brokerageFee: '0',
      setupCost: '3500',
      availableCash: '37500',
      moveInDate: '2027-01-04',
    });
    const scenarioADay0 = calculateTotalUpfrontCash(scenarioA);
    const scenarioAReserve = calculateWeek1Reserve(37500, scenarioADay0);
    const scenarioADep = evaluateDepositBenchmark('Kolkata', 'PG / Hostel', 24000, 8000);
    const scenarioALoc = evaluateLocalityRent(
      'Kolkata',
      'Karunamoyee / Sec II',
      'PG / Hostel',
      8000
    );
    const scenarioAGrade = evaluateQuoteGrade({
      city: 'Kolkata',
      accommodationType: 'PG / Hostel',
      depositBenchmark: scenarioADep,
      week1Reserve: scenarioAReserve,
      perPersonRent: 8000,
      localityRent: scenarioALoc,
    });
    expect(scenarioADay0).toBe(35500);
    expect(scenarioAReserve).toBe(2000);
    expect(scenarioADep.ratio).toBe(3);
    expect(scenarioAGrade.grade).toBe('C');

    // Adding Painting & Room Prep Fee (₹3,000) pushes reserve to -₹1,000 shortfall
    const scenarioAWithSurprise = calculateTotalUpfrontCash(scenarioA, [
      {
        id: 'p1',
        label: 'Painting & Room Prep Fee',
        amount: 3000,
        refundability: 'Non-Refundable',
      },
    ]);
    expect(scenarioAWithSurprise).toBe(38500);
    expect(calculateWeek1Reserve(37500, scenarioAWithSurprise)).toBe(-1000);
    expect(evaluateReserveTone(-1000)).toBe('shortfall');

    // Cross-year checklist date rollover: 4 Jan 2027 -> T-5 = 30 Dec 2026
    expect(shiftISODate('2027-01-04', BROADBAND_LEAD_DAYS)).toBe('2026-12-30');
    const decDate = getChecklistItemDate('2027-01-04', BROADBAND_LEAD_DAYS);
    expect(decDate).toContain('30 Dec');
    expect(decDate).toContain('2026');

    // Scenario B: Healthy Grade A
    const scenarioB = makeInputs({
      city: 'Kolkata',
      locality: 'Karunamoyee / Sec II',
      distanceBand: 'nearby',
      mealsOption: 'included',
      accommodationType: 'PG / Hostel',
      occupancy: 1,
      monthlyRent: '7500',
      depositAsked: '15000',
      brokerageFee: '0',
      setupCost: '3000',
      availableCash: '32000',
    });
    const scenarioBDay0 = calculateTotalUpfrontCash(scenarioB);
    const scenarioBReserve = calculateWeek1Reserve(32000, scenarioBDay0);
    expect(scenarioBDay0).toBe(25500);
    expect(scenarioBReserve).toBe(6500);
    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: evaluateDepositBenchmark('Kolkata', 'PG / Hostel', 15000, 7500),
        week1Reserve: scenarioBReserve,
        perPersonRent: 7500,
        localityRent: evaluateLocalityRent(
          'Kolkata',
          'Karunamoyee / Sec II',
          'PG / Hostel',
          7500
        ),
      }).grade
    ).toBe('A');

    // Scenario C: 3-person Shared Flat split
    const scenarioC = makeInputs({
      city: 'Bengaluru',
      accommodationType: 'Shared Flat',
      occupancy: 3,
      quoteBasis: 'total',
      monthlyRent: '24000',
      depositAsked: '72000',
      brokerageFee: '0',
      setupCost: '6000',
      availableCash: '40000',
    });
    const scenarioCPersonalDay0 = calculateTotalUpfrontCash(scenarioC);
    const scenarioCPersonalReserve = calculateWeek1Reserve(40000, scenarioCPersonalDay0);
    expect(scenarioCPersonalDay0).toBe(34000);
    expect(scenarioCPersonalReserve).toBe(6000);
    expect(calculateDepositRatio(72000, 24000)).toBe(3);

    // Extra grade boundary: zero reserve without above-norm deposit
    expect(
      evaluateQuoteGrade({
        city: 'Kolkata',
        accommodationType: 'PG / Hostel',
        depositBenchmark: evaluateDepositBenchmark('Kolkata', 'PG / Hostel', 16000, 8000),
        week1Reserve: 0,
        perPersonRent: 8000,
        localityRent: scenarioALoc,
      }).grade
    ).toBe('C');
  });

  it('passes Phase 3 edge cases: blank/zero/decimal/comma/extreme inputs, invariants, presets, boundaries & lever caps', () => {
    // 1. Fresh zero state & division-by-zero safety
    const empty = makeInputs({
      monthlyRent: '',
      depositAsked: '',
      brokerageFee: '0',
      setupCost: '',
      availableCash: '',
    });
    expect(calculateTotalUpfrontCash(empty)).toBe(0);
    expect(calculateWeek1Reserve(0, calculateTotalUpfrontCash(empty))).toBe(0);
    expect(calculateDepositRatio(0, 0)).toBe(0);
    expect(calculateDepositRatio(24000, -500)).toBe(0);
    expect(formatMultiplier(calculateDepositRatio(0, 0))).toBe('0.0×');

    // 2. Comma-formatted, decimal, negative, and huge inputs
    expect(parseNonNegativeNumber('12,000')).toBe(12000);
    expect(parseNonNegativeNumber('1,50,000')).toBe(150000);
    expect(parseNonNegativeNumber('8500.5')).toBe(8500.5);
    expect(parseNonNegativeNumber('10000000')).toBe(10000000);
    expect(Number.isNaN(parseNonNegativeNumber(','))).toBe(true);
    expect(Number.isNaN(parseNonNegativeNumber('12,abc'))).toBe(true);

    const decimalInputs = makeInputs({
      monthlyRent: '8500.5',
      depositAsked: '17,000',
      brokerageFee: '0',
      setupCost: '2,500',
      availableCash: '35,000',
    });
    const decimalDay0 = calculateTotalUpfrontCash(decimalInputs);
    expect(decimalDay0).toBe(28000.5);
    expect(calculateWeek1Reserve(35000, decimalDay0)).toBe(6999.5);

    // 3. Recoverable + Spent Upfront === Day-0 & Solo-4 occupancy share invariants
    for (const occupancy of [1, 2, 3, 4] as const) {
      const splitInputs = makeInputs({
        accommodationType: 'Shared Flat',
        occupancy,
        quoteBasis: 'total',
        monthlyRent: '24000',
        depositAsked: '72000',
        brokerageFee: '12000',
        setupCost: '4000',
        availableCash: '50000',
      });
      const vals = extractPersonalMoveValues(splitInputs);
      const day0 = calculateTotalUpfrontCash(splitInputs);
      expect(vals.deposit + (vals.rent + vals.brokerage + vals.setup)).toBe(day0);
      expect(Number.isFinite(day0)).toBe(true);
      expect(Number.isNaN(day0)).toBe(false);
    }

    // 4. Checklist date rollovers: 05 Jan 2027 -> 31 Dec, 01 Mar 2027 -> 24 Feb, empty date
    expect(shiftISODate('2027-01-05', BROADBAND_LEAD_DAYS)).toBe('2026-12-31');
    expect(formatShortIndianDate('2026-12-31')).toBe('31 Dec');
    expect(shiftISODate('2027-03-01', BROADBAND_LEAD_DAYS)).toBe('2027-02-24');
    expect(formatShortIndianDate('2027-02-24')).toBe('24 Feb');
    expect(formatReadableDate('')).toBe('Date not set');
    expect(formatShortIndianDate('')).toBe('TBD');

    // Checklist urgent category breakdown sums cleanly to DAY0_CHECKLIST_ITEMS.length
    const preMoveCount = DAY0_CHECKLIST_ITEMS.filter((i) => i.dayOffset < 0).length;
    const day0Count = DAY0_CHECKLIST_ITEMS.filter((i) => i.dayOffset === 0).length;
    expect(preMoveCount + day0Count).toBe(DAY0_CHECKLIST_ITEMS.length);
    expect(DAY0_CHECKLIST_ITEMS.length).toBe(7);

    // 5. All quick-fill presets default strictly to Non-Refundable
    expect(SURPRISE_PRESETS.every((p) => p.refundability === 'Non-Refundable')).toBe(
      true
    );

    // 6. Lever caps with odd surprise fee + zero brokerage + large setup
    const oddZeroBrokerage = calculateRecoverySimulation(
      makeInputs({ brokerageFee: '0', setupCost: '5000' }),
      [
        {
          id: 'odd1',
          label: 'Odd Gate Fee',
          amount: 1501,
          refundability: 'Non-Refundable',
        },
      ],
      { waiveHalfSurprise: true, splitIntoMonth2: true, deferSetup: true }
    );
    expect(oddZeroBrokerage.lever1Gain).toBe(751);
    expect(oddZeroBrokerage.lever2Gain).toBe(750);
    expect(oddZeroBrokerage.lever1Gain + oddZeroBrokerage.lever2Gain).toBe(1501);
    expect(oddZeroBrokerage.lever3Gain).toBe(1500);
    expect(oddZeroBrokerage.totalRecovered).toBe(3001);
    expect(oddZeroBrokerage.totalRecovered).toBeGreaterThanOrEqual(0);
  });
});
