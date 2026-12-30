import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import App from '../src/App';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { ReserveTrajectoryChart } from '../src/components/ReserveTrajectoryChart';

async function expectAccessible(container: HTMLElement) {
  const results = await axe(container, {
    rules: {
      'color-contrast': { enabled: false },
    },
  });
  expect(results).toHaveNoViolations();
}

describe('SmartMove end-to-end flows & accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('blocks blank or zero rent on Screen 1, has no false breach on blank form, and shows accessible alerts', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Production header: SmartMove + subtitle, Reset & Theme toggle; no Load Demo or Scope
    const banner = screen.getByRole('banner');
    expect(within(banner).getByText('SmartMove')).toBeInTheDocument();
    expect(
      within(banner).getByText('PG & Shared-Flat Cost Calculator')
    ).toBeInTheDocument();
    expect(
      within(banner).getByRole('button', { name: /reset calculator/i })
    ).toBeInTheDocument();
    expect(
      within(banner).getByRole('button', { name: /switch to dark mode/i })
    ).toBeInTheDocument();
    expect(
      within(banner).queryByRole('button', { name: /load demo/i })
    ).not.toBeInTheDocument();
    expect(
      within(banner).queryByRole('button', { name: /scope/i })
    ).not.toBeInTheDocument();

    // Calm empty state with no false -₹3,000 breach
    expect(screen.getByLabelText(/estimated setup & shifting costs/i)).toHaveValue(null);
    expect(screen.queryByText('-₹3,000')).not.toBeInTheDocument();
    expect(screen.getAllByText('₹0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('0.0× rent').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Enter cash')).toBeInTheDocument();

    await expectAccessible(container);

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );

    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText('Enter a monthly rent greater than ₹0 to calculate.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Enter your total available move-in cash (greater than ₹0).')
    ).toBeInTheDocument();

    // Still on Screen 1
    expect(
      screen.getByRole('heading', { name: /plan your pg move\./i })
    ).toBeInTheDocument();

    // Zero rent also blocked
    await user.type(screen.getByLabelText(/monthly rent/i), '0');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '50000');
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(
      screen.getByText('Enter a monthly rent greater than ₹0 to calculate.')
    ).toBeInTheDocument();
  });

  it('updates city norms, live Day-0 estimate, and accommodation toggle across Screens 1 and 2', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cityGroup = screen.getByRole('radiogroup', { name: /destination city/i });
    await user.click(within(cityGroup).getByRole('radio', { name: 'Bengaluru' }));
    expect(screen.getByText(/Bengaluru PG \/ Hostel norm: 1–2 mo/i)).toBeInTheDocument();

    const radioGroup = screen.getByRole('radiogroup', { name: /accommodation type/i });
    await user.click(within(radioGroup).getByRole('radio', { name: 'Shared Flat' }));
    expect(screen.getByText(/Bengaluru Shared Flat norm: 4–6 mo/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/monthly rent/i), '10000');
    await user.type(screen.getByLabelText(/security deposit asked/i), '50000');
    await user.type(screen.getByLabelText(/estimated setup & shifting costs/i), '3000');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '80000');

    // Live Day-0 Estimate updates on Screen 1 before submitting (10000 + 50000 + 3000 setup)
    expect(screen.getAllByText('₹63,000').length).toBeGreaterThanOrEqual(1);

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );

    expect(
      screen.getByRole('heading', { name: /know the true cost\./i })
    ).toBeInTheDocument();
    expect(screen.getByText('Within typical range')).toBeInTheDocument();
    // On mobile (< 1024px) where matchMedia returns false, See exact calculation starts closed
    expect(
      screen.getByRole('button', { name: /see exact calculation/i })
    ).toBeInTheDocument();
  });

  it('walks through full 5-screen flow including XSS safety, recovery, copy & axe checks', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const { container } = render(<App />);

    // Enter Bengaluru BTM / HSR Layout PG scenario
    const cityGroup = screen.getByRole('radiogroup', { name: /destination city/i });
    await user.click(within(cityGroup).getByRole('radio', { name: 'Bengaluru' }));

    const localityGroup = screen.getByRole('radiogroup', {
      name: /locality \/ micro-market/i,
    });
    await user.click(
      within(localityGroup).getByRole('radio', { name: 'BTM / HSR Layout' })
    );

    await user.type(screen.getByLabelText(/monthly rent/i), '11000');
    await user.type(screen.getByLabelText(/security deposit asked/i), '33000');
    await user.type(screen.getByLabelText(/brokerage \/ joining fee/i), '5500');
    await user.type(screen.getByLabelText(/estimated setup & shifting costs/i), '3500');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '55000');
    expect(screen.getAllByText('₹53,000').length).toBeGreaterThanOrEqual(1);

    // Screen 2: Breakdown & Benchmark Flag
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getAllByText('₹53,000')).toHaveLength(3);
    expect(screen.getAllByText('₹2,000')).toHaveLength(2);
    expect(screen.getByText('Grade C')).toBeInTheDocument();
    expect(screen.getByText('High Risk — Pause Token')).toBeInTheDocument();
    expect(screen.getByText('Above city norm')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByText(/Model Tenancy Act, 2021/i)
    ).toBeInTheDocument();

    // Plain-English explanations & Recoverable vs Spent Upfront summary
    expect(
      screen.getByText(/Typically refundable when vacating, minus agreed deductions\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Covers Month 1 stay \(used as you live there, non-refundable\)\./i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/One-time fee, usually non-refundable\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Day-0 essentials like bedding, transport & Wi-Fi/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Recoverable later (Deposit)')).toBeInTheDocument();
    expect(screen.getByText('62%')).toBeInTheDocument();
    expect(
      screen.getByText('Spent upfront (Rent + Brokerage + Setup)')
    ).toBeInTheDocument();
    expect(screen.getAllByText('₹20,000')).toHaveLength(2);
    expect(screen.getByText('38%')).toBeInTheDocument();

    // Collapsible "Why Quote Grade C?" & "See exact calculation"
    const whyGradeBtn = screen.getByRole('button', { name: /why quote grade c\?/i });
    expect(whyGradeBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(whyGradeBtn);
    expect(whyGradeBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Deposit multiple')).toBeInTheDocument();
    expect(screen.getByText('Locality rent band')).toBeInTheDocument();
    expect(screen.getByText('Week-1 reserve')).toBeInTheDocument();

    const exactCalcBtn = screen.getByRole('button', { name: /see exact calculation/i });
    expect(exactCalcBtn).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText('Day-0 Cash = Rent + Deposit + Brokerage + Setup')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Week-1 Reserve = Available Cash − Day-0 Cash')
    ).toBeInTheDocument();
    expect(screen.getByText('Deposit Multiple = Deposit ÷ Rent')).toBeInTheDocument();
    expect(
      screen.getByText('Effective Monthly Burn = Rent + Commute + Extra/Backup Food')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Note: Effective Monthly Burn does NOT affect Day-0 cash or Week-1 reserve\./i
      )
    ).toBeInTheDocument();
    await expectAccessible(container);

    // Clicking See exact calculation collapses it cleanly
    await user.click(exactCalcBtn);
    expect(exactCalcBtn).toHaveAttribute('aria-expanded', 'false');

    // Screen 3: Day-0 Checklist (7 items including Meal Quality verification)
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(
      screen.getByRole('heading', { name: /get day-0 ready\./i })
    ).toBeInTheDocument();
    expect(screen.getByText('0 of 7 urgent checks done')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Taste one meal or ask 2 current residents about meal quality and timings before paying\./i
      )
    ).toBeInTheDocument();
    expect(screen.getAllByText(/T-5 Days ·/i).length).toBe(1);

    const broadbandCheckbox = screen.getByRole('checkbox', {
      name: /pre-book broadband/i,
    });
    await user.click(broadbandCheckbox);
    expect(screen.getByText('1 of 7 urgent checks done')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: /checklist completion/i })
    ).toHaveAttribute('aria-valuenow', '1');

    // Expand optional Week 2+ drawer
    const week2Toggle = screen.getByRole('button', { name: /can wait \(week 2\+\)/i });
    expect(week2Toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(week2Toggle);
    expect(week2Toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Address Updates & Admin')).toBeInTheDocument();
    expect(screen.getByText('Optional Room Purchases')).toBeInTheDocument();
    await expectAccessible(container);

    // Screen 4: Surprise Fee (validation, XSS payload escaping, preset/custom entry)
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    expect(
      screen.getByRole('heading', { name: /a new fee just dropped\?/i })
    ).toBeInTheDocument();

    // Reject empty/0 charge
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /add at least one surprise charge greater than ₹0/i
    );

    // Test preset selection, duplicate prevention, and removal
    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      /already in your added surprise charges list/i
    );
    await user.click(
      screen.getByRole('button', { name: /^remove painting & room prep fee$/i })
    );

    // Test XSS string in charge label
    const xssPayload = "<script>alert('xss')</script>";
    await user.clear(screen.getByLabelText(/charge name/i));
    await user.type(screen.getByLabelText(/charge name/i), xssPayload);
    await user.clear(screen.getByLabelText(/amount quoted/i));
    await user.type(screen.getByLabelText(/amount quoted/i), '3000');
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );

    expect(screen.getByText(xssPayload)).toBeInTheDocument();
    expect(container.querySelectorAll('script').length).toBe(0);
    await expectAccessible(container);

    // Screen 5: Recovery Plan & Pre-Signing Action
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    expect(
      screen.getByRole('heading', { name: /get your buffer back\./i })
    ).toBeInTheDocument();
    expect(screen.getByText('Budget Breach Detected')).toBeInTheDocument();
    expect(screen.getAllByText('-₹1,000').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText('Reserve impact')).toBeInTheDocument();
    expect(screen.getByText('No levers active')).toBeInTheDocument();
    expect(screen.getByText('Split brokerage into Month-2 rent')).toBeInTheDocument();
    expect(
      screen.getByText(/Defers 50% of brokerage to next month/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/National Consumer Helpline \(1915\)/i)).toBeInTheDocument();
    await expectAccessible(container);

    // Toggle recovery switches and observe live Week-1 reserve update
    const switches = screen.getAllByRole('switch');
    expect(switches).toHaveLength(3);
    await user.click(switches[0]);
    expect(screen.getByText('+₹1,500 recovered')).toBeInTheDocument();
    expect(screen.getAllByText('+₹1,500 freed').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[1]);
    expect(screen.getByText('+₹4,250 recovered')).toBeInTheDocument();
    expect(screen.getAllByText('+₹4,250 freed').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[2]);
    expect(screen.getByText('+₹5,750 recovered')).toBeInTheDocument();
    expect(screen.getByText('+₹5,750 freed')).toBeInTheDocument();
    expect(screen.getByText('Safe zone cleared ✓')).toBeInTheDocument();
    expect(screen.getByText('₹4k Week-1 target cleared ✓')).toBeInTheDocument();
    expect(screen.getByText('Manageable, But Verify First')).toBeInTheDocument();

    // Copy Message button
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain('BTM / HSR Layout PG in Bengaluru');
    expect(screen.getByText('Copied!')).toBeInTheDocument();
  }, 15000);

  it('toggles Light/Dark theme, resets cleanly, and opens How it works & Privacy modal with focus trap', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Light / Dark theme toggle in Header
    const banner = screen.getByRole('banner');
    const themeToggle = within(banner).getByRole('button', {
      name: /switch to dark mode/i,
    });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    await user.click(themeToggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('smartmove-theme')).toBe('dark');
    expect(
      within(banner).getByRole('button', { name: /switch to light mode/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Blank Reset triggers immediately with no confirmation prompt
    await user.click(within(banner).getByRole('button', { name: /reset calculator/i }));
    expect(
      within(banner).queryByRole('group', { name: /confirm calculator reset/i })
    ).not.toBeInTheDocument();

    // Expand optional Setup Breakdown and verify auto-summing
    await user.type(screen.getByLabelText(/monthly rent/i), '9000');
    const breakdownBtn = screen.getByRole('button', { name: /break down\?/i });
    await user.click(breakdownBtn);
    expect(breakdownBtn).toHaveAttribute('aria-expanded', 'true');
    await user.type(screen.getByLabelText(/transport \/ auto/i), '800');
    await user.type(screen.getByLabelText(/bedding & mattress/i), '1200');
    await user.type(screen.getByLabelText(/wi-fi \/ router/i), '600');
    await user.type(screen.getByLabelText(/room basics/i), '400');
    expect(screen.getByLabelText(/estimated setup & shifting costs/i)).toHaveValue(3000);

    // When data has been entered, Reset shows inline confirmation; Cancel preserves data
    await user.click(within(banner).getByRole('button', { name: /reset calculator/i }));
    const confirmGroup = within(banner).getByRole('group', {
      name: /confirm calculator reset/i,
    });
    await user.click(within(confirmGroup).getByRole('button', { name: /cancel reset/i }));
    expect(screen.getByLabelText(/monthly rent/i)).toHaveValue(9000);

    // Confirming Reset clears inputs cleanly
    await user.click(within(banner).getByRole('button', { name: /reset calculator/i }));
    await user.click(
      within(banner).getByRole('button', { name: /confirm reset calculator/i })
    );
    expect(screen.getByLabelText(/monthly rent/i)).toHaveValue(null);
    expect(screen.getByLabelText(/estimated setup & shifting costs/i)).toHaveValue(null);
    expect(screen.queryByText('-₹3,000')).not.toBeInTheDocument();

    // Production Footer (no duplicate Reset or Light/Dark controls) & How it works & Privacy modal
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText('True-Cost Move Calculator')).toBeInTheDocument();
    expect(
      within(footer).getByText(/Illustrative city benchmarks · Confirm terms in writing/i)
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(/No login · Calculated locally in your browser/i)
    ).toBeInTheDocument();
    expect(within(footer).getByText(/© 2026 SmartMove/i)).toBeInTheDocument();
    expect(within(footer).getByText('Model Tenancy Act, 2021')).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: /nch 1915/i })).toHaveAttribute(
      'href',
      'https://consumerhelpline.gov.in'
    );
    expect(
      within(footer).queryByRole('button', { name: /reset calculator/i })
    ).not.toBeInTheDocument();
    expect(
      within(footer).queryByRole('button', { name: /switch to (light|dark) mode/i })
    ).not.toBeInTheDocument();

    const trigger = within(footer).getByRole('button', {
      name: /how it works & privacy/i,
    });
    trigger.focus();
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', {
      name: /how it works & privacy/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/what smartmove calculates/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/quote grade & illustrative city benchmarks/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/model tenancy act, 2021 & nch 1915/i)
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/local-browser privacy/i)).toBeInTheDocument();
    await expectAccessible(container);

    const closeBtn = within(dialog).getByRole('button', {
      name: /close how it works & privacy modal/i,
    });
    const nchDialogLink = within(dialog).getByRole('link', {
      name: /consumerhelpline\.gov\.in/i,
    });
    const gotItBtn = within(dialog).getByRole('button', { name: /got it/i });
    expect(closeBtn).toHaveFocus();

    // Tab wraps from last to first inside modal
    await user.tab();
    expect(nchDialogLink).toHaveFocus();
    await user.tab();
    expect(gotItBtn).toHaveFocus();
    await user.tab();
    expect(closeBtn).toHaveFocus();

    // Shift+Tab wraps from first to last
    await user.tab({ shift: true });
    expect(gotItBtn).toHaveFocus();

    // Escape closes and restores focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('supports 3-person shared flat splitting across all 5 screens with smart defaults', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const { container } = render(<App />);

    // Select Bengaluru + Shared Flat + 3 People
    const cityGroup = screen.getByRole('radiogroup', { name: /destination city/i });
    await user.click(within(cityGroup).getByRole('radio', { name: 'Bengaluru' }));

    const accomGroup = screen.getByRole('radiogroup', { name: /accommodation type/i });
    await user.click(within(accomGroup).getByRole('radio', { name: 'Shared Flat' }));

    const occupancyGroup = screen.getByRole('radiogroup', {
      name: /occupancy \/ group size/i,
    });
    await user.click(within(occupancyGroup).getByRole('radio', { name: '3 People' }));

    // Smart default: Shared Flat + 3 People defaults to Total quote (split by 3)
    const basisGroup = screen.getByRole('radiogroup', { name: /entered amounts are:/i });
    expect(
      within(basisGroup).getByRole('radio', { name: /total quote \(split by 3\)/i })
    ).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Your personal move-in cash')).toBeInTheDocument();

    // Switching to PG / Hostel defaults to My individual share
    await user.click(within(accomGroup).getByRole('radio', { name: 'PG / Hostel' }));
    expect(
      within(basisGroup).getByRole('radio', { name: /my individual share/i })
    ).toHaveAttribute('aria-checked', 'true');

    // Switch back to Shared Flat -> restores Total quote (split by 3)
    await user.click(within(accomGroup).getByRole('radio', { name: 'Shared Flat' }));
    expect(
      within(basisGroup).getByRole('radio', { name: /total quote \(split by 3\)/i })
    ).toHaveAttribute('aria-checked', 'true');

    await user.clear(screen.getByLabelText(/monthly rent/i));
    await user.type(screen.getByLabelText(/monthly rent/i), '30000');
    await user.clear(screen.getByLabelText(/security deposit asked/i));
    await user.type(screen.getByLabelText(/security deposit asked/i), '150000');
    await user.clear(screen.getByLabelText(/brokerage \/ joining fee/i));
    await user.type(screen.getByLabelText(/brokerage \/ joining fee/i), '15000');
    await user.clear(screen.getByLabelText(/estimated setup & shifting costs/i));
    await user.type(screen.getByLabelText(/estimated setup & shifting costs/i), '3000');
    await user.clear(screen.getByLabelText(/total available move-in cash/i));
    await user.type(screen.getByLabelText(/total available move-in cash/i), '80000');

    expect(screen.getByText('Your True Day-0 Cash Needed')).toBeInTheDocument();
    expect(screen.getAllByText('₹66,000').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText('Your 1/3 share · Full flat total: ₹1,98,000')
    ).toBeInTheDocument();
    expect(screen.getByText('₹14,000')).toBeInTheDocument();
    expect(screen.getAllByText('5.0× rent').length).toBeGreaterThanOrEqual(1);

    // Screen 2
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(
      screen.getAllByText(/Shared Flat \(3-sharing\)/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('Your 1/3 share · Full flat total: ₹1,98,000')
    ).toHaveLength(2);
    expect(screen.getByText('Within typical range')).toBeInTheDocument();

    // Exact calculation for shared 3-person split shows Whole quote ÷ 3 lines
    expect(
      screen.getByRole('button', { name: /see exact calculation/i })
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText(
        /Whole quote ÷ 3: Rent ₹30,000 ÷ 3 = ₹10,000 · Deposit ₹1,50,000 ÷ 3 = ₹50,000/i
      )
    ).toBeInTheDocument();

    // Screen 3
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(
      screen.getByText(/List all 3 occupants and each person's deposit share\./i)
    ).toBeInTheDocument();

    // Screen 4
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    expect(screen.getAllByText(/Your share: ₹1,000/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('₹67,000').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText('Your 1/3 share · Full flat total: ₹2,01,000')
    ).toBeInTheDocument();
    expect(screen.getAllByText('₹13,000').length).toBeGreaterThanOrEqual(1);

    // Screen 5
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    await expectAccessible(container);
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(writeTextMock.mock.calls[0][0]).toContain(
      'Koramangala / Indiranagar shared flat (3-sharing) in Bengaluru'
    );
  });

  it('updates locality presets, Meal Quality A/B/C/D extra food burn, and Screen 2 commute reality card', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const { container } = render(<App />);

    // Default Kolkata Sector V defaults to Walking (0–1 km)
    const distanceGroup = screen.getByRole('radiogroup', {
      name: /distance to college \/ office/i,
    });
    expect(
      within(distanceGroup).getByRole('radio', { name: /walking \(0–1 km\)/i })
    ).toHaveAttribute('aria-checked', 'true');

    // Selecting Karunamoyee auto-defaults distance to Nearby (2–4 km)
    const localityGroup = screen.getByRole('radiogroup', {
      name: /locality \/ micro-market/i,
    });
    await user.click(
      within(localityGroup).getByRole('radio', { name: 'Karunamoyee / Sec II' })
    );
    expect(
      within(distanceGroup).getByRole('radio', { name: /nearby \(2–4 km\)/i })
    ).toHaveAttribute('aria-checked', 'true');
    expect(
      screen.getByText(/Typical Karunamoyee PG bed: ₹6,000–₹8,000\/mo/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/monthly rent/i), '8000');
    await user.type(screen.getByLabelText(/security deposit asked/i), '16000');
    await user.type(screen.getByLabelText(/estimated setup & shifting costs/i), '3000');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '32000');

    // True Day-0 Cash Needed remains strictly Rent + Deposit + Brokerage + Setup (8000 + 16000 + 0 + 3000 = 27000)
    expect(screen.getAllByText('₹27,000').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Est. Monthly Burn')).toBeInTheDocument();
    expect(screen.getByText('₹9,000/mo')).toBeInTheDocument();

    // Test Self-assessed Meal Quality Grades (A / B / C / D) under Meals: Included
    const mealQualityGroup = screen.getByRole('radiogroup', {
      name: /meal quality \(self-check\)/i,
    });
    await user.click(
      within(mealQualityGroup).getByRole('radio', { name: /b · medium quality/i })
    );
    const extraFoodInput = screen.getByLabelText(/extra outside-food budget/i);
    expect(extraFoodInput).toHaveValue(1000);
    expect(screen.getByText('₹10,000/mo')).toBeInTheDocument();
    expect(screen.getAllByText('₹27,000').length).toBeGreaterThanOrEqual(1);

    await user.click(
      within(mealQualityGroup).getByRole('radio', { name: /d · not assured/i })
    );
    expect(extraFoodInput).toHaveValue(3000);
    expect(
      screen.getByText(/Meals marked 'included' may still require outside food\./i)
    ).toBeInTheDocument();
    expect(screen.getByText('₹12,000/mo')).toBeInTheDocument();
    expect(screen.getAllByText('₹27,000').length).toBeGreaterThanOrEqual(1);

    // Editable extra food input adjusts only Monthly Burn
    await user.clear(extraFoodInput);
    await user.type(extraFoodInput, '1500');
    expect(screen.getByText('₹10,500/mo')).toBeInTheDocument();
    expect(screen.getAllByText('₹27,000').length).toBeGreaterThanOrEqual(1);

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );

    expect(screen.getByText('Kolkata · Karunamoyee / Sec II')).toBeInTheDocument();
    expect(screen.getByText('Kolkata · PG / Hostel')).toBeInTheDocument();
    expect(screen.getByText('Grade A')).toBeInTheDocument();
    expect(screen.getByText('Safe to Proceed')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Quoted ₹8,000 is at the upper end of typical Karunamoyee PGs \(₹6,000–₹8,000\)\./i
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Meal check: Grade D · Not assured')).toBeInTheDocument();
    expect(screen.getAllByText('₹10,500/mo').length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText('₹8,000 rent + ₹1,000 commute + ₹1,500 extra food = ₹10,500/mo')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Staying 2–4 km away adds ~₹1,000\/mo in daily auto\/Metro fare/i)
    ).toBeInTheDocument();
    await expectAccessible(container);

    // Navigate back to Screen 1 to test Meals Not Included & custom food estimate
    await user.click(screen.getByRole('button', { name: /edit inputs/i }));
    const mealsGroup = screen.getAllByRole('radiogroup', {
      name: /meals \(optional\)/i,
    })[0];
    expect(
      within(mealsGroup).getByRole('radio', { name: /included in rent/i })
    ).toHaveAttribute('aria-checked', 'true');

    await user.click(within(mealsGroup).getByRole('radio', { name: /not included/i }));
    const foodInput = screen.getByLabelText(/est\. monthly food \/ mess/i);
    expect(foodInput).toHaveValue(3000);
    await user.clear(foodInput);
    await user.type(foodInput, '3500');

    // Day-0 total remains unaffected by monthly meals
    expect(screen.getAllByText('₹27,000').length).toBeGreaterThanOrEqual(1);

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getAllByText('₹12,500/mo').length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText('₹8,000 rent + ₹1,000 commute + ₹3,500 food = ₹12,500/mo')
    ).toBeInTheDocument();

    // Navigate to Screen 5 and check locality phrasing in WhatsApp script
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(writeTextMock.mock.calls[0][0]).toContain('for the Karunamoyee PG in Kolkata');
  });

  it('verifies Scenario A (₹0 brokerage donut, Grade C, 2027-01-04 cross-year dates, surprise breach, validation & dock clearance)', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Verify centered floating pill bottom nav, no extra quick-steps strip, main pb-6 & footer pb-28 clearance + external NCH 1915 attributes
    expect(screen.getByRole('main').className).toContain('pb-6');
    expect(
      screen.queryByRole('navigation', { name: /mobile quick steps/i })
    ).not.toBeInTheDocument();
    const mobileNav = screen.getByRole('navigation', {
      name: /mobile calculator steps/i,
    });
    expect(mobileNav.className).toContain('fixed');
    expect(mobileNav.className).toContain('z-50');
    expect(mobileNav.className).toContain('max-w-[390px]');
    expect(within(mobileNav).getByText('Recover')).toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(footer.firstElementChild?.className).toContain('pb-28');
    const nchLink = within(footer).getByRole('link', { name: /nch 1915/i });
    expect(nchLink).toHaveAttribute('target', '_blank');
    expect(nchLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Verify full Live Day-0 Estimate hero summary is visible directly (no collapsed sticky strip)
    expect(
      screen.getByRole('heading', { name: /live day-0 estimate/i })
    ).toBeInTheDocument();

    // Extreme currency bound rejection on Screen 1
    await user.type(screen.getByLabelText(/monthly rent/i), '999999999');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '50000');
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(
      screen.getByText('Monthly rent cannot exceed ₹10,00,00,000.')
    ).toBeInTheDocument();

    // Enter Scenario A: Kolkata -> Karunamoyee / Sec II -> Nearby -> Meals Included -> PG / Hostel -> Solo
    const localityGroup = screen.getByRole('radiogroup', {
      name: /locality \/ micro-market/i,
    });
    await user.click(
      within(localityGroup).getByRole('radio', { name: 'Karunamoyee / Sec II' })
    );

    await user.clear(screen.getByLabelText(/monthly rent/i));
    await user.type(screen.getByLabelText(/monthly rent/i), '8000');
    await user.clear(screen.getByLabelText(/security deposit asked/i));
    await user.type(screen.getByLabelText(/security deposit asked/i), '24000');
    await user.clear(screen.getByLabelText(/brokerage \/ joining fee/i));
    await user.type(screen.getByLabelText(/brokerage \/ joining fee/i), '0');
    await user.clear(screen.getByLabelText(/estimated setup & shifting costs/i));
    await user.type(screen.getByLabelText(/estimated setup & shifting costs/i), '3500');
    await user.clear(screen.getByLabelText(/total available move-in cash/i));
    await user.type(screen.getByLabelText(/total available move-in cash/i), '37500');
    await user.clear(screen.getByLabelText(/planned move-in date/i));
    await user.type(screen.getByLabelText(/planned move-in date/i), '2027-01-04');

    expect(screen.getAllByText('04 Jan 2027').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('₹35,500').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('₹2,000').length).toBeGreaterThanOrEqual(1);

    // Screen 2: Grade C, ₹0 brokerage row, Model Tenancy Act 2021
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getAllByText('₹35,500')).toHaveLength(3);
    expect(screen.getByText('Grade C')).toBeInTheDocument();
    expect(screen.getByText('0% of total')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByText(/Model Tenancy Act, 2021/i)
    ).toBeInTheDocument();

    // Screen 3: Cross-year date math 2027-01-04 -> T-5 = 30 Dec 2026
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(screen.getByText('30 Dec')).toBeInTheDocument();
    expect(screen.getByText(/T-5 Days · 30 Dec 2026/i)).toBeInTheDocument();

    // Screen 4: Surprise fee validation + Refundable toggle + Painting Fee breach
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    await user.type(screen.getByLabelText(/charge name/i), 'Custom Test Fee');
    await user.type(screen.getByLabelText(/amount quoted/i), '100000001');
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /enter a surprise charge amount up to ₹10,00,00,000/i
    );

    const chargeTypeGroup = screen.getByRole('radiogroup', { name: /charge type/i });
    await user.click(within(chargeTypeGroup).getByRole('radio', { name: 'Refundable' }));
    await user.clear(screen.getByLabelText(/amount quoted/i));
    await user.type(screen.getByLabelText(/amount quoted/i), '1000');
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    expect(screen.getByText('Custom Test Fee')).toBeInTheDocument();
    expect(screen.getAllByText(/^Refundable$/i)).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: /^remove custom test fee$/i }));

    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );

    // Screen 5: -₹1,000 Budget Breach & ₹0-brokerage dynamic Lever 2 label
    expect(screen.getByText('Budget Breach Detected')).toBeInTheDocument();
    expect(screen.getAllByText('-₹1,000').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText('Split fee into Month-2 rent')).toBeInTheDocument();
    expect(
      screen.getByText(/Defers 50% of the surprise fee to next month/i)
    ).toBeInTheDocument();
  });

  it('stress-tests ReserveTrajectoryChart scaling, clipboard error fallback, restricted localStorage, checklist totals, HeroRouteMap mask & ErrorBoundary', async () => {
    const user = userEvent.setup();

    // 1. ReserveTrajectoryChart: all-negative dataset
    const { rerender, container } = render(
      <ReserveTrajectoryChart
        originalReserve={-2000}
        baseNewReserve={-5000}
        simulatedReserve={-2000}
        totalRecovered={3000}
      />
    );
    expect(screen.getByText('-₹5,000')).toBeInTheDocument();
    expect(screen.getAllByText('-₹2,000').length).toBe(2);
    expect(screen.getByText('₹6,000')).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('NaN');

    // 2. ReserveTrajectoryChart: crossing-zero dataset
    rerender(
      <ReserveTrajectoryChart
        originalReserve={2000}
        baseNewReserve={-3500}
        simulatedReserve={1500}
        totalRecovered={5000}
      />
    );
    expect(screen.getByText('-₹3,500')).toBeInTheDocument();
    expect(screen.getByText('₹1,500')).toBeInTheDocument();
    expect(screen.getByText('₹2,500')).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('NaN');

    // 3. ReserveTrajectoryChart: zero & all-positive dataset
    rerender(
      <ReserveTrajectoryChart
        originalReserve={7000}
        baseNewReserve={0}
        simulatedReserve={12000}
        totalRecovered={12000}
      />
    );
    expect(screen.getByText('₹7,000')).toBeInTheDocument();
    expect(screen.getByText('₹12,000')).toBeInTheDocument();
    expect(screen.getByText('Safe zone cleared ✓')).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('NaN');

    // 4. Restricted localStorage never crashes App & HeroRouteMap applies WebKit + standard radial mask
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    const appRender = render(<App />);
    const maskedDiv = appRender.container.querySelector('[style*="radial-gradient"]');
    expect(maskedDiv).not.toBeNull();
    expect(maskedDiv?.getAttribute('style')).toContain('mask-image');

    // Checklist pre-move + move-in-day invariant === 7 total
    await user.type(screen.getByLabelText(/monthly rent/i), '8000');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '20000');
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(screen.getByText('0 of 7 urgent checks done')).toBeInTheDocument();
    expect(screen.getByText('0 / 4 done')).toBeInTheDocument();
    expect(screen.getByText('0 / 3 done')).toBeInTheDocument();

    // Clipboard missing & execCommand failing gracefully
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    document.execCommand = vi.fn().mockImplementation(() => {
      throw new Error('Copy blocked');
    });
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    await user.click(screen.getByRole('button', { name: /^painting & room prep fee/i }));
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(
      screen.getByRole('heading', { name: /get your buffer back\./i })
    ).toBeInTheDocument();

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();

    // 5. ErrorBoundary catches unexpected render errors cleanly
    const consoleErrSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;
    function BrokenChild() {
      if (shouldThrow) throw new Error('Simulated render crash');
      return <p>Recovered UI</p>;
    }
    const eb = render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    );
    expect(eb.getByRole('alert')).toHaveTextContent(/something went wrong/i);
    shouldThrow = false;
    await user.click(eb.getByRole('button', { name: /reload calculator/i }));
    expect(eb.getByText('Recovered UI')).toBeInTheDocument();
    consoleErrSpy.mockRestore();
  });
});
