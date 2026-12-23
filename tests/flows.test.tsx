import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import App from '../src/App';

async function expectAccessible(container: HTMLElement) {
  const results = await axe(container, {
    rules: {
      'color-contrast': { enabled: false },
    },
  });
  expect(results).toHaveNoViolations();
}

describe('SmartMove end-to-end flows & accessibility', () => {
  it('blocks blank or zero rent on Screen 1 and shows accessible alerts', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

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
      screen.getByRole('heading', { name: /plan your move\./i })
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
    expect(
      screen.getByText(/PG norm: 1–2 mo · Shared flat norm: 4–6 mo/i)
    ).toBeInTheDocument();

    const radioGroup = screen.getByRole('radiogroup', { name: /accommodation type/i });
    await user.click(within(radioGroup).getByRole('radio', { name: 'Shared Flat' }));
    expect(screen.getByText(/Active benchmark: 4–6 mo rent/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/monthly rent/i), '10000');
    await user.type(screen.getByLabelText(/security deposit asked/i), '50000');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '80000');

    // Live Day-0 Estimate updates on Screen 1 before submitting (10000 + 50000 + 3000 setup)
    expect(screen.getByText('₹63,000')).toBeInTheDocument();

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );

    expect(
      screen.getByRole('heading', { name: /know the true cost\./i })
    ).toBeInTheDocument();
    expect(screen.getByText('Within typical range')).toBeInTheDocument();
  });

  it('walks through full 5-screen Sample Scenario including XSS safety, recovery, copy & axe checks', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const { container } = render(<App />);

    // Load Sample scenario
    const demoButtons = screen.getAllByRole('button', { name: /sample scenario/i });
    await user.click(demoButtons[0]);

    expect(screen.getByLabelText(/monthly rent/i)).toHaveValue(11000);
    expect(screen.getByLabelText(/security deposit asked/i)).toHaveValue(33000);
    expect(screen.getByLabelText(/total available move-in cash/i)).toHaveValue(55000);
    expect(screen.getByText('₹53,000')).toBeInTheDocument();

    // Screen 2: Breakdown & Benchmark Flag
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getAllByText('₹53,000')).toHaveLength(2);
    expect(screen.getByText('₹2,000')).toBeInTheDocument();
    expect(screen.getByText('Grade C')).toBeInTheDocument();
    expect(screen.getByText('High Risk — Pause Token')).toBeInTheDocument();
    expect(screen.getByText('Above city norm')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByText(/Model Tenancy Act, 2021/i)
    ).toBeInTheDocument();
    await expectAccessible(container);

    // Screen 3: Day-0 Checklist
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(
      screen.getByRole('heading', { name: /get day-0 ready\./i })
    ).toBeInTheDocument();
    expect(screen.getByText('0 of 6 done')).toBeInTheDocument();
    expect(screen.getAllByText(/T-5 Days ·/i).length).toBe(1);

    const broadbandCheckbox = screen.getByRole('checkbox', {
      name: /pre-book broadband/i,
    });
    await user.click(broadbandCheckbox);
    expect(screen.getByText('1 of 6 done')).toBeInTheDocument();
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
    await user.clear(screen.getByLabelText(/amount demanded/i));
    await user.type(screen.getByLabelText(/amount demanded/i), '3000');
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
    expect(screen.getAllByText('-₹1,000')).toHaveLength(5);
    expect(screen.getByText('Reserve impact')).toBeInTheDocument();
    expect(screen.getByText('No levers active')).toBeInTheDocument();
    expect(screen.getByText(/National Consumer Helpline \(1915\)/i)).toBeInTheDocument();
    await expectAccessible(container);

    // Toggle recovery switches and observe live Week-1 reserve update
    const switches = screen.getAllByRole('switch');
    expect(switches).toHaveLength(3);
    await user.click(switches[0]);
    expect(screen.getByText('+₹1,500 recovered')).toBeInTheDocument();
    expect(screen.getByText('+₹1,500 freed')).toBeInTheDocument();
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[1]);
    expect(screen.getByText('+₹4,250 recovered')).toBeInTheDocument();
    expect(screen.getByText('+₹4,250 freed')).toBeInTheDocument();
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[2]);
    expect(screen.getByText('+₹5,750 recovered')).toBeInTheDocument();
    expect(screen.getByText('+₹5,750 freed')).toBeInTheDocument();
    expect(screen.getByText('Manageable, But Verify First')).toBeInTheDocument();

    // Copy Message button
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain('BTM / HSR Layout PG in Bengaluru');
    expect(screen.getByText('Copied!')).toBeInTheDocument();
  });

  it('opens Prototype Scope modal, traps focus, closes on Escape, and passes axe check', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const scopeTriggers = screen.getAllByRole('button', { name: /prototype scope/i });
    const trigger = scopeTriggers[0];
    trigger.focus();
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: /prototype scope/i });
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /solo & shared occupancy \(1–4 people\) personal day-0 share calculator/i
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /illustrative city & locality zone benchmarks \+ distance commute estimate/i
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /optional meal-cost monthly burn check & objective quote grade \(a \/ b \/ c\)/i
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/planned for later \/ out of scope \(v2\)/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /verified grade a \/ b \/ c partner pg & shared-flat directory/i
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/live gps map routing & real-time pg listing prices/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/ongoing monthly roommate bill\/expense splitting/i)
    ).toBeInTheDocument();
    await expectAccessible(container);

    const closeBtn = within(dialog).getByRole('button', {
      name: /close prototype scope modal/i,
    });
    const gotItBtn = within(dialog).getByRole('button', { name: /got it/i });
    expect(closeBtn).toHaveFocus();

    // Tab wraps from last to first inside modal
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

    // Verify footer content and footer Prototype Scope button
    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByText('True-Cost Move Calculator · PG & Shared-Flat Edition')
    ).toBeInTheDocument();
    expect(
      within(footer).getByText('No login · Calculated locally in your browser')
    ).toBeInTheDocument();
    expect(within(footer).getByText('© 2026 SmartMove')).toBeInTheDocument();
    expect(within(footer).getByText('Model Tenancy Act, 2021')).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: /nch 1915/i })).toHaveAttribute(
      'href',
      'https://consumerhelpline.gov.in'
    );
    expect(screen.queryByText(/team vector doom/i)).not.toBeInTheDocument();

    await user.click(within(footer).getByRole('button', { name: /prototype scope/i }));
    expect(
      await screen.findByRole('dialog', { name: /prototype scope/i })
    ).toBeInTheDocument();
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
    expect(screen.getByText('₹66,000')).toBeInTheDocument();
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

  it('updates locality presets, default distance commute band, and Screen 2 commute reality card', async () => {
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
    await user.type(screen.getByLabelText(/total available move-in cash/i), '32000');

    // True Day-0 Cash Needed remains strictly Rent + Deposit + Brokerage + Setup (8000 + 16000 + 0 + 3000 = 27000)
    expect(screen.getByText('₹27,000')).toBeInTheDocument();
    expect(screen.getByText('Est. Monthly Burn')).toBeInTheDocument();
    expect(screen.getByText('₹9,000/mo')).toBeInTheDocument();

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );

    expect(
      screen.getByText('Kolkata · Karunamoyee / Sec II · PG / Hostel')
    ).toBeInTheDocument();
    expect(screen.getByText('Grade A')).toBeInTheDocument();
    expect(screen.getByText('Safe to Proceed')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Quoted ₹8,000 is at the upper end of typical Karunamoyee PGs \(₹6,000–₹8,000\)\./i
      )
    ).toBeInTheDocument();
    expect(screen.getByText('₹9,000/mo')).toBeInTheDocument();
    expect(
      screen.getByText('₹8,000 rent + ₹1,000 commute + ₹0 meals (included) = ₹9,000/mo')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Staying 2–4 km away adds ~₹1,000\/mo in daily auto\/Metro fare/i)
    ).toBeInTheDocument();
    await expectAccessible(container);

    // Navigate back to Screen 1 to test Optional Meals toggle & custom food estimate
    await user.click(screen.getByRole('button', { name: /edit inputs/i }));
    const mealsGroup = screen.getByRole('radiogroup', { name: /meals \(optional\)/i });
    expect(
      within(mealsGroup).getByRole('radio', { name: /included in rent/i })
    ).toHaveAttribute('aria-checked', 'true');

    await user.click(within(mealsGroup).getByRole('radio', { name: /not included/i }));
    const foodInput = screen.getByLabelText(/est\. monthly food \/ mess/i);
    expect(foodInput).toHaveValue(3000);
    await user.clear(foodInput);
    await user.type(foodInput, '3500');

    // Day-0 total remains unaffected by monthly meals
    expect(screen.getByText('₹27,000')).toBeInTheDocument();

    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getByText('₹12,500/mo')).toBeInTheDocument();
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

    // Verify mobile dock & footer pb-28 clearance + external NCH 1915 attributes
    const mobileNav = screen.getByRole('navigation', {
      name: /mobile calculator steps/i,
    });
    expect(mobileNav.className).toContain('fixed bottom-4');
    expect(mobileNav.className).toContain('max-w-[366px]');
    const footer = screen.getByRole('contentinfo');
    expect(footer.firstElementChild?.className).toContain('pb-28');
    const nchLink = within(footer).getByRole('link', { name: /nch 1915/i });
    expect(nchLink).toHaveAttribute('target', '_blank');
    expect(nchLink).toHaveAttribute('rel', 'noopener noreferrer');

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

    expect(screen.getByText('₹35,500')).toBeInTheDocument();
    expect(screen.getByText('₹2,000')).toBeInTheDocument();

    // Screen 2: Grade C, ₹0 brokerage row, Model Tenancy Act 2021
    await user.click(
      screen.getAllByRole('button', { name: /calculate true move-in cost/i })[0]
    );
    expect(screen.getAllByText('₹35,500')).toHaveLength(2);
    expect(screen.getByText('Grade C')).toBeInTheDocument();
    expect(screen.getByText('0% of total')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByText(/Model Tenancy Act, 2021/i)
    ).toBeInTheDocument();

    // Screen 3: Cross-year date math 2027-01-04 -> T-5 = 30 Dec 2026
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(screen.getByText('30 Dec')).toBeInTheDocument();
    expect(screen.getByText(/T-5 Days · .*30 Dec.*2026/i)).toBeInTheDocument();

    // Screen 4: Surprise fee validation + Refundable toggle + Painting Fee breach
    await user.click(
      screen.getByRole('button', { name: /broker added a surprise charge\?/i })
    );
    await user.type(screen.getByLabelText(/charge name/i), 'Custom Test Fee');
    await user.type(screen.getByLabelText(/amount demanded/i), '100000001');
    await user.click(
      screen.getByRole('button', { name: /add surprise charge to list/i })
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /enter a surprise charge amount up to ₹10,00,00,000/i
    );

    const chargeTypeGroup = screen.getByRole('radiogroup', { name: /charge type/i });
    await user.click(within(chargeTypeGroup).getByRole('radio', { name: 'Refundable' }));
    await user.clear(screen.getByLabelText(/amount demanded/i));
    await user.type(screen.getByLabelText(/amount demanded/i), '1000');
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

    // Screen 5: -₹1,000 Budget Breach
    expect(screen.getByText('Budget Breach Detected')).toBeInTheDocument();
    expect(screen.getAllByText('-₹1,000').length).toBeGreaterThanOrEqual(4);
  });
});
