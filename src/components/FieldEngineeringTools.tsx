import React, { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Cable,
  CheckCircle2,
  Flame,
  Lock,
  Power,
  RotateCcw,
  Unlock,
} from 'lucide-react';
import { BankSpecs, getBootSequence, InverterProfile } from '../data/systemData';

interface FieldEngineeringToolsProps {
  inverter: InverterProfile;
  bankSpecs: BankSpecs;
}

interface WireGaugeOption {
  id: string;
  label: string;
  ohmPer1000Ft: number; // 75°C stranded copper
  maxAmps105C: number;
}

const WIRE_GAUGES: WireGaugeOption[] = [
  { id: '2awg', label: '2 AWG Cu', ohmPer1000Ft: 0.194, maxAmps105C: 170 },
  { id: '1/0awg', label: '1/0 AWG Cu', ohmPer1000Ft: 0.122, maxAmps105C: 230 },
  { id: '2/0awg', label: '2/0 AWG Cu', ohmPer1000Ft: 0.0967, maxAmps105C: 265 },
  { id: '4/0awg', label: '4/0 AWG Cu', ohmPer1000Ft: 0.0608, maxAmps105C: 360 },
  { id: 'dual-2/0', label: 'Dual 2/0 AWG', ohmPer1000Ft: 0.0484, maxAmps105C: 530 },
];

export const FieldEngineeringTools: React.FC<FieldEngineeringToolsProps> = ({
  inverter,
  bankSpecs,
}) => {
  const bootSequence = getBootSequence(inverter);

  // Interactive Power-Up Sequence Drill State
  const [completedBootOrder, setCompletedBootOrder] = useState<number>(0);
  const [lockoutMessage, setLockoutMessage] = useState<string | null>(null);

  // DC Voltage Drop Calculator State
  const [selectedGaugeId, setSelectedGaugeId] = useState<string>('4/0awg');
  const [oneWayFeet, setOneWayFeet] = useState<number>(8);
  const [loadKw, setLoadKw] = useState<number>(12);

  // Autonomy & Cold-Weather Runtime State
  const [avgLoadW, setAvgLoadW] = useState<number>(1800);
  const [ambientC, setAmbientC] = useState<number>(15);

  const handleBootClick = (order: number) => {
    if (order === completedBootOrder + 1) {
      setCompletedBootOrder(order);
      setLockoutMessage(null);
    } else if (order <= completedBootOrder) {
      // Allow stepping back safely from top down
      setCompletedBootOrder(order - 1);
      setLockoutMessage(null);
    } else {
      const required = bootSequence[completedBootOrder];
      setLockoutMessage(
        `Interlock blocked: Complete Step ${required.order} (${required.label}) first to prevent capacitor inrush arc, ${inverter.commFaultCode} BMS mismatch, or energized PV faults.`
      );
    }
  };

  // DC Voltage Drop Math (51.2V nominal, 94% inverter efficiency)
  const gauge = WIRE_GAUGES.find((g) => g.id === selectedGaugeId) || WIRE_GAUGES[3];
  const dcCurrentAmps = +((loadKw * 1000) / (51.2 * 0.94)).toFixed(1);
  const roundTripFeet = oneWayFeet * 2;
  const totalResistanceOhm = (gauge.ohmPer1000Ft / 1000) * roundTripFeet;
  const voltageDropV = +(dcCurrentAmps * totalResistanceOhm).toFixed(2);
  const voltageDropPct = +((voltageDropV / 51.2) * 100).toFixed(2);
  const cableHeatLossW = Math.round(dcCurrentAmps * dcCurrentAmps * totalResistanceOhm);
  const isAmpacityExceeded = dcCurrentAmps > gauge.maxAmps105C;
  const isDropOver2Pct = voltageDropPct > 2.0;

  // Backup Autonomy Math
  const inverterIdleW = inverter.idleDrawW;
  const isHeatingNeeded = ambientC < 5;
  // Estimate 1.5h pre-heat energy if starting cold (480W/pack datasheet heater draw)
  const preheatKwh = isHeatingNeeded
    ? +(((bankSpecs.heaterDrawMaxW / 1000) * 1.5)).toFixed(2)
    : 0;
  const effectiveUsableKwh = Math.max(0.5, bankSpecs.usableKwh - preheatKwh);
  const totalAcDrawW = avgLoadW / 0.94 + inverterIdleW;
  const runtimeHours = +(effectiveUsableKwh / (totalAcDrawW / 1000)).toFixed(1);
  const runtimeDays = +(runtimeHours / 24).toFixed(2);

  return (
    <section id="field-tools" className="py-10 sm:py-12 border-t border-slate-200 dark:border-slate-800 scroll-mt-28 md:scroll-mt-20">
      <div className="mb-6 sm:mb-8">
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
          Field Engineering Workbench · Live NEC &amp; Commissioning Calculations
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
          Interactive Power-Up Drill, DC Voltage Drop &amp; Runtime Estimator
        </h2>
      </div>

      {/* Interactive 6-Step Commissioning Power-Up Lockout Drill */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Power className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                01. Safe Energization Sequence Simulator (Interlock Enforced)
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Generic commissioning guidance, not a manufacturer-specified procedure. Click each breaker in order to verify safe startup telemetry. Out-of-order switching triggers an interlock warning.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCompletedBootOrder(0);
              setLockoutMessage(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Lockout</span>
          </button>
        </div>

        {/* Simulated Live Meter Telemetry Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg p-3">
            <div className="text-[11px] font-mono text-slate-400">48V DC Bus</div>
            <div className="text-base font-mono font-bold text-white tabular-nums mt-0.5">
              {completedBootOrder >= 2 ? '52.8 Vdc' : completedBootOrder >= 1 ? '52.6 Vdc (Slaves)' : '0.0 Vdc (OFF)'}
            </div>
          </div>
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg p-3">
            <div className="text-[11px] font-mono text-slate-400">BMS CAN Bus</div>
            <div
              className={`text-base font-mono font-bold mt-0.5 ${
                completedBootOrder >= 4
                  ? inverter.brand === 'EG4'
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                  : 'text-slate-300'
              }`}
            >
              {completedBootOrder >= 4
                ? inverter.brand === 'EG4'
                  ? 'Verify CAN · 82%'
                  : 'CAN Locked · 82%'
                : completedBootOrder >= 3
                ? 'Awaiting Setup'
                : 'Offline'}
            </div>
          </div>
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg p-3">
            <div className="text-[11px] font-mono text-slate-400">Dual MPPT Input</div>
            <div
              className={`text-base font-mono font-bold tabular-nums mt-0.5 ${
                completedBootOrder >= 5 ? 'text-amber-300' : 'text-slate-300'
              }`}
            >
              {completedBootOrder >= 5 ? '368 Vdc · Tracking' : '0 V (PV SW OFF)'}
            </div>
          </div>
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg p-3">
            <div className="text-[11px] font-mono text-slate-400">Split-Phase AC Output</div>
            <div
              className={`text-base font-mono font-bold tabular-nums mt-0.5 ${
                completedBootOrder >= 6 ? 'text-emerald-400' : 'text-slate-300'
              }`}
            >
              {completedBootOrder >= 6 ? '120 / 240V · 60Hz' : '0 VAC (Open)'}
            </div>
          </div>
        </div>

        {/* 6 Interactive Breaker Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {bootSequence.map((step) => {
            const isDone = completedBootOrder >= step.order;
            const isNext = completedBootOrder + 1 === step.order;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleBootClick(step.order)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                  isDone
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800'
                    : isNext
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      Step {step.order} · {step.component}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : isNext ? (
                      <Unlock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {step.label}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {step.detail}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                  {isDone ? `Verified: ${step.expectedFeedback}` : `Expect: ${step.expectedFeedback}`}
                </div>
              </button>
            );
          })}
        </div>

        {lockoutMessage && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900 text-xs text-red-900 dark:text-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <span>{lockoutMessage}</span>
          </div>
        )}

        {completedBootOrder === bootSequence.length && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Commissioning sequence complete — {inverter.shortName} and {bankSpecs.batteryCount}× RX-LFP48100H stack energized cleanly in {inverter.bmsProtocolShort} closed-loop mode.
            </span>
          </div>
        )}
      </div>

      {/* Two-Column Calculators: DC Voltage Drop + Autonomy Runtime */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* DC Bus Voltage Drop & Ampacity Verifier */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Cable className="w-4 h-4 text-red-600 dark:text-red-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  02. 48V DC Bus Voltage Drop Calculator
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Target &le; 2.0% Drop
              </span>
            </div>

            {/* Wire Gauge Segmented Selector */}
            <div className="mb-4">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Main Inverter Copper Cable Gauge (105°C Rated)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WIRE_GAUGES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGaugeId(g.id)}
                    className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedGaugeId === g.id
                        ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dc-distance" className="font-medium text-slate-700 dark:text-slate-300">
                    One-Way Cable Run
                  </label>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {oneWayFeet} ft ({roundTripFeet} ft RT)
                  </span>
                </div>
                <input
                  id="dc-distance"
                  type="range"
                  min={2}
                  max={25}
                  step={1}
                  value={oneWayFeet}
                  onChange={(e) => setOneWayFeet(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="dc-load-kw" className="font-medium text-slate-700 dark:text-slate-300">
                    Inverter AC Load
                  </label>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {loadKw.toFixed(1)} kW ({dcCurrentAmps}A)
                  </span>
                </div>
                <input
                  id="dc-load-kw"
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={loadKw}
                  onChange={(e) => setLoadKw(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Computed Results */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 mb-4">
              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">Voltage Drop</div>
                <div
                  className={`text-base sm:text-lg font-mono font-bold tabular-nums mt-0.5 ${
                    isDropOver2Pct ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {voltageDropPct}%
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {voltageDropV} Vdc
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">DC Bus Current</div>
                <div
                  className={`text-base sm:text-lg font-mono font-bold tabular-nums mt-0.5 ${
                    isAmpacityExceeded ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {dcCurrentAmps} A
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  Max {gauge.maxAmps105C}A
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">Cable Heat Loss</div>
                <div className="text-base sm:text-lg font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {cableHeatLossW} W
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  I²R Dissipation
                </div>
              </div>
            </div>
          </div>

          <div
            className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 ${
              isAmpacityExceeded || isDropOver2Pct
                ? 'bg-red-50 dark:bg-red-950/45 border-red-200 dark:border-red-900 text-red-900 dark:text-red-200'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
            }`}
          >
            {isAmpacityExceeded ? (
              <>
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>AMPACITY EXCEEDED:</strong> {dcCurrentAmps}A exceeds {gauge.label}&apos;s {gauge.maxAmps105C}A rating. Step up to 4/0 AWG or Dual 2/0 AWG copper.
                </span>
              </>
            ) : isDropOver2Pct ? (
              <>
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>HIGH VOLTAGE DROP ({voltageDropPct}%):</strong> Shorten the DC bus run or step up wire gauge to stay under 2.0% and avoid premature low-voltage cutoff.
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>PASS ({voltageDropPct}% drop):</strong> {gauge.label} handles {loadKw.toFixed(1)} kW over {oneWayFeet} ft cleanly with minimal bus heating ({cableHeatLossW}W).
                </span>
              </>
            )}
          </div>
        </div>

        {/* Off-Grid Autonomy & Cold-Climate Runtime Estimator */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <BatteryCharging className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  03. Bank Autonomy &amp; Cold-Weather Estimator
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {bankSpecs.batteryCount}× Packs ({bankSpecs.usableKwh} kWh Usable)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="avg-load" className="font-medium text-slate-700 dark:text-slate-300">
                    Average Home Load
                  </label>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {avgLoadW.toLocaleString()} W
                  </span>
                </div>
                <input
                  id="avg-load"
                  type="range"
                  min={400}
                  max={10000}
                  step={100}
                  value={avgLoadW}
                  onChange={(e) => setAvgLoadW(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>Essentials (0.4kW)</span>
                  <span>Heavy (10kW)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="ambient-temp" className="font-medium text-slate-700 dark:text-slate-300">
                    Cabinet Room Temp
                  </label>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {ambientC}°C ({Math.round((ambientC * 9) / 5 + 32)}°F)
                  </span>
                </div>
                <input
                  id="ambient-temp"
                  type="range"
                  min={-20}
                  max={30}
                  step={1}
                  value={ambientC}
                  onChange={(e) => setAmbientC(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>−20°C (-H Active)</span>
                  <span>+30°C</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 mb-4">
              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">Est. Runtime</div>
                <div className="text-sm sm:text-lg font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums whitespace-nowrap mt-0.5">
                  {runtimeHours} hrs
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  ({runtimeDays} days)
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">Effective Energy</div>
                <div className="text-sm sm:text-lg font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap mt-0.5">
                  {effectiveUsableKwh.toFixed(1)} kWh
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  90% DoD · 94% Inv
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2 sm:p-3">
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">-H Heater Reserve</div>
                <div
                  className={`text-sm sm:text-lg font-mono font-bold tabular-nums whitespace-nowrap mt-0.5 ${
                    isHeatingNeeded ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {isHeatingNeeded ? `${preheatKwh} kWh` : '0 kWh'}
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {isHeatingNeeded ? 'Pre-Heat Mode' : 'Nominal Temp'}
                </div>
              </div>
            </div>
          </div>

          <div
            className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 ${
              isHeatingNeeded
                ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {isHeatingNeeded ? (
              <>
                <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Cold Climate Mode ({ambientC}°C):</strong> At startup, {bankSpecs.batteryCount}× RX-LFP48100H packs require {bankSpecs.heaterDrawRange} from PV or AC charger to warm cells past +12°C before accepting charge.
                </span>
              </>
            ) : (
              <span>
                Includes ~{inverter.idleDrawW}W {inverter.shortName} self-consumption and preserves a 10% SOC floor (44.8V) so the BMS can reliably wake up and trigger generator auto-start.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
