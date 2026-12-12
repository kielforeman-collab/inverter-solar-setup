import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Gauge,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  BankSpecs,
  FAULT_CODES,
  LCD_SETTINGS,
  LcdCategory,
} from '../data/systemData';

interface InverterSettingsMatrixProps {
  bankSpecs: BankSpecs;
}

const PANEL_PRESETS = [
  { id: '100w', label: '100W (36-Cell)', voc: 22.0, isc: 5.8 },
  { id: '200w', label: '200W (36-Cell)', voc: 24.3, isc: 10.2 },
  { id: '250w', label: '250W (60-Cell)', voc: 37.6, isc: 8.9 },
  { id: '300w', label: '300W (60-Cell)', voc: 39.8, isc: 9.8 },
  { id: '350w', label: '350W (120-Cell)', voc: 40.8, isc: 10.9 },
  { id: '400w', label: '400W (108-Cell)', voc: 37.2, isc: 13.8 },
  { id: '450w', label: '450W (120-Cell)', voc: 41.5, isc: 13.9 },
  { id: '550w', label: '550W (144-Cell)', voc: 49.8, isc: 14.0 },
];

export const InverterSettingsMatrix: React.FC<InverterSettingsMatrixProps> = ({
  bankSpecs,
}) => {
  const [commMode, setCommMode] = useState<'closed' | 'open'>('closed');
  const [categoryFilter, setCategoryFilter] = useState<LcdCategory>('all');
  const [copiedSheet, setCopiedSheet] = useState(false);

  // Cold-Weather PV Voc & Current Verifier
  const [panelVoc, setPanelVoc] = useState<number>(41.5);
  const [panelIsc, setPanelIsc] = useState<number>(13.9);
  const [seriesCount, setSeriesCount] = useState<number>(9);
  const [parallelStrings, setParallelStrings] = useState<number>(2);
  const [minAmbientC, setMinAmbientC] = useState<number>(-15);

  // Fault Triage Filter
  const [faultFilter, setFaultFilter] = useState<'all' | 'critical' | 'other'>('all');

  // Monocrystalline Voc temp coefficient ~ -0.28% / °C below 25°C STC
  const tempDeltaC = Math.max(0, 25 - minAmbientC);
  const vocMultiplier = 1 + tempDeltaC * 0.0028;
  const stcStringVoc = +(panelVoc * seriesCount).toFixed(1);
  const coldStringVoc = +(stcStringVoc * vocMultiplier).toFixed(1);
  const totalMpptIsc = +(panelIsc * parallelStrings).toFixed(1);

  const isOver500V = coldStringVoc >= 500;
  const isNearCeiling = coldStringVoc >= 460 && coldStringVoc < 500;
  const isBelowMppt = stcStringVoc < 120;
  const isOver32A = totalMpptIsc > 32;

  // Position on 0-560V visual bar
  const gaugeMaxV = 560;
  const coldMarkerPct = Math.min(100, (coldStringVoc / gaugeMaxV) * 100);
  const stcMarkerPct = Math.min(100, (stcStringVoc / gaugeMaxV) * 100);

  const filteredSettings =
    categoryFilter === 'all'
      ? LCD_SETTINGS
      : LCD_SETTINGS.filter((row) => row.category === categoryFilter);

  const filteredFaults =
    faultFilter === 'all'
      ? FAULT_CODES
      : faultFilter === 'critical'
      ? FAULT_CODES.filter((f) => f.severity === 'critical')
      : FAULT_CODES.filter((f) => f.severity !== 'critical');

  const getResolvedRowValue = (row: (typeof LCD_SETTINGS)[number]) => {
    if (row.dynamicField === 'chargeCurrent') {
      return `${bankSpecs.recommendedChargeAmps}A Rec (Max ${bankSpecs.maxChargeAmps}A)`;
    }
    if (row.dynamicField === 'gridChargeCurrent') {
      return `${Math.min(bankSpecs.recommendedChargeAmps, 160)}A Rec (Cap ${bankSpecs.maxGridChargeAmps}A)`;
    }
    return commMode === 'closed' ? row.closedLoopValue : row.openLoopValue;
  };

  const handleCopySettings = async () => {
    const header = `RuiXU Sunon12 LCD Config (${bankSpecs.batteryCount}x RX-LFP48100H = ${bankSpecs.nominalKwh} kWh | ${
      commMode === 'closed' ? 'Closed-Loop Pylon CAN' : 'Open-Loop User-Defined'
    })`;
    const lines = LCD_SETTINGS.map(
      (row) => `- ${row.parameter}: ${getResolvedRowValue(row)}`
    );
    const payload = [header, ...lines].join('\n');
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedSheet(true);
      setTimeout(() => setCopiedSheet(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section id="inverter-settings" className="py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
            Touchscreen LCD &amp; Elekeeper App Configuration · {bankSpecs.batteryCount}× RX-LFP48100H
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
            Sunon12 Inverter Settings &amp; Cold-Weather Safeguards
          </h2>
        </div>

        {/* Closed-Loop vs Open-Loop Segmented Control */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setCommMode('closed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                commMode === 'closed'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Closed-Loop (Pylon CAN)
            </button>
            <button
              type="button"
              onClick={() => setCommMode('open')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                commMode === 'open'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Open-Loop (Manual)
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopySettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSheet ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Copied Sheet</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Settings</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {(
          [
            { id: 'all', label: 'All Parameters' },
            { id: 'bms', label: 'BMS & Protocol' },
            { id: 'charging', label: 'Charging & Voltage' },
            { id: 'ac-aux', label: 'Gen & Smart Load' },
          ] as { id: LcdCategory; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Parameter Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mb-10 print-break-inside-avoid">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Sunon12 LCD / Elekeeper Parameter</th>
                <th className="py-3 px-4">
                  {commMode === 'closed'
                    ? 'Closed-Loop Value (Recommended)'
                    : 'Open-Loop Manual Value'}
                </th>
                <th className="py-3 px-4">Engineering Rationale &amp; Limits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredSettings.map((row) => (
                <tr
                  key={row.parameter}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.parameter}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums whitespace-nowrap">
                    {getResolvedRowValue(row)}
                  </td>
                  <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two-Column Engineering Utilities: Cold-Weather PV Voc Checker + Self-Heating (-H) Behavior */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        {/* Cold-Weather PV String Voc & Current Calculator */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Cold-Weather PV String Voc &amp; MPPT Current Verifier
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              500V Max · 32A/MPPT
            </span>
          </div>

          {/* Common Solar Module Presets */}
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mr-1">
              Panel Preset:
            </span>
            {PANEL_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPanelVoc(p.voc);
                  setPanelIsc(p.isc);
                }}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  panelVoc === p.voc && panelIsc === p.isc
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-5">
            <div>
              <div className="flex justify-between items-baseline text-xs mb-1.5">
                <label htmlFor="panel-voc" className="font-medium text-slate-700 dark:text-slate-300">
                  Panel Voc (STC)
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {panelVoc.toFixed(1)}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">V</span>
                </span>
              </div>
              <input
                id="panel-voc"
                type="range"
                min={20}
                max={55}
                step={0.1}
                value={panelVoc}
                onChange={(e) => setPanelVoc(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-baseline text-xs mb-1.5">
                <label htmlFor="series-count" className="font-medium text-slate-700 dark:text-slate-300">
                  Panels in Series
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {seriesCount}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">panels</span>
                </span>
              </div>
              <input
                id="series-count"
                type="range"
                min={3}
                max={20}
                step={1}
                value={seriesCount}
                onChange={(e) => setSeriesCount(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-baseline text-xs mb-1.5">
                <label htmlFor="parallel-strings" className="font-medium text-slate-700 dark:text-slate-300">
                  Parallel Strings / MPPT
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {parallelStrings}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                    {parallelStrings === 1 ? 'string' : 'strings'} ({totalMpptIsc} A)
                  </span>
                </span>
              </div>
              <input
                id="parallel-strings"
                type="range"
                min={1}
                max={4}
                step={1}
                value={parallelStrings}
                onChange={(e) => setParallelStrings(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-baseline text-xs mb-1.5">
                <label htmlFor="min-temp" className="font-medium text-slate-700 dark:text-slate-300">
                  Record Low Temp
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {minAmbientC}°C{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                    ({Math.round((minAmbientC * 9) / 5 + 32)}°F)
                  </span>
                </span>
              </div>
              <input
                id="min-temp"
                type="range"
                min={-35}
                max={15}
                step={1}
                value={minAmbientC}
                onChange={(e) => setMinAmbientC(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Visual Voltage Safety Envelope Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1">
              <span>0V</span>
              <span>90V Start</span>
              <span>450V MPPT Max</span>
              <span className="text-red-600 dark:text-red-400 font-semibold">500V LIMIT</span>
            </div>
            <div className="relative h-4 rounded-md overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex">
              {/* 0-90V (16%) */}
              <div style={{ width: '16.1%' }} className="bg-slate-300 dark:bg-slate-700 h-full" />
              {/* 90-450V Optimal MPPT (64.3%) */}
              <div style={{ width: '64.3%' }} className="bg-emerald-200 dark:bg-emerald-900/70 h-full" />
              {/* 450-500V Caution Margin (8.9%) */}
              <div style={{ width: '8.9%' }} className="bg-amber-200 dark:bg-amber-800/70 h-full" />
              {/* 500-560V Overvoltage Damage Zone (10.7%) */}
              <div style={{ width: '10.7%' }} className="bg-red-300 dark:bg-red-900/80 h-full" />

              {/* STC Marker */}
              <div
                style={{ left: `${stcMarkerPct}%` }}
                title={`STC Voc: ${stcStringVoc}V`}
                className="absolute top-0 bottom-0 w-0.5 bg-slate-700 dark:bg-slate-200"
              />
              {/* Cold Voc Marker */}
              <div
                style={{ left: `${coldMarkerPct}%` }}
                title={`Cold Voc: ${coldStringVoc}V`}
                className={`absolute top-0 bottom-0 w-1.5 -translate-x-1/2 ${
                  isOver500V ? 'bg-red-600' : isNearCeiling ? 'bg-amber-600' : 'bg-blue-600'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">STC String Voc</div>
              <div className="text-base font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {stcStringVoc} V
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Cold Voc ({minAmbientC}°C)</div>
              <div
                className={`text-base font-mono font-bold tabular-nums mt-0.5 ${
                  isOver500V
                    ? 'text-red-600 dark:text-red-400'
                    : isNearCeiling
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {coldStringVoc} V
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Margin to 500V</div>
              <div className="text-base font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {+(500 - coldStringVoc).toFixed(1)} V
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">MPPT Current</div>
              <div
                className={`text-base font-mono font-bold tabular-nums mt-0.5 ${
                  isOver32A ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {totalMpptIsc} A
              </div>
            </div>
          </div>

          <div
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 leading-relaxed ${
              isOver500V || isOver32A
                ? 'bg-red-50 dark:bg-red-950/45 border-red-200 dark:border-red-900 text-red-900 dark:text-red-200'
                : isNearCeiling || isBelowMppt
                ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900 text-amber-950 dark:text-amber-200'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
            }`}
          >
            {isOver500V ? (
              <>
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>CRITICAL OVER-VOLTAGE: </strong>
                  At {minAmbientC}°C, string Voc reaches {coldStringVoc}V, exceeding Sunon12&apos;s 500V limit.
                  Remove at least {Math.ceil((coldStringVoc - 480) / (panelVoc * vocMultiplier))} panel(s) from series.
                </span>
              </>
            ) : isOver32A ? (
              <>
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>MPPT CURRENT LIMIT EXCEEDED: </strong>
                  {parallelStrings} parallel strings produce {totalMpptIsc}A Isc, exceeding the 32A per-MPPT ceiling. Split across MPPT1 and MPPT2.
                </span>
              </>
            ) : isNearCeiling ? (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>TIGHT VOLTAGE MARGIN: </strong>
                  Cold Voc ({coldStringVoc}V) is within 40V of the 500V ceiling. Verify exact module β-Voc datasheet coefficient.
                </span>
              </>
            ) : isBelowMppt ? (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>LOW STRING VOLTAGE: </strong>
                  {stcStringVoc}V is close to the 90V MPPT start floor; add 1–2 panels in series for better tracking efficiency.
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>SAFE MPPT ENVELOPE: </strong>
                  Cold Voc ({coldStringVoc}V) stays safely under 500V and {totalMpptIsc}A stays within the 32A/MPPT input rating.
                </span>
              </>
            )}
          </div>
        </div>

        {/* RX-LFP48100H Self-Heating (-H) Operational Curve */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                RX-LFP48100H Self-Heating (-H) Logic
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              Unheated LiFePO4 cells suffer permanent lithium plating if charged below 0°C.
              The <span className="font-mono font-medium">-H</span> internal thermal pads redirect
              incoming PV or AC charger current to warm the cells first.
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Activation Window</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  −25°C to +5°C (≥ 0.05C)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Shutoff Target</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  Cell Temp &gt; +12°C (53.6°F)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">
                  Bank Heater Demand ({bankSpecs.batteryCount}×)
                </span>
                <span className="font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {bankSpecs.heaterDrawRange}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Discharge Envelope</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  −20°C to +50°C (−4°F–122°F)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Note: In closed-loop CAN mode, the Sunon12 displays 0A net battery charge during pre-heating while powering the internal heater load.
          </div>
        </div>
      </div>

      {/* Commissioning Fault Code Triage with Multimeter Verification */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Commissioning Fault Code Triage &amp; Multimeter Checks
            </h3>
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {(
              [
                { id: 'all', label: `All (${FAULT_CODES.length})` },
                { id: 'critical', label: 'Critical Lockouts' },
                { id: 'other', label: 'Warnings & Thermal' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFaultFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  faultFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFaults.map((fault) => (
            <div
              key={fault.code}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-2.5 print-break-inside-avoid"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {fault.title}
                  </h4>
                  <span
                    className={`text-xs font-mono font-semibold whitespace-nowrap ${
                      fault.severity === 'critical'
                        ? 'text-red-700 dark:text-red-400'
                        : fault.severity === 'warning'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {fault.code}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
                  <span className="font-medium text-slate-800 dark:text-slate-200">Cause: </span>
                  {fault.cause}
                </p>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-700 dark:text-slate-300 mb-2 leading-relaxed flex items-start gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{fault.meterCheck}</span>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">Fix: </span>
                {fault.fix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
