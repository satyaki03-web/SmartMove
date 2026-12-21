# SmartMove · True-Cost Move Calculator (PG & Shared-Flat Edition)

A zero-login, client-side financial planning tool that helps students and early-career renters in India verify their true Day-0 move-in cash requirement, benchmark security deposits against local norms, track time-anchored move-in checks, and recover from signing-day surprise charges before transferring a token advance.

---

## 1. Problem Statement & Target Persona

First-time movers aged 18 to 25 relocating into PGs or shared flats across Indian cities frequently budget only for monthly rent and quoted deposit, overlooking brokerage, room setup costs, and last-minute signing-day charges (unlisted painting fees, society move-in charges, KYC processing). SmartMove exposes the true Day-0 cash outlay and remaining Week-1 reserve in under three minutes, before any money leaves the renter's account.

## 2. Live Demo & Screenshots

- **Live Deployment:** `[add deployed URL]`
- **Screenshots:** `[add screenshot paths]`

## 3. Key Features (5-Screen Linear Flow)

1. **Move Inputs (`src/components/Screen1Inputs.tsx`)**: Captures city (`Kolkata`, `Bengaluru`, `Pune`, `Mumbai`, `Delhi NCR`), accommodation type (`PG / Hostel` or `Shared Flat`), monthly rent, deposit asked, brokerage fee, setup cost, available cash, and planned move-in date. Blocks blank or zero rent and cash with inline validation alerts, and provides a one-click **Sample scenario** (Bengaluru PG move).
2. **True-Cost Breakdown & Benchmark Flag (`src/components/Screen2Breakdown.tsx`)**: Displays total upfront cash needed, remaining Week-1 reserve, deposit-to-rent multiplier benchmarked against `CITY_NORMS`, and an itemized cost ledger.
3. **Day-0 Move-In Checklist (`src/components/Screen3Checklist.tsx`)**: Computes target dates from `moveInDate` (T-5 broadband booking, T-3 lock-in verification, T-2 hidden-fee confirmation, and Day-0 evidence tasks) with live completion tracking.
4. **Surprise Fee Stress Test (`src/components/Screen4SurpriseFee.tsx`)**: Logs unexpected signing-day charges using selectable quick-fill presets or custom inputs with duplicate detection, and previews the immediate impact on the Week-1 reserve.
5. **Recovery Plan & Pre-Signing Action (`src/components/Screen5Recovery.tsx` & `src/components/RecoverySimulator.tsx`)**: Compares Before vs. After reserves, simulates three cash-recovery levers, and generates a copy-ready WhatsApp pre-signing script.

## 4. Architecture & Repository Structure

```text
smartmove/
  public/
    favicon.svg                  # Brass square + house outline SVG icon
  src/
    components/
      CurrencyField.tsx          # Accessible ₹ input control with inline alert binding
      Footer.tsx                 # Team attribution & illustrative disclaimer footer
      Header.tsx                 # Top bar, Sample scenario, Prototype Scope & responsive nav
      Icons.tsx                  # Inline 1.5px stroke SVGs (zero external icon libraries)
      LiveSummarySidebar.tsx     # Sticky Jet Black Day-0 estimate + 2-col Pastel Bento KPIs
      PageHeader.tsx             # Step badge, highlighted display heading & location pill
      PrototypeScopeModal.tsx    # Lazy-loaded dialog with keyboard focus trap & Escape handling
      RecoverySimulator.tsx      # Interactive 3-lever buffer recovery switches
      Screen1Inputs.tsx          # Screen 1 form & validation
      Screen2Breakdown.tsx       # Screen 2 SVG donut breakdown & Model Tenancy Act banner
      Screen3Checklist.tsx       # Screen 3 date-anchored move-in checklist & Week 2+ drawer
      Screen4SurpriseFee.tsx     # Screen 4 surprise fee entry, presets & duplicate guard
      Screen5Recovery.tsx        # Screen 5 Before/After summary, simulator & message copy
    data/
      constants.ts               # Domain types, city norms, presets, checklist items & constants
    lib/
      benchmarks.ts              # City deposit norm lookup & above-norm evaluation
      calculations.ts            # Validation, upfront totals, reserve tones & recovery simulation
      checklist.ts               # Local ISO date math & Indian date formatting
      formatters.ts              # Indian digit grouping (₹), multipliers, demo state & scripts
    styles/
      tokens.css                 # Light and dark color-scheme CSS custom properties
      global.css                 # Base typography, tabular numerals, surface-card & skip-link
    App.tsx                      # Linear 5-step state machine & lazy modal boundary
    main.tsx                     # Application entry point
  tests/
    setup.ts                     # Testing Library cleanup, vitest-axe matchers & jsdom stubs
    lib.test.ts                  # Pure logic unit tests (12 tests)
    flows.test.tsx               # End-to-end flow, XSS & axe accessibility tests (4 tests)
  index.html                     # Restrictive CSP meta tags, Open Graph & Google Fonts
  eslint.config.js               # Flat ESLint config with jsx-a11y, react-hooks & no-console
  vitest.config.ts               # Vitest jsdom + v8 coverage configuration (80% threshold)
  vite.config.ts                 # Vite 8 + React + Tailwind CSS v4 config
  LICENSE                        # MIT License
```

## 5. Domain Logic, Formulas & Constants

- **Total Upfront Cash**: `deposit + rent + brokerage + setup + sum(surpriseCharges)` (`calculateTotalUpfrontCash`)
- **Week-1 Reserve & Shortfall**: `availableCash - totalOutlay` (`calculateWeek1Reserve`), compared against `HEALTHY_RESERVE_THRESHOLD` (`4000` INR) in `evaluateReserveTone` (`< 0` shortfall, `< 4000` tight, `>= 4000` healthy)
- **Deposit Benchmark**: `deposit / rent` compared against `CITY_NORMS[city][accommodationType].max` (`evaluateDepositBenchmark`)
- **Checklist Schedule**: `moveInDate` shifted by `BROADBAND_LEAD_DAYS` (`-5`), `LOCKIN_CHECK_LEAD_DAYS` (`-3`), `HIDDEN_FEES_CHECK_LEAD_DAYS` (`-2`), and `0` (`shiftISODate`)
- **Recovery Simulator**:
  - Lever 1: `round(surpriseTotal * RECOVERY_WAIVE_RATE)` (`0.5`)
  - Lever 2: `round((brokerage > 0 ? brokerage : surpriseTotal) * RECOVERY_SPLIT_RATE)` (`0.5`)
  - Lever 3: `min(RECOVERY_DEFER_SETUP_CAP, setup > 0 ? setup : RECOVERY_DEFER_SETUP_CAP)` (`1500`)

## 6. Tech Stack & Design System

- **Core**: React 19.3.1, TypeScript, Vite 8.4.4, Tailwind CSS 4.3.5
- **Typography**: `Plus Jakarta Sans` (weights 600, 700, 800) for headings and display figures; `Inter` (weights 400, 500, 600) for UI labels and tabular-nums financial figures
- **Theme Tokens (`src/styles/tokens.css`)**: Neutral light canvas (`#F4F4F6`), crisp rounded card surfaces (`#FFFFFF`), hairline borders (`#E4E4EA`), Jet Black primary (`#0B0B0E`), and pastel bento semantic fills (Lime `#D9FF66`, Lavender `#DDD6FE`, Butter `#FEF3A2`, Blush Coral `#FFD6E0`)

## 7. Accessibility & Security Posture

- **WCAG 2.2 AA**: Skip link (`#main-content`), landmark regions (`header`, `nav`, `main`), `role="radiogroup"` / `role="switch"` / `role="progressbar"`, `aria-live="polite"` financial updates, `role="alert"` inline form errors, and `PrototypeScopeModal` keyboard focus trap with `Escape` restoration.
- **Security**: 100% client-side execution with zero network calls, zero `localStorage` persistence, React JSX text escaping (no `dangerouslySetInnerHTML` or `eval`), length/bounds checks (`MAX_LABEL_LENGTH = 60`, `MAX_CURRENCY_INPUT = 100000000`), and a restrictive Content Security Policy `<meta>` in `index.html`.

## 8. Getting Started & Available Scripts

```bash
npm install
npm run dev
```

| Script                  | Purpose                                                     |
| :---------------------- | :---------------------------------------------------------- |
| `npm run dev`           | Start local Vite development server on port 3000            |
| `npm run build`         | Build production bundle into `dist/`                        |
| `npm run preview`       | Preview built production bundle locally                     |
| `npm run lint`          | Run TypeScript (`tsc --noEmit`) and ESLint checks           |
| `npm run format`        | Format repository files with Prettier                       |
| `npm run format:check`  | Verify Prettier formatting                                  |
| `npm test`              | Run Vitest unit and integration test suite                  |
| `npm run test:coverage` | Run Vitest with V8 coverage enforcement (`src/lib/` >= 80%) |

## 9. Testing & Coverage Summary

- **Unit Tests (`tests/lib.test.ts`, 12 tests)**: Covers input parsing, Screen 1 validation, upfront totals, Week-1 reserve tones, recovery lever math, all 5 city norms across PG and Shared Flat modes, checklist month/year/leap-year boundary shifts, Indian digit grouping (`₹1,50,000`), and pre-signing message generation.
- **Flow & Accessibility Tests (`tests/flows.test.tsx`, 4 tests)**: Exercises blank/zero rent blocking, live city and accommodation-type norm updates, full 5-screen Sample Scenario walkthrough, XSS script-tag escaping in surprise-fee labels, clipboard script copy, `PrototypeScopeModal` focus trapping, and automated `vitest-axe` audits across all 5 screens and the modal.

## 10. Known Limitations & Out-of-Scope Items

- Sample city deposit norms in `CITY_NORMS` are illustrative prototype benchmarks rather than live market feeds.
- Excluded from MVP scope: PDF lease OCR scanning, direct broadband or mover booking integrations, and multi-roommate expense splitting.

## 11. Team & License

Built by **Team Vector Doom**: Satyaki Mukherjee, Shayan Saha, and Sayon Nath.

Released under the [MIT License](./LICENSE).
