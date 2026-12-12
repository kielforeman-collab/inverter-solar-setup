export type InverterId = 'sunon12' | 'rx-12k' | 'eg4-12kpv' | 'eg4-12000xp';

export interface InverterProfile {
  id: InverterId;
  brand: string;
  name: string;
  shortName: string;
  tagline: string;
  topology: string;
  enclosure: string;
  certifications: string;
  dimensionsIn: string;
  heightCallout: string;
  widthCallout: string;
  weightLbs: number;
  continuousKw: number;
  surgeLabel: string;
  maxPvKw: number;
  mpptCount: number;
  mpptWindowV: string;
  maxPvVoc: number;
  cautionPvVoc: number;
  minMpptStartV: number;
  maxMpptCurrentA: number;
  maxMpptIscA: number;
  mpptCurrentLabel: string;
  maxChargeAmps: number;
  maxDischargeAmps: number;
  maxGridChargeAmps: number;
  minPacksForFullPower: number;
  idleDrawW: number;
  battBreakerLabel: string;
  battLugTorqueLabel: string;
  gridBreakerLabel: string;
  loadBreakerLabel: string;
  genSmartLabel: string;
  acConductorSpec: string;
  pvBlockNote: string;
  bmsProtocolLabel: string;
  bmsProtocolShort: string;
  bmsDipNote: string;
  commFaultCode: string;
  monitoringApp: string;
  hasPhotoRender: boolean;
  chassisAccent: string;
}

export const INVERTER_PROFILES: InverterProfile[] = [
  {
    id: 'sunon12',
    brand: 'RUiXU',
    name: 'RUiXU Sunon12',
    shortName: 'Sunon12',
    tagline: '12 kW Off-Grid Split-Phase · Dual 32A MPPT (500V)',
    topology: 'Off-Grid Split-Phase',
    enclosure: 'IP20 (Indoor)',
    certifications: 'UL 1741 · FCC Part 15 Class B',
    dimensionsIn: '30.91" × 19.09" × 6.33"',
    heightCallout: '30.91" (785 mm)',
    widthCallout: '19.09" (485 mm) · 84.9 lbs',
    weightLbs: 84.9,
    continuousKw: 12.0,
    surgeLabel: '18 kVA Surge',
    maxPvKw: 24,
    mpptCount: 2,
    mpptWindowV: '90–450 Vdc',
    maxPvVoc: 500,
    cautionPvVoc: 460,
    minMpptStartV: 120,
    maxMpptCurrentA: 32,
    maxMpptIscA: 50,
    mpptCurrentLabel: '32A operating / 50A Isc (2× MPPT)',
    maxChargeAmps: 250,
    maxDischargeAmps: 272,
    maxGridChargeAmps: 160,
    minPacksForFullPower: 3,
    idleDrawW: 95,
    battBreakerLabel: '300A Bonded Internal',
    battLugTorqueLabel: '9 Nm',
    gridBreakerLabel: '63A Internal Grid',
    loadBreakerLabel: '125A Main Load',
    genSmartLabel: '63A Gen / 63A Smart breakers (60A continuous)',
    acConductorSpec: 'GRID 2/0 AWG · LOAD 1 AWG · GEN/Smart 6 AWG Copper (V1.2 Table 4-3)',
    pvBlockNote: 'Land PV1 on the orange terminal block and PV2 on the green terminal block inside Sunon12.',
    bmsProtocolLabel: 'Pylon-CAN (Battery Type LF16, BMS Select BMS-CAN)',
    bmsProtocolShort: 'LF16 + BMS-CAN + Pylon-CAN',
    bmsDipNote: 'Master Pack #1 ADD DIP 5-6-7 = 0-1-0 (OFF-ON-OFF) for Pylon CAN 500 kbps.',
    commFaultCode: 'Error 49',
    monitoringApp: 'SolarMan Mobile App',
    hasPhotoRender: true,
    chassisAccent: '#2563EB',
  },
  {
    id: 'rx-12k',
    brand: 'RUiXU',
    name: 'RUiXU RX-12K',
    shortName: 'RX-12K',
    tagline: '11.4 kW Grid-Tie Hybrid · 4× 16A MPPT (600V) · 200A Relay',
    topology: 'Grid-Tie / Off-Grid Hybrid',
    enclosure: 'NEMA 4X (Indoor/Outdoor)',
    certifications: 'UL1741 SB · IEEE 1547',
    dimensionsIn: '31.9" × 18.5" × 9.7"',
    heightCallout: '31.9" (810 mm)',
    widthCallout: '18.5" (470 mm) · 105.8 lbs',
    weightLbs: 105.82,
    continuousKw: 11.4,
    surgeLabel: '17.1 kVA (10s)',
    maxPvKw: 17.1,
    mpptCount: 4,
    mpptWindowV: '90–510 Vdc',
    maxPvVoc: 600,
    cautionPvVoc: 550,
    minMpptStartV: 100,
    maxMpptCurrentA: 16,
    maxMpptIscA: 19.2,
    mpptCurrentLabel: '4× 16A (19.2A Isc)',
    maxChargeAmps: 228,
    maxDischargeAmps: 228,
    maxGridChargeAmps: 228,
    minPacksForFullPower: 3,
    idleDrawW: 35, // manual standby consumption <35 W
    battBreakerLabel: '300A Integrated Bonded',
    battLugTorqueLabel: '9 Nm (M10 lugs)',
    gridBreakerLabel: '200A Transfer Relay',
    loadBreakerLabel: '200A Whole-Home Pass-Through',
    genSmartLabel: '11.4 kW Gen / AC-Coupling',
    acConductorSpec: 'LOAD/GRID 2/0 AWG (200A Pass-Through) · GEN 2 AWG Copper',
    pvBlockNote: 'Distribute up to 4 independent strings across MPPT1–MPPT4 (16A usable / 19.2A Isc each).',
    bmsProtocolLabel: 'RUiXU / Pylon CAN (PYL)',
    bmsProtocolShort: 'Lithium (PYL / RUiXU)',
    bmsDipNote: 'Master Pack #1 ADD DIP 5-6-7 = 0-1-0 (OFF-ON-OFF) for Pylon/RUiXU CAN 500 kbps.',
    commFaultCode: 'BMS Comm Loss',
    monitoringApp: 'Elekeeper Mobile App',
    hasPhotoRender: false,
    chassisAccent: '#0EA5E9',
  },
  {
    id: 'eg4-12kpv',
    brand: 'EG4',
    name: 'EG4 12kPV',
    shortName: 'EG4 12kPV',
    tagline: '8 kW AC / 12 kW PV Hybrid · Dual 25A MPPT (600V) · NEMA 4X',
    topology: 'Grid-Tie / Off-Grid Hybrid',
    enclosure: 'NEMA 4X (Indoor/Outdoor)',
    certifications: 'UL1741 SB · IEEE 1547 · CA Rule 21',
    dimensionsIn: '29.5" × 20.5" × 11.2"',
    heightCallout: '29.5" (750 mm)',
    widthCallout: '20.5" (520 mm) · 110.0 lbs',
    weightLbs: 110.0,
    continuousKw: 8.0,
    surgeLabel: '16 kW (0.5s) / 12 kW (1s)',
    maxPvKw: 12,
    mpptCount: 2,
    mpptWindowV: '120–500 Vdc',
    maxPvVoc: 600,
    cautionPvVoc: 550,
    minMpptStartV: 100,
    maxMpptCurrentA: 25,
    maxMpptIscA: 31,
    mpptCurrentLabel: '25A / 25A (41.6A total · 31A Isc)',
    maxChargeAmps: 167,
    maxDischargeAmps: 167,
    maxGridChargeAmps: 167,
    minPacksForFullPower: 2,
    idleDrawW: 55,
    battBreakerLabel: '200A DC Breaker / Disconnect',
    battLugTorqueLabel: '17 Nm',
    gridBreakerLabel: '80A Grid Pass-Through',
    loadBreakerLabel: '80A Passthrough · 33.3A Inverter Output',
    genSmartLabel: '80A Gen / Smart Load Port',
    acConductorSpec: 'Max 4 AWG Copper (80A terminals)',
    pvBlockNote: 'Dual MPPTs accept up to 2 strings per tracker (25A per MPPT / 41.6A combined total / 31A Isc, 600V max Voc).',
    bmsProtocolLabel: 'Pylon CAN (Lithium 2) / Luxpower CAN (Lithium 6)',
    bmsProtocolShort: 'Lithium 2 (Pylon) / 6 (Luxpower)',
    bmsDipNote: 'EG4 lithium brand: 0 = EG4, 2 = Pylon, 6 = Luxpower. Which protocol/DIP the RUiXU pack should present to an EG4 is unverified — confirm before commissioning.',
    commFaultCode: 'BMS Comm Fault (code not in EG4 guide)',
    monitoringApp: 'EG4 Monitor Center',
    hasPhotoRender: false,
    chassisAccent: '#F59E0B',
  },
  {
    id: 'eg4-12000xp',
    brand: 'EG4',
    name: 'EG4 12000XP',
    shortName: 'EG4 12000XP',
    tagline: '12 kW Off-Grid Split-Phase · Dual 35A MPPT (480V design / 500V abs max) · 100A Bypass',
    topology: 'Off-Grid Split-Phase',
    enclosure: 'IP20 (Indoor)',
    certifications: 'UL1741 · FCC Part 15 Class B',
    dimensionsIn: '34.25" × 20.87" × 5.91"',
    heightCallout: '34.25" (870 mm)',
    widthCallout: '20.87" (530 mm) · 104.7 lbs',
    weightLbs: 104.7,
    continuousKw: 12.0,
    surgeLabel: '15.36 kW (≈10s, battery only) / 195A LRA',
    maxPvKw: 24,
    mpptCount: 2,
    mpptWindowV: '120–385 Vdc',
    maxPvVoc: 480,
    cautionPvVoc: 460,
    minMpptStartV: 100,
    maxMpptCurrentA: 35,
    maxMpptIscA: 44,
    mpptCurrentLabel: '35A / 35A (44A Isc)',
    maxChargeAmps: 250,
    maxDischargeAmps: 250,
    maxGridChargeAmps: 250,
    minPacksForFullPower: 3,
    idleDrawW: 70,
    battBreakerLabel: '300A Integrated Breaker',
    battLugTorqueLabel: '22.6 Nm (2× 2/0) / 28.2 Nm (1× 4/0)',
    gridBreakerLabel: '100A Grid Bypass',
    loadBreakerLabel: '100A Bypass · 50A Inverter Output',
    genSmartLabel: '62.5A Gen continuous (90A bypass) · 63A Smart',
    acConductorSpec: '3 AWG Min (Grid/Load) · 6 AWG Smart',
    pvBlockNote: 'Dual 35A MPPTs (44A Isc) accept 2 strings per tracker up to 24 kW usable PV; size strings to the 480V DC input range (EG4 table also lists 500V absolute max — warranty void above 500V).',
    bmsProtocolLabel: 'Pylon CAN (Lithium 2) / Luxpower CAN (Lithium 6)',
    bmsProtocolShort: 'Lithium 2 (Pylon) / 6 (Luxpower)',
    bmsDipNote: 'EG4 lithium brand: 0 = EG4, 2 = Pylon, 6 = Luxpower. Which protocol/DIP the RUiXU pack should present to an EG4 is unverified — confirm before commissioning.',
    commFaultCode: 'W000 / BMS Fault',
    monitoringApp: 'EG4 Monitor Center',
    hasPhotoRender: false,
    chassisAccent: '#EA580C',
  },
];

export function getInverterProfile(id: InverterId): InverterProfile {
  return INVERTER_PROFILES.find((inv) => inv.id === id) || INVERTER_PROFILES[0];
}

export interface BankSpecs {
  batteryCount: number;
  nominalKwh: number;
  usableKwh: number;
  recommendedChargeAmps: number;
  maxChargeAmps: number;
  maxGridChargeAmps: number;
  maxDischargeAmps: number;
  maxContinuousKw: number;
  recommendedBusAwg: string;
  perModuleLeadAwg: string;
  busFuseRating: string;
  heaterDrawMinW: number;
  heaterDrawMaxW: number;
  heaterDrawRange: string;
  totalWeightLbs: number;
  floorLoadPsf: number;
  fullPowerReady: boolean;
  sizingNote: string;
}

export function calculateBankSpecs(
  batteryCount: number,
  inverter: InverterProfile = INVERTER_PROFILES[0]
): BankSpecs {
  const count = Math.max(1, Math.min(10, batteryCount));
  const nominalKwh = +(count * 5.12).toFixed(2);
  const usableKwh = +(count * 4.61).toFixed(2); // 90% DoD preserving 10% BMS/heater reserve
  const recommendedChargeAmps = Math.min(count * 50, inverter.maxChargeAmps);
  const maxChargeAmps = Math.min(count * 70, inverter.maxChargeAmps);
  const maxGridChargeAmps = Math.min(maxChargeAmps, inverter.maxGridChargeAmps);
  const maxDischargeAmps = count * 100;
  const rawContinuousKw = (maxDischargeAmps * 51.2) / 1000;
  const maxContinuousKw = +Math.min(rawContinuousKw, inverter.continuousKw).toFixed(1);

  const breakerShort = inverter.maxChargeAmps <= 170 ? '200A Inv' : '300A Inv';
  let recommendedBusAwg = '2/0 AWG Copper (105°C)';
  let busFuseRating = `300A RX6075177 Busbar · ${breakerShort}`;
  if (count >= 7) {
    recommendedBusAwg = '4/0 AWG Cu or Dual 2/0 AWG';
    busFuseRating = '300A Factory Busbar (600A+ Ext if 2× Inv)';
  } else if (count >= 3) {
    recommendedBusAwg = '4/0 AWG Copper or Dual 1/0 AWG';
    busFuseRating = `300A RX6075177 Busbar · ${breakerShort}`;
  } else if (count === 1) {
    recommendedBusAwg = '2 AWG or 1/0 AWG Copper';
    busFuseRating = `125A Pack Lead · ${breakerShort} Breaker`;
  }

  const heaterDrawMinW = count * 480;
  const heaterDrawMaxW = count * 480;
  const heaterDrawRange = `${heaterDrawMaxW.toLocaleString()}W (480W/pack)`;

  // Empty RUiXU RX6075177 cabinet approx. 330.7 lbs (dealer-cited RUiXU spec, approximate); each RX-LFP48100H is 103.6 lbs (47 kg)
  const totalWeightLbs = Math.round(330.7 + count * 103.6);
  // Footprint: 23.6" x 29.5" = 4.83 sq ft
  const floorLoadPsf = Math.round(totalWeightLbs / 4.83);

  const fullPowerReady = count >= inverter.minPacksForFullPower;

  let sizingNote = `Optimal match: ${inverter.minPacksForFullPower}+ packs supply full ${inverter.continuousKw} kW continuous output and ${inverter.surgeLabel} without hitting module 100A BMS discharge limits.`;
  if (count === 10) {
    sizingNote = `Full 10-Bay RX6075177 Cabinet (51.2 kWh): Factory 25×3 mm copper busbars are rated 300A (matching 1× ${inverter.shortName} DC breaker). Add an external 600A+ busbar if paralleling 2+ inverters.`;
  } else if (count >= 7) {
    sizingNote = `High-capacity RX6075177 bank: Use diagonal take-offs on the factory 300A (25×3 mm) copper busbars; ${inverter.shortName} caps combined charge at ${inverter.maxChargeAmps}A.`;
  } else if (count === 1) {
    sizingNote = `Single-pack limit: 100A max discharge caps continuous output near 5.1 kW. Add ${inverter.minPacksForFullPower - 1}+ more RX-LFP48100H pack(s) for full ${inverter.continuousKw} kW loads.`;
  } else if (count === 2 && inverter.minPacksForFullPower >= 3) {
    sizingNote = `Mid-capacity bank: 200A combined discharge supports ~10.2 kW continuous. Heavy ${inverter.continuousKw} kW surge loads should trigger Grid/Gen assist.`;
  }

  return {
    batteryCount: count,
    nominalKwh,
    usableKwh,
    recommendedChargeAmps,
    maxChargeAmps,
    maxGridChargeAmps,
    maxDischargeAmps,
    maxContinuousKw,
    recommendedBusAwg,
    perModuleLeadAwg: '4 AWG or 2 AWG (Equal Lengths)',
    busFuseRating,
    heaterDrawMinW,
    heaterDrawMaxW,
    heaterDrawRange,
    totalWeightLbs,
    floorLoadPsf,
    fullPowerReady,
    sizingNote,
  };
}

export type StepId =
  | 'mounting'
  | 'dc-bus'
  | 'bms-comms'
  | 'solar-pv'
  | 'ac-split'
  | 'commissioning';

export interface InstallStep {
  id: StepId;
  number: string;
  title: string;
  shortTitle: string;
  estimatedTime: string;
  toolsRequired: string[];
  summary: string;
  keySpecs: { label: string; value: string }[];
  checklist: { id: string; text: string; critical?: boolean }[];
  safetyWarning: string;
}

export function getInstallSteps(inverter: InverterProfile): InstallStep[] {
  const isOutdoorRated = inverter.enclosure.includes('NEMA 4X') || inverter.enclosure.includes('IP65');
  const hasBuiltInLcd = inverter.id !== 'rx-12k';

  return [
    {
      id: 'mounting',
      number: '01',
      title: 'Cabinet Placement & Thermal Clearances',
      shortTitle: 'Mounting & Air',
      estimatedTime: '45–60 min',
      toolsRequired: ['Stud Finder / Masonry Anchors', '4 ft Level', 'Torque Driver'],
      summary: `Position the pre-assembled RUiXU RX6075177 10-battery wheeled cabinet (23.6" W × 29.5" D × 69.9" H w/ casters, 63.4" box) on a level floor, lock caster wheels, and mount the ${inverter.weightLbs} lb ${inverter.enclosure} ${inverter.name} vertically beside it.`,
      keySpecs: [
        { label: 'RX6075177 Cabinet', value: '23.6 × 29.5 × 69.9 in (w/ Casters)' },
        { label: `${inverter.shortName} Inverter`, value: `${inverter.dimensionsIn} (${inverter.weightLbs} lbs)` },
        { label: 'RX-LFP48100H (3U)', value: '19.0 × 18.1 × 5.2 in (103.6 lbs)' },
        { label: 'Cabinet Side Panel Clearance', value: '≥ 18 in (Busbar Access)' },
        {
          label: `${inverter.shortName} Clearance`,
          value:
            inverter.id === 'rx-12k'
              ? '≥ 19.7 in (500 mm recommended, OEM guidance)'
              : '≥ 12 in above/below vents',
        },
      ],
      checklist: [
        {
          id: 'mnt-1',
          text: isOutdoorRated
            ? `Verify dry, shaded utility space for the IP20 battery cabinet (${inverter.shortName} is ${inverter.enclosure} rated); roll the RX6075177 cabinet into place and lock all casters.`
            : `Verify dry, indoor IP20 utility space; roll the pre-assembled RUiXU RX6075177 10-slot cabinet into place and engage all caster wheel locks.`,
          critical: true,
        },
        {
          id: 'mnt-2',
          text: `Anchor ${inverter.shortName} wall-mount bracket into 2× structural studs or masonry anchors rated ≥ 250 lbs next to cabinet.`,
        },
        {
          id: 'mnt-3',
          text: 'Slide 3U RX-LFP48100H packs (103.6 lbs ea) into the 10 pre-fitted rack rails using supplied cage nuts/screws, placing Master Pack #1 at the top.',
        },
        {
          id: 'mnt-4',
          text: inverter.id === 'rx-12k'
            ? 'Leave ≥ 18 in cabinet side-panel access for busbars and maintain ≥ 19.7 in (500 mm) clearance around the RX-12K (recommended OEM guidance; the RX-12K manual requires sufficient clearance).'
            : `Leave side maintenance panel clearance (≥ 18 in) to access internal 25×3 mm busbars and maintain ≥ 12 in above/below ${inverter.shortName} vents.`,
        },
      ],
      safetyWarning:
        'Fully populated with 10× RX-LFP48100H modules (103.6 lbs each), the RX6075177 wheeled cabinet weighs approx. ~1,367 lbs (~283 lbs/sq ft, empty cabinet approx. 330.7 lbs per dealer-cited spec)—verify floor load capacity and lock casters before wiring.',
    },
    {
      id: 'dc-bus',
      number: '02',
      title: 'Grounding & RX6075177 Copper Busbars',
      shortTitle: 'DC Bus & Ground',
      estimatedTime: '45–75 min',
      toolsRequired: ['Insulated 13mm Socket', `Torque Wrench (${inverter.battLugTorqueLabel})`, 'Digital Multimeter'],
      summary: `Connect each RX-LFP48100H module’s red (+) and black (−) quick-lock leads to the RX6075177 cabinet’s pre-installed vertical 25×3 mm copper busbars (300A rated), then run main DC cables from top (+) and bottom (−) take-offs to ${inverter.shortName}.`,
      keySpecs: [
        { label: 'Factory Busbars', value: '25×3 mm Copper (300A Rated)' },
        { label: 'Inverter DC Breaker', value: inverter.battBreakerLabel },
        { label: 'Inverter Battery Lug Torque', value: inverter.battLugTorqueLabel },
        { label: 'Busbar Protection', value: 'Clear Polycarbonate Shields' },
      ],
      checklist: [
        {
          id: 'dc-1',
          text: `Confirm all RX-LFP48100H front Power Rocker Switches (O) and the ${inverter.shortName} battery breaker (${inverter.battBreakerLabel}) are switched OFF.`,
          critical: true,
        },
        {
          id: 'dc-2',
          text: `Bond ${inverter.shortName} PE chassis lug, each battery front Ground lug, and the RuiXU steel cabinet to the building EGC (6 AWG).`,
        },
        {
          id: 'dc-3',
          text: 'Open the lockable side panel and land each pack’s equal-length red (+) and black (−) quick-lock leads onto the pre-assembled busbars, then reinstall protective covers.',
        },
        {
          id: 'dc-4',
          text: `Verify DC polarity with a multimeter before landing main diagonal take-off cables onto ${inverter.shortName} BATT+ and BATT− lugs (torque ${inverter.battLugTorqueLabel}).`,
          critical: true,
        },
      ],
      safetyWarning:
        'Always reinstall the cabinet’s clear busbar protective covers after torquing side-panel lugs to prevent accidental tool shorts across high-fault-current copper busbars.',
    },
    {
      id: 'bms-comms',
      number: '03',
      title: 'BMS Communication & ADD DIP Addressing',
      shortTitle: 'BMS & DIPs',
      estimatedTime: '20–30 min',
      toolsRequired: ['Fine Flathead / Pick', 'Shielded CAT5e/6 Cables', 'RJ45 Continuity Tester'],
      summary: `Set the red ADD DIP switch block on Master Pack #1 while powered off, daisy-chain C-DOWN to C-UP down the 10-pack stack, and connect Master C-UP to the ${inverter.shortName} BMS/CAN port.`,
      keySpecs: [
        { label: 'Recommended Bus', value: 'CAN (500 kbps)' },
        { label: `${inverter.shortName} CAN Pins`, value: 'Pin 4 (CAN-H) / Pin 5 (CAN-L)' },
        { label: 'Battery Daisy-Chain', value: 'C-DOWN → C-UP (T568B)' },
        { label: 'Target Protocol', value: inverter.bmsProtocolShort },
      ],
      checklist: [
        {
          id: 'bms-1',
          text: `With all packs powered OFF, configure Master Battery #1 ADD DIP switches (${inverter.bmsDipNote})`,
          critical: true,
        },
        {
          id: 'bms-2',
          text: 'Leave all Slave RX-LFP48100H packs (#2–#10) at factory default OFF DIP positions.',
        },
        {
          id: 'bms-3',
          text: 'Daisy-chain Master C-DOWN (bottom RJ45) to Slave #2 C-UP (top RJ45) down through Pack #10 using straight-through CAT5e/6 patch cables.',
        },
        {
          id: 'bms-4',
          text: `Connect Master C-UP (top RJ45) to ${inverter.shortName} BMS/CAN port (verify Pins 4 & 5 mapping) to prevent ${inverter.commFaultCode}; leave green DRY CONTACT open unless using external signaling.`,
          critical: true,
        },
      ],
      safetyWarning:
        'After adjusting ADD DIP switches, press RST or power-cycle the Master pack off and on so the BMS loads the new protocol ID.',
    },
    {
      id: 'solar-pv',
      number: '04',
      title: `${inverter.mpptCount}-MPPT Solar PV String Wiring`,
      shortTitle: 'Solar PV',
      estimatedTime: '45–60 min',
      toolsRequired: ['MC4 Crimper & Spanner', '600V+ CAT III Multimeter', '10 AWG PV Wire'],
      summary: `Connect up to ${inverter.maxPvKw} kW of solar PV across ${inverter.mpptCount} independent MPPT channels (${inverter.mpptCurrentLabel}) through an external 600V DC isolator and Type 2 DC SPD before landing at ${inverter.shortName} PV inputs.`,
      keySpecs: [
        { label: 'Max PV Open Circuit', value: inverter.id === 'eg4-12000xp' ? '480 Vdc Design Ceiling (500V abs max)' : `${inverter.maxPvVoc} Vdc Hard Limit` },
        { label: 'MPPT Operating Window', value: inverter.mpptWindowV },
        { label: 'Max Input Current', value: inverter.mpptCurrentLabel },
        { label: 'PV Conductor', value: '10 AWG PV Wire + 600V Isolator' },
      ],
      checklist: [
        {
          id: 'pv-1',
          text: `Calculate cold-weather string Voc at record winter low temp and confirm it remains strictly < ${inverter.maxPvVoc} Vdc.`,
          critical: true,
        },
        {
          id: 'pv-2',
          text: `Ensure the ${inverter.shortName} integrated DC PV disconnect switch is OFF and install an external 600V DC isolator + Type 2 DC SPD if required by NEC.`,
        },
        {
          id: 'pv-3',
          text: 'Check polarity and open-circuit voltage of every PV string with a CAT III 600V+ multimeter before landing terminals.',
        },
        {
          id: 'pv-4',
          text: `${inverter.pvBlockNote} Never bridge PV+ or PV− to equipment ground.`,
        },
      ],
      safetyWarning: inverter.id === 'eg4-12000xp'
        ? 'Size strings to EG4\'s 480 Vdc DC input range; EG4\'s table also lists 500 Vdc absolute max, with damage above 500 Vdc not covered under warranty.'
        : `Exceeding ${inverter.maxPvVoc} Vdc Voc on cold sunny mornings permanently destroys ${inverter.shortName} MPPT input stages and voids warranty coverage.`,
    },
    {
      id: 'ac-split',
      number: '05',
      title: 'Split-Phase AC Grid, Gen & Smart Load',
      shortTitle: 'AC Grid & Gen',
      estimatedTime: '60–90 min',
      toolsRequired: ['LOTO Lockout Kit', 'Copper Conductors + Ferrules', 'AC Clamp Meter'],
      summary: `Terminate 120V/240V split-phase L1, L2, Neutral, and PE conductors inside the ${inverter.shortName} AC bay at the Grid (${inverter.gridBreakerLabel}), Load (${inverter.loadBreakerLabel}), and Gen/Smart (${inverter.genSmartLabel}) terminals.`,
      keySpecs: [
        { label: 'Load Output Rating', value: inverter.loadBreakerLabel },
        { label: 'Grid Input / Bypass', value: inverter.gridBreakerLabel },
        { label: 'Generator / Smart Load', value: inverter.genSmartLabel },
        { label: 'AC Conductor Spec', value: inverter.acConductorSpec },
      ],
      checklist: [
        {
          id: 'ac-1',
          text: `Lock out main utility breaker (LOTO) and verify 0 VAC across L1–L2, L1–N, and L2–N before opening ${inverter.shortName} wiring cover.`,
          critical: true,
        },
        {
          id: 'ac-2',
          text: `Land Grid Input L1, L2, N, PE using ${inverter.acConductorSpec}; torque terminal lugs to manual spec.`,
        },
        {
          id: 'ac-3',
          text: `Land Backup/Main Load Panel on LOAD L1, L2, N, PE (${inverter.loadBreakerLabel}; never back-feed main service without approved interlock/PCS).`,
        },
        {
          id: 'ac-4',
          text: `Wire backup generator exclusively to the dedicated GEN terminal block (${inverter.genSmartLabel}) and connect 2-wire auto-start dry contact if used.`,
          critical: true,
        },
      ],
      safetyWarning:
        'Do not create a second Neutral-to-Ground bond inside a backup subpanel when Grid Input neutral is bonded at the main service panel.',
    },
    {
      id: 'commissioning',
      number: '06',
      title: 'Power-Up Sequence & Self-Heating Check',
      shortTitle: 'Commissioning',
      estimatedTime: '30–45 min',
      toolsRequired: ['Digital Multimeter', inverter.monitoringApp, 'Infrared Thermometer'],
      summary: `Energize the 10-bay battery cabinet first, close the ${inverter.shortName} DC battery breaker (${inverter.battBreakerLabel}), verify closed-loop SOC without ${inverter.commFaultCode}, then switch on the PV disconnect and AC breakers.`,
      keySpecs: [
        { label: 'Boot Order (generic guidance)', value: 'Slaves → Master → DC Brk → PV → AC' },
        { label: 'Heater Start Temp', value: '≤ 5°C (41°F) w/ Charge ≥ 0.05C' },
        { label: 'Heater Stop Temp', value: '> 12°C (53.6°F) Auto Off' },
        { label: 'Heater Power Draw', value: '480W per -H Pack' },
      ],
      checklist: [
        {
          id: 'com-1',
          text: 'Generic guidance (not a manufacturer-specified order): switch ON Slave pack Power Rocker Switches (#2–#10) first, then Master Pack #1, and check the M/S + RUN indicators.',
          critical: true,
        },
        {
          id: 'com-2',
          text: hasBuiltInLcd
            ? `Close the ${inverter.shortName} DC Battery Breaker (${inverter.battBreakerLabel}); confirm LCD display boots cleanly and reinstall the wiring cover.`
            : `Close the ${inverter.shortName} DC Battery Breaker (${inverter.battBreakerLabel}); confirm status LEDs illuminate (no built-in LCD) and connect via ${inverter.monitoringApp}, then reinstall the wiring cover.`,
        },
        {
          id: 'com-3',
          text: hasBuiltInLcd
            ? `Select Battery Type = ${inverter.bmsProtocolShort} in ${inverter.shortName} LCD; confirm real-time pack SOC % populates and ${inverter.commFaultCode} is absent.`
            : `Select Battery Type = ${inverter.bmsProtocolShort} in ${inverter.monitoringApp} (Bluetooth/Wi-Fi); confirm real-time pack SOC % populates and ${inverter.commFaultCode} is absent.`,
          critical: true,
        },
        {
          id: 'com-4',
          text: `Rotate the ${inverter.shortName} DC PV Switch ON, then close AC Grid & Load breakers; verify -H heating if cell temp < 5°C.`,
        },
      ],
      safetyWarning:
        'In freezing conditions, the RX-LFP48100H draws 480W per pack from the charger to warm cells to >12°C before accepting full charge current.',
    },
  ];
}

export const INSTALL_STEPS: InstallStep[] = getInstallSteps(INVERTER_PROFILES[0]);

export type LcdCategory = 'all' | 'bms' | 'charging' | 'ac-aux';

export interface LcdSettingRow {
  parameter: string;
  category: Exclude<LcdCategory, 'all'>;
  closedLoopValue: string;
  openLoopValue: string;
  notes: string;
  dynamicField?: 'chargeCurrent' | 'gridChargeCurrent';
}

export function getLcdSettings(inverter: InverterProfile): LcdSettingRow[] {
  return [
    {
      parameter: 'Battery Type / Mode',
      category: 'bms',
      closedLoopValue: inverter.id === 'sunon12' ? 'LF16 + BMS-CAN + Pylon-CAN' : 'Lithium (Li-BMS)',
      openLoopValue: inverter.id === 'sunon12' ? 'User-Defined 56.0/54.6V (NOT LF16 preset)' : 'Lead-Acid / User-Defined (USE)',
      notes: inverter.id === 'sunon12'
        ? 'SUNON12 closed-loop: Battery Type LF16, BMS Select BMS-CAN, BMS Protocol Pylon-CAN (Version I cable, master DIP bit 6 ON only; do not cut pins 1–2). Open-loop trap: the LF16 non-communication preset defaults to 57.6V boost/float, above the pack 56.0V charge spec — use User-defined 56.0/54.6V instead.'
        : `Use Li-BMS whenever CAN/RS485 cable is connected between Master pack and ${inverter.shortName}.`,
    },
    {
      parameter: 'BMS Protocol',
      category: 'bms',
      closedLoopValue: inverter.bmsProtocolLabel,
      openLoopValue: 'Disabled / Open-Loop Voltage',
      notes: inverter.bmsDipNote,
    },
    {
      parameter: 'Bulk / Absorption Voltage',
      category: 'charging',
      closedLoopValue: 'BMS Controlled (56.0V)',
      openLoopValue: '56.0 Vdc',
      notes: inverter.id === 'sunon12'
        ? 'Pack charge spec is 56.0V. Do not use the SUNON12 LF16 non-communication preset (57.6V boost/float) open-loop.'
        : 'Closed-loop locks voltage fields to BMS telemetry; 56.0V prevents high-cell OVP spikes.',
    },
    {
      parameter: 'Float Charge Voltage',
      category: 'charging',
      closedLoopValue: 'BMS Controlled (54.6V)',
      openLoopValue: '54.6 Vdc',
      notes: 'Maintains ~98–99% resting SOC without continuous top-end cell stress.',
    },
    {
      parameter: 'Low DC Cut-Off / Shutdown',
      category: 'bms',
      closedLoopValue: '10% – 15% SOC (44.8V)',
      openLoopValue: '44.8 Vdc',
      notes: 'Preserves reserve capacity for BMS wake-up and cold-climate self-heating start.',
    },
    {
      parameter: 'Max Combined Charge Current',
      category: 'charging',
      closedLoopValue: 'Calculated (50A × Packs)',
      openLoopValue: 'Calculated (50A × Packs)',
      notes: `50A recommended / 70A max per RX-LFP48100H module; ${inverter.shortName} hard cap is ${inverter.maxChargeAmps}A.`,
      dynamicField: 'chargeCurrent',
    },
    {
      parameter: 'Max AC Grid / Gen Charge',
      category: 'charging',
      closedLoopValue: `Calculated (≤ ${inverter.maxGridChargeAmps}A)`,
      openLoopValue: `Calculated (≤ ${inverter.maxGridChargeAmps}A)`,
      notes: inverter.id === 'rx-12k'
        ? 'RX-12K manual gives no separate grid-charge cap: 228A is the total max charge/discharge current (GEN input 47.5A / 11.4 kW).'
        : `Capped at ${inverter.shortName} ${inverter.maxGridChargeAmps}A AC charger limit or bank max charge current, whichever is lower.`,
      dynamicField: 'gridChargeCurrent',
    },
    {
      parameter: 'Generator Auto-Start Trigger',
      category: 'ac-aux',
      closedLoopValue: 'Start ≤ 20% SOC · Stop 90%',
      openLoopValue: 'Start ≤ 48.0V · Stop 54.4V',
      notes: `Dry contact closes on low threshold; wire generator to dedicated GEN port (${inverter.genSmartLabel}).`,
    },
    {
      parameter: 'Smart Load Output',
      category: 'ac-aux',
      closedLoopValue: inverter.id === 'sunon12' ? 'Factory ON ≥ 85% · OFF ≤ 20% SOC' : 'ON ≥ 85% SOC · OFF ≤ 60%',
      openLoopValue: inverter.id === 'sunon12' ? 'Factory ON ≥ 52V · OFF ≤ 50V' : 'ON ≥ 53.8V · OFF ≤ 51.6V',
      notes: inverter.id === 'sunon12'
        ? `SUNON12 factory defaults shown. Recommendation (not a factory default): OFF ≤ 60% SOC / 51.6V to keep more reserve. Diverts excess PV (${inverter.genSmartLabel}) to water heaters, EVSE, or shop loads.`
        : `Diverts excess PV (${inverter.genSmartLabel}) to water heaters, EVSE, or shop loads when bank is nearly full.`,
    },
  ];
}

export const LCD_SETTINGS: LcdSettingRow[] = getLcdSettings(INVERTER_PROFILES[0]);

export interface FaultCodeItem {
  code: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  cause: string;
  meterCheck: string;
  fix: string;
}

export function getFaultCodes(inverter: InverterProfile): FaultCodeItem[] {
  return [
    {
      code: inverter.commFaultCode,
      severity: 'critical',
      title: 'BMS Communication Fault',
      cause: 'Mismatched CAN/RS485 RJ45 pinout, cable plugged into Slave pack instead of Master, or wrong DIP protocol.',
      meterCheck: 'Measure ~60Ω between CAN-H (Pin 4) and CAN-L (Pin 5) when connected; confirm continuity on Master C-UP cable.',
      fix: `Verify Master DIP protocol (${inverter.bmsProtocolShort}), move cable to Master C-UP port, confirm Pin 4 (CAN-H) & Pin 5 (CAN-L) continuity, and reboot stack.`,
    },
    {
      code: 'Generic: Cold Lockout',
      severity: 'info',
      title: 'Low-Temp Charge Pause (< 0°C) — generic guidance, not a displayed code',
      cause: 'Internal cell temperature is below freezing; BMS blocks cell charging while activating internal -H pads.',
      meterCheck: `Clamp DC bus while PV/Grid is active: expect 5A–9.5A per pack feeding heaters while ${inverter.id === 'rx-12k' ? inverter.monitoringApp : 'LCD'} reports 0A net cell charge.`,
      fix: 'Keep PV or Grid charge source active (≥ 0.05C / ~5A per pack). Heater draws 480W/pack until cells warm past 12°C, then charging resumes automatically.',
    },
    {
      code: 'Generic: OVP / Cell High',
      severity: 'warning',
      title: 'High Battery Voltage Trip — generic guidance, not a displayed code',
      cause: 'Open-loop bulk voltage set too high (≥ 58.4V) or single unbalanced cell hitting 3.65V during bulk tail.',
      meterCheck: `Measure DC bus voltage at ${inverter.shortName} BATT+/BATT− lugs; compare against individual cell delta (> 50 mV indicates imbalance).`,
      fix: `Lower absorption to 55.6V–56.0V, allow top balancing at 55.2V for 2 hours, or enable closed-loop ${inverter.bmsProtocolShort} BMS control.`,
    },
    {
      code: 'Generic: PV Over-Volt',
      severity: 'critical',
      title: `MPPT DC Bus > ${inverter.maxPvVoc} Vdc — generic guidance, not a displayed code`,
      cause: `Too many solar panels wired in series; cold morning temperatures drove string Voc past ${inverter.maxPvVoc}V.`,
      meterCheck: 'Turn PV rotary switch OFF and measure open-circuit voltage at PV isolator input with CAT III 600V+ multimeter.',
      fix: `Open PV isolator immediately and split long strings into parallel strings or reduce panels per series string so cold Voc < ${inverter.maxPvVoc - 20}V.`,
    },
    {
      code: 'Generic: BUS Imbalance',
      severity: 'warning',
      title: 'Uneven Pack Current / SOC Drift — generic guidance, not a displayed code',
      cause: 'Unequal jumper cable lengths, loose busbar lug, or non-diagonal inverter main cable take-off.',
      meterCheck: 'Use a DC clamp meter on each pack’s positive lead under a 4 kW load; healthy packs share current within ±10%.',
      fix: `Verify diagonal take-off (+ from top of busbar, − from bottom), verify equal-length leads, and re-torque inverter battery lugs to ${inverter.battLugTorqueLabel} (cabinet busbar stud torque not in manual — verify).`,
    },
    {
      code: 'Generic: N-G Fault',
      severity: 'critical',
      title: 'GFCI Trip / Neutral-Ground Loop — generic guidance, not a displayed code',
      cause: 'Second Neutral-to-Ground bonding screw left installed inside critical-loads subpanel while grid is connected.',
      meterCheck: 'With AC breakers OFF, verify single N-G bond exists at main service entrance only and subpanel neutral bar is isolated from chassis.',
      fix: 'Remove the green bonding screw/strap in the backup subpanel so neutral and equipment ground remain strictly separated downstream.',
    },
  ];
}

export const FAULT_CODES: FaultCodeItem[] = getFaultCodes(INVERTER_PROFILES[0]);

export interface BootSequenceStep {
  id: string;
  order: number;
  label: string;
  component: string;
  detail: string;
  expectedFeedback: string;
}

export function getBootSequence(inverter: InverterProfile): BootSequenceStep[] {
  const hasBuiltInLcd = inverter.id !== 'rx-12k';
  return [
    {
      id: 'boot-slaves',
      order: 1,
      label: 'Switch ON Slave Packs (#2–#N) (generic guidance)',
      component: 'RX-LFP48100H Slaves',
      detail: `Generic practice, not a manufacturer-specified order: flip the front Power Rocker Switch to (I) on all Slave packs first while ${inverter.shortName} breakers remain OFF.`,
      expectedFeedback: 'Check RUN/ALM indicators per pack documentation (LED semantics not verified against a manual).',
    },
    {
      id: 'boot-master',
      order: 2,
      label: 'Switch ON Master Pack (#1)',
      component: 'RX-LFP48100H Master',
      detail: 'Flip Master Pack #1 Power Switch to (I) and allow the stack to initialise (no manufacturer auto-addressing wait time is specified).',
      expectedFeedback: 'Check M/S, RUN and SOC indicators per pack documentation (semantics not verified against a manual).',
    },
    {
      id: 'boot-300a',
      order: 3,
      label: `Close ${inverter.shortName} DC Battery Breaker`,
      component: `${inverter.shortName} DC Bay`,
      detail: `Close the battery DC breaker (${inverter.battBreakerLabel}) to pre-charge capacitors and boot the inverter.`,
      expectedFeedback: hasBuiltInLcd
        ? 'LCD display powers on; bus voltage reads ~51–53 Vdc.'
        : `Front status LEDs illuminate (no built-in LCD); bus voltage reads ~51–53 Vdc in ${inverter.monitoringApp}.`,
    },
    {
      id: 'boot-bms',
      order: 4,
      label: `Verify ${inverter.bmsProtocolShort} & Live SOC %`,
      component: hasBuiltInLcd ? `${inverter.shortName} LCD Menu` : inverter.monitoringApp,
      detail: `Set Battery Type = ${inverter.bmsProtocolShort}. Confirm real-time SOC %, total Ah capacity, and zero ${inverter.commFaultCode} faults. Reinstall wiring cover.`,
      expectedFeedback: hasBuiltInLcd
        ? 'LCD displays live SOC % and BMS charge limit (cell-temperature display on the inverter LCD is not documented).'
        : `${inverter.monitoringApp} displays live SOC % and BMS charge limit via Bluetooth/Wi-Fi.`,
    },
    {
      id: 'boot-pv',
      order: 5,
      label: `Rotate ${inverter.shortName} PV Switch ON`,
      component: `${inverter.shortName} DC PV Isolator`,
      detail: 'Close external PV isolator (if installed) and turn the integrated DC PV rotary switch to ON.',
      expectedFeedback: `All ${inverter.mpptCount} MPPT channel(s) lock within ${inverter.mpptWindowV} and begin ramping watts.`,
    },
    {
      id: 'boot-ac',
      order: 6,
      label: `Close AC Grid (${inverter.gridBreakerLabel.split(' ')[0]}) & Load`,
      component: `${inverter.shortName} AC Breakers`,
      detail: `Close Grid breaker (${inverter.gridBreakerLabel}) first to sync split-phase 60Hz, then close Load (${inverter.loadBreakerLabel}) and Gen/Smart as needed.`,
      expectedFeedback: `120V/240V split-phase output (${inverter.continuousKw} kW) online; system fully commissioned.`,
    },
  ];
}

export const BOOT_SEQUENCE: BootSequenceStep[] = getBootSequence(INVERTER_PROFILES[0]);
