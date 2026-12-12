import React, { useState } from 'react';
import { AlertTriangle, Cable, CheckCircle2, HelpCircle } from 'lucide-react';
import { InverterProfile } from '../data/systemData';

interface BmsDipConfiguratorProps {
  inverter: InverterProfile;
}

type CableVariant = 'standard-45' | 'revb-78-cross';

interface PanelHotspot {
  id: string;
  num: number;
  label: string;
  xPercent: number;
  yPercent: number;
  role: string;
  detail: string;
}

const PANEL_HOTSPOTS: PanelHotspot[] = [
  {
    id: 'pos-terminals',
    num: 1,
    label: 'Dual Red (+) Quick-Lock Terminals',
    xPercent: 15,
    yPercent: 48,
    role: '48V Positive DC Output (100A Cont)',
    detail:
      'Dual parallel quick-lock sockets (rated 120A each). Use equal-length 4 AWG or 2 AWG leads to the cabinet’s vertical copper (+) busbar.',
  },
  {
    id: 'ground-lug',
    num: 2,
    label: 'Chassis Earth Ground (PE) Screw',
    xPercent: 11,
    yPercent: 82,
    role: '6 AWG Equipment Grounding Bond',
    detail:
      'Bond every battery chassis ground screw to the RuiXU steel cabinet grounding bar and continuous 6 AWG building EGC.',
  },
  {
    id: 'dry-contact',
    num: 3,
    label: 'Green DRY CONTACT Terminal Block',
    xPercent: 47.5,
    yPercent: 77,
    role: 'Auxiliary Alarm / External Relay',
    detail:
      'Potential-free dry contact outputs for external alarms or BMS signaling. Leave unconnected during standard CAN commissioning.',
  },
  {
    id: 'rst-ms',
    num: 4,
    label: 'RST Button & M/S Indicator LED',
    xPercent: 54,
    yPercent: 77,
    role: 'BMS Reset & Master/Slave Status',
    detail:
      'Press recessed RST (3s) after changing ADD DIP switches to reload protocol ID. M/S illuminates to confirm Master #1 coordination.',
  },
  {
    id: 'rj45-ports',
    num: 5,
    label: 'C-UP (Top) & C-DOWN (Bottom) RJ45',
    xPercent: 58.3,
    yPercent: 71,
    role: 'CAN Inverter Link & Inter-Pack Chain',
    detail:
      'On Master Pack #1, plug the inverter BMS cable into C-UP (top). Daisy-chain C-DOWN (bottom) → Slave #2 C-UP (top) all the way down to Pack #10.',
  },
  {
    id: 'add-dip',
    num: 6,
    label: 'Red ADD 7-Pin DIP Switch Block',
    xPercent: 65.8,
    yPercent: 77,
    role: 'BMS Protocol Selector (Bits 5-6-7)',
    detail:
      'Only modify while powered OFF. Master Pack #1 = 0-1-0 (Bit 6 ON) for Pylon CAN (documented for SUNON12 pairing; RUiXU-pack-to-EG4 protocol/DIP unverified). Leave all Slave packs (#2–#10) ALL OFF.',
  },
  {
    id: 'status-leds',
    num: 7,
    label: 'RUN / ALM / 4-Bar SOC LEDs',
    xPercent: 73.5,
    yPercent: 77,
    role: 'Pack Health & Charge Telemetry',
    detail:
      'Green RUN flashes during standby/charge; Red ALM indicates protection trip or OVP/OTP fault; 4 green SOC LEDs indicate 25% increments.',
  },
  {
    id: 'neg-terminals',
    num: 8,
    label: 'Dual Black (−) Quick-Lock Terminals',
    xPercent: 85,
    yPercent: 48,
    role: '48V Negative DC Return',
    detail:
      'Land equal-length black (−) quick-lock jumpers onto the cabinet’s vertical copper (−) busbar. Verify zero reverse polarity before mating.',
  },
  {
    id: 'power-switch',
    num: 9,
    label: 'Power Rocker Switch (I / O)',
    xPercent: 84.8,
    yPercent: 81,
    role: 'BMS Wake / Shutdown Control',
    detail:
      'Keep OFF (O) during all wiring and DIP changes. Generic boot guidance (not manufacturer procedure): Slave packs (#2–#10) first, then Master Pack #1.',
  },
];

export const BmsDipConfigurator: React.FC<BmsDipConfiguratorProps> = ({ inverter }) => {
  // Interactive 7-bit DIP state: default Master Pylon CAN = [0,0,0,0,0,1,0]
  const [dipBits, setDipBits] = useState<number[]>([0, 0, 0, 0, 0, 1, 0]);
  const [cableVariant, setCableVariant] = useState<CableVariant>('standard-45');
  const [activeHotspotId, setActiveHotspotId] = useState<string>('rj45-ports');
  const [imgError, setImgError] = useState(false);

  const toggleBit = (index: number) => {
    setDipBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
  };

  const patternKey = dipBits.join('');

  const decodeDipPattern = () => {
    if (patternKey === '0000010') {
      return {
        status: (inverter.brand === 'EG4' ? 'warning' : 'valid') as 'valid' | 'warning',
        badge: inverter.brand === 'EG4' ? `Unverified for ${inverter.shortName} (Master)` : `${inverter.shortName} Recommended (Master)`,
        title: `Master Pack #1 — ${inverter.bmsProtocolLabel} (0-1-0)`,
        detail: inverter.brand === 'EG4'
          ? `Bits 5-6-7 = OFF-ON-OFF selects Pylon CAN on the pack. EG4 lithium brand numbers: 0 = EG4, 2 = Pylon, 6 = Luxpower. Whether the RUiXU pack should present Pylon or Luxpower protocol to an EG4 (and what DIP that takes) is unverified — confirm before commissioning.`
          : `Bits 5-6-7 = OFF-ON-OFF. Closed-loop CAN 500 kbps handshake for ${inverter.name} (Battery Type = ${inverter.bmsProtocolShort}). Press RST or power-cycle after setting.`,
      };
    }
    if (patternKey === '0000000') {
      return {
        status: 'slave' as const,
        badge: 'Slave Default (#2–#10)',
        title: 'All Slave Packs (#2–#10) — Factory Default OFF',
        detail:
          'Correct for every Slave battery in the 10-bay cabinet. Slave packs chain via C-DOWN → C-UP cables (auto-addressing behaviour not documented). Do NOT leave Master #1 all OFF.',
      };
    }
    if (patternKey === '0000001') {
      return {
        status: 'warning' as const,
        badge: 'Alt Protocol (Victron/SMA)',
        title: 'Protocol 1 — Victron / SMA CAN (0-0-1)',
        detail: `Targets Victron GX or SMA Sunny Island CAN buses. For a ${inverter.name} inverter, switch Bit 6 ON and Bit 7 OFF (0-1-0) to avoid ${inverter.commFaultCode}.`,
      };
    }
    if (patternKey === '1000000') {
      return {
        status: 'warning' as const,
        badge: 'RS485 Fallback',
        title: 'RS485 Serial Mode (Bit 1 ON)',
        detail: `Uses ${inverter.shortName} Pins 1 & 2 (RS485-B/A). Only use if CAN bus is unavailable; verify firmware baud rate (9600/115200 bps) and pin mapping.`,
      };
    }
    return {
      status: 'error' as const,
      badge: `${inverter.commFaultCode} Risk`,
      title: `Unrecognized ${inverter.shortName} DIP Pattern (${dipBits.slice(4).join('-')})`,
      detail: `This manual switch combination does not match ${inverter.shortName} closed-loop CAN (0-1-0) or Slave Default (0-0-0) and will trigger ${inverter.commFaultCode}. Click a preset above to fix.`,
    };
  };

  const decoded = decodeDipPattern();
  const isRs485Mode = patternKey === '1000000';

  const sunon12Pins = [
    {
      pin: 1,
      wire: 'Orange / White',
      colorHex: '#FB923C',
      striped: true,
      sunonFn: 'RS485-B (−)',
      batteryPin: isRs485Mode ? 'Pin 1 (485-B)' : '—',
      active: isRs485Mode,
    },
    {
      pin: 2,
      wire: 'Orange',
      colorHex: '#EA580C',
      striped: false,
      sunonFn: 'RS485-A (+)',
      batteryPin: isRs485Mode ? 'Pin 2 (485-A)' : '—',
      active: isRs485Mode,
    },
    {
      pin: 3,
      wire: 'Green / White',
      colorHex: '#4ADE80',
      striped: true,
      sunonFn: 'GND / Reserved',
      batteryPin: '—',
      active: false,
    },
    {
      pin: 4,
      wire: 'Blue',
      colorHex: '#2563EB',
      striped: false,
      sunonFn: 'CAN-H',
      batteryPin: !isRs485Mode
        ? cableVariant === 'standard-45'
          ? 'Pin 4 (CAN-H)'
          : 'Pin 7 (Rev-B CAN-H)'
        : '—',
      active: !isRs485Mode,
    },
    {
      pin: 5,
      wire: 'Blue / White',
      colorHex: '#60A5FA',
      striped: true,
      sunonFn: 'CAN-L',
      batteryPin: !isRs485Mode
        ? cableVariant === 'standard-45'
          ? 'Pin 5 (CAN-L)'
          : 'Pin 8 (Rev-B CAN-L)'
        : '—',
      active: !isRs485Mode,
    },
    {
      pin: 6,
      wire: 'Green',
      colorHex: '#16A34A',
      striped: false,
      sunonFn: 'GND / Reserved',
      batteryPin: '—',
      active: false,
    },
    {
      pin: 7,
      wire: 'Brown / White',
      colorHex: '#A16207',
      striped: true,
      sunonFn: 'RS485-2 / Alt',
      batteryPin: !isRs485Mode && cableVariant === 'revb-78-cross' ? 'Crossed → Inv Pin 4' : '—',
      active: false,
    },
    {
      pin: 8,
      wire: 'Brown',
      colorHex: '#78350F',
      striped: false,
      sunonFn: 'RS485-2 / Alt',
      batteryPin: !isRs485Mode && cableVariant === 'revb-78-cross' ? 'Crossed → Inv Pin 5' : '—',
      active: false,
    },
  ];

  const activeHotspot =
    PANEL_HOTSPOTS.find((h) => h.id === activeHotspotId) || PANEL_HOTSPOTS[4];

  return (
    <section id="bms-settings" className="py-10 sm:py-12 border-t border-slate-200 dark:border-slate-800 scroll-mt-28 md:scroll-mt-20">
      <div className="mb-6 sm:mb-8">
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
          Closed-Loop BMS Integration · Interactive DIP Decoder &amp; Faceplate Guide
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
          RX-LFP48100H DIP Switches, Front Panel &amp; RJ45 Pinout
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          Click individual DIP switches below to test combinations or select a preset. Click numbered pins on the
          actual RX-LFP48100(H) front panel photo to inspect every terminal and port before commissioning.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Clickable Physical DIP Switch + Interactive Front Panel Photo */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-5 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                01. Interactive Red ADD DIP Switch Simulator
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Click any switch 1–7 to toggle
              </span>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => setDipBits([0, 0, 0, 0, 0, 1, 0])}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  patternKey === '0000010'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Master: Pylon CAN (0-1-0)
              </button>
              <button
                type="button"
                onClick={() => setDipBits([0, 0, 0, 0, 0, 0, 0])}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  patternKey === '0000000'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Slaves #2–#10 (All OFF)
              </button>
              <button
                type="button"
                onClick={() => setDipBits([0, 0, 0, 0, 0, 0, 1])}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  patternKey === '0000001'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Victron / SMA (0-0-1)
              </button>
              <button
                type="button"
                onClick={() => setDipBits([1, 0, 0, 0, 0, 0, 0])}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  patternKey === '1000000'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                RS485 Fallback
              </button>
            </div>

            {/* Physical Red ADD DIP Block (Matches actual RuiXU red DIP housing!) */}
            <div className="bg-slate-900 dark:bg-slate-950 rounded-xl p-3 sm:p-5 text-white border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-mono text-slate-400 mb-3">
                <span>ADD DIP BLOCK (UP = ON / 1 · DOWN = OFF / 0)</span>
                <span
                  className={
                    decoded.status === 'valid'
                      ? 'text-emerald-400 font-semibold'
                      : decoded.status === 'slave'
                      ? 'text-sky-400 font-semibold'
                      : decoded.status === 'warning'
                      ? 'text-amber-400 font-semibold'
                      : 'text-rose-400 font-semibold'
                  }
                >
                  {decoded.badge}
                </span>
              </div>

              {/* Authentic Red Housing with 7 Clickable White Actuators */}
              <div className="grid grid-cols-7 gap-1 sm:gap-2.5 bg-red-950/70 border border-red-800/80 rounded-lg p-2 sm:p-4">
                {dipBits.map((bit, index) => {
                  const switchNum = index + 1;
                  const isProtocolBit = switchNum >= 5;
                  return (
                    <button
                      key={switchNum}
                      type="button"
                      onClick={() => toggleBit(index)}
                      aria-pressed={bit === 1}
                      aria-label={`Toggle DIP switch ${switchNum}, currently ${bit === 1 ? 'ON' : 'OFF'}`}
                      className="flex flex-col items-center gap-1 sm:gap-1.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md py-1"
                    >
                      <span className="text-[9px] sm:text-[10px] font-mono text-red-200/80">ON</span>
                      <div className="w-6 sm:w-8 h-12 sm:h-14 bg-slate-900 rounded border border-red-700/80 group-hover:border-white/70 p-0.5 sm:p-1 flex flex-col justify-between transition-colors">
                        <div
                          className={`w-full h-4 sm:h-5 rounded-xs transition-transform duration-150 ${
                            bit === 1
                              ? 'bg-white translate-y-0 shadow-sm'
                              : 'bg-slate-400/70 translate-y-5 sm:translate-y-6'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] sm:text-xs font-mono font-semibold text-white tabular-nums">
                        {switchNum}
                      </span>
                      <span
                        className={`text-[10px] font-mono ${
                          bit === 1
                            ? 'text-emerald-400 font-semibold'
                            : isProtocolBit
                            ? 'text-red-200'
                            : 'text-slate-400'
                        }`}
                      >
                        {bit === 1 ? '1' : '0'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Decoded Diagnostic Output */}
              <div
                className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed ${
                  decoded.status === 'valid'
                    ? 'bg-emerald-950/50 border-emerald-800/80 text-emerald-100'
                    : decoded.status === 'slave'
                    ? 'bg-blue-950/50 border-blue-800/80 text-blue-100'
                    : decoded.status === 'warning'
                    ? 'bg-amber-950/50 border-amber-800/80 text-amber-100'
                    : 'bg-rose-950/60 border-rose-800/80 text-rose-100'
                }`}
              >
                <div className="font-semibold mb-0.5">{decoded.title}</div>
                <div className="opacity-90">{decoded.detail}</div>
              </div>
            </div>
          </div>

          {/* Interactive Official RX-LFP48100(H) Front Panel Photo with Clickable Hotspots */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-950">
            <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Interactive RX-LFP48100(H) Front Panel Explorer
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                Click numbered pins 1–9
              </span>
            </div>

            {!imgError ? (
              <div className="p-3 bg-white">
                <div className="relative w-full">
                  <img
                    src="/src/assets/images/rx_lfp48100h_front_panel.png"
                    alt="Straight-on close-up of the RuiXU RX-LFP48100 51.2V 100Ah front panel showing dual red + and black - terminals, grounding lug, DRY CONTACT, RST, M/S, C-UP, C-DOWN, ADD DIP switches, RUN/ALM/SOC LEDs, and power rocker switch"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-auto object-contain rounded"
                  />

                  {/* Interactive Numbered Hotspot Pins */}
                  {PANEL_HOTSPOTS.map((spot) => {
                    const isSelected = spot.id === activeHotspot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setActiveHotspotId(spot.id)}
                        aria-label={`Inspect ${spot.label}`}
                        style={{
                          left: `${spot.xPercent}%`,
                          top: `${spot.yPercent}%`,
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 rounded-full font-mono text-[10px] sm:text-xs font-bold flex items-center justify-center border-2 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                          isSelected
                            ? 'bg-blue-600 text-white border-white scale-115 shadow-md z-10'
                            : 'bg-slate-900/90 text-white border-white/90 hover:bg-blue-600 hover:scale-110'
                        }`}
                      >
                        {spot.num}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                RX-LFP48100(H) Front Panel: Dual Red + &amp; Black − quick-lock terminals, Earth Ground screw,
                DRY CONTACT, RST, M/S, C-UP / C-DOWN, red ADD DIP block, RUN / ALM / SOC LEDs, and Power Switch.
              </div>
            )}

            {/* Selected Hotspot Inspector */}
            <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">
                    #{activeHotspot.num}
                  </span>
                  {activeHotspot.label}
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {activeHotspot.role}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeHotspot.detail}
              </p>

              {/* Accessible Quick Pin Selector Strip */}
              <div className="mt-2.5 flex flex-wrap gap-1">
                {PANEL_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    className={`px-2 py-1 text-[11px] font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      spot.id === activeHotspot.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {spot.num}. {spot.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visual RJ45 Connector Pinout & Cross-Cable Verifier */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                02. {inverter.shortName} BMS RJ45 Pinout (T568B)
              </h3>

              {/* Straight-Through vs Rev-B Cross-Map Toggle */}
              <div className="inline-flex flex-wrap items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setCableVariant('standard-45')}
                  className={`px-2 sm:px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cableVariant === 'standard-45'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Standard (Pins 4/5)
                </button>
                <button
                  type="button"
                  onClick={() => setCableVariant('revb-78-cross')}
                  className={`px-2 sm:px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cableVariant === 'revb-78-cross'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Rev-B Cross (7/8 → 4/5)
                </button>
              </div>
            </div>

            {/* Visual 8P8C Modular Plug Graphic */}
            <div className="mb-4 p-2.5 sm:p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-2">
                <span>RJ45 PLUG (TAB DOWN, CONTACTS FACING YOU)</span>
                <span>{isRs485Mode ? 'RS485 PINS 1 & 2' : 'CAN PINS 4 & 5'}</span>
              </div>
              <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
                {sunon12Pins.map((p) => (
                  <div
                    key={p.pin}
                    className={`flex flex-col items-center rounded border p-1 sm:p-1.5 ${
                      p.active
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-65'
                    }`}
                  >
                    <div
                      className="w-3 sm:w-3.5 h-5 sm:h-6 rounded-xs border border-slate-400/50 mb-1"
                      style={{
                        background: p.striped
                          ? `repeating-linear-gradient(45deg, ${p.colorHex}, ${p.colorHex} 3px, #FFFFFF 3px, #FFFFFF 6px)`
                          : p.colorHex,
                      }}
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {p.pin}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pinout Table */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3">Pin</th>
                    <th className="py-2.5 px-3">T568B Wire</th>
                    <th className="py-2.5 px-3">{inverter.shortName} Port</th>
                    <th className="py-2.5 px-3">Master Battery Side</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {sunon12Pins.map((row) => (
                    <tr
                      key={row.pin}
                      className={
                        row.active
                          ? 'bg-blue-50/70 dark:bg-blue-950/40'
                          : 'bg-white dark:bg-slate-900'
                      }
                    >
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        Pin {row.pin}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {row.wire}
                      </td>
                      <td className="py-2 px-3 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.active ? (
                          <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            {row.sunonFn}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">{row.sunonFn}</span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {row.batteryPin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Crucial Pin-Mapping & Termination Advisory */}
          <div className="space-y-3">
            <div className="p-3.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/70 text-xs text-blue-950 dark:text-blue-200 leading-relaxed flex items-start gap-2.5">
              <Cable className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Auto 120Ω CAN Termination &amp; Daisy Chain: </span>
                RuiXU RX-LFP48100H BMS boards include internal auto-adjusting 120Ω CAN termination.
                Connect Master Pack #1 <span className="font-mono">C-UP</span> (top RJ45) to the {inverter.shortName} BMS port,
                then daisy-chain <span className="font-mono">C-DOWN</span> → next pack&apos;s{' '}
                <span className="font-mono">C-UP</span> down to Pack #10 using standard straight-through T568B cables.
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-200 leading-relaxed flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Batch Revision Pinout Verification ({inverter.commFaultCode}): </span>
                {inverter.shortName} expects <span className="font-mono">Pin 4 (CAN-H) / Pin 5 (CAN-L)</span>. Some RX-LFP48100H
                hardware batches map CAN-H/L on <span className="font-mono">Pins 7 &amp; 8</span> and include a labeled
                RUiXU inverter cable. Toggle &ldquo;Rev-B Cross&rdquo; above if crimping a custom field adapter.
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Multimeter sanity check: Expect ~60Ω between CAN-H and CAN-L when both ends are connected.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
