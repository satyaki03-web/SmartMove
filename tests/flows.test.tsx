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
      screen.getByRole('button', { name: /calculate true move-in cost/i })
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
      screen.getByRole('heading', { name: /check your real day-0 cash requirement/i })
    ).toBeInTheDocument();

    // Zero rent also blocked
    await user.type(screen.getByLabelText(/monthly rent/i), '0');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '50000');
    await user.click(
      screen.getByRole('button', { name: /calculate true move-in cost/i })
    );
    expect(
      screen.getByText('Enter a monthly rent greater than ₹0 to calculate.')
    ).toBeInTheDocument();
  });

  it('updates city norms and accommodation toggle live across Screens 1 and 2', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText(/^city$/i), 'Bengaluru');
    expect(
      screen.getByText(/PG norm: 1–2 mo · Shared flat norm: 4–6 mo/i)
    ).toBeInTheDocument();

    const radioGroup = screen.getByRole('radiogroup', { name: /accommodation type/i });
    await user.click(within(radioGroup).getByRole('radio', { name: 'Shared Flat' }));
    expect(screen.getByText(/Active benchmark: 4–6 mo rent/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/monthly rent/i), '10000');
    await user.type(screen.getByLabelText(/security deposit asked/i), '50000');
    await user.type(screen.getByLabelText(/total available move-in cash/i), '80000');

    await user.click(
      screen.getByRole('button', { name: /calculate true move-in cost/i })
    );

    expect(
      screen.getByRole('heading', { name: /true-cost breakdown & benchmark flag/i })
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

    // Screen 2: Breakdown & Benchmark Flag
    await user.click(
      screen.getByRole('button', { name: /calculate true move-in cost/i })
    );
    expect(screen.getAllByText('₹53,000')).toHaveLength(2);
    expect(screen.getByText('₹2,000')).toBeInTheDocument();
    expect(screen.getByText('Above city norm')).toBeInTheDocument();
    await expectAccessible(container);

    // Screen 3: Day-0 Checklist
    await user.click(screen.getByRole('button', { name: /view my day-0 checklist/i }));
    expect(
      screen.getByRole('heading', { name: /day-0 move-in checklist/i })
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
    await expectAccessible(container);

    // Screen 4: Surprise Fee (validation, XSS payload escaping, preset/custom entry)
    await user.click(
      screen.getByRole('button', { name: /\+ broker added a surprise charge\?/i })
    );
    expect(
      screen.getByRole('heading', { name: /unexpected signing-day charge\?/i })
    ).toBeInTheDocument();

    // Reject empty/0 charge
    await user.click(
      screen.getByRole('button', { name: /recalculate budget & recovery plan/i })
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      /add at least one surprise charge greater than ₹0/i
    );

    // Test XSS string in charge label
    const xssPayload = "<script>alert('xss')</script>";
    await user.type(screen.getByLabelText(/charge name/i), xssPayload);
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
      screen.getByRole('heading', { name: /recovery plan & pre-signing action/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Budget Breach Detected')).toBeInTheDocument();
    expect(screen.getByText('-₹1,000')).toBeInTheDocument();
    await expectAccessible(container);

    // Toggle recovery switches and observe live Week-1 reserve update
    const switches = screen.getAllByRole('switch');
    expect(switches).toHaveLength(3);
    await user.click(switches[0]);
    expect(screen.getByText('+₹1,500 recovered')).toBeInTheDocument();
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[1]);
    expect(screen.getByText('+₹4,250 recovered')).toBeInTheDocument();
    expect(screen.getByText('Tight Week-1 Buffer')).toBeInTheDocument();

    await user.click(switches[2]);
    expect(screen.getByText('+₹5,750 recovered')).toBeInTheDocument();
    expect(screen.getByText('Manageable, But Verify First')).toBeInTheDocument();

    // Copy Message button
    await user.click(screen.getByRole('button', { name: /copy message/i }));
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain('Bengaluru PG');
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
  });
});
