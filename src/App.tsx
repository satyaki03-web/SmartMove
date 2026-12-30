import { Suspense, lazy, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, ThemeMode } from './components/Header';
import { Screen1Inputs } from './components/Screen1Inputs';
import { Screen2Breakdown } from './components/Screen2Breakdown';
import { Screen3Checklist } from './components/Screen3Checklist';
import { Screen4SurpriseFee } from './components/Screen4SurpriseFee';
import { Screen5Recovery } from './components/Screen5Recovery';
import { MoveInputs, ScreenStep, SurpriseCharge } from './data/constants';
import { validateMoveInputs } from './lib/calculations';
import { createInitialInputs } from './lib/formatters';

const HowItWorksModal = lazy(() => import('./components/HowItWorksModal'));

const THEME_STORAGE_KEY = 'smartmove-theme';

function readInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function isNonZeroAmount(value: string): boolean {
  const trimmed = value.trim();
  return trimmed !== '' && Number(trimmed) > 0;
}

export default function App() {
  const [currentStep, setCurrentStep] = useState<ScreenStep>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<ScreenStep>(1);
  const [inputs, setInputs] = useState<MoveInputs>(() => createInitialInputs());
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [surpriseCharges, setSurpriseCharges] = useState<SurpriseCharge[]>([]);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota/privacy restrictions
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigateToStep = (step: ScreenStep) => {
    setCurrentStep(step);
    setMaxVisitedStep((prev) => (step > prev ? step : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStepFromStepper = (step: ScreenStep) => {
    if (step > 1 && Object.keys(validateMoveInputs(inputs)).length > 0) {
      setCurrentStep(1);
      return;
    }
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChecklistItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddSurpriseCharge = (charge: SurpriseCharge) => {
    setSurpriseCharges((prev) => [...prev, charge]);
  };

  const handleRemoveSurpriseCharge = (id: string) => {
    setSurpriseCharges((prev) => prev.filter((item) => item.id !== id));
  };

  const handleStartOver = () => {
    setInputs(createInitialInputs());
    setCheckedIds({});
    setSurpriseCharges([]);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setResetCount((c) => c + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasEnteredData =
    isNonZeroAmount(inputs.monthlyRent) ||
    isNonZeroAmount(inputs.depositAsked) ||
    isNonZeroAmount(inputs.brokerageFee) ||
    isNonZeroAmount(inputs.setupCost) ||
    isNonZeroAmount(inputs.availableCash) ||
    surpriseCharges.length > 0 ||
    Object.values(checkedIds).some(Boolean) ||
    currentStep > 1;

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text)] flex flex-col overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        theme={theme}
        hasEnteredData={hasEnteredData}
        onSelectStep={handleSelectStepFromStepper}
        onToggleTheme={handleToggleTheme}
        onReset={handleStartOver}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-8 pb-6 md:pb-12 overflow-x-clip focus:outline-none"
      >
        <div key={currentStep} className="screen-enter">
          {currentStep === 1 && (
            <Screen1Inputs
              key={resetCount}
              inputs={inputs}
              onChangeInputs={setInputs}
              onCalculate={() => navigateToStep(2)}
            />
          )}

          {currentStep === 2 && (
            <Screen2Breakdown
              inputs={inputs}
              onBack={() => navigateToStep(1)}
              onNext={() => navigateToStep(3)}
            />
          )}

          {currentStep === 3 && (
            <Screen3Checklist
              inputs={inputs}
              checkedIds={checkedIds}
              onToggleItem={handleToggleChecklistItem}
              onBack={() => navigateToStep(2)}
              onNext={() => navigateToStep(4)}
            />
          )}

          {currentStep === 4 && (
            <Screen4SurpriseFee
              inputs={inputs}
              surpriseCharges={surpriseCharges}
              onAddCharge={handleAddSurpriseCharge}
              onRemoveCharge={handleRemoveSurpriseCharge}
              onBack={() => navigateToStep(3)}
              onNext={() => navigateToStep(5)}
            />
          )}

          {currentStep === 5 && (
            <Screen5Recovery
              inputs={inputs}
              surpriseCharges={surpriseCharges}
              onEditSurprise={() => navigateToStep(4)}
              onStartOver={handleStartOver}
            />
          )}
        </div>
      </main>

      <Footer onOpenInfo={() => setIsInfoOpen(true)} />

      {isInfoOpen && (
        <Suspense fallback={null}>
          <HowItWorksModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
