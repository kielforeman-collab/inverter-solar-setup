import React, { useEffect, useMemo, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  Printer,
  RotateCcw,
  Square,
  Sun,
  Wrench,
} from 'lucide-react';
import { BmsDipConfigurator } from './components/BmsDipConfigurator';
import { FieldEngineeringTools } from './components/FieldEngineeringTools';
import { HardwareElevationPanel } from './components/HardwareElevationPanel';
import { InverterSettingsMatrix } from './components/InverterSettingsMatrix';
import { PrintableChecklistModal } from './components/PrintableChecklistModal';
import { LayerToggles, WiringDiagramStage } from './components/WiringDiagramStage';
import {
  calculateBankSpecs,
  getInstallSteps,
  getInverterProfile,
  INVERTER_PROFILES,
  InverterId,
  StepId,
} from './data/systemData';

const CHECKLIST_STORAGE_KEY = 'sunon12_install_checklist_v1';
const BANK_COUNT_STORAGE_KEY = 'sunon12_battery_count_v2';
const THEME_STORAGE_KEY = 'sunon12_theme_v1';
const INVERTER_STORAGE_KEY = 'sunon12_inverter_model_v1';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [inverterId, setInverterId] = useState<InverterId>(() => {
    try {
      const saved = localStorage.getItem(INVERTER_STORAGE_KEY) as InverterId | null;
      return INVERTER_PROFILES.some((inv) => inv.id === saved) ? (saved as InverterId) : 'sunon12';
    } catch {
      return 'sunon12';
    }
  });

  const [batteryCount, setBatteryCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BANK_COUNT_STORAGE_KEY);
      const parsed = saved ? parseInt(saved, 10) : 10;
      return parsed >= 1 && parsed <= 10 ? parsed : 10;
    } catch {
      return 10;
    }
  });

  const [activeStepId, setActiveStepId] = useState<StepId>('dc-bus');
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [layers, setLayers] = useState<LayerToggles>({
    dcPower: true,
    comms: true,
    solarPv: true,
    acGround: true,
  });

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(INVERTER_STORAGE_KEY, inverterId);
    } catch {
      // Ignore storage errors
    }
  }, [inverterId]);

  useEffect(() => {
    try {
      localStorage.setItem(BANK_COUNT_STORAGE_KEY, String(batteryCount));
    } catch {
      // Ignore storage quota errors
    }
  }, [batteryCount]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  const inverter = useMemo(() => getInverterProfile(inverterId), [inverterId]);
  const bankSpecs = useMemo(
    () => calculateBankSpecs(batteryCount, inverter),
    [batteryCount, inverter]
  );
  const installSteps = useMemo(() => getInstallSteps(inverter), [inverter]);

  const activeStepIndex = installSteps.findIndex((s) => s.id === activeStepId);
  const activeStep = installSteps[activeStepIndex] || installSteps[0];

  const totalCheckCount = useMemo(
    () => installSteps.reduce((acc, step) => acc + step.checklist.length, 0),
    [installSteps]
  );
  const completedCheckCount = useMemo(
    () =>
      installSteps.reduce(
        (acc, step) =>
          acc + step.checklist.filter((item) => Boolean(checkedItems[item.id])).length,
        0
      ),
    [checkedItems, installSteps]
  );

  const progressPct = Math.round((completedCheckCount / totalCheckCount) * 100);
  const isCurrentStepComplete = activeStep.checklist.every((item) =>
    Boolean(checkedItems[item.id])
  );

  const toggleCheckItem = (id: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleAllInCurrentStep = () => {
    const targetValue = !isCurrentStepComplete;
    setCheckedItems((prev) => {
      const next = { ...prev };
      activeStep.checklist.forEach((item) => {
        next[item.id] = targetValue;
      });
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedItems({});
  };

  const handleToggleLayer = (layer: keyof LayerToggles) => {
    setLayers((prev) => ({
      ...prev,
      [layer]: !prev[layer],
    }));
  };

  const handleResetLayers = () => {
    setLayers({
      dcPower: true,
      comms: true,
      solarPv: true,
      acGround: true,
    });
  };

  const goToStep = (stepId: StepId) => {
    setActiveStepId(stepId);
  };

  return (
    <>
    <div
      className={`min-h-screen overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors ${
        isPrintOpen ? 'print:hidden' : ''
      }`}
    >
      {/* Strict 3-Zone Top Navigation Bar + Mobile Quick-Nav Strip */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#overview"
            className="text-sm sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate min-w-0"
          >
            {inverter.shortName} Install Guide
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#step-by-step"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Wiring
            </a>
            <a
              href="#bms-settings"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              BMS &amp; DIPs
            </a>
            <a
              href="#field-tools"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Field Tools
            </a>
            <a
              href="#inverter-settings"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Settings
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsPrintOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-medium text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="sm:hidden">Checklist</span>
              <span className="hidden sm:inline">Print Checklist</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick-Jump Section Bar */}
        <nav
          aria-label="Mobile section navigation"
          className="md:hidden border-t border-slate-100 dark:border-slate-800/80 px-3 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600 dark:text-slate-400"
        >
          <a href="#overview" className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
            Overview
          </a>
          <a href="#step-by-step" className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
            Wiring
          </a>
          <a href="#bms-settings" className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
            BMS &amp; DIPs
          </a>
          <a href="#field-tools" className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
            Field Tools
          </a>
          <a href="#inverter-settings" className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
            Settings
          </a>
        </nav>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-3 sm:px-6">
        {/* Hero Split Section */}
        <section id="overview" className="py-6 sm:py-10 scroll-mt-28 md:scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left Column: Title, Inverter & Bank Configurator, Primary Actions */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4 sm:gap-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-2.5 sm:mb-3">
                  <div className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                    51.2V LiFePO4 · {inverter.continuousKw} kW {inverter.topology} · Closed-Loop CAN
                  </div>
                  <button
                    type="button"
                    onClick={() => setDarkMode((prev) => !prev)}
                    className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {darkMode ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Light Mode</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-slate-600" />
                        <span>Field Dark</span>
                      </>
                    )}
                  </button>
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight text-balance">
                  {inverter.name} &amp; RX-LFP48100H Graphical Install Guide
                </h1>
                <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                  Interactive wiring schematics with live current simulation, clickable DIP switch
                  decoding, official front-panel port explorer, DC voltage-drop calculations, and
                  commissioning drills tailored to your exact inverter &amp; battery bank.
                </p>
              </div>

              {/* Interactive Inverter Model Selector */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Select Inverter Model
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {inverter.certifications} · {inverter.enclosure}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INVERTER_PROFILES.map((inv) => {
                    const isSelected = inv.id === inverter.id;
                    return (
                      <button
                        key={inv.id}
                        type="button"
                        onClick={() => setInverterId(inv.id)}
                        className={`text-left px-2.5 sm:px-3 py-2 rounded-lg border transition-colors cursor-pointer min-w-0 ${
                          isSelected
                            ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">{inv.name}</div>
                        <div
                          className={`text-[9.5px] sm:text-[10px] font-mono tracking-tight mt-0.5 truncate ${
                            isSelected ? 'text-blue-200' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {inv.continuousKw}kW · {inv.maxPvVoc}V · {inv.mpptCount} MPPT
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Battery Bank Size Configurator */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Select RX-LFP48100H Bank Size
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {bankSpecs.batteryCount} × 5.12 kWh = {bankSpecs.nominalKwh} kWh
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mb-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setBatteryCount(num)}
                      className={`py-2 px-1 sm:px-1.5 text-[11px] sm:text-xs font-mono font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer tabular-nums text-center ${
                        batteryCount === num
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="sm:hidden">{num === 10 ? '10 Rack' : `${num}P`}</span>
                      <span className="hidden sm:inline">
                        {num === 10 ? '10 (Rack)' : `${num} Pack${num > 1 ? 's' : ''}`}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 text-xs mb-3">
                  <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
                    <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Recommended Bus Wire</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {bankSpecs.recommendedBusAwg}
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
                    <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Max Inverter Output</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                      {bankSpecs.maxContinuousKw} kW Continuous
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
                    <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                      {inverter.id === 'rx-12k' ? 'App Charge Setting' : 'LCD Charge Setting'}
                    </div>
                    <div className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums mt-0.5">
                      {bankSpecs.recommendedChargeAmps}A Rec ({bankSpecs.maxChargeAmps}A Max)
                    </div>
                  </div>
                </div>

                <p
                  className={`text-xs leading-relaxed ${
                    bankSpecs.fullPowerReady
                      ? 'text-slate-600 dark:text-slate-400'
                      : 'text-amber-800 dark:text-amber-300 font-medium'
                  }`}
                >
                  {bankSpecs.sizingNote}
                </p>
              </div>

              {/* Primary CTA & Overall Commissioning Progress */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a
                  href="#step-by-step"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto"
                >
                  <span>Start Step-by-Step Wiring</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <div className="flex-1 min-w-[180px] sm:max-w-xs">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400 mb-1 tabular-nums">
                    <span>Field Verification</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {completedCheckCount}/{totalCheckCount} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Inverter & 10-Bay Wheeled Cabinet Elevation */}
            <div className="lg:col-span-6">
              <HardwareElevationPanel
                inverter={inverter}
                bankSpecs={bankSpecs}
                onSelectBatteryCount={setBatteryCount}
              />
            </div>
          </div>

          {/* 4-Column Full-Width Specification Strip Below Hero */}
          <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Split-Phase AC Output</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {inverter.continuousKw} kW{' '}
                <span className="block sm:inline text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                  / {inverter.surgeLabel}
                </span>
              </div>
              <div className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                120V / 240V · {inverter.gridBreakerLabel}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                {inverter.mpptCount}-MPPT Solar Input
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {inverter.maxPvKw} kW{' '}
                <span className="block sm:inline text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                  {inverter.maxPvVoc}V Max Voc
                </span>
              </div>
              <div className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                {inverter.mpptWindowV} · {inverter.mpptCurrentLabel}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Selected Storage Bank</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {bankSpecs.nominalKwh} kWh{' '}
                <span className="block sm:inline text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({bankSpecs.usableKwh} usable)
                </span>
              </div>
              <div className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                {bankSpecs.batteryCount}× RX-LFP48100H (-20°C)
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">DC Bus &amp; Cabinet Load</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {bankSpecs.maxDischargeAmps}A{' '}
                <span className="block sm:inline text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                  · {bankSpecs.totalWeightLbs.toLocaleString()} lbs
                </span>
              </div>
              <div className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                {inverter.battBreakerLabel} · {inverter.battLugTorqueLabel}
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Guide & Interactive Wiring Diagrams */}
        <section id="step-by-step" className="py-8 sm:py-10 border-t border-slate-200 dark:border-slate-800 scroll-mt-28 md:scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                6-Stage Commissioning Workflow · Persistent Checklist
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight text-balance">
                Step-by-Step Installation &amp; Interactive Wiring Diagrams
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeStepIndex === 0}
                onClick={() => goToStep(installSteps[activeStepIndex - 1].id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={activeStepIndex === installSteps.length - 1}
                onClick={() => goToStep(installSteps[activeStepIndex + 1].id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Step Selector Tab Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
            {installSteps.map((step) => {
              const isActive = step.id === activeStepId;
              const doneInStep = step.checklist.filter((c) => Boolean(checkedItems[c.id])).length;
              const stepDone = doneInStep === step.checklist.length;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(step.id)}
                  className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        isActive ? 'text-blue-200' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Step {step.number}
                    </span>
                    <span
                      className={`text-[11px] font-mono tabular-nums inline-flex items-center gap-0.5 ${
                        stepDone
                          ? isActive
                            ? 'text-emerald-300 font-semibold'
                            : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                          : isActive
                          ? 'text-slate-300'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {stepDone && <Check className="w-3 h-3" />}
                      {doneInStep}/{step.checklist.length}
                    </span>
                  </div>
                  <div className="text-xs font-semibold truncate">{step.shortTitle}</div>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Workbench: Interactive Schematic (Left) + Step Verification Deck (Right) */}
          <div id="wiring-diagrams" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Schematic Viewport */}
            <div className="lg:col-span-8">
              <WiringDiagramStage
                inverter={inverter}
                activeStep={activeStepId}
                bankSpecs={bankSpecs}
                layers={layers}
                onToggleLayer={handleToggleLayer}
                onResetLayers={handleResetLayers}
              />
            </div>

            {/* Right Step Details & Persistent Checklist */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-1.5">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    Step {activeStep.number} of 06
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3 h-3" />
                    {activeStep.estimatedTime}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                  {activeStep.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeStep.summary}
                </p>

                {/* Required Tools */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <Wrench className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-700 dark:text-slate-300">Tools: </strong>
                    {activeStep.toolsRequired.join(' · ')}
                  </span>
                </div>
              </div>

              {/* Key Step Parameters */}
              <div className="grid grid-cols-2 gap-2.5">
                {activeStep.keySpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{spec.label}</div>
                    <div className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Step Checklist */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Field Verification Checklist
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={toggleAllInCurrentStep}
                      className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-2 cursor-pointer"
                    >
                      {isCurrentStepComplete ? 'Uncheck Step' : 'Check Step'}
                    </button>
                    <button
                      type="button"
                      onClick={resetChecklist}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset All</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {activeStep.checklist.map((item) => {
                    const checked = Boolean(checkedItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCheckItem(item.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                          checked
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className="text-xs leading-relaxed">
                          {item.critical && !checked && (
                            <span className="font-mono font-semibold text-red-700 dark:text-red-400 mr-1">
                              [CRITICAL]
                            </span>
                          )}
                          {item.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step Safety Note */}
              <div className="p-3 rounded-lg bg-red-50/80 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-950 dark:text-red-200 leading-relaxed flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Safety Lockout: </span>
                  {activeStep.safetyWarning}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BMS DIP Switches, Interactive Front Panel Photo & RJ45 Pinout Verifier */}
        <BmsDipConfigurator inverter={inverter} />

        {/* Interactive Power-Up Sequence Drill, DC Voltage Drop & Runtime Estimator */}
        <FieldEngineeringTools inverter={inverter} bankSpecs={bankSpecs} />

        {/* Inverter LCD Settings Matrix, Cold-Weather PV Checker & Fault Triage */}
        <InverterSettingsMatrix inverter={inverter} bankSpecs={bankSpecs} />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mt-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {inverter.name} ({inverter.continuousKw} kW {inverter.topology}) &amp; RX-LFP48100H (51.2V 100Ah Self-Heating) Technical Install Reference
          </span>
          <span>
            Verify NEC 690 / 706 compliance, torque specs, and faceplate pinout decals prior to energizing.
          </span>
        </div>
      </footer>
    </div>

    <PrintableChecklistModal
      isOpen={isPrintOpen}
      onClose={() => setIsPrintOpen(false)}
      inverter={inverter}
      bankSpecs={bankSpecs}
      checkedItems={checkedItems}
      onToggleCheckItem={toggleCheckItem}
    />
    <Analytics />
    </>
  );
}
