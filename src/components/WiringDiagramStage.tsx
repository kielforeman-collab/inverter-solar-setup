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
import { BankSpecs, InverterProfile, StepId } from '../data/systemData';

export interface LayerToggles {
  dcPower: boolean;
  comms: boolean;
  solarPv: boolean;
  acGround: boolean;
}

type FlowScenario = 'loto' | 'solar-charge' | 'offgrid-load' | 'cold-preheat';
type FocusView = 'full' | 'inverter' | 'dc-bus' | 'battery-stack';

const VIEWBOX_MAP: Record<FocusView, string> = {
  full: '0 0 1040 800',
  inverter: '16 12 450 530',
  'dc-bus': '340 20 380 760',
  'battery-stack': '510 12 520 785',
};

const SUNON12_OPEN_IMG = '/src/assets/images/sunon12_front_open_bay_1797093030532.jpg';
const RUIXU_PACK_IMG = '/src/assets/images/rx_lfp48100h_front_panel.png';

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
  inverter: InverterProfile;
  activeStep: StepId;
  bankSpecs: BankSpecs;
  layers: LayerToggles;
  onToggleLayer: (layer: keyof LayerToggles) => void;
  onResetLayers: () => void;
}

export const WiringDiagramStage: React.FC<WiringDiagramStageProps> = ({
  inverter,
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
      torqueOrPinout: `${inverter.battLugTorqueLabel} (inverter battery lugs)`,
      safetyNote:
        'Use diagonal take-off (+ from Pack #1 top of left busbar, − from bottom pack on right busbar) so every module shares current equally.',
    },
    'dc-pack-leads': {
      id: 'dc-pack-leads',
      label: 'RX6075177 Busbar Jumpers (25×3 mm Cu)',
      layer: 'dcPower',
      conductor: bankSpecs.perModuleLeadAwg,
      protection: '300A Factory Copper Busbar · 125A Lead',
      torqueOrPinout: 'M8 Studs (cabinet stud torque not in manual — verify) · Identical Lengths',
      safetyNote:
        'Land equal-length red (+) quick-lock cables to the left copper busbar and equal-length black (−) cables to the right copper busbar; reinstall clear polycarbonate shields.',
    },
    'bms-can-link': {
      id: 'bms-can-link',
      label: `Closed-Loop CAN Cable (Master C-UP → ${inverter.shortName})`,
      layer: 'comms',
      conductor: 'Shielded CAT5e / CAT6 (RJ45)',
      protection: 'Auto 120Ω CAN Termination',
      torqueOrPinout: `${inverter.shortName} Pin 4 (CAN-H) / Pin 5 (CAN-L)`,
      safetyNote: `Plug into Master Pack #1 C-UP (top RJ45) and ${inverter.shortName} BMS/CAN jack. Verify Pins 4/5 mapping before boot to prevent ${inverter.commFaultCode}.`,
    },
    'bms-daisy-chain': {
      id: 'bms-daisy-chain',
      label: 'Inter-Battery Daisy Chain (C-DOWN → C-UP)',
      layer: 'comms',
      conductor: 'Standard T568B Patch Cable',
      protection: inverter.bmsProtocolShort,
      torqueOrPinout: 'Master C-DOWN → Slave C-UP (#2–#10)',
      safetyNote:
        'Power down the entire RX6075177 rack before changing red ADD DIP switches. Generic boot guidance (not manufacturer procedure): Slave packs (#2–#10) first, then Master Pack #1.',
    },
    'pv-strings': {
      id: 'pv-strings',
      label: `${inverter.mpptCount}-MPPT Solar Strings (${inverter.maxPvKw} kW Max)`,
      layer: 'solarPv',
      conductor: '10 AWG PV Wire (Double-Insulated)',
      protection: '600V DC Isolator + Type 2 SPD',
      torqueOrPinout: `${inverter.mpptWindowV} · ${inverter.maxPvVoc}V ${inverter.id === 'eg4-12000xp' ? 'Design Ceiling' : 'Max Voc'} · ${inverter.mpptCurrentLabel}`,
      safetyNote: `${inverter.pvBlockNote} Confirm winter cold Voc stays strictly < ${inverter.maxPvVoc} Vdc${inverter.id === 'eg4-12000xp' ? ' (480V design ceiling; 500V absolute max)' : ''}.`,
    },
    'ac-grid-load': {
      id: 'ac-grid-load',
      label: 'Split-Phase AC Grid & Load (120V/240V)',
      layer: 'acGround',
      conductor: inverter.acConductorSpec,
      protection: `${inverter.gridBreakerLabel} / ${inverter.loadBreakerLabel}`,
      torqueOrPinout: 'L1 / L2 (120V ea, 240V L-L) + N + PE',
      safetyNote:
        'Maintain a single Neutral-to-Ground bond at the main service disconnect; do not double-bond inside backup subpanels.',
    },
    'ac-gen-smart': {
      id: 'ac-gen-smart',
      label: `Generator Input & Smart Load (${inverter.genSmartLabel})`,
      layer: 'acGround',
      conductor: `${inverter.acConductorSpec} + 18 AWG Dry-Contact`,
      protection: inverter.genSmartLabel,
      torqueOrPinout: 'GEN Port (120V/240V) · 2-Wire Auto Start',
      safetyNote:
        'Never connect a generator to the LOAD output terminals. Wire backup generators exclusively to the dedicated GEN block.',
    },
    'pe-ground': {
      id: 'pe-ground',
      label: 'Equipment Grounding Conductor (PE)',
      layer: 'acGround',
      conductor: '6 AWG Bare or Green Copper',
      protection: 'Continuous Bond to Main EGC Bus',
      torqueOrPinout: `${inverter.shortName} PE Lug + Cabinet & Pack Grounds`,
      safetyNote: `Bond ${inverter.shortName} Ground PE lug, PV racking, DC isolator housing, RX6075177 steel cabinet, and each battery earth screw to the building EGC.`,
    },
  };

  const activeWire = inspectables[selectedWireId] || inspectables['dc-bus-main'];
  const visiblePacks = bankSpecs.batteryCount;

  // Fixed true-aspect 10-slot RX6075177 geometry!
  // Natural rx_lfp48100h_front_panel.png is 1262 x 360 (exact 3.5056:1 ratio).
  // 238 / 68 = 3.500 -> ZERO stretching at any bank count (1..10 packs)!
  const packX = 648;
  const packW = 238;
  const packHeight = 68;
  const packStep = 69.5;
  const startPackY = 66;

  // Exact terminal positions on the real unstretched RX-LFP48100H faceplate photo
  const posSocketX = packX + Math.round(packW * 0.145);
  const rj45PortX = packX + Math.round(packW * 0.583);
  const negSocketX = packX + Math.round(packW * 0.855);

  // Left (+) and Right (−) 25×3 mm Copper Vertical Busbars hugging the RX6075177 cabinet
  const posBusX = 562;
  const negBusX = 946;

  const firstPosY = startPackY + Math.round(packHeight * 0.45);
  const lastPackIdx = visiblePacks - 1;
  const lastNegY = startPackY + lastPackIdx * packStep + Math.round(packHeight * 0.52);

  const isLayerEmphasized = (layer: keyof LayerToggles) => {
    if (!layers[layer]) return false;
    if (scenario !== 'loto') return true;
    if (activeStep === 'dc-bus') return layer === 'dcPower' || layer === 'acGround';
    if (activeStep === 'bms-comms') return layer === 'comms' || layer === 'dcPower';
    if (activeStep === 'solar-pv') return layer === 'solarPv';
    if (activeStep === 'ac-split') return layer === 'acGround';
    return true;
  };

  const dcOpacity = !layers.dcPower ? 0.08 : isLayerEmphasized('dcPower') ? 1 : 0.25;
  const commsOpacity = !layers.comms ? 0.08 : isLayerEmphasized('comms') ? 1 : 0.25;
  const pvOpacity = !layers.solarPv ? 0.08 : isLayerEmphasized('solarPv') ? 1 : 0.25;
  const acOpacity = !layers.acGround ? 0.08 : isLayerEmphasized('acGround') ? 1 : 0.25;

  const simChargeKw = +((bankSpecs.recommendedChargeAmps * 53.2) / 1000).toFixed(1);
  const simDischargeAmps = Math.round((bankSpecs.maxContinuousKw * 1000) / 51.2);

  const lcdLines =
    scenario === 'solar-charge'
      ? [
          { text: `PV: ${simChargeKw}kW`, color: 'fill-amber-300' },
          { text: `CHG:+${bankSpecs.recommendedChargeAmps}A`, color: 'fill-emerald-400' },
          { text: `PYL 78%`, color: 'fill-sky-300' },
        ]
      : scenario === 'offgrid-load'
      ? [
          { text: `AC:${bankSpecs.maxContinuousKw}kW`, color: 'fill-emerald-400' },
          { text: `DC:-${simDischargeAmps}A`, color: 'fill-rose-400' },
          { text: `51.2V OK`, color: 'fill-sky-300' },
        ]
      : scenario === 'cold-preheat'
      ? [
          { text: `-12°C -H`, color: 'fill-amber-300' },
          { text: `HT:${bankSpecs.heaterDrawMinW}W`, color: 'fill-rose-400' },
          { text: `CHG: 0A`, color: 'fill-sky-300' },
        ]
      : [
          {
            text:
              inverter.brand === 'EG4'
                ? 'CAN (VERIFY)'
                : inverter.id === 'sunon12'
                ? 'LF16 · PYL'
                : 'PYL / RUiXU',
            color: inverter.brand === 'EG4' ? 'fill-amber-400' : 'fill-emerald-400',
          },
          { text: `MAX ${bankSpecs.recommendedChargeAmps}A`, color: 'fill-slate-200' },
          { text: `${bankSpecs.nominalKwh}kWh`, color: 'fill-sky-300' },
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
              { id: 'inverter', label: inverter.shortName },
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

      {/* Mobile pan/zoom helper */}
      <div className="sm:hidden px-3 py-1.5 bg-slate-100/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
        <span>Swipe schematic left/right to pan</span>
        <span className="text-blue-600 dark:text-blue-400">Tap Focus to zoom</span>
      </div>

      {/* Photorealistic Interactive Wiring Schematic Canvas */}
      <div className="relative blueprint-grid bg-slate-50/40 dark:bg-slate-950/70 p-2.5 sm:p-5 overflow-x-auto">
        {scenario !== 'loto' && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400">
              {scenario === 'cold-preheat' ? (
                <Flame className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              )}
              {scenario === 'solar-charge' &&
                `Simulated Solar Charge: ${simChargeKw} kW PV → +${bankSpecs.recommendedChargeAmps}A into ${bankSpecs.batteryCount}× RX-LFP48100H`}
              {scenario === 'offgrid-load' &&
                `Simulated Off-Grid Output: ${bankSpecs.maxContinuousKw} kW 240V AC ← ${simDischargeAmps}A diagonal DC take-off`}
              {scenario === 'cold-preheat' &&
                `Simulated Freezing Lockout (-12°C): ${bankSpecs.heaterDrawRange} routed to internal -H thermal pads`}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Animated paths show active current/signal flow
            </span>
          </div>
        )}

        <svg
          viewBox={VIEWBOX_MAP[focusView]}
          className="w-full min-w-[740px] h-auto select-none cursor-crosshair"
          role="img"
          aria-label="Photorealistic true-aspect interactive wiring schematic for the RUiXU Sunon12 12kW inverter and RX6075177 10-battery cabinet with RX-LFP48100H packs"
        >
          <defs>
            <linearGradient id="sch-copper" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A3412" />
              <stop offset="35%" stopColor="#EA580C" />
              <stop offset="65%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="sch-steel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="10%" stopColor="#F1F5F9" />
              <stop offset="90%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <filter id="sch-shadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.18" />
            </filter>
            <clipPath id="sch-sunon12-clip">
              <rect x="64" y="48" width="290" height="432" rx="10" />
            </clipPath>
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
          <g opacity={activeStep === 'mounting' ? 1 : 0.3}>
            <rect
              x="44"
              y="30"
              width="330"
              height="468"
              rx="12"
              fill="none"
              stroke={activeStep === 'mounting' ? '#2563EB' : '#94A3B8'}
              strokeWidth={activeStep === 'mounting' ? '2' : '1'}
              strokeDasharray="6 4"
            />
            <text
              x="209"
              y="21"
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
            >
              CLEARANCE: ≥ 12 IN TOP/BOT · ≥ 8 IN SIDES · {inverter.weightLbs} LBS
            </text>
          </g>

          {/* SELECTED INVERTER (Open Wiring Bay Schematic) */}
          <g filter="url(#sch-shadow)">
            {inverter.hasPhotoRender ? (
              <>
                <rect
                  x="64"
                  y="48"
                  width="290"
                  height="432"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                <image
                  href={SUNON12_OPEN_IMG}
                  x="32"
                  y="22"
                  width="354"
                  height="484"
                  preserveAspectRatio="xMidYMid meet"
                  clipPath="url(#sch-sunon12-clip)"
                />
              </>
            ) : (
              <g>
                <rect
                  x="64"
                  y="48"
                  width="290"
                  height="432"
                  rx="10"
                  fill="#F8FAFC"
                  stroke="#64748B"
                  strokeWidth="1.5"
                />
                {/* Accent Stripe */}
                <rect x="64" y="68" width="290" height="4" fill={inverter.chassisAccent} />
                {/* Upper Enclosure Details */}
                <text x="209" y="96" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono font-semibold">
                  {inverter.topology.toUpperCase()} · {inverter.enclosure}
                </text>
                {/* Rotary PV Switch */}
                <circle cx="110" cy="145" r="18" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
                <line x1="100" y1="145" x2="120" y2="145" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
                <text x="110" y="175" textAnchor="middle" className="fill-red-700 text-[9px] font-mono font-bold">
                  DC PV SW
                </text>

                {/* Open Lower Wiring Bay */}
                <rect x="78" y="218" width="262" height="248" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
                {/* Battery Breaker + BMS PCB + AC Breaker Blocks */}
                <rect x="90" y="232" width="76" height="58" rx="4" fill="#DC2626" />
                <text x="128" y="256" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                  BATT DC BRK
                </text>
                <text x="128" y="272" textAnchor="middle" className="fill-red-100 text-[9px] font-mono">
                  {inverter.battBreakerLabel.split(' ')[0]}
                </text>

                <rect x="176" y="232" width="68" height="58" rx="4" fill="#15803D" />
                <text x="210" y="256" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                  BMS CAN
                </text>
                <text x="210" y="272" textAnchor="middle" className="fill-emerald-100 text-[8.5px] font-mono">
                  P4/P5 RJ45
                </text>

                <rect x="254" y="232" width="74" height="58" rx="4" fill="#334155" stroke="#64748B" />
                <text x="291" y="256" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                  AC BAY
                </text>
                <text x="291" y="272" textAnchor="middle" className="fill-slate-200 text-[8.5px] font-mono">
                  {inverter.gridBreakerLabel.split(' ')[0]}
                </text>

                {/* MPPT Input Strip */}
                <rect x="90" y="302" width="238" height="44" rx="4" fill="#0F172A" stroke="#F59E0B" />
                <text x="209" y="321" textAnchor="middle" className="fill-amber-400 text-[10px] font-mono font-bold">
                  {inverter.mpptCount}× MPPT PV TERMINAL BLOCK ({inverter.maxPvVoc}V MAX)
                </text>
                <text x="209" y="336" textAnchor="middle" className="fill-slate-300 text-[9px] font-mono">
                  {inverter.mpptWindowV} · {inverter.mpptCurrentLabel}
                </text>

                {/* Bottom Lugs */}
                <rect x="90" y="358" width="112" height="94" rx="4" fill="#0F172A" stroke="#475569" />
                <circle cx="122" cy="396" r="10" fill="#DC2626" />
                <circle cx="170" cy="396" r="10" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="146" y="426" textAnchor="middle" className="fill-slate-200 text-[9.5px] font-mono font-semibold">
                  BATT+ / BATT−
                </text>
                <text x="146" y="440" textAnchor="middle" className="fill-slate-400 text-[8.5px] font-mono">
                  {inverter.id === 'eg4-12000xp' ? '22.6/28.2 Nm' : inverter.battLugTorqueLabel}
                </text>

                <rect x="212" y="358" width="116" height="94" rx="4" fill="#0F172A" stroke="#475569" />
                <text x="270" y="384" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono font-bold">
                  GRID · LOAD · GEN
                </text>
                <text x="270" y="402" textAnchor="middle" className="fill-slate-200 text-[9px] font-mono">
                  L1 / L2 / N / PE
                </text>
                <text x="270" y="420" textAnchor="middle" className="fill-emerald-400 text-[8.5px] font-mono">
                  {inverter.loadBreakerLabel.split(' · ')[0]}
                </text>
                <text x="270" y="436" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">
                  120V/240V Split-Phase
                </text>
              </g>
            )}

            {/* Live Dynamic LCD Screen Readout */}
            <rect
              x="166"
              y="122"
              width="88"
              height="46"
              rx="3"
              fill="#090F1A"
              stroke="#334155"
              strokeWidth="1"
            />
            {lcdLines.map((line, i) => (
              <text
                key={i}
                x="172"
                y={136 + i * 13}
                className={`${line.color} text-[9.5px] font-mono font-semibold`}
              >
                {line.text}
              </text>
            ))}

            {/* Top Label Bar */}
            <rect x="64" y="48" width="290" height="20" rx="10" fill="rgba(15, 23, 42, 0.88)" />
            <rect x="64" y="58" width="290" height="10" fill="rgba(15, 23, 42, 0.88)" />
            <text x="76" y="61.5" className="fill-white text-[10px] font-mono font-bold">
              {inverter.name.toUpperCase()} ({inverter.continuousKw} kW · {inverter.certifications.split(' · ')[0]})
            </text>
            <text x="344" y="61.5" textAnchor="end" className="fill-sky-300 text-[9px] font-mono">
              OPEN BAY
            </text>
          </g>

          {/* SOLAR PV ARRAY + 600V ISOLATOR (Bottom Left) */}
          <g
            opacity={pvOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('pv-strings')}
          >
            <rect
              x="28"
              y="584"
              width="174"
              height="122"
              rx="8"
              className="fill-white dark:fill-slate-900"
              stroke={selectedWireId === 'pv-strings' ? '#D97706' : '#94A3B8'}
              strokeWidth={selectedWireId === 'pv-strings' ? '2.5' : '1.5'}
            />
            <text x="42" y="606" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
              {inverter.mpptCount}-MPPT Solar PV ({inverter.maxPvKw} kW)
            </text>
            <text x="42" y="622" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              {inverter.mpptCount === 4 ? 'PV1–PV4 Independent' : 'PV1 & PV2 Dual MPPT'}
            </text>
            <rect x="42" y="633" width="146" height="22" rx="4" fill="#FEF3C7" stroke="#F59E0B" />
            <text x="115" y="647.5" textAnchor="middle" className="fill-amber-900 text-[10px] font-mono font-semibold">
              {inverter.mpptWindowV.replace(' Vdc', 'V')} · &lt;{inverter.maxPvVoc}V Voc
            </text>
            <text x="42" y="675" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              600V DC Isolator + SPD
            </text>
            <text x="42" y="691" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              {inverter.maxMpptIscA === inverter.maxMpptCurrentA
                ? `${inverter.mpptCount}× ${inverter.maxMpptCurrentA}A Max per MPPT`
                : `${inverter.mpptCount}× ${inverter.maxMpptCurrentA}A (${inverter.maxMpptIscA}A Isc)`}
            </text>

            {/* PV1 & PV2 Conductors rising into real Sunon12 bottom knockouts */}
            <path
              d="M 112 584 L 112 536 L 176 536 L 176 480"
              fill="none"
              stroke="#D97706"
              strokeWidth="3.8"
              markerEnd="url(#arrow-amber)"
            />
            {(scenario === 'solar-charge' || scenario === 'cold-preheat') && (
              <path
                d="M 112 584 L 112 536 L 176 536 L 176 480"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="2.2"
                className="animate-flow"
              />
            )}
            <path
              d="M 146 584 L 146 548 L 196 548 L 196 480"
              fill="none"
              stroke="#15803D"
              strokeWidth="3.2"
              strokeDasharray="6 3"
            />
            <rect x="34" y="525" width="90" height="20" rx="4" fill="#FFFBEB" stroke="#F59E0B" />
            <text x="79" y="538.5" textAnchor="middle" className="fill-amber-900 text-[9px] font-mono font-semibold">
              10 AWG PV1/2
            </text>
          </g>

          {/* AC SPLIT-PHASE SERVICE / LOAD / GEN PANELS (Bottom Center-Left) */}
          <g
            opacity={acOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('ac-grid-load')}
          >
            <rect
              x="220"
              y="584"
              width="230"
              height="122"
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
            <text x="234" y="606" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
              120/240V Split-Phase AC Panels
            </text>
            <text x="234" y="622" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              Grid (63A) · Main Load (125A)
            </text>

            <rect x="234" y="633" width="94" height="24" rx="4" className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" />
            <text x="281" y="649" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono">
              GRID / LOAD
            </text>
            <rect
              x="336"
              y="633"
              width="100"
              height="24"
              rx="4"
              fill="#ECFDF5"
              stroke="#6EE7B7"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('ac-gen-smart');
              }}
            />
            <text x="386" y="649" textAnchor="middle" className="fill-emerald-900 text-[9.5px] font-mono">
              {inverter.id === 'sunon12'
                ? 'GEN/SMART 63A'
                : inverter.id === 'rx-12k'
                ? 'GEN 11.4 kW'
                : inverter.id === 'eg4-12kpv'
                ? 'GEN/SMART 80A'
                : 'GEN 62.5A / 63A'}
            </text>

            <text x="234" y="676" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              {inverter.id === 'sunon12'
                ? '2/0 Grid · 1 Load · 6 Gen Cu'
                : inverter.id === 'rx-12k'
                ? '2/0 AWG Cu (200A Pass-Through)'
                : inverter.id === 'eg4-12kpv'
                ? 'Max 4 AWG Cu (80A Terminals)'
                : '3 AWG Min (Grid/Load) · 6 Smart'}
            </text>
            <text x="234" y="692" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono">
              Single N-G Bond at Main Service
            </text>

            {/* AC Conductors exiting real Sunon12 bottom terminal strip */}
            <path d="M 244 480 L 244 584" fill="none" stroke="#B91C1C" strokeWidth="3.2" />
            <path d="M 258 480 L 258 584" fill="none" stroke="#1D4ED8" strokeWidth="3.2" />
            <path d="M 272 480 L 272 584" fill="none" stroke="#64748B" strokeWidth="2.8" />
            {scenario === 'offgrid-load' && (
              <>
                <path d="M 244 480 L 244 584" fill="none" stroke="#FCA5A5" strokeWidth="1.8" className="animate-flow" />
                <path d="M 258 480 L 258 584" fill="none" stroke="#93C5FD" strokeWidth="1.8" className="animate-flow" />
              </>
            )}

            {/* Dedicated GEN / SMART 60A Conduit */}
            <path
              d="M 294 480 L 294 544 L 386 544 L 386 584"
              fill="none"
              stroke="#0F766E"
              strokeWidth="2.8"
              strokeDasharray="5 3"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('ac-gen-smart');
              }}
            />

            {/* Continuous 6 AWG Green Equipment Ground (PE) from Sunon12 Ground PE to RX6075177 Cabinet */}
            <path
              d="M 322 480 L 322 528 L 468 528 L 468 748 L 622 748"
              fill="none"
              stroke="#059669"
              strokeWidth="3"
              strokeDasharray="8 3"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('pe-ground');
              }}
            />
            <rect
              x="474"
              y="737"
              width="136"
              height="20"
              rx="4"
              fill="#ECFDF5"
              stroke="#10B981"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId('pe-ground');
              }}
            />
            <text x="542" y="750.5" textAnchor="middle" className="fill-emerald-900 text-[9.5px] font-mono font-semibold">
              PE GROUND: 6 AWG Cu
            </text>
          </g>

          {/* RUIXU RX6075177 10-SLOT STEEL CABINET & UNSTRETCHED REAL RX-LFP48100H PHOTOS */}
          <g>
            {/* Powder-Coated Grey-White Steel Frame (True 10-Slot RX6075177 Proportions) */}
            <g filter="url(#sch-shadow)">
              <rect
                x="622"
                y="24"
                width="290"
                height="746"
                rx="8"
                fill="url(#sch-steel)"
                stroke="#475569"
                strokeWidth="1.8"
              />
              {/* Dark Recessed Rack Interior */}
              <rect x="640" y="60" width="254" height="702" rx="3" fill="#0F172A" />
              {/* Vertical 19" Rack Mounting Rails */}
              <rect x="640" y="60" width="8" height="702" fill="#64748B" />
              <rect x="886" y="60" width="8" height="702" fill="#64748B" />
            </g>

            {/* Cabinet Header Title & Exact Specs */}
            <text x="767" y="40" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
              RUiXU RX6075177 · {bankSpecs.batteryCount}/10× RX-LFP48100H
            </text>
            <text x="767" y="53" textAnchor="middle" className="fill-slate-600 text-[8.5px] font-mono font-semibold">
              23.6&quot;×29.5&quot;×69.9&quot; · {bankSpecs.nominalKwh} kWh · {bankSpecs.totalWeightLbs.toLocaleString()} lbs
            </text>

            {/* Heavy-Duty Locking Casters */}
            <rect x="648" y="770" width="30" height="9" fill="#475569" />
            <circle cx="663" cy="788" r="11" fill="#0F172A" stroke="#475569" strokeWidth="1.8" />
            <circle cx="663" cy="788" r="4" fill="#94A3B8" />
            <rect x="856" y="770" width="30" height="9" fill="#475569" />
            <circle cx="871" cy="788" r="11" fill="#0F172A" stroke="#475569" strokeWidth="1.8" />
            <circle cx="871" cy="788" r="4" fill="#94A3B8" />

            {/* 10 Fixed 3U Bays: Populated Bays Show UNSTRETCHED Official RX-LFP48100H Photos (238 × 68 = 3.50:1) */}
            {Array.from({ length: 10 }).map((_, idx) => {
              const packY = startPackY + idx * packStep;
              const isPopulated = idx < visiblePacks;
              const isMaster = idx === 0;
              const posY = packY + Math.round(packHeight * 0.45);
              const negY = packY + Math.round(packHeight * 0.52);
              const rjUpY = packY + Math.round(packHeight * 0.64);
              const rjDownY = packY + Math.round(packHeight * 0.8);

              if (!isPopulated) {
                return (
                  <g key={idx}>
                    <rect
                      x={packX}
                      y={packY + 3}
                      width={packW}
                      height={packHeight - 6}
                      rx="3"
                      fill="#0F172A"
                      stroke="#334155"
                      strokeWidth="1"
                      strokeDasharray="5 4"
                    />
                    <text
                      x={packX + packW / 2}
                      y={packY + packHeight / 2 + 3}
                      textAnchor="middle"
                      className="fill-slate-500 text-[9px] font-mono"
                    >
                      EMPTY 3U BAY #{idx + 1} (19.0&quot; × 5.2&quot;)
                    </text>
                  </g>
                );
              }

              return (
                <g key={idx}>
                  {/* REAL Official RX-LFP48100H Straight-On Photo — Exact 3.50:1 Natural Ratio, Zero Distortion */}
                  <image
                    href={RUIXU_PACK_IMG}
                    x={packX}
                    y={packY}
                    width={packW}
                    height={packHeight}
                    preserveAspectRatio="xMidYMid meet"
                  />

                  {/* Subtle Heating Thermal Tint in Cold Pre-Heat Simulation */}
                  {scenario === 'cold-preheat' && (
                    <rect
                      x={packX}
                      y={packY}
                      width={packW}
                      height={packHeight}
                      fill="rgba(245, 158, 11, 0.18)"
                      stroke="#F59E0B"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Crisp Frame Border & Master Pack #1 Highlight */}
                  <rect
                    x={packX}
                    y={packY}
                    width={packW}
                    height={packHeight}
                    fill="none"
                    stroke={isMaster ? '#2563EB' : '#475569'}
                    strokeWidth={isMaster ? '2.2' : '0.9'}
                  />

                  {/* Left Rail Slot Badge (#1M / #2..#10) */}
                  <rect
                    x="625"
                    y={packY + Math.round(packHeight / 2) - 8}
                    width="20"
                    height="16"
                    rx="3"
                    fill={isMaster ? '#2563EB' : '#1E293B'}
                  />
                  <text
                    x="635"
                    y={packY + Math.round(packHeight / 2) + 3.5}
                    textAnchor="middle"
                    className="fill-white text-[8.5px] font-mono font-bold"
                  >
                    {isMaster ? '#1M' : `#${idx + 1}`}
                  </text>

                  {/* ADD DIP Protocol Micro-Tag on Master Pack */}
                  {isMaster && (
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedWireId('bms-daisy-chain')}
                    >
                      <rect
                        x={packX + 128}
                        y={packY + 3}
                        width="88"
                        height="15"
                        rx="3"
                        fill="rgba(37, 99, 235, 0.94)"
                      />
                      <text
                        x={packX + 172}
                        y={packY + 13}
                        textAnchor="middle"
                        className="fill-white text-[8px] font-mono font-bold"
                      >
                        ADD: 0-1-0 (PYL)
                      </text>
                    </g>
                  )}

                  {/* Equal-Length Red (+) Quick-Lock Jumper from Real Left (+) Terminal to Left Copper Busbar */}
                  <g
                    opacity={dcOpacity}
                    className="cursor-pointer"
                    onClick={() => setSelectedWireId('dc-pack-leads')}
                  >
                    <path
                      d={`M ${posSocketX} ${posY} C ${posSocketX - 42} ${posY}, ${posBusX + 38} ${posY}, ${posBusX + 10} ${posY}`}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <circle cx={posSocketX} cy={posY} r="4" fill="#991B1B" stroke="#FFFFFF" strokeWidth="1" />
                    <circle cx={posBusX + 10} cy={posY} r="3.6" fill="#F8FAFC" stroke="#991B1B" strokeWidth="1.2" />
                  </g>

                  {/* Equal-Length Black (−) Quick-Lock Jumper from Real Right (−) Terminal to Right Copper Busbar */}
                  <g
                    opacity={dcOpacity}
                    className="cursor-pointer"
                    onClick={() => setSelectedWireId('dc-pack-leads')}
                  >
                    <path
                      d={`M ${negSocketX} ${negY} C ${negSocketX + 34} ${negY}, ${negBusX - 28} ${negY}, ${negBusX + 10} ${negY}`}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${negSocketX} ${negY} C ${negSocketX + 34} ${negY}, ${negBusX - 28} ${negY}, ${negBusX + 10} ${negY}`}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                    <circle cx={negSocketX} cy={negY} r="4" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1" />
                    <circle cx={negBusX + 10} cy={negY} r="3.6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.2" />
                  </g>

                  {/* Inter-Battery Blue CAT6 Daisy-Chain Jumpers (C-DOWN -> Next Pack C-UP) */}
                  {idx < visiblePacks - 1 && (
                    <g
                      opacity={commsOpacity}
                      className="cursor-pointer"
                      onClick={() => setSelectedWireId('bms-daisy-chain')}
                    >
                      <path
                        d={`M ${rj45PortX} ${rjDownY} C ${rj45PortX + 18} ${rjDownY + 5}, ${rj45PortX + 18} ${startPackY + (idx + 1) * packStep + Math.round(packHeight * 0.64) - 5}, ${rj45PortX} ${startPackY + (idx + 1) * packStep + Math.round(packHeight * 0.64)}`}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                        markerEnd="url(#arrow-blue)"
                      />
                    </g>
                  )}

                  {/* Master C-UP Port Highlight Ring */}
                  {isMaster && (
                    <circle
                      cx={rj45PortX}
                      cy={rjUpY}
                      r="6"
                      fill="rgba(37,99,235,0.22)"
                      stroke="#2563EB"
                      strokeWidth="1.8"
                      opacity={commsOpacity}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* LEFT (+) & RIGHT (−) 25×3 mm FACTORY COPPER VERTICAL BUSBARS (300A Rated) */}
          <g
            opacity={dcOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('dc-bus-main')}
          >
            {/* LEFT POSITIVE 25×3mm COPPER BUSBAR */}
            <rect
              x={posBusX - 6}
              y="60"
              width="32"
              height="702"
              rx="5"
              fill="rgba(254, 226, 226, 0.55)"
              stroke={selectedWireId === 'dc-bus-main' ? '#DC2626' : '#F87171'}
              strokeWidth={selectedWireId === 'dc-bus-main' ? '2.2' : '1.2'}
            />
            <rect
              x={posBusX + 3}
              y="72"
              width="14"
              height="678"
              rx="2"
              fill="url(#sch-copper)"
              stroke="#7C2D12"
              strokeWidth="1"
            />
            <rect x={posBusX - 3} y="46" width="26" height="17" rx="3" fill="#DC2626" />
            <text x={posBusX + 10} y="57.5" textAnchor="middle" className="fill-white text-[8.5px] font-mono font-bold">
              + Cu
            </text>

            {/* RIGHT NEGATIVE 25×3mm COPPER BUSBAR */}
            <rect
              x={negBusX - 6}
              y="60"
              width="32"
              height="702"
              rx="5"
              fill="rgba(226, 232, 240, 0.65)"
              stroke={selectedWireId === 'dc-bus-main' ? '#0F172A' : '#64748B'}
              strokeWidth={selectedWireId === 'dc-bus-main' ? '2.2' : '1.2'}
            />
            <rect
              x={negBusX + 3}
              y="72"
              width="14"
              height="678"
              rx="2"
              fill="url(#sch-copper)"
              stroke="#1E293B"
              strokeWidth="1"
            />
            <rect x={negBusX - 3} y="46" width="26" height="17" rx="3" fill="#0F172A" />
            <text x={negBusX + 10} y="57.5" textAnchor="middle" className="fill-white text-[8.5px] font-mono font-bold">
              − Cu
            </text>

            {/* MAIN 48V DC POSITIVE CABLE: Sunon12 BATT+ Stud -> TOP (+) Take-Off */}
            <path
              d={`M 122 480 L 122 504 Q 122 514 132 514 L 502 514 Q 512 514 512 504 L 512 ${firstPosY} L ${posBusX + 10} ${firstPosY}`}
              fill="none"
              stroke="#B91C1C"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 122 480 L 122 504 Q 122 514 132 514 L 502 514 Q 512 514 512 504 L 512 ${firstPosY} L ${posBusX + 10} ${firstPosY}`}
              fill="none"
              stroke="#F87171"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {scenario !== 'loto' && (
              <path
                d={`M 122 480 L 122 504 Q 122 514 132 514 L 502 514 Q 512 514 512 504 L 512 ${firstPosY} L ${posBusX + 10} ${firstPosY}`}
                fill="none"
                stroke="#FEF2F2"
                strokeWidth="3.2"
                className={scenario === 'offgrid-load' ? 'animate-flow-reverse' : 'animate-flow'}
              />
            )}
            <circle cx={posBusX + 10} cy={firstPosY} r="6.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="412" y={firstPosY - 12} width="92" height="20" rx="4" fill="#FEF2F2" stroke="#DC2626" />
            <text x="458" y={firstPosY + 1} textAnchor="middle" className="fill-red-900 text-[8.5px] font-mono font-bold">
              TOP + TAKE-OFF
            </text>

            {/* MAIN 48V DC NEGATIVE CABLE: Sunon12 BATT- Stud -> BOTTOM (−) Take-Off */}
            <path
              d={`M 150 480 L 150 564 Q 150 572 158 572 L 494 572 Q 504 572 504 582 L 504 770 Q 504 780 514 780 L ${negBusX + 38} 780 Q ${negBusX + 48} 780 ${negBusX + 48} 770 L ${negBusX + 48} ${lastNegY} L ${negBusX + 10} ${lastNegY}`}
              fill="none"
              stroke="#0F172A"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 150 480 L 150 564 Q 150 572 158 572 L 494 572 Q 504 572 504 582 L 504 770 Q 504 780 514 780 L ${negBusX + 38} 780 Q ${negBusX + 48} 780 ${negBusX + 48} 770 L ${negBusX + 48} ${lastNegY} L ${negBusX + 10} ${lastNegY}`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {scenario !== 'loto' && (
              <path
                d={`M 150 480 L 150 564 Q 150 572 158 572 L 494 572 Q 504 572 504 582 L 504 770 Q 504 780 514 780 L ${negBusX + 38} 780 Q ${negBusX + 48} 780 ${negBusX + 48} 770 L ${negBusX + 48} ${lastNegY} L ${negBusX + 10} ${lastNegY}`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="3"
                className={scenario === 'offgrid-load' ? 'animate-flow' : 'animate-flow-reverse'}
              />
            )}
            <circle cx={negBusX + 10} cy={lastNegY} r="6.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="920" y="768" width="102" height="20" rx="4" fill="#F1F5F9" stroke="#1E293B" />
            <text x="971" y="781" textAnchor="middle" className="fill-slate-900 text-[8.5px] font-mono font-bold">
              BOT − TAKE-OFF
            </text>

            {/* Main DC Gauge Callout Card */}
            <rect
              x="376"
              y="334"
              width="156"
              height="48"
              rx="6"
              className="fill-white dark:fill-slate-900"
              stroke={selectedWireId === 'dc-bus-main' ? '#DC2626' : '#94A3B8'}
              strokeWidth="1.4"
            />
            <text x="454" y="352" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-bold">
              {bankSpecs.recommendedBusAwg.split(' or ')[0]}
            </text>
            <text x="454" y="366" textAnchor="middle" className="fill-red-700 dark:fill-red-400 text-[9px] font-mono font-semibold">
              300A Busbar
            </text>
            <text x="454" y="377" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">
              25×3 mm Copper Bars
            </text>
          </g>

          {/* BMS CLOSED-LOOP CAN CABLE (Sunon12 Green Comms PCB -> Master Pack #1 C-UP) */}
          <g
            opacity={commsOpacity}
            className="transition-opacity duration-200 cursor-pointer"
            onClick={() => setSelectedWireId('bms-can-link')}
          >
            <path
              d={`M 294 316 L 392 316 L 392 42 L ${rj45PortX} 42 L ${rj45PortX} ${startPackY + Math.round(packHeight * 0.64) - 6}`}
              fill="none"
              stroke="#2563EB"
              strokeWidth="3.6"
              strokeLinejoin="round"
              markerEnd="url(#arrow-blue)"
            />
            {scenario !== 'loto' && (
              <path
                d={`M 294 316 L 392 316 L 392 42 L ${rj45PortX} 42 L ${rj45PortX} ${startPackY + Math.round(packHeight * 0.64) - 6}`}
                fill="none"
                stroke="#93C5FD"
                strokeWidth="2"
                className="animate-flow-reverse"
              />
            )}
            <rect
              x="396"
              y="14"
              width="216"
              height="24"
              rx="4"
              fill="#EFF6FF"
              stroke={selectedWireId === 'bms-can-link' ? '#2563EB' : '#60A5FA'}
              strokeWidth="1.4"
            />
            <text x="504" y="29.5" textAnchor="middle" className="fill-blue-900 text-[9.5px] font-mono font-bold">
              CAN BMS · Pin 4(H) / Pin 5(L) → C-UP
            </text>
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
            Click any wire run, busbar, or terminal block in the diagram to inspect specs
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
