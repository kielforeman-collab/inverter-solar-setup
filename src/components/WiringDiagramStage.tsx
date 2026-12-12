import React, { useState } from 'react';
import {
  Activity,
  Cable,
  CheckCircle2,
  Cpu,
  Flame,
  Info,
  Maximize2,
  ShieldAlert,
  Sun,
  Zap,
} from 'lucide-react';
import { BankSpecs, StepId } from '../data/systemData';

export interface LayerToggles {
  dcPower: boolean;
  comms: boolean;
  solarPv: boolean;
  acGround: boolean;
}

type FlowScenario = 'loto' | 'solar-charge' | 'offgrid-load' | 'cold-preheat';
type FocusView = 'full' | 'inverter' | 'dc-bus' | 'battery-stack';

const VIEWBOX_MAP: Record<FocusView, string> = {
  full: '0 0 980 560',
  inverter: '20 15 410 345',
  'dc-bus': '320 25 360 515',
  'battery-stack': '455 20 515 520',
};

interface InspectableWire {
  id: string;
  label: string;
  layer: keyof LayerToggles;
  conductor: string;
  protection: string;
  torqueOrPinout: string;
  safetyNote: string;
}

interface WiringDiagramStageProps {
  activeStep: StepId;
  bankSpecs: BankSpecs;
  layers: LayerToggles;
  onToggleLayer: (layer: keyof LayerToggles) => void;
  onResetLayers: () => void;
}

export const WiringDiagramStage: React.FC<WiringDiagramStageProps> = ({
  activeStep,
  bankSpecs,
  layers,
  onToggleLayer,
  onResetLayers,
}) => {
  const [selectedWireId, setSelectedWireId] = useState<string>('dc-bus-main');
  const [scenario, setScenario] = useState<FlowScenario>('loto');
  const [focusView, setFocusView] = useState<FocusView>('full');

  const inspectables: Record<string, InspectableWire> = {
    'dc-bus-main': {
      id: 'dc-bus-main',
      label: '48V Main DC Bus (BATT+ / BATT−)',
      layer: 'dcPower',
      conductor: bankSpecs.recommendedBusAwg,
      protection: bankSpecs.busFuseRating,
      torqueOrPinout: '10–12 Nm (M8 Copper Lugs)',
      safetyNote:
        'Use diagonal take-off (+ from Pack #1 top, − from bottom pack) on shared busbars so every module shares current equally.',
    },
    'dc-pack-leads': {
      id: 'dc-pack-leads',
      label: 'Battery-to-Busbar Jumpers',
      layer: 'dcPower',
      conductor: bankSpecs.perModuleLeadAwg,
      protection: '125A Internal Pack DC Breaker',
      torqueOrPinout: '10 Nm · Identical Lengths',
      safetyNote:
        'Keep all positive leads identical in length and all negative leads identical in length; never daisy-chain high-amp lugs directly battery-to-battery.',
    },
    'bms-can-link': {
      id: 'bms-can-link',
      label: 'Closed-Loop CAN Cable (Master → Sunon12)',
      layer: 'comms',
      conductor: 'Shielded CAT5e / CAT6 (RJ45)',
      protection: 'Auto 120Ω CAN Termination',
      torqueOrPinout: 'Sunon12 Pin 4 (CAN-H) / Pin 5 (CAN-L)',
      safetyNote:
        'Always verify pin mapping against the Master RX-LFP48100H CAN port before power-up; wrong pinout triggers Error 49.',
    },
    'bms-daisy-chain': {
      id: 'bms-daisy-chain',
      label: 'Inter-Battery Daisy Chain (C-DOWN → C-UP)',
      layer: 'comms',
      conductor: 'Standard T568B Patch Cable',
      protection: 'Master ADD 5-6-7 = 0-1-0 · Slaves OFF',
      torqueOrPinout: 'Master C-DOWN → Slave C-UP (#2–#10)',
      safetyNote:
        'Power down the entire rack before changing red ADD DIP switches. Boot Slave packs first, then Master pack.',
    },
    'pv-strings': {
      id: 'pv-strings',
      label: 'Dual-MPPT Solar Strings (PV1 & PV2)',
      layer: 'solarPv',
      conductor: '10 AWG PV Wire (Double-Insulated)',
      protection: '600V 40A DC Isolator + Type 2 SPD',
      torqueOrPinout: '90–450V MPPT · 500V Max Voc · 32A/MPPT',
      safetyNote:
        'Verify winter cold-adjusted string Voc stays strictly below 500 Vdc. Never ground PV+ or PV− conductors.',
    },
    'ac-grid-load': {
      id: 'ac-grid-load',
      label: 'Split-Phase AC Grid & Load (120V/240V)',
      layer: 'acGround',
      conductor: '6 AWG Copper (L1, L2, N, PE)',
      protection: '63A Grid / 125A Main Load Breaker',
      torqueOrPinout: 'L1 / L2 (120V ea, 240V L-L) + N + PE',
      safetyNote:
        'Maintain a single Neutral-to-Ground bond at the main service disconnect; do not double-bond inside backup subpanels.',
    },
    'ac-gen-smart': {
      id: 'ac-gen-smart',
      label: 'Generator Input & Smart Load (60A)',
      layer: 'acGround',
      conductor: '6 AWG Copper + 18 AWG Dry-Contact',
      protection: '60A Integrated GEN / Smart Breaker',
      torqueOrPinout: 'GEN Port (120V/240V) · 2-Wire Auto Start',
      safetyNote:
        'Never connect a generator to the LOAD output terminals. Use the dedicated GEN input block exclusively.',
    },
    'pe-ground': {
      id: 'pe-ground',
      label: 'Equipment Grounding Conductor (PE)',
      layer: 'acGround',
      conductor: '6 AWG Bare or Green Copper',
      protection: 'Continuous Bond to Main EGC Bus',
      torqueOrPinout: 'Chassis Ground Stud + Rack Ground',
      safetyNote:
        'Bond Sunon12 chassis, PV racking, DC isolator housing, and battery rack frame to the single-point building ground.',
    },
  };

  const activeWire = inspectables[selectedWireId] || inspectables['dc-bus-main'];
  const visiblePacks = bankSpecs.batteryCount;
  const compactMode = visiblePacks > 4;
  const packHeight = compactMode ? 36 : 82;
  const packStep = compactMode ? 43 : 96;
  const startPackY = compactMode ? 76 : 82;

  const isLayerEmphasized = (layer: keyof LayerToggles) => {
    if (!layers[layer]) return false;
    if (scenario !== 'loto') return true;
    if (activeStep === 'dc-bus') return layer === 'dcPower' || layer === 'acGround';
    if (activeStep === 'bms-comms') return layer === 'comms' || layer === 'dcPower';
    if (activeStep === 'solar-pv') return layer === 'solarPv';
    if (activeStep === 'ac-split') return layer === 'acGround';
    return true;
  };

  const dcOpacity = !layers.dcPower ? 0.08 : isLayerEmphasized('dcPower') ? 1 : 0.28;
  const commsOpacity = !layers.comms ? 0.08 : isLayerEmphasized('comms') ? 1 : 0.28;
  const pvOpacity = !layers.solarPv ? 0.08 : isLayerEmphasized('solarPv') ? 1 : 0.28;
  const acOpacity = !layers.acGround ? 0.08 : isLayerEmphasized('acGround') ? 1 : 0.28;

  const simChargeKw = +((bankSpecs.recommendedChargeAmps * 53.2) / 1000).toFixed(1);
  const simDischargeAmps = Math.round((bankSpecs.maxContinuousKw * 1000) / 51.2);

  const lcdLines =
    scenario === 'solar-charge'
      ? [
          { text: `PV IN: ${simChargeKw} kW (MPPT)`, color: 'fill-amber-300' },
          { text: `BATT: +${bankSpecs.recommendedChargeAmps}A (CHG)`, color: 'fill-emerald-400' },
          { text: `BMS: PYL OK · 78% SOC`, color: 'fill-sky-300' },
        ]
      : scenario === 'offgrid-load'
      ? [
          { text: `LOAD: ${bankSpecs.maxContinuousKw} kW 240V`, color: 'fill-emerald-400' },
          { text: `BATT: -${simDischargeAmps}A (DISCHG)`, color: 'fill-rose-400' },
          { text: `BMS: PYL OK · 51.2V`, color: 'fill-sky-300' },
        ]
      : scenario === 'cold-preheat'
      ? [
          { text: `CELL TEMP: -12°C (-H ON)`, color: 'fill-amber-300' },
          { text: `HEATER: ${bankSpecs.heaterDrawMinW}W DRAW`, color: 'fill-rose-400' },
          { text: `CELL CHG: 0A (WARMING)`, color: 'fill-sky-300' },
        ]
      : [
          { text: 'TYPE: Li-BMS (PYL)', color: 'fill-emerald-400' },
          { text: `CHG MAX: ${bankSpecs.recommendedChargeAmps}A`, color: 'fill-slate-200' },
          { text: `BUS: 51.2V · ${bankSpecs.nominalKwh}kWh`, color: 'fill-sky-300' },
        ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Row 1: Wiring Layer Overlays */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
            Layers:
          </span>

          <button
            type="button"
            onClick={() => onToggleLayer('dcPower')}
            aria-pressed={layers.dcPower}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layers.dcPower
                ? 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span>48V DC</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('comms')}
            aria-pressed={layers.comms}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layers.comms
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Cable className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>BMS CAN</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('solarPv')}
            aria-pressed={layers.solarPv}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layers.solarPv
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Solar PV</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('acGround')}
            aria-pressed={layers.acGround}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layers.acGround
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>AC &amp; PE</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onResetLayers}
          className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Show All
        </button>
      </div>

      {/* Row 2: Live Operating Flow Simulator & Viewport Focus Zoom */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
        {/* Scenario Simulator */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
            Flow Mode:
          </span>
          {(
            [
              { id: 'loto', label: 'Wiring (Off)' },
              { id: 'solar-charge', label: 'Solar Charge' },
              { id: 'offgrid-load', label: '12kW Discharge' },
              { id: 'cold-preheat', label: 'Cold Pre-Heat (-H)' },
            ] as { id: FlowScenario; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScenario(item.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scenario === item.id
                  ? item.id === 'cold-preheat'
                    ? 'bg-amber-600 text-white'
                    : 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Zoom / Focus Framing */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
          {(
            [
              { id: 'full', label: 'Full' },
              { id: 'inverter', label: 'Sunon12' },
              { id: 'dc-bus', label: 'DC Bus' },
              { id: 'battery-stack', label: 'Rack' },
            ] as { id: FocusView; label: string }[]
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setFocusView(v.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                focusView === v.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {v.id === 'full' && <Maximize2 className="w-3 h-3" />}
              <span>{v.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive SVG Schematic Canvas */}
      <div className="relative blueprint-grid bg-slate-50/40 dark:bg-slate-950/70 p-3 sm:p-5 overflow-x-auto">
        {scenario !== 'loto' && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400">
              {scenario === 'cold-preheat' ? (
                <Flame className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              )}
              {scenario === 'solar-charge' &&
                `Simulated Solar Charge: ${simChargeKw} kW PV → +${bankSpecs.recommendedChargeAmps}A into ${bankSpecs.batteryCount}× packs`}
              {scenario === 'offgrid-load' &&
                `Simulated Off-Grid Output: ${bankSpecs.maxContinuousKw} kW 240V AC ← ${simDischargeAmps}A diagonal DC take-off`}
              {scenario === 'cold-preheat' &&
                `Simulated Freezing Lockout (-12°C): ${bankSpecs.heaterDrawRange} diverted to internal -H thermal pads`}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Animated arrows indicate active current/signal direction
            </span>
          </div>
        )}

        <svg
          viewBox={VIEWBOX_MAP[focusView]}
          className="w-full min-w-[680px] h-auto select-none cursor-crosshair"
          role="img"
          aria-label="Interactive wiring schematic for RuiXU Sunon12 inverter and RX-LFP48100H batteries"
        >
          <defs>
            <marker
              id="arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
            </marker>
            <marker
              id="arrow-amber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
            </marker>
          </defs>

          {/* Mounting Clearance Envelope (Highlighted in Step 1) */}
          <g opacity={activeStep === 'mounting' ? 1 : 0.35}>
            <rect
              x="44"
              y="32"
              width="342"
              height="310"
              rx="10"
              fill="none"
              stroke={activeStep === 'mounting' ? '#2563EB' : '#94A3B8'}
              strokeWidth={activeStep === 'mounting' ? '2' : '1'}
              strokeDasharray="6 4"
            />
            <text
              x="215"
              y="24"
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
            >
              CLEARANCE ENVELOPE: ≥ 12 IN TOP/BOT · ≥ 8 IN SIDES
            </text>
          </g>

          {/* SOLAR PV ARRAY + ISOLATOR (Bottom Left) */}
          <g
            opacity={pvOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('pv-strings')}
          >
            <rect
              x="58"
              y="404"
              width="146"
              height="112"
              rx="8"
              className="fill-white dark:fill-slate-900"
              stroke={selectedWireId === 'pv-strings' ? '#D97706' : '#94A3B8'}
              strokeWidth={selectedWireId === 'pv-strings' ? '2.5' : '1.5'}
            />
            <text x="72" y="426" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
              Solar PV Arrays
            </text>
            <text x="72" y="443" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              MPPT1 + MPPT2 (24 kW)
            </text>
            <rect x="72" y="454" width="118" height="22" rx="4" fill="#FEF3C7" stroke="#F59E0B" />
            <text x="131" y="469" textAnchor="middle" className="fill-amber-900 text-[10px] font-mono font-semibold">
              90–450V · &lt;500V Voc
            </text>
            <text x="72" y="497" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              600V 40A DC Isolator
            </text>
            <text x="72" y="510" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              + Type 2 DC SPD
            </text>

            {/* PV Conductors to Inverter */}
            <path
              d="M 131 404 L 131 312 L 154 312 L 154 274"
              fill="none"
              stroke="#D97706"
              strokeWidth="3.5"
              markerEnd="url(#arrow-amber)"
            />
            {(scenario === 'solar-charge' || scenario === 'cold-preheat') && (
              <path
                d="M 131 404 L 131 312 L 154 312 L 154 274"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="2.5"
                className="animate-flow"
              />
            )}
            <path
              d="M 164 404 L 164 328 L 188 328 L 188 274"
              fill="none"
              stroke="#B45309"
              strokeWidth="3"
              strokeDasharray="6 3"
            />
            <rect x="64" y="340" width="96" height="20" rx="4" fill="#FFFBEB" stroke="#F59E0B" />
            <text x="112" y="354" textAnchor="middle" className="fill-amber-900 text-[10px] font-mono font-medium">
              10 AWG PV1/PV2
            </text>
          </g>

          {/* AC SPLIT-PHASE PANEL + GEN + SMART LOAD (Bottom Center-Left) */}
          <g
            opacity={acOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('ac-grid-load')}
          >
            <rect
              x="230"
              y="404"
              width="195"
              height="112"
              rx="8"
              className="fill-white dark:fill-slate-900"
              stroke={
                selectedWireId === 'ac-grid-load' || selectedWireId === 'ac-gen-smart'
                  ? '#059669'
                  : '#94A3B8'
              }
              strokeWidth={
                selectedWireId === 'ac-grid-load' || selectedWireId === 'ac-gen-smart'
                  ? '2.5'
                  : '1.5'
              }
            />
            <text x="244" y="426" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
              120/240V AC Panels
            </text>
            <text x="244" y="443" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              Grid (63A) · Load · Gen (60A)
            </text>

            <rect x="244" y="454" width="80" height="24" rx="4" className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" />
            <text x="284" y="470" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono">
              GRID / LOAD
            </text>
            <rect
              x="332"
              y="454"
              width="80"
              height="24"
              rx="4"
              fill="#ECFDF5"
              stroke="#6EE7B7"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('ac-gen-smart');
              }}
            />
            <text x="372" y="470" textAnchor="middle" className="fill-emerald-900 text-[10px] font-mono">
              GEN / SMART
            </text>

            <text x="244" y="497" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              6 AWG Cu (L1/L2/N)
            </text>
            <text x="244" y="510" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono">
              Single N-G Bond at Service
            </text>

            {/* AC L1 / L2 / N Conductors */}
            <path d="M 275 404 L 275 274" fill="none" stroke="#B91C1C" strokeWidth="3" />
            <path d="M 287 404 L 287 274" fill="none" stroke="#1D4ED8" strokeWidth="3" />
            <path d="M 299 404 L 299 274" fill="none" stroke="#64748B" strokeWidth="2.5" />
            {scenario === 'offgrid-load' && (
              <>
                <path d="M 275 274 L 275 404" fill="none" stroke="#FCA5A5" strokeWidth="2" className="animate-flow" />
                <path d="M 287 274 L 287 404" fill="none" stroke="#93C5FD" strokeWidth="2" className="animate-flow" />
              </>
            )}

            {/* Gen / Smart Load line */}
            <path
              d="M 340 404 L 340 274"
              fill="none"
              stroke="#0F766E"
              strokeWidth="2.5"
              strokeDasharray="5 3"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('ac-gen-smart');
              }}
            />

            {/* PE Equipment Grounding Conductor */}
            <path
              d="M 225 274 L 225 384 L 460 384 L 460 538 L 628 538"
              fill="none"
              stroke="#059669"
              strokeWidth="2.5"
              strokeDasharray="8 3"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('pe-ground');
              }}
            />
            <rect
              x="472"
              y="526"
              width="140"
              height="20"
              rx="4"
              fill="#ECFDF5"
              stroke="#10B981"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('pe-ground');
              }}
            />
            <text x="542" y="540" textAnchor="middle" className="fill-emerald-900 text-[10px] font-mono font-medium">
              PE GROUND: 6 AWG Cu
            </text>
          </g>

          {/* SUNON12 INVERTER CHASSIS (Top Left-Center) */}
          <g>
            {/* External Left-Side Rotary DC PV Isolator Switch */}
            <rect x="48" y="138" width="20" height="44" rx="4" fill="#1E293B" />
            <circle cx="58" cy="160" r="6.5" fill={scenario === 'solar-charge' || scenario === 'cold-preheat' ? '#16A34A' : '#DC2626'} />
            <text x="44" y="132" textAnchor="end" className="fill-red-600 dark:fill-red-400 text-[9px] font-mono font-bold">
              PV SW
            </text>

            <rect
              x="68"
              y="52"
              width="294"
              height="222"
              rx="12"
              className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-500"
              strokeWidth="2"
            />
            <rect x="69" y="53" width="292" height="35" rx="11" className="fill-slate-100 dark:fill-slate-800" />
            <rect x="69" y="76" width="292" height="12" className="fill-slate-100 dark:fill-slate-800" />
            <line x1="68" y1="88" x2="362" y2="88" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            <text x="84" y="75" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
              RuiXU Sunon12 (UL1741)
            </text>
            <text x="346" y="75" textAnchor="end" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              12 kW · IP20
            </text>

            {/* LCD Touchscreen Display */}
            <rect x="86" y="102" width="126" height="72" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1" />
            {lcdLines.map((line, i) => (
              <text key={i} x="95" y={121 + i * 17} className={`${line.color} text-[9.5px] font-mono`}>
                {line.text}
              </text>
            ))}

            {/* Internal 5-Breaker Compartment */}
            <rect x="220" y="102" width="116" height="72" rx="6" className="fill-slate-50 dark:fill-slate-800/90 stroke-slate-300 dark:stroke-slate-700" />
            <text x="228" y="117" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-mono font-semibold">
              INTERNAL BREAKERS
            </text>
            <text x="228" y="132" className="fill-red-700 dark:fill-red-400 text-[9px] font-mono">
              BATT: 300A · GRID: 63A
            </text>
            <text x="228" y="146" className="fill-slate-800 dark:fill-slate-200 text-[9px] font-mono">
              LOAD: 125A (120/240V)
            </text>
            <text x="228" y="160" className="fill-teal-800 dark:fill-teal-400 text-[9px] font-mono">
              SMART: 60A · GEN: 60A
            </text>

            {/* Bottom Wiring Terminal Strip on Inverter */}
            <rect x="84" y="232" width="262" height="32" rx="4" className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700" />
            <text x="170" y="252" textAnchor="middle" className="fill-amber-800 dark:fill-amber-400 text-[10px] font-mono font-semibold">
              PV1 / PV2
            </text>
            <text x="225" y="252" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-400 text-[10px] font-mono font-semibold">
              PE
            </text>
            <text x="287" y="252" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono font-semibold">
              GRID / LOAD
            </text>
            <text x="334" y="252" textAnchor="middle" className="fill-teal-800 dark:fill-teal-400 text-[10px] font-mono font-semibold">
              GEN
            </text>

            {/* Side DC Battery Lugs & RJ45 BMS Port */}
            <rect x="342" y="190" width="20" height="18" rx="3" fill="#DC2626" />
            <text x="335" y="203" textAnchor="end" className="fill-red-700 dark:fill-red-400 text-[10px] font-mono font-bold">
              BATT+
            </text>
            <rect x="342" y="214" width="20" height="18" rx="3" fill="#1E293B" />
            <text x="335" y="227" textAnchor="end" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono font-bold">
              BATT−
            </text>
            <rect x="342" y="148" width="20" height="20" rx="3" fill="#2563EB" />
            <text x="335" y="162" textAnchor="end" className="fill-blue-700 dark:fill-blue-400 text-[10px] font-mono font-bold">
              BMS CAN
            </text>
          </g>

          {/* 48V DC BUSBARS (Center Column) */}
          <g
            opacity={dcOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('dc-bus-main')}
          >
            <rect
              x="472"
              y="88"
              width="24"
              height="416"
              rx="5"
              fill="#FEE2E2"
              stroke="#DC2626"
              strokeWidth={selectedWireId === 'dc-bus-main' ? '2.5' : '1.5'}
            />
            <text x="484" y="80" textAnchor="middle" className="fill-red-700 dark:fill-red-400 text-[11px] font-mono font-bold">
              + BUS
            </text>
            <rect
              x="518"
              y="88"
              width="24"
              height="416"
              rx="5"
              fill="#E2E8F0"
              stroke="#1E293B"
              strokeWidth={selectedWireId === 'dc-bus-main' ? '2.5' : '1.5'}
            />
            <text x="530" y="80" textAnchor="middle" className="fill-slate-900 dark:fill-slate-200 text-[11px] font-mono font-bold">
              − BUS
            </text>

            {/* Main Inverter DC Positive Cable */}
            <path d="M 362 199 L 472 199" fill="none" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
            {scenario !== 'loto' && (
              <path
                d="M 362 199 L 472 199"
                fill="none"
                stroke="#FECACA"
                strokeWidth="3"
                className={scenario === 'offgrid-load' ? 'animate-flow-reverse' : 'animate-flow'}
              />
            )}

            {/* Main Inverter DC Negative Cable */}
            <path
              d="M 362 223 L 444 223 L 444 252 L 518 252"
              fill="none"
              className="stroke-slate-800 dark:stroke-slate-300"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {scenario !== 'loto' && (
              <path
                d="M 362 223 L 444 223 L 444 252 L 518 252"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2.5"
                className={scenario === 'offgrid-load' ? 'animate-flow' : 'animate-flow-reverse'}
              />
            )}

            {/* Main DC Gauge Callout */}
            <rect
              x="366"
              y="268"
              width="142"
              height="36"
              rx="5"
              className="fill-white dark:fill-slate-900"
              stroke={selectedWireId === 'dc-bus-main' ? '#DC2626' : '#94A3B8'}
            />
            <text x="437" y="283" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-semibold">
              {bankSpecs.recommendedBusAwg.split(' or ')[0]}
            </text>
            <text x="437" y="297" textAnchor="middle" className="fill-red-700 dark:fill-red-400 text-[10px] font-mono">
              10–12 Nm · 300A BKR
            </text>
          </g>

          {/* BMS COMMUNICATION BUS (Sunon12 CAN -> Master Battery) */}
          <g
            opacity={commsOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('bms-can-link')}
          >
            <path
              d="M 362 158 L 415 158 L 415 58 L 620 58 L 620 96 L 642 96"
              fill="none"
              stroke="#2563EB"
              strokeWidth="3.5"
              strokeLinejoin="round"
              markerEnd="url(#arrow-blue)"
            />
            {scenario !== 'loto' && (
              <path
                d="M 362 158 L 415 158 L 415 58 L 620 58 L 620 96 L 642 96"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="2"
                className="animate-flow-reverse"
              />
            )}
            <rect
              x="418"
              y="34"
              width="202"
              height="24"
              rx="4"
              fill="#EFF6FF"
              stroke={selectedWireId === 'bms-can-link' ? '#2563EB' : '#93C5FD'}
            />
            <text x="519" y="50" textAnchor="middle" className="fill-blue-900 text-[10px] font-mono font-semibold">
              CAN BMS · Pin 4(H) / Pin 5(L)
            </text>
          </g>

          {/* RX-LFP48100H BATTERY RACK STACK (Up to 10 Individual Packs) */}
          <g>
            <rect
              x="628"
              y="34"
              width="318"
              height="492"
              rx="10"
              className="fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600"
              strokeWidth="1.5"
            />
            <text x="644" y="56" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">
              RuiXU Cabinet · {bankSpecs.batteryCount}× RX-LFP48100H
            </text>
            <text x="932" y="56" textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              {bankSpecs.nominalKwh} kWh · Wheeled
            </text>

            {Array.from({ length: visiblePacks }).map((_, idx) => {
              const packY = startPackY + idx * packStep;
              const isMaster = idx === 0;
              const isLast = idx === visiblePacks - 1;
              const posLineY = packY + (compactMode ? 14 : 52);
              const negLineY = packY + (compactMode ? 25 : 68);
              const commsBoxY = packY + (compactMode ? 9 : 31);
              const commsBoxH = compactMode ? 18 : 20;

              return (
                <g key={idx}>
                  <rect
                    x="644"
                    y={packY}
                    width="286"
                    height={packHeight}
                    rx={compactMode ? '5' : '7'}
                    className={
                      scenario === 'cold-preheat'
                        ? 'fill-amber-50 dark:fill-amber-950/35'
                        : isMaster
                        ? 'fill-slate-50 dark:fill-slate-800/90'
                        : 'fill-white dark:fill-slate-900'
                    }
                    stroke={
                      scenario === 'cold-preheat'
                        ? '#D97706'
                        : isMaster
                        ? '#2563EB'
                        : '#94A3B8'
                    }
                    strokeWidth={isMaster ? '2' : '1.1'}
                  />

                  {compactMode ? (
                    <>
                      <text x="654" y={packY + 15} className="fill-slate-900 dark:fill-slate-100 text-[10px] font-semibold">
                        {isMaster ? '#1 MASTER' : `#${idx + 1} SLAVE`}
                      </text>
                      <text x="654" y={packY + 28} className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">
                        {scenario === 'cold-preheat'
                          ? 'HEATING PAD ACTIVE (250–480W)'
                          : isMaster
                          ? 'ADD 5-6-7: 0-1-0 · CAN'
                          : 'ADD: OFF · 51.2V 100Ah'}
                      </text>
                    </>
                  ) : (
                    <>
                      <text x="656" y={packY + 21} className="fill-slate-900 dark:fill-slate-100 text-[11px] font-semibold">
                        {isMaster ? 'Pack #1 (MASTER BMS)' : `Pack #${idx + 1} (SLAVE)`}
                      </text>
                      <text x="916" y={packY + 21} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                        {scenario === 'cold-preheat' ? '-H WARMING' : '51.2V 100Ah'}
                      </text>
                      <rect
                        x="656"
                        y={packY + 31}
                        width="118"
                        height="20"
                        rx="4"
                        fill={isMaster ? '#DBEAFE' : '#F1F5F9'}
                        onClick={() => setSelectedWireId('bms-daisy-chain')}
                        className="cursor-pointer"
                      />
                      <text
                        x="715"
                        y={packY + 45}
                        textAnchor="middle"
                        className={`${isMaster ? 'fill-blue-900' : 'fill-slate-700'} text-[9.5px] font-mono font-medium`}
                      >
                        {isMaster ? 'ADD 5-6-7: 0-1-0' : 'ADD: ALL OFF'}
                      </text>
                      <text x="656" y={packY + 69} className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                        Dual +/− · Ground · DRY · Power SW
                      </text>
                    </>
                  )}

                  {/* RJ45 Comms Ports on Pack */}
                  <rect
                    x={compactMode ? 786 : 782}
                    y={commsBoxY}
                    width={compactMode ? 76 : 66}
                    height={commsBoxH}
                    rx="3"
                    fill="#EFF6FF"
                    stroke="#93C5FD"
                    opacity={commsOpacity}
                    onClick={() =>
                      setSelectedWireId(isMaster ? 'bms-can-link' : 'bms-daisy-chain')
                    }
                    className="cursor-pointer"
                  />
                  <text
                    x={compactMode ? 824 : 815}
                    y={commsBoxY + (compactMode ? 12.5 : 14)}
                    textAnchor="middle"
                    opacity={commsOpacity}
                    className="fill-blue-800 text-[8px] font-mono font-semibold"
                  >
                    {isMaster ? 'C-UP / DN' : isLast ? 'C-UP' : 'C-UP / DN'}
                  </text>

                  {compactMode && (
                    <text x="920" y={packY + 22} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">
                      {scenario === 'cold-preheat' ? 'HEAT' : '125A · -H'}
                    </text>
                  )}

                  {/* DC + and - Lugs to Vertical Rack Busbars */}
                  <g
                    opacity={dcOpacity}
                    className="cursor-pointer"
                    onClick={() => setSelectedWireId('dc-pack-leads')}
                  >
                    <path
                      d={`M 644 ${posLineY} L 496 ${posLineY}`}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={compactMode ? '2.5' : '3.5'}
                    />
                    <circle cx="496" cy={posLineY} r={compactMode ? '3' : '4'} fill="#DC2626" />

                    <path
                      d={`M 644 ${negLineY} L 542 ${negLineY}`}
                      fill="none"
                      className="stroke-slate-800 dark:stroke-slate-300"
                      strokeWidth={compactMode ? '2.5' : '3.5'}
                    />
                    <circle cx="542" cy={negLineY} r={compactMode ? '3' : '4'} className="fill-slate-800 dark:fill-slate-300" />
                  </g>

                  {/* Daisy-Chain Comms Cable to Next Pack */}
                  {idx < visiblePacks - 1 && (
                    <g
                      opacity={commsOpacity}
                      className="cursor-pointer"
                      onClick={() => setSelectedWireId('bms-daisy-chain')}
                    >
                      <path
                        d={`M ${compactMode ? 826 : 815} ${commsBoxY + commsBoxH} L ${compactMode ? 826 : 815} ${startPackY + (idx + 1) * packStep + (compactMode ? 9 : 31)}`}
                        fill="none"
                        stroke="#0284C7"
                        strokeWidth="2"
                        markerEnd="url(#arrow-blue)"
                      />
                    </g>
                  )}

                  {/* Diagonal Busbar Take-off Indicators */}
                  {isMaster && (
                    <g opacity={dcOpacity}>
                      <circle cx="484" cy={posLineY} r="5.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text x="588" y={posLineY - 4} textAnchor="middle" className="fill-red-700 dark:fill-red-400 text-[9px] font-mono font-semibold">
                        TOP + TAKE-OFF
                      </text>
                    </g>
                  )}
                  {isLast && (
                    <g opacity={dcOpacity}>
                      <circle cx="530" cy={negLineY} r="5.5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
                      <text x="588" y={negLineY + 11} textAnchor="middle" className="fill-slate-800 dark:fill-slate-300 text-[9px] font-mono font-semibold">
                        BOT − TAKE-OFF
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Live Conductor & Safety Inspector Bar */}
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Selected Circuit: {activeWire.label}
            </h4>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            Click any wire run or terminal block in the diagram to inspect specs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Conductor / Cable</div>
            <div className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeWire.conductor}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Breaker / Protection</div>
            <div className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeWire.protection}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Torque / Pinout Spec</div>
            <div className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeWire.torqueOrPinout}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Installation Verification: </span>
            {activeWire.safetyNote}
          </div>
        </div>

        {/* Quick Circuit Selector Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {Object.values(inspectables).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedWireId(item.id)}
              className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedWireId === item.id
                  ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {selectedWireId === item.id && (
                <CheckCircle2 className="w-3 h-3 inline mr-1 -mt-0.5" />
              )}
              {item.label.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
