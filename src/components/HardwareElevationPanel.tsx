import React, { useState } from 'react';
import { Eye, EyeOff, Info, Scale } from 'lucide-react';
import { BankSpecs } from '../data/systemData';

interface HardwareElevationPanelProps {
  bankSpecs: BankSpecs;
  onSelectBatteryCount: (count: number) => void;
}

type HardwarePartId =
  | 'sunon-lcd'
  | 'pv-switch'
  | 'breaker-bay'
  | 'dc-busbars'
  | 'master-pack'
  | 'casters';

interface HardwarePartInfo {
  title: string;
  rating: string;
  detail: string;
}

export const HardwareElevationPanel: React.FC<HardwareElevationPanelProps> = ({
  bankSpecs,
  onSelectBatteryCount,
}) => {
  const [coverOpen, setCoverOpen] = useState(true);
  const [cabinetDoorOpen, setCabinetDoorOpen] = useState(true);
  const [selectedPart, setSelectedPart] = useState<HardwarePartId>('breaker-bay');

  const partSpecs: Record<HardwarePartId, HardwarePartInfo> = {
    'sunon-lcd': {
      title: 'Sunon12 Touchscreen & Elekeeper Wi-Fi',
      rating: 'UL1741 SA · IP20 · 84.9 lbs',
      detail:
        'Configure Battery Type = Lithium (PYL), live SOC %, AC/PV priority, and max charge current (' +
        bankSpecs.recommendedChargeAmps +
        'A recommended).',
    },
    'pv-switch': {
      title: 'Integrated Side Rotary DC PV Isolator',
      rating: '500 Vdc Max · Dual 32A MPPT',
      detail:
        'Rotate OFF before servicing PV1/PV2 strings. Leave OFF during commissioning until battery BMS closed-loop handshake succeeds.',
    },
    'breaker-bay': {
      title: 'Lower 5-Breaker & Terminal Bay',
      rating: '300A Batt · 63A Grid · 125A Load · 60A Smart/Gen',
      detail:
        'All five integrated breakers sit behind the removable lower cover. Torque M8 battery lugs to 10–12 Nm and reinstall cover before energizing.',
    },
    'dc-busbars': {
      title: 'Pre-Installed Vertical Copper Collector Busbars',
      rating: 'Up to 1000A Rated · Clear Protective Shields',
      detail:
        'Access via lockable side panel (≥ 18 in clearance). Land equal-length pack jumpers and take main inverter leads diagonally (+ top, − bottom).',
    },
    'master-pack': {
      title: `RX-LFP48100H Pack Stack (${bankSpecs.batteryCount}/10 Bays Filled)`,
      rating: `${bankSpecs.nominalKwh} kWh Nominal · ${bankSpecs.usableKwh} kWh Usable`,
      detail:
        'Place Master Pack #1 at the top bay (ADD DIP 5-6-7 = 0-1-0). Click any bay #1–#10 in the cabinet drawing to adjust bank size.',
    },
    casters: {
      title: 'Heavy-Duty Locking Cabinet Casters',
      rating: `${bankSpecs.totalWeightLbs.toLocaleString()} lbs Total · ~${bankSpecs.floorLoadPsf} lbs/ft²`,
      detail:
        'Cabinet footprint is 23.6" W × 29.5" D (4.83 ft²). Engage all four caster locks on a level concrete/structural floor prior to cable routing.',
    },
  };

  const activeInfo = partSpecs[selectedPart];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header Controls */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            RuiXU Sunon12 + 10-Bay Wheeled Cabinet Elevation
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Click hardware zones to inspect · Click cabinet bays to size bank
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCoverOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {coverOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{coverOpen ? 'Close Cover' : 'Open Cover'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCabinetDoorOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{cabinetDoorOpen ? 'Hide Busbars' : 'Show Busbars'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Technical SVG Elevation */}
      <div className="flex-1 blueprint-grid bg-slate-50/40 dark:bg-slate-950/60 p-3 sm:p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 640 416"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Interactive technical elevation of RuiXU Sunon12 12kW inverter beside the pre-assembled RuiXU 10-battery wheeled cabinet"
        >
          {/* Floor Slab */}
          <line x1="16" y1="392" x2="624" y2="392" stroke="#64748B" strokeWidth="2" />

          {/* RUIXU SUNON12 12kW UL1741 INVERTER (Left Side) */}
          <g>
            {/* Dimension Callouts */}
            <line x1="28" y1="54" x2="28" y2="274" stroke="#64748B" strokeWidth="1" />
            <line x1="24" y1="54" x2="32" y2="54" stroke="#64748B" strokeWidth="1" />
            <line x1="24" y1="274" x2="32" y2="274" stroke="#64748B" strokeWidth="1" />
            <text
              x="21"
              y="164"
              textAnchor="middle"
              transform="rotate(-90 21 164)"
              className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
            >
              30.91&quot; (785 mm)
            </text>

            <line x1="62" y1="38" x2="206" y2="38" stroke="#64748B" strokeWidth="1" />
            <line x1="62" y1="34" x2="62" y2="42" stroke="#64748B" strokeWidth="1" />
            <line x1="206" y1="34" x2="206" y2="42" stroke="#64748B" strokeWidth="1" />
            <text x="134" y="31" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
              19.09&quot; (485 mm)
            </text>

            {/* Left-Side Rotary DC PV Isolator Switch */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedPart('pv-switch')}
            >
              <rect
                x="44"
                y="126"
                width="18"
                height="38"
                rx="3"
                fill="#1E293B"
                stroke={selectedPart === 'pv-switch' ? '#2563EB' : '#475569'}
                strokeWidth={selectedPart === 'pv-switch' ? '2' : '1'}
              />
              <circle cx="53" cy="145" r="5.5" fill="#DC2626" />
              <line x1="49" y1="145" x2="57" y2="145" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="41" y="121" textAnchor="end" className="fill-red-600 dark:fill-red-400 text-[8.5px] font-mono font-semibold">
                PV SW
              </text>
            </g>

            {/* Main Sunon12 Chassis */}
            <rect
              x="62"
              y="54"
              width="144"
              height="220"
              rx="8"
              className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-500"
              strokeWidth="2"
            />
            {/* Top Recessed Accent */}
            <rect x="63" y="55" width="142" height="23" rx="7" className="fill-slate-100 dark:fill-slate-800" />
            <rect x="63" y="68" width="142" height="10" className="fill-slate-100 dark:fill-slate-800" />
            <text x="134" y="70" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10.5px] font-bold tracking-tight">
              RUIXU SUNON12
            </text>

            {/* Upper Front LCD Touchscreen */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedPart('sunon-lcd')}
            >
              <rect
                x="80"
                y="86"
                width="108"
                height="62"
                rx="5"
                fill="#0F172A"
                stroke={selectedPart === 'sunon-lcd' ? '#3B82F6' : '#334155'}
                strokeWidth={selectedPart === 'sunon-lcd' ? '2.2' : '1.4'}
              />
              <text x="89" y="102" className="fill-emerald-400 text-[8.5px] font-mono">
                PV1+2: MPPT 500V
              </text>
              <text x="89" y="115" className="fill-sky-300 text-[8.5px] font-mono">
                BMS: PYLON CAN
              </text>
              <text x="89" y="128" className="fill-slate-200 text-[8.5px] font-mono">
                120/240V · 12 kW
              </text>
              <text x="89" y="141" className="fill-amber-300 text-[8px] font-mono">
                CHG: {bankSpecs.recommendedChargeAmps}A REC
              </text>
            </g>

            {/* Status Accent Bar */}
            <rect x="100" y="153" width="68" height="3.5" rx="2" fill="#2563EB" />

            {/* Lower Wiring Compartment */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedPart('breaker-bay')}
            >
              {coverOpen ? (
                <g>
                  <rect
                    x="70"
                    y="164"
                    width="128"
                    height="102"
                    rx="4"
                    className="fill-slate-50 dark:fill-slate-800/90"
                    stroke={selectedPart === 'breaker-bay' ? '#2563EB' : '#475569'}
                    strokeWidth={selectedPart === 'breaker-bay' ? '2' : '1.2'}
                  />
                  <text x="134" y="175" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[7.5px] font-mono font-semibold">
                    INTERNAL BREAKER &amp; TERMINAL BAY
                  </text>

                  {/* 5 Internal Integrated Breakers */}
                  <rect x="75" y="180" width="21" height="22" rx="2" fill="#DC2626" />
                  <text x="85.5" y="190" textAnchor="middle" className="fill-white text-[6.5px] font-mono font-bold">
                    BATT
                  </text>
                  <text x="85.5" y="198" textAnchor="middle" className="fill-red-100 text-[6px] font-mono">
                    300A
                  </text>

                  <rect x="99" y="180" width="21" height="22" rx="2" fill="#334155" />
                  <text x="109.5" y="190" textAnchor="middle" className="fill-white text-[6.5px] font-mono font-bold">
                    GRID
                  </text>
                  <text x="109.5" y="198" textAnchor="middle" className="fill-slate-200 text-[6px] font-mono">
                    63A
                  </text>

                  <rect x="123" y="180" width="21" height="22" rx="2" fill="#0F172A" />
                  <text x="133.5" y="190" textAnchor="middle" className="fill-white text-[6.5px] font-mono font-bold">
                    LOAD
                  </text>
                  <text x="133.5" y="198" textAnchor="middle" className="fill-slate-200 text-[6px] font-mono">
                    125A
                  </text>

                  <rect x="147" y="180" width="21" height="22" rx="2" fill="#0F766E" />
                  <text x="157.5" y="190" textAnchor="middle" className="fill-white text-[6.5px] font-mono font-bold">
                    SMRT
                  </text>
                  <text x="157.5" y="198" textAnchor="middle" className="fill-teal-100 text-[6px] font-mono">
                    60A
                  </text>

                  <rect x="171" y="180" width="21" height="22" rx="2" fill="#475569" />
                  <text x="181.5" y="190" textAnchor="middle" className="fill-white text-[6.5px] font-mono font-bold">
                    GEN
                  </text>
                  <text x="181.5" y="198" textAnchor="middle" className="fill-slate-200 text-[6px] font-mono">
                    60A
                  </text>

                  {/* BAT+ / BAT- Studs & PV Blocks */}
                  <rect x="75" y="208" width="54" height="26" rx="2" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-600" />
                  <circle cx="90" cy="221" r="5" fill="#DC2626" />
                  <text x="90" y="223.5" textAnchor="middle" className="fill-white text-[7px] font-mono font-bold">+</text>
                  <circle cx="114" cy="221" r="5" fill="#1E293B" />
                  <text x="114" y="223.5" textAnchor="middle" className="fill-white text-[7px] font-mono font-bold">−</text>

                  <rect x="133" y="208" width="59" height="26" rx="2" fill="#FEF3C7" stroke="#F59E0B" />
                  <text x="162.5" y="219" textAnchor="middle" className="fill-amber-900 text-[7px] font-mono font-semibold">
                    PV1 / PV2
                  </text>
                  <text x="162.5" y="229" textAnchor="middle" className="fill-amber-800 text-[6.5px] font-mono">
                    32A / 32A
                  </text>

                  {/* Comms & AC Strip */}
                  <rect x="75" y="239" width="117" height="21" rx="2" fill="#EFF6FF" stroke="#60A5FA" />
                  <text x="133.5" y="252" textAnchor="middle" className="fill-blue-900 text-[7px] font-mono font-semibold">
                    CAN · RS485 · WIFI · L1/L2/N/PE
                  </text>
                </g>
              ) : (
                <g>
                  <rect
                    x="70"
                    y="164"
                    width="128"
                    height="102"
                    rx="4"
                    className="fill-slate-200 dark:fill-slate-800"
                    stroke={selectedPart === 'breaker-bay' ? '#2563EB' : '#64748B'}
                    strokeWidth={selectedPart === 'breaker-bay' ? '2' : '1.2'}
                  />
                  <text x="134" y="212" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-semibold">
                    WIRING COVER CLOSED
                  </text>
                  <text x="134" y="226" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px] font-mono">
                    IP20 INDOOR ENCLOSURE
                  </text>
                </g>
              )}
            </g>

            {/* Bottom Conduit Knockouts & Connections */}
            <path d="M 88 274 L 88 336 L 340 336" fill="none" stroke="#DC2626" strokeWidth="4" />
            <path d="M 102 274 L 102 346 L 340 346" fill="none" className="stroke-slate-800 dark:stroke-slate-300" strokeWidth="4" />
            <path d="M 134 274 L 134 322 L 352 322 L 352 104 L 382 104" fill="none" stroke="#2563EB" strokeWidth="2.5" />
            <text x="236" y="316" textAnchor="middle" className="fill-blue-700 dark:fill-blue-400 text-[8px] font-mono font-semibold">
              CAN BMS (RJ45)
            </text>
            <text x="220" y="361" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8px] font-mono font-semibold">
              MAIN 48V DC CONDUIT ({bankSpecs.recommendedBusAwg.split(' or ')[0]})
            </text>
          </g>

          {/* RUIXU 10-BATTERY PRE-ASSEMBLED WHEELED CABINET (Right Side) */}
          <g>
            {/* Height Dimension */}
            <line x1="598" y1="54" x2="598" y2="392" stroke="#64748B" strokeWidth="1" />
            <line x1="594" y1="54" x2="602" y2="54" stroke="#64748B" strokeWidth="1" />
            <line x1="594" y1="392" x2="602" y2="392" stroke="#64748B" strokeWidth="1" />
            <text
              x="612"
              y="223"
              textAnchor="middle"
              transform="rotate(-90 612 223)"
              className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
            >
              69.9&quot; w/ Casters (63.4&quot; Box)
            </text>

            {/* Width Dimension */}
            <line x1="364" y1="38" x2="574" y2="38" stroke="#64748B" strokeWidth="1" />
            <line x1="364" y1="34" x2="364" y2="42" stroke="#64748B" strokeWidth="1" />
            <line x1="574" y1="34" x2="574" y2="42" stroke="#64748B" strokeWidth="1" />
            <text x="469" y="31" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
              23.6&quot; W × 29.5&quot; D
            </text>

            {/* Powder-Coated Steel Frame */}
            <rect
              x="364"
              y="54"
              width="210"
              height="314"
              rx="6"
              className="fill-slate-100 dark:fill-slate-900 stroke-slate-700 dark:stroke-slate-500"
              strokeWidth="2"
            />
            <text x="469" y="72" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">
              RUIXU 10-SLOT CABINET ({bankSpecs.batteryCount}/10)
            </text>

            {/* Locking Caster Wheels */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedPart('casters')}
            >
              <rect x="380" y="368" width="22" height="10" fill="#475569" />
              <circle cx="391" cy="383" r="9" fill="#0F172A" stroke={selectedPart === 'casters' ? '#2563EB' : 'none'} strokeWidth="2" />
              <circle cx="391" cy="383" r="3.5" fill="#94A3B8" />
              <rect x="536" y="368" width="22" height="10" fill="#475569" />
              <circle cx="547" cy="383" r="9" fill="#0F172A" stroke={selectedPart === 'casters' ? '#2563EB' : 'none'} strokeWidth="2" />
              <circle cx="547" cy="383" r="3.5" fill="#94A3B8" />
            </g>

            {/* Side Vertical Copper Busbars */}
            {cabinetDoorOpen && (
              <g
                className="cursor-pointer"
                onClick={() => setSelectedPart('dc-busbars')}
              >
                <rect
                  x="334"
                  y="84"
                  width="12"
                  height="274"
                  rx="2"
                  fill="#FEE2E2"
                  stroke={selectedPart === 'dc-busbars' ? '#2563EB' : '#DC2626'}
                  strokeWidth={selectedPart === 'dc-busbars' ? '2' : '1.2'}
                />
                <rect
                  x="350"
                  y="84"
                  width="12"
                  height="274"
                  rx="2"
                  fill="#E2E8F0"
                  stroke={selectedPart === 'dc-busbars' ? '#2563EB' : '#1E293B'}
                  strokeWidth={selectedPart === 'dc-busbars' ? '2' : '1.2'}
                />
                <text x="340" y="79" textAnchor="middle" className="fill-red-700 dark:fill-red-400 text-[7.5px] font-mono font-bold">+</text>
                <text x="356" y="79" textAnchor="middle" className="fill-slate-900 dark:fill-slate-200 text-[7.5px] font-mono font-bold">−</text>
              </g>
            )}

            {/* 10 Interactive Rack Bays */}
            {Array.from({ length: 10 }).map((_, idx) => {
              const bayNum = idx + 1;
              const slotY = 82 + idx * 27.5;
              const isPopulated = bayNum <= bankSpecs.batteryCount;
              const isMaster = idx === 0 && isPopulated;

              return (
                <g
                  key={bayNum}
                  className="cursor-pointer"
                  onClick={() => {
                    onSelectBatteryCount(bayNum);
                    setSelectedPart('master-pack');
                  }}
                >
                  <rect
                    x="376"
                    y={slotY}
                    width="186"
                    height="23"
                    rx="3"
                    className={
                      isPopulated
                        ? 'fill-slate-200 dark:fill-slate-800 hover:fill-blue-100 dark:hover:fill-slate-700 transition-colors'
                        : 'fill-slate-50 dark:fill-slate-900/60 hover:fill-slate-200/70 dark:hover:fill-slate-800/80 transition-colors'
                    }
                    stroke={isMaster ? '#2563EB' : isPopulated ? '#64748B' : '#CBD5E1'}
                    strokeWidth={isMaster ? '1.8' : '1'}
                    strokeDasharray={isPopulated ? undefined : '3 2'}
                  />
                  {isPopulated ? (
                    <>
                      {/* Dual Red + Terminals */}
                      <rect x="382" y={slotY + 4} width="7" height="6.5" rx="1" fill="#DC2626" />
                      <rect x="382" y={slotY + 12.5} width="7" height="6.5" rx="1" fill="#DC2626" />
                      <text x="394" y={slotY + 14.5} className="fill-slate-900 dark:fill-slate-100 text-[7.5px] font-mono font-semibold">
                        {isMaster ? 'RUIXU #1 MASTER' : `RUIXU #${bayNum}`}
                      </text>
                      {/* RJ45 + Red ADD DIPs + LEDs */}
                      <rect x="478" y={slotY + 5} width="9" height="12" rx="1" fill="#334155" />
                      <rect x="491" y={slotY + 11} width="14" height="6" rx="1" fill="#DC2626" />
                      <circle cx="511" cy={slotY + 14} r="1.8" fill="#16A34A" />
                      <circle cx="517" cy={slotY + 14} r="1.8" fill="#16A34A" />
                      {/* Dual Black - Terminals + Rocker Switch */}
                      <rect x="540" y={slotY + 4} width="7" height="6.5" rx="1" fill="#0F172A" />
                      <rect x="540" y={slotY + 12.5} width="7" height="6.5" rx="1" fill="#0F172A" />
                      <rect x="550" y={slotY + 11} width="8" height="8" rx="1" fill="#1E293B" />

                      {/* Busbar Leads */}
                      {cabinetDoorOpen && (
                        <>
                          <line x1="376" y1={slotY + 8} x2="346" y2={slotY + 8} stroke="#DC2626" strokeWidth="2" />
                          <line x1="376" y1={slotY + 16} x2="362" y2={slotY + 16} className="stroke-slate-800 dark:stroke-slate-300" strokeWidth="2" />
                        </>
                      )}
                    </>
                  ) : (
                    <text x="469" y={slotY + 14.5} textAnchor="middle" className="fill-slate-400 dark:fill-slate-500 text-[7.5px] font-mono">
                      CLICK TO POPULATE BAY #{bayNum} (3U)
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Interactive Component Spec & Weight Strip */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <Info className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{activeInfo.title}</span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
            {activeInfo.rating}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {activeInfo.detail}
        </p>

        <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-slate-400" />
            Est. Cabinet Load: <strong className="text-slate-800 dark:text-slate-200">{bankSpecs.totalWeightLbs.toLocaleString()} lbs</strong> ({bankSpecs.floorLoadPsf} lbs/ft²)
          </span>
          <span>Sunon12 Wall Load: 84.9 lbs</span>
        </div>
      </div>
    </div>
  );
};
