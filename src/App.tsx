import { Suspense, lazy, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Screen1Inputs } from './components/Screen1Inputs';
import { Screen2Breakdown } from './components/Screen2Breakdown';
import { Screen3Checklist } from './components/Screen3Checklist';
import { Screen4SurpriseFee } from './components/Screen4SurpriseFee';
import { Screen5Recovery } from './components/Screen5Recovery';
import { MoveInputs, ScreenStep, SurpriseCharge } from './data/constants';
import { parseNonNegativeNumber } from './lib/calculations';
import { createDemoScenarioInputs, createInitialInputs } from './lib/formatters';

const PrototypeScopeModal = lazy(() => import('./components/PrototypeScopeModal'));

export default function App() {
  const [currentStep, setCurrentStep] = useState<ScreenStep>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<ScreenStep>(1);
  const [inputs, setInputs] = useState<MoveInputs>(() => createInitialInputs());
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [surpriseCharges, setSurpriseCharges] = useState<SurpriseCharge[]>([]);
  const [isScopeOpen, setIsScopeOpen] = useState(false);
  const [demoFlash, setDemoFlash] = useState(false);

  const navigateToStep = (step: ScreenStep) => {
    setCurrentStep(step);
    setMaxVisitedStep((prev) => (step > prev ? step : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStepFromStepper = (step: ScreenStep) => {
    if (step > 1) {
      const rent = parseNonNegativeNumber(inputs.monthlyRent);
      const cash = parseNonNegativeNumber(inputs.availableCash);
      if (!Number.isFinite(rent) || rent <= 0 || !Number.isFinite(cash) || cash <= 0) {
        setCurrentStep(1);
        return;
      }
    }
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadDemo = () => {
    setInputs(createDemoScenarioInputs());
    setCheckedIds({});
    setSurpriseCharges([]);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setDemoFlash(true);
    window.setTimeout(() => setDemoFlash(false), 2000);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text)] flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        onSelectStep={handleSelectStepFromStepper}
        onLoadDemo={handleLoadDemo}
        onOpenScope={() => setIsScopeOpen(true)}
        demoFlash={demoFlash}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 md:pt-9 pb-10 md:pb-12 focus:outline-none"
      >
        {currentStep === 1 && (
          <Screen1Inputs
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
      </main>

      <Footer />

      {isScopeOpen && (
        <Suspense fallback={null}>
          <PrototypeScopeModal
            isOpen={isScopeOpen}
            onClose={() => setIsScopeOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
