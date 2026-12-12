import React, { useState } from 'react';
import { Eye, EyeOff, Info, Scale } from 'lucide-react';
import { BankSpecs, InverterProfile } from '../data/systemData';

interface HardwareElevationPanelProps {
  inverter: InverterProfile;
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

const SUNON12_OPEN_IMG = '/src/assets/images/sunon12_front_open_bay_1797093030532.jpg';
const SUNON12_CLOSED_IMG = '/src/assets/images/sunon12_front_closed_1797093030090.jpg';
const RUIXU_PACK_IMG = '/src/assets/images/rx_lfp48100h_front_panel.png';

export const HardwareElevationPanel: React.FC<HardwareElevationPanelProps> = ({
  inverter,
  bankSpecs,
  onSelectBatteryCount,
}) => {
  const [coverOpen, setCoverOpen] = useState(true);
  const [cabinetDoorOpen, setCabinetDoorOpen] = useState(true);
  const [selectedPart, setSelectedPart] = useState<HardwarePartId>('breaker-bay');

  const partSpecs: Record<HardwarePartId, HardwarePartInfo> = {
    'sunon-lcd': {
      title: `${inverter.name} Display & Wi-Fi Interface`,
      rating: `${inverter.certifications} · ${inverter.enclosure} · ${inverter.dimensionsIn} · ${inverter.weightLbs} lbs`,
      detail:
        `Configure Battery Type = ${inverter.bmsProtocolShort}, live SOC %, AC/PV priority, and max charge current (` +
        bankSpecs.recommendedChargeAmps +
        'A recommended for ' +
        bankSpecs.batteryCount +
        '× packs).',
    },
    'pv-switch': {
      title: 'DC PV Disconnect Switch',
      rating: `${inverter.maxPvVoc} Vdc ${inverter.id === 'eg4-12000xp' ? 'Design Ceiling (500V abs max)' : 'Max Voc'} · ${inverter.mpptCurrentLabel} (${inverter.maxPvKw} kW Max)`,
      detail:
        `Rotate OFF before landing or servicing PV strings (${inverter.mpptCount}× MPPT). Leave OFF during commissioning until ${inverter.bmsProtocolShort} closed-loop handshake succeeds.`,
    },
    'breaker-bay': {
      title: `${inverter.shortName} Lower Breaker & Wiring Compartment`,
      rating: `${inverter.battBreakerLabel} · ${inverter.gridBreakerLabel} · ${inverter.genSmartLabel}`,
      detail:
        `Lower wiring bay houses DC battery lugs (${inverter.battLugTorqueLabel}), ${inverter.mpptCount}-MPPT PV inputs, CAN/RS485 BMS port, and 120V/240V split-phase L1/L2/N/PE AC terminals.`,
    },
    'dc-busbars': {
      title: 'RX6075177 Pre-Installed Vertical Copper Busbars',
      rating: '25 × 3 mm Copper · 300A Factory Rated · M8 Studs',
      detail:
        'Protected behind clear polycarbonate shields inside the lockable side panel (≥ 18 in clearance). Take main inverter cables diagonally (+ top, − bottom).',
    },
    'master-pack': {
      title: `RX-LFP48100H 3U Modules (${bankSpecs.batteryCount}/10 Bays Populated)`,
      rating: `19.0" × 18.1" × 5.2" · 103.6 lbs ea · ${bankSpecs.nominalKwh} kWh`,
      detail:
        `True-aspect 3U RX-LFP48100H front panels shown in the RX6075177 cabinet. Place Master Pack #1 at top (${inverter.bmsDipNote}). Click any bay #1–#10 to resize bank.`,
    },
    casters: {
      title: 'RX6075177 Heavy-Duty Locking Casters',
      rating: `${bankSpecs.totalWeightLbs.toLocaleString()} lbs Total · ~${bankSpecs.floorLoadPsf} lbs/ft²`,
      detail:
        'Cabinet footprint is 23.6" W × 29.5" D (69.9" H w/ casters, 63.4" box). Lock all four casters on a level structural slab before routing conduits.',
    },
  };

  const activeInfo = partSpecs[selectedPart];

  // True 3.5056:1 natural aspect ratio for rx_lfp48100h_front_panel.png (1262 x 360)
  const packX = 434;
  const packW = 147;
  const packH = 42; // 147 / 42 = 3.50 exact!
  const packStep = 43.2;
  const startPackY = 58;
  const rj45X = packX + Math.round(packW * 0.583); // exact C-UP/C-DOWN x-coord

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header Controls */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {inverter.name} + RX6075177 10-Bay Cabinet Elevation
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            True-Scale Hardware View · Click hotspots or rack bays (#1–#10)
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

      {/* True-Scale Technical Elevation SVG */}
      <div className="flex-1 blueprint-grid bg-slate-50/40 dark:bg-slate-950/60 p-3 sm:p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 676 552"
          className="w-full h-auto select-none"
          role="img"
          aria-label={`True-scale technical elevation of the ${inverter.name} inverter beside the RUiXU RX6075177 10-battery wheeled cabinet`}
        >
          <defs>
            <linearGradient id="elev-copper" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A3412" />
              <stop offset="35%" stopColor="#EA580C" />
              <stop offset="65%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="elev-steel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="12%" stopColor="#F1F5F9" />
              <stop offset="88%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <filter id="elev-shadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.18" />
            </filter>
            <clipPath id="sunon12-clip">
              <rect x="64" y="64" width="184" height="276" rx="8" />
            </clipPath>
          </defs>

          {/* Concrete Floor Slab */}
          <rect x="14" y="528" width="648" height="10" rx="2" className="fill-slate-200/80 dark:fill-slate-800/80" />
          <line x1="14" y1="528" x2="662" y2="528" stroke="#64748B" strokeWidth="2" />

          {/* SELECTED INVERTER (Left Side, True Scale) */}
          <g>
            {/* Vertical Height Callout */}
            <line x1="34" y1="68" x2="34" y2="334" stroke="#64748B" strokeWidth="1" />
            <line x1="30" y1="68" x2="38" y2="68" stroke="#64748B" strokeWidth="1" />
            <line x1="30" y1="334" x2="38" y2="334" stroke="#64748B" strokeWidth="1" />
            <text
              x="25"
              y="201"
              textAnchor="middle"
              transform="rotate(-90 25 201)"
              className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
            >
              {inverter.heightCallout}
            </text>

            {/* Horizontal Width Callout */}
            <line x1="68" y1="48" x2="244" y2="48" stroke="#64748B" strokeWidth="1" />
            <line x1="68" y1="44" x2="68" y2="52" stroke="#64748B" strokeWidth="1" />
            <line x1="244" y1="44" x2="244" y2="52" stroke="#64748B" strokeWidth="1" />
            <text x="156" y="40" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
              {inverter.widthCallout}
            </text>

            {/* Inverter Chassis Render */}
            <g filter="url(#elev-shadow)">
              {inverter.hasPhotoRender ? (
                <>
                  <rect
                    x="64"
                    y="64"
                    width="184"
                    height="276"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                  <image
                    href={coverOpen ? SUNON12_OPEN_IMG : SUNON12_CLOSED_IMG}
                    x="44"
                    y="48"
                    width="224"
                    height="308"
                    preserveAspectRatio="xMidYMid meet"
                    clipPath="url(#sunon12-clip)"
                  />
                </>
              ) : (
                <g>
                  {/* Technical Chassis Illustration for RX-12K / EG4 12kPV / EG4 12000XP */}
                  <rect
                    x="64"
                    y="64"
                    width="184"
                    height="276"
                    rx="10"
                    fill={inverter.brand === 'EG4' ? '#F8FAFC' : '#F1F5F9'}
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  {/* Top Heatsink / Brand Header Bar */}
                  <rect
                    x="64"
                    y="64"
                    width="184"
                    height="30"
                    rx="10"
                    fill={inverter.brand === 'EG4' ? '#1E293B' : '#0F172A'}
                  />
                  <rect
                    x="64"
                    y="82"
                    width="184"
                    height="12"
                    fill={inverter.brand === 'EG4' ? '#1E293B' : '#0F172A'}
                  />
                  <rect x="64" y="92" width="184" height="3" fill={inverter.chassisAccent} />
                  <text
                    x="156"
                    y="83"
                    textAnchor="middle"
                    className="fill-white text-[10.5px] font-mono font-bold"
                  >
                    {inverter.name}
                  </text>

                  {/* Enclosure & Rating Badge */}
                  <text
                    x="156"
                    y="104"
                    textAnchor="middle"
                    className="fill-slate-500 text-[7.5px] font-mono font-semibold"
                  >
                    {inverter.continuousKw} kW · {inverter.maxPvVoc}V · {inverter.enclosure.split(' ')[0]}
                  </text>

                  {/* LCD Screen Bezel */}
                  <rect
                    x="119"
                    y="110"
                    width="74"
                    height="48"
                    rx="4"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />
                  <text
                    x="156"
                    y="128"
                    textAnchor="middle"
                    className={`${
                      inverter.brand === 'EG4' ? 'fill-amber-400' : 'fill-emerald-400'
                    } text-[8px] font-mono font-bold`}
                  >
                    {inverter.brand === 'EG4' ? 'CAN (VERIFY)' : inverter.id === 'sunon12' ? 'LF16 · PYL' : 'PYL / RUiXU'}
                  </text>
                  <text x="156" y="140" textAnchor="middle" className="fill-sky-300 text-[7.5px] font-mono">
                    {inverter.mpptCount}× MPPT · 120/240V
                  </text>
                  <text x="156" y="151" textAnchor="middle" className="fill-amber-300 text-[7px] font-mono">
                    {bankSpecs.recommendedChargeAmps}A CHG · 51.2V
                  </text>

                  {/* Side / Front Rotary PV Disconnect */}
                  <circle
                    cx={coverOpen ? 105 : 78}
                    cy={coverOpen ? 146 : 194}
                    r="11"
                    fill="#DC2626"
                    stroke="#7F1D1D"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={(coverOpen ? 105 : 78) - 6}
                    y1={coverOpen ? 146 : 194}
                    x2={(coverOpen ? 105 : 78) + 6}
                    y2={coverOpen ? 146 : 194}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <text
                    x={coverOpen ? 105 : 78}
                    y={(coverOpen ? 146 : 194) + 19}
                    textAnchor="middle"
                    className="fill-red-700 text-[6.5px] font-mono font-bold"
                  >
                    PV SW
                  </text>

                  {/* Lower Wiring & Breaker Bay */}
                  {coverOpen ? (
                    <g>
                      <rect
                        x="74"
                        y="176"
                        width="164"
                        height="152"
                        rx="5"
                        fill="#1E293B"
                        stroke="#475569"
                        strokeWidth="1"
                      />
                      {/* DC Battery Breaker & Lugs */}
                      <rect x="82" y="186" width="46" height="36" rx="3" fill="#DC2626" />
                      <text x="105" y="202" textAnchor="middle" className="fill-white text-[7px] font-mono font-bold">
                        DC BRK
                      </text>
                      <text x="105" y="213" textAnchor="middle" className="fill-red-100 text-[6.5px] font-mono">
                        {inverter.battBreakerLabel.split(' ')[0]}
                      </text>

                      {/* BMS CAN PCB */}
                      <rect x="134" y="186" width="42" height="36" rx="3" fill="#15803D" />
                      <text x="155" y="202" textAnchor="middle" className="fill-white text-[7px] font-mono font-bold">
                        BMS/CAN
                      </text>
                      <text x="155" y="213" textAnchor="middle" className="fill-emerald-100 text-[6px] font-mono">
                        P4 / P5
                      </text>

                      {/* AC Breakers */}
                      <rect x="182" y="186" width="48" height="36" rx="3" fill="#334155" stroke="#64748B" />
                      <text x="206" y="202" textAnchor="middle" className="fill-white text-[7px] font-mono font-bold">
                        AC BAY
                      </text>
                      <text x="206" y="213" textAnchor="middle" className="fill-slate-300 text-[6px] font-mono">
                        {inverter.gridBreakerLabel.split(' ')[0]}
                      </text>

                      {/* PV MPPT Terminals */}
                      <rect x="82" y="232" width="148" height="28" rx="3" fill="#0F172A" stroke="#F59E0B" strokeWidth="0.9" />
                      <text x="156" y="245" textAnchor="middle" className="fill-amber-400 text-[7px] font-mono font-bold">
                        {inverter.mpptCount}× MPPT PV INPUTS ({inverter.maxPvVoc}V MAX)
                      </text>
                      <text x="156" y="255" textAnchor="middle" className="fill-slate-300 text-[6.5px] font-mono">
                        {inverter.mpptCurrentLabel} · {inverter.mpptWindowV}
                      </text>

                      {/* Bottom Lugs: BATT+, BATT-, AC L1/L2/N/PE */}
                      <rect x="82" y="268" width="66" height="48" rx="3" fill="#0F172A" stroke="#475569" />
                      <circle cx="100" cy="288" r="6" fill="#DC2626" />
                      <circle cx="130" cy="288" r="6" fill="#020617" stroke="#94A3B8" strokeWidth="1.2" />
                      <text x="115" y="308" textAnchor="middle" className="fill-slate-300 text-[6.5px] font-mono">
                        BATT+ / BATT−
                      </text>

                      <rect x="154" y="268" width="76" height="48" rx="3" fill="#0F172A" stroke="#475569" />
                      <text x="192" y="286" textAnchor="middle" className="fill-sky-300 text-[6.8px] font-mono font-bold">
                        GRID · LOAD · GEN
                      </text>
                      <text x="192" y="299" textAnchor="middle" className="fill-slate-300 text-[6.2px] font-mono">
                        L1 / L2 / N / PE
                      </text>
                      <text x="192" y="310" textAnchor="middle" className="fill-emerald-400 text-[6px] font-mono">
                        120V/240V Split
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect
                        x="76"
                        y="178"
                        width="160"
                        height="148"
                        rx="5"
                        fill="#E2E8F0"
                        stroke="#94A3B8"
                        strokeWidth="1"
                      />
                      <text x="156" y="246" textAnchor="middle" className="fill-slate-600 text-[8.5px] font-mono font-semibold">
                        WIRING COVER CLOSED
                      </text>
                      <text x="156" y="260" textAnchor="middle" className="fill-slate-500 text-[7px] font-mono">
                        Click &ldquo;Open Cover&rdquo; to inspect bay
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>

            {/* Clickable Hotspots over the Real Sunon12 Photo */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('sunon-lcd')}>
              <rect
                x="119"
                y="108"
                width="74"
                height="52"
                rx="4"
                fill={selectedPart === 'sunon-lcd' ? 'rgba(37, 99, 235, 0.14)' : 'transparent'}
                stroke={selectedPart === 'sunon-lcd' ? '#2563EB' : 'rgba(59,130,246,0.45)'}
                strokeWidth={selectedPart === 'sunon-lcd' ? '2' : '1'}
                strokeDasharray={selectedPart === 'sunon-lcd' ? undefined : '3 2'}
              />
            </g>

            <g className="cursor-pointer" onClick={() => setSelectedPart('pv-switch')}>
              <circle
                cx={coverOpen ? 105 : 78}
                cy={coverOpen ? 146 : 194}
                r="14"
                fill={selectedPart === 'pv-switch' ? 'rgba(220, 38, 38, 0.18)' : 'transparent'}
                stroke={selectedPart === 'pv-switch' ? '#DC2626' : 'rgba(220,38,38,0.5)'}
                strokeWidth={selectedPart === 'pv-switch' ? '2' : '1'}
                strokeDasharray={selectedPart === 'pv-switch' ? undefined : '3 2'}
              />
            </g>

            <g className="cursor-pointer" onClick={() => setSelectedPart('breaker-bay')}>
              <rect
                x="80"
                y="172"
                width="152"
                height="158"
                rx="4"
                fill={selectedPart === 'breaker-bay' ? 'rgba(37, 99, 235, 0.08)' : 'transparent'}
                stroke={selectedPart === 'breaker-bay' ? '#2563EB' : 'transparent'}
                strokeWidth="2"
              />
            </g>

            {/* Shaded Conduit & DC/CAN Cable Routing */}
            {/* Main 48V DC Negative Cable (Charcoal 4/0 AWG) to Bottom (−) Take-Off */}
            <path
              d="M 118 340 L 118 476 Q 118 486 128 486 L 386 486 Q 396 486 396 476 L 396 470"
              fill="none"
              stroke="#0F172A"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M 118 340 L 118 476 Q 118 486 128 486 L 386 486 Q 396 486 396 476 L 396 470"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Main 48V DC Positive Cable (Red 4/0 AWG) to Top (+) Take-Off */}
            <path
              d="M 101 340 L 101 462 Q 101 472 111 472 L 358 472 Q 368 472 368 462 L 368 78 L 380 78"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M 101 340 L 101 462 Q 101 472 111 472 L 358 472 Q 368 472 368 462 L 368 78 L 380 78"
              fill="none"
              stroke="#F87171"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Shielded Blue CAT6 CAN BMS Cable to Master Pack #1 C-UP */}
            <path
              d={`M 200 340 L 200 410 Q 200 416 206 416 L 348 416 Q 354 416 354 410 L 354 50 Q 354 44 360 44 L ${rj45X} 44 L ${rj45X} ${startPackY + 26}`}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* Routing Labels */}
            <rect x="210" y="398" width="126" height="17" rx="3" fill="#EFF6FF" stroke="#93C5FD" />
            <text x="273" y="409.5" textAnchor="middle" className="fill-blue-900 text-[8.5px] font-mono font-semibold">
              CAN BMS · PIN 4/5
            </text>

            <rect x="128" y="494" width="212" height="19" rx="3" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
            <text x="234" y="506.5" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[8.5px] font-mono font-semibold">
              48V DC DIAGONAL ({bankSpecs.recommendedBusAwg.split(' or ')[0]})
            </text>
          </g>

          {/* RUIXU RX6075177 10-SLOT PRE-ASSEMBLED WHEELED CABINET (Right Side, True 1:1 Scale) */}
          <g>
            {/* Height Dimension (69.9" w/ Casters) */}
            <line x1="628" y1="30" x2="628" y2="528" stroke="#64748B" strokeWidth="1" />
            <line x1="624" y1="30" x2="632" y2="30" stroke="#64748B" strokeWidth="1" />
            <line x1="624" y1="528" x2="632" y2="528" stroke="#64748B" strokeWidth="1" />
            <text
              x="643"
              y="279"
              textAnchor="middle"
              transform="rotate(-90 643 279)"
              className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
            >
              69.9&quot; w/ Casters (63.4&quot; Box)
            </text>

            {/* Width Dimension (23.6" W x 29.5" D) */}
            <line x1="418" y1="18" x2="598" y2="18" stroke="#64748B" strokeWidth="1" />
            <line x1="418" y1="14" x2="418" y2="22" stroke="#64748B" strokeWidth="1" />
            <line x1="598" y1="14" x2="598" y2="22" stroke="#64748B" strokeWidth="1" />
            <text x="508" y="12" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
              RX6075177 · 23.6&quot; W × 29.5&quot; D
            </text>

            {/* Heavy-Duty Grey-White Steel Cabinet Frame */}
            <g filter="url(#elev-shadow)">
              <rect
                x="418"
                y="30"
                width="180"
                height="470"
                rx="5"
                fill="url(#elev-steel)"
                stroke="#475569"
                strokeWidth="1.8"
              />
              {/* Dark Recessed Rack Interior */}
              <rect x="428" y="54" width="160" height="438" rx="2" fill="#0F172A" />
              {/* Vertical 19" Rack Mounting Rails */}
              <rect x="428" y="54" width="6" height="438" fill="#64748B" />
              <rect x="582" y="54" width="6" height="438" fill="#64748B" />
            </g>

            {/* Cabinet Header Plate */}
            <text x="508" y="45" textAnchor="middle" className="fill-slate-900 text-[8.5px] font-mono font-bold">
              RUiXU RX6075177 ({bankSpecs.batteryCount}/10)
            </text>

            {/* Heavy-Duty Locking Industrial Casters */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('casters')}>
              <rect x="434" y="500" width="24" height="9" fill="#475569" />
              <circle cx="446" cy="517" r="11" fill="#0F172A" stroke={selectedPart === 'casters' ? '#2563EB' : '#475569'} strokeWidth="2" />
              <circle cx="446" cy="517" r="3.8" fill="#94A3B8" />
              <rect x="458" y="509" width="8" height="3" rx="1" fill="#DC2626" />

              <rect x="558" y="500" width="24" height="9" fill="#475569" />
              <circle cx="570" cy="517" r="11" fill="#0F172A" stroke={selectedPart === 'casters' ? '#2563EB' : '#475569'} strokeWidth="2" />
              <circle cx="570" cy="517" r="3.8" fill="#94A3B8" />
              <rect x="550" y="509" width="8" height="3" rx="1" fill="#DC2626" />
            </g>

            {/* Factory Pre-Installed 25×3 mm Copper Vertical Busbars */}
            {cabinetDoorOpen && (
              <g className="cursor-pointer" onClick={() => setSelectedPart('dc-busbars')}>
                <rect
                  x="374"
                  y="54"
                  width="38"
                  height="438"
                  rx="3"
                  fill="rgba(241, 245, 249, 0.85)"
                  stroke={selectedPart === 'dc-busbars' ? '#2563EB' : '#94A3B8'}
                  strokeWidth={selectedPart === 'dc-busbars' ? '2' : '1.2'}
                />
                <rect x="380" y="68" width="10" height="408" rx="1.5" fill="url(#elev-copper)" stroke="#7C2D12" strokeWidth="0.8" />
                <rect x="395" y="68" width="10" height="408" rx="1.5" fill="url(#elev-copper)" stroke="#1E293B" strokeWidth="0.8" />
                <rect x="379" y="58" width="12" height="9" rx="1.5" fill="#DC2626" />
                <text x="385" y="65.5" textAnchor="middle" className="fill-white text-[7.5px] font-mono font-bold">+</text>
                <rect x="394" y="58" width="12" height="9" rx="1.5" fill="#0F172A" />
                <text x="400" y="65.5" textAnchor="middle" className="fill-white text-[7.5px] font-mono font-bold">−</text>
                <text x="393" y="487" textAnchor="middle" className="fill-slate-700 text-[6.8px] font-mono font-bold">
                  300A Cu
                </text>
              </g>
            )}

            {/* 10 Interactive 3U Rack Bays Populated with UNSTRETCHED Official RX-LFP48100H Photos */}
            {Array.from({ length: 10 }).map((_, idx) => {
              const bayNum = idx + 1;
              const slotY = startPackY + idx * packStep;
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
                  {isPopulated ? (
                    <>
                      {/* Exact 3.50:1 Unstretched RX-LFP48100H Front Panel Photo */}
                      <image
                        href={RUIXU_PACK_IMG}
                        x={packX}
                        y={slotY}
                        width={packW}
                        height={packH}
                        preserveAspectRatio="xMidYMid meet"
                      />
                      <rect
                        x={packX}
                        y={slotY}
                        width={packW}
                        height={packH}
                        fill="none"
                        stroke={isMaster ? '#2563EB' : '#475569'}
                        strokeWidth={isMaster ? '1.8' : '0.8'}
                      />
                      {/* Bay Index Tag */}
                      <rect
                        x="420"
                        y={slotY + 14}
                        width="12"
                        height="13"
                        rx="2"
                        fill={isMaster ? '#2563EB' : '#334155'}
                      />
                      <text
                        x="426"
                        y={slotY + 23}
                        textAnchor="middle"
                        className="fill-white text-[7.5px] font-mono font-bold"
                      >
                        {bayNum}
                      </text>

                      {/* Copper Busbar Jumper Leads & M8 Bolts */}
                      {cabinetDoorOpen && (
                        <>
                          <line x1={packX} y1={slotY + 16} x2="385" y2={slotY + 16} stroke="#DC2626" strokeWidth="2.2" />
                          <circle cx="385" cy={slotY + 16} r="2.3" fill="#F8FAFC" stroke="#991B1B" strokeWidth="0.9" />
                          <line x1={packX} y1={slotY + 27} x2="400" y2={slotY + 27} stroke="#0F172A" strokeWidth="2.2" />
                          <circle cx="400" cy={slotY + 27} r="2.3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="0.9" />
                        </>
                      )}

                      {/* Inter-Battery Blue CAT6 Daisy-Chain Jumpers (C-DOWN -> C-UP) */}
                      {bayNum < bankSpecs.batteryCount && (
                        <path
                          d={`M ${rj45X} ${slotY + 33} C ${rj45X + 9} ${slotY + 36}, ${rj45X + 9} ${slotY + 46}, ${rj45X} ${slotY + packStep + 26}`}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="1.6"
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <rect
                        x={packX + 1}
                        y={slotY + 2}
                        width={packW - 2}
                        height={packH - 4}
                        rx="2"
                        fill="#0F172A"
                        stroke="#334155"
                        strokeWidth="1"
                        strokeDasharray="4 3"
                      />
                      <text
                        x={packX + packW / 2}
                        y={slotY + 24}
                        textAnchor="middle"
                        className="fill-slate-400 text-[7.5px] font-mono"
                      >
                        EMPTY 3U BAY #{bayNum}
                      </text>
                    </>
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
            RX6075177 Total Load:{' '}
            <strong className="text-slate-800 dark:text-slate-200">
              {bankSpecs.totalWeightLbs.toLocaleString()} lbs
            </strong>{' '}
            ({bankSpecs.floorLoadPsf} lbs/ft²)
          </span>
          <span>103.6 lbs / pack · Sunon12: 84.9 lbs</span>
        </div>
      </div>
    </div>
  );
};
