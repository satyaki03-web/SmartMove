# SmartMove · True-Cost Move Calculator (PG & Shared-Flat Edition)

A zero-login, client-side financial planning tool that helps students and early-career renters in India verify their true Day-0 move-in cash requirement, benchmark security deposits against local norms, track time-anchored move-in checks, and recover from signing-day surprise charges before transferring a token advance.

---

## 1. Key Features (5-Screen Linear Flow)

1. **Move Inputs (`src/components/Screen1Inputs.tsx`)**: Captures city (`Kolkata`, `Bengaluru`, `Pune`, `Mumbai`, `Delhi NCR`), locality micro-market, commute distance band, meal inclusion & Meal Quality A–D self-check, accommodation type (`PG / Hostel` or `Shared Flat`), Solo–4 occupancy sharing, monthly rent, deposit asked, brokerage fee, setup cost (with optional auto-summing breakdown), available cash, and planned move-in date.
2. **True-Cost Breakdown & Benchmark Flag (`src/components/Screen2Breakdown.tsx`)**: Displays total upfront cash needed, remaining Week-1 reserve, deposit-to-rent multiplier benchmarked against `CITY_NORMS` and the Model Tenancy Act, 2021, an interactive SVG donut breakdown with Recoverable vs. Spent Upfront totals, collapsible plugged-in calculation formulas, Quote Grade A/B/C rating, and Effective Monthly Burn.
3. **Day-0 Move-In Checklist (`src/components/Screen3Checklist.tsx`)**: Computes target dates from `moveInDate` (`T-5` broadband booking, `T-3` lock-in verification, `T-2` hidden-fee & meal checks, and Day-0 evidence tasks) with live completion tracking and an optional `Week 2+` drawer.
4. **Surprise Fee Stress Test (`src/components/Screen4SurpriseFee.tsx`)**: Logs unexpected signing-day charges using selectable quick-fill presets or custom inputs with duplicate detection, and previews the immediate impact on the Week-1 reserve.
5. **Recovery Plan & Pre-Signing Action (`src/components/Screen5Recovery.tsx` & `src/components/RecoverySimulator.tsx`)**: Compares Before vs. After reserves, visualizes the buffer trajectory waterfall (`ReserveTrajectoryChart.tsx`), simulates three capped cash-recovery levers, and generates a copy-ready WhatsApp pre-signing script.

## 2. Tech Stack

- **Core**: React 19.3.1, TypeScript, Vite 8.4.4, Tailwind CSS 4.3.5, Lucide icons
- **Typography**: `Plus Jakarta Sans` (weights 600, 700, 800) for headings and display figures; `Inter` (weights 400, 500, 600) for UI labels and tabular-nums financial figures
- **Theme Tokens (`src/styles/tokens.css`)**: Light and dark mode palettes with high-contrast pastel status accents and semantic CSS variables

## 3. Accessibility & Privacy Posture

- **WCAG 2.2 AA**: Skip link (`#main-content`), landmark regions (`header`, `nav`, `main`), `role="radiogroup"` / `role="switch"` / `role="progressbar"`, `aria-live="polite"` financial updates, `role="alert"` inline form errors, and `HowItWorksModal` keyboard focus trap with `Escape` restoration.
- **Privacy & Security**: 100% local browser execution with zero server calls, optional Light/Dark theme saved in `localStorage`, React text escaping (`no dangerouslySetInnerHTML` or `eval`), bounded numeric validation, React `ErrorBoundary`, and a restrictive Content Security Policy `<meta>` in `index.html`.

## 4. Getting Started & Scripts

```bash
npm install
npm run dev
```

| Script                  | Purpose                                                     |
| :---------------------- | :---------------------------------------------------------- |
| `npm run dev`           | Start local Vite development server on port 3000            |
| `npm run build`         | Typecheck (`tsc --noEmit`) and build production bundle      |
| `npm run preview`       | Preview built production bundle locally                     |
| `npm run lint`          | Run TypeScript (`tsc --noEmit`) and ESLint checks           |
| `npm run format`        | Format repository files with Prettier                       |
| `npm run format:check`  | Verify Prettier formatting                                  |
| `npm test`              | Run Vitest unit and integration test suite                  |
| `npm run test:coverage` | Run Vitest with V8 coverage enforcement (`src/lib/` >= 80%) |

## 5. License

Released under the [MIT License](./LICENSE).
