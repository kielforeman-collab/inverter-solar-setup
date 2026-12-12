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

export function calculateBankSpecs(batteryCount: number): BankSpecs {
  const count = Math.max(1, Math.min(10, batteryCount));
  const nominalKwh = +(count * 5.12).toFixed(2);
  const usableKwh = +(count * 4.61).toFixed(2); // 90% DoD preserving 10% BMS/heater reserve
  const recommendedChargeAmps = Math.min(count * 50, 250);
  const maxChargeAmps = Math.min(count * 70, 250);
  const maxGridChargeAmps = Math.min(maxChargeAmps, 160);
  const maxDischargeAmps = count * 100;
  const rawContinuousKw = (maxDischargeAmps * 51.2) / 1000;
  const maxContinuousKw = +Math.min(rawContinuousKw, 12.0).toFixed(1);

  let recommendedBusAwg = '2/0 AWG Copper (105°C)';
  let busFuseRating = '300A RX6075177 Busbar · 300A Inv';
  if (count >= 7) {
    recommendedBusAwg = '4/0 AWG Cu or Dual 2/0 AWG';
    busFuseRating = '300A Factory Busbar (600A+ Ext if 2× Inv)';
  } else if (count >= 3) {
    recommendedBusAwg = '4/0 AWG Copper or Dual 1/0 AWG';
    busFuseRating = '300A RX6075177 Busbar · 300A Inv';
  } else if (count === 1) {
    recommendedBusAwg = '2 AWG or 1/0 AWG Copper';
    busFuseRating = '125A Pack Lead · 300A Inv Breaker';
  }

  const heaterDrawMinW = count * 250;
  const heaterDrawMaxW = count * 480;
  const heaterDrawRange = `${heaterDrawMinW.toLocaleString()}W – ${heaterDrawMaxW.toLocaleString()}W`;

  // Empty RUiXU RX6075177 10-slot wheeled cabinet ~165 lbs; each RX-LFP48100H is 103.6 lbs (47 kg)
  const totalWeightLbs = Math.round(165 + count * 103.6);
  // Footprint: 23.6" x 29.5" = 4.83 sq ft
  const floorLoadPsf = Math.round(totalWeightLbs / 4.83);

  const fullPowerReady = count >= 3;

  let sizingNote =
    'Optimal match: 3+ packs supply full 12 kW continuous output and 18 kVA surge without hitting module 100A BMS discharge limits.';
  if (count === 10) {
    sizingNote =
      'Full 10-Bay RX6075177 Cabinet (51.2 kWh): Factory 25×3 mm copper busbars are rated 300A (matching 1× Sunon12 300A breaker). Add an external 600A+ busbar if paralleling 2+ inverters.';
  } else if (count >= 7) {
    sizingNote =
      'High-capacity RX6075177 bank: Use diagonal take-offs on the factory 300A (25×3 mm) copper busbars; Sunon12 caps combined charge at 250A.';
  } else if (count === 1) {
    sizingNote =
      'Single-pack limit: 100A max discharge caps continuous output near 5.1 kW. Add a 2nd or 3rd RX-LFP48100H for full 12 kW loads.';
  } else if (count === 2) {
    sizingNote =
      'Mid-capacity bank: 200A combined discharge supports ~10.2 kW continuous. Heavy 12 kW surge loads should trigger Grid/Gen assist.';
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

export const INSTALL_STEPS: InstallStep[] = [
  {
    id: 'mounting',
    number: '01',
    title: 'Cabinet Placement & Thermal Clearances',
    shortTitle: 'Mounting & Air',
    estimatedTime: '45–60 min',
    toolsRequired: ['Stud Finder / Masonry Anchors', '4 ft Level', 'Torque Driver'],
    summary:
      'Position the pre-assembled RUiXU RX6075177 10-battery wheeled cabinet (23.6" W × 29.5" D × 69.9" H w/ casters, 63.4" box) on a level floor, lock caster wheels, and mount the 84.9 lb IP20 Sunon12 vertically beside it.',
    keySpecs: [
      { label: 'RX6075177 Cabinet', value: '23.6 × 29.5 × 69.9 in (w/ Casters)' },
      { label: 'Sunon12 Inverter', value: '30.91 × 19.09 × 6.33 in (84.9 lbs)' },
      { label: 'RX-LFP48100H (3U)', value: '19.0 × 18.1 × 5.2 in (103.6 lbs)' },
      { label: 'Side Panel Clearance', value: '≥ 18 in (Busbar Access)' },
    ],
    checklist: [
      {
        id: 'mnt-1',
        text: 'Verify dry, indoor IP20 utility space; roll the pre-assembled RUiXU RX6075177 10-slot cabinet into place and engage all caster wheel locks.',
        critical: true,
      },
      {
        id: 'mnt-2',
        text: 'Anchor Sunon12 wall-mount bracket into 2× structural studs or masonry anchors rated ≥ 250 lbs next to cabinet.',
      },
      {
        id: 'mnt-3',
        text: 'Slide 3U RX-LFP48100H packs (103.6 lbs ea) into the 10 pre-fitted rack rails using supplied cage nuts/screws, placing Master Pack #1 at the top.',
      },
      {
        id: 'mnt-4',
        text: 'Leave side maintenance panel clearance (≥ 18 in) to access internal 25×3 mm busbars and maintain ≥ 12 in above/below Sunon12 vents.',
      },
    ],
    safetyWarning:
      'Fully populated with 10× RX-LFP48100H modules (103.6 lbs each), the RX6075177 wheeled cabinet weighs ~1,201 lbs (~249 lbs/sq ft)—verify floor load capacity and lock casters before wiring.',
  },
  {
    id: 'dc-bus',
    number: '02',
    title: 'Grounding & RX6075177 Copper Busbars',
    shortTitle: 'DC Bus & Ground',
    estimatedTime: '45–75 min',
    toolsRequired: ['Insulated 13mm Socket', 'Torque Wrench (10–12 Nm)', 'Digital Multimeter'],
    summary:
      'Connect each RX-LFP48100H module’s red (+) and black (−) quick-lock leads to the RX6075177 cabinet’s pre-installed vertical 25×3 mm copper busbars (300A rated), then run main DC cables from top (+) and bottom (−) take-offs to Sunon12.',
    keySpecs: [
      { label: 'Factory Busbars', value: '25×3 mm Copper (300A Rated)' },
      { label: 'Inverter DC Breaker', value: '300A Bonded Internal' },
      { label: 'Terminal Torque', value: '10–12 Nm (M8 Studs)' },
      { label: 'Busbar Protection', value: 'Clear Polycarbonate Shields' },
    ],
    checklist: [
      {
        id: 'dc-1',
        text: 'Confirm all RX-LFP48100H front Power Rocker Switches (O) and the Sunon12 300A battery breaker are switched OFF.',
        critical: true,
      },
      {
        id: 'dc-2',
        text: 'Bond Sunon12 PE chassis lug, each battery front Ground lug, and the RuiXU steel cabinet to the building EGC (6 AWG).',
      },
      {
        id: 'dc-3',
        text: 'Open the lockable side panel and land each pack’s equal-length red (+) and black (−) quick-lock leads onto the pre-assembled busbars, then reinstall protective covers.',
      },
      {
        id: 'dc-4',
        text: 'Verify DC polarity with a multimeter before landing main diagonal take-off cables onto Sunon12 BATT+ and BATT− lugs (10–12 Nm).',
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
    summary:
      'Set the red ADD DIP switch block on Master Pack #1 while powered off, daisy-chain C-DOWN to C-UP down the 10-pack stack, and connect Master C-UP to Sunon12 BMS port.',
    keySpecs: [
      { label: 'Recommended Bus', value: 'CAN (500 kbps)' },
      { label: 'Sunon12 CAN Pins', value: 'Pin 4 (CAN-H) / Pin 5 (CAN-L)' },
      { label: 'Battery Daisy-Chain', value: 'C-DOWN → C-UP (T568B)' },
      { label: 'Front Panel Controls', value: 'ADD · M/S · RST · DRY CONTACT' },
    ],
    checklist: [
      {
        id: 'bms-1',
        text: 'With all packs powered OFF, set red ADD DIP switches (Bits 5, 6, 7 = OFF, ON, OFF / 0-1-0) on Master Battery #1 only.',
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
        text: 'Connect Master C-UP (top RJ45) to Sunon12 BMS/CAN port (verify Pins 4 & 5 mapping) to prevent Error 49; leave green DRY CONTACT open unless using external signaling.',
        critical: true,
      },
    ],
    safetyWarning:
      'After adjusting ADD DIP switches, press RST or power-cycle the Master pack off and on so the BMS loads the new protocol ID.',
  },
  {
    id: 'solar-pv',
    number: '04',
    title: 'Dual-MPPT Solar PV String Wiring',
    shortTitle: 'Solar PV',
    estimatedTime: '45–60 min',
    toolsRequired: ['MC4 Crimper & Spanner', '600V+ CAT III Multimeter', '10 AWG PV Wire'],
    summary:
      'Connect up to two independent 12 kW PV arrays (24 kW total) through an external 600V 40A DC isolator and Type 2 DC SPD before landing at PV1 and PV2 inputs.',
    keySpecs: [
      { label: 'Max PV Open Circuit', value: '500 Vdc Hard Limit' },
      { label: 'MPPT Operating Window', value: '90 – 450 Vdc' },
      { label: 'Max Input Current', value: '32A / 32A (2× MPPT)' },
      { label: 'PV Conductor', value: '10 AWG PV Wire + 600V Isolator' },
    ],
    checklist: [
      {
        id: 'pv-1',
        text: 'Calculate cold-weather string Voc at record winter low temp and confirm it remains strictly < 500 Vdc.',
        critical: true,
      },
      {
        id: 'pv-2',
        text: 'Ensure the Sunon12 left-side rotary DC PV Switch is OFF and install an external 600V / 40A isolator + Type 2 DC SPD if required by NEC.',
      },
      {
        id: 'pv-3',
        text: 'Check polarity and open-circuit voltage of String 1 and String 2 with a multimeter before landing terminals.',
      },
      {
        id: 'pv-4',
        text: 'Route PV1+/− and PV2+/− through bottom conduit knockouts into the lower wiring bay; never bridge PV+ or PV− to ground.',
      },
    ],
    safetyWarning:
      'Exceeding 500 Vdc Voc on cold sunny mornings permanently destroys MPPT input stages and voids warranty coverage.',
  },
  {
    id: 'ac-split',
    number: '05',
    title: 'Split-Phase AC Grid, Gen & Smart Load',
    shortTitle: 'AC Grid & Gen',
    estimatedTime: '60–90 min',
    toolsRequired: ['LOTO Lockout Kit', '6 AWG Copper + Ferrules', 'AC Clamp Meter'],
    summary:
      'Terminate 120V/240V split-phase L1, L2, Neutral, and PE conductors inside the Sunon12 lower compartment at the 63A Grid, 125A Main Load, 60A Gen, and 60A Smart Load blocks.',
    keySpecs: [
      { label: 'Main Load Breaker', value: '125A Internal (120V/240V)' },
      { label: 'Grid Input Breaker', value: '63A Internal (6 AWG Cu)' },
      { label: 'Generator / Smart Load', value: '60A Integrated Breakers' },
      { label: 'Neutral-Ground Bond', value: 'Single Bond at Main Service' },
    ],
    checklist: [
      {
        id: 'ac-1',
        text: 'Lock out main utility breaker (LOTO) and verify 0 VAC across L1–L2, L1–N, and L2–N before opening Sunon12 wiring cover.',
        critical: true,
      },
      {
        id: 'ac-2',
        text: 'Land Grid Input L1, L2, N, PE using 6 AWG copper rated 75°C/90°C; torque terminal screws to spec.',
      },
      {
        id: 'ac-3',
        text: 'Land Critical/Main Load Subpanel on LOAD L1, L2, N, PE (125A internal breaker; never back-feed main service without interlock).',
      },
      {
        id: 'ac-4',
        text: 'Wire backup generator exclusively to the dedicated 60A GEN terminal block (never to LOAD) and wire 2-wire auto-start dry contact if used.',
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
    toolsRequired: ['Digital Multimeter', 'Elekeeper Mobile App', 'Infrared Thermometer'],
    summary:
      'Energize the 10-bay battery cabinet first, close the Sunon12 internal 300A battery breaker, verify closed-loop SOC on the touchscreen without Error 49, then switch on the left-side PV isolator and AC breakers.',
    keySpecs: [
      { label: 'Boot Order', value: 'Slaves → Master → 300A → PV SW → AC' },
      { label: 'Heater Start Temp', value: '≤ 5°C (41°F) w/ Charge ≥ 0.05C' },
      { label: 'Heater Stop Temp', value: '> 12°C (53.6°F) Auto Off' },
      { label: 'Heater Power Draw', value: '250W – 480W per -H Pack' },
    ],
    checklist: [
      {
        id: 'com-1',
        text: 'Switch ON Slave pack Power Rocker Switches (#2–#10) first, then Master Pack #1 switch and verify M/S + green RUN LEDs.',
        critical: true,
      },
      {
        id: 'com-2',
        text: 'Close the Sunon12 internal 300A Battery Breaker; confirm upper LCD touchscreen boots cleanly and reinstall the wiring cover.',
      },
      {
        id: 'com-3',
        text: 'Select Battery Type = Lithium / Pylon CAN in Sunon12 LCD; confirm real-time pack SOC % populates and Error 49 is absent.',
        critical: true,
      },
      {
        id: 'com-4',
        text: 'Rotate the left-side DC PV Switch ON, then close AC Grid (63A) & Load (125A) breakers; verify -H heating if cell temp < 5°C.',
      },
    ],
    safetyWarning:
      'In freezing conditions (-20°C to 5°C), the RX-LFP48100H draws 250W–480W per pack from the charger to warm cells to >12°C before accepting full charge current.',
  },
];

export type LcdCategory = 'all' | 'bms' | 'charging' | 'ac-aux';

export interface LcdSettingRow {
  parameter: string;
  category: Exclude<LcdCategory, 'all'>;
  closedLoopValue: string;
  openLoopValue: string;
  notes: string;
  dynamicField?: 'chargeCurrent' | 'gridChargeCurrent';
}

export const LCD_SETTINGS: LcdSettingRow[] = [
  {
    parameter: 'Battery Type / Mode',
    category: 'bms',
    closedLoopValue: 'Lithium (Li-BMS)',
    openLoopValue: 'User-Defined (USE)',
    notes: 'Use Li-BMS whenever CAN/RS485 cable is connected between Master pack and Sunon12.',
  },
  {
    parameter: 'BMS Protocol',
    category: 'bms',
    closedLoopValue: 'Pylon CAN (PYL)',
    openLoopValue: 'Disabled / None',
    notes: 'Matches RX-LFP48100H Master DIP 5-6-7 set to 0-1-0 (OFF-ON-OFF).',
  },
  {
    parameter: 'Bulk / Absorption Voltage',
    category: 'charging',
    closedLoopValue: 'BMS Controlled (56.0V)',
    openLoopValue: '56.0 Vdc (Max 57.6V)',
    notes: 'Closed-loop locks voltage fields to BMS telemetry; 56.0V prevents high-cell OVP spikes.',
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
    notes: '50A recommended / 70A max per RX-LFP48100H module; Sunon12 hard cap is 250A.',
    dynamicField: 'chargeCurrent',
  },
  {
    parameter: 'Max AC Grid / Gen Charge',
    category: 'charging',
    closedLoopValue: 'Calculated (≤ 160A)',
    openLoopValue: 'Calculated (≤ 160A)',
    notes: 'Capped at Sunon12 160A AC charger limit or bank max charge current, whichever is lower.',
    dynamicField: 'gridChargeCurrent',
  },
  {
    parameter: 'Generator Auto-Start Trigger',
    category: 'ac-aux',
    closedLoopValue: 'Start ≤ 20% SOC · Stop 90%',
    openLoopValue: 'Start ≤ 48.0V · Stop 54.4V',
    notes: 'Dry contact closes on low threshold; ensure generator input is wired to dedicated GEN port.',
  },
  {
    parameter: 'Smart Load Output',
    category: 'ac-aux',
    closedLoopValue: 'ON ≥ 85% SOC · OFF ≤ 60%',
    openLoopValue: 'ON ≥ 53.8V · OFF ≤ 51.6V',
    notes: 'Diverts excess PV (up to 60A) to water heaters, EVSE, or shop loads when bank is nearly full.',
  },
];

export interface FaultCodeItem {
  code: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  cause: string;
  meterCheck: string;
  fix: string;
}

export const FAULT_CODES: FaultCodeItem[] = [
  {
    code: 'Error 49',
    severity: 'critical',
    title: 'BMS Communication Fault',
    cause: 'Mismatched CAN/RS485 RJ45 pinout, cable plugged into Slave pack instead of Master, or wrong DIP protocol.',
    meterCheck: 'Measure ~60Ω between CAN-H (Pin 4) and CAN-L (Pin 5) when connected; confirm continuity on Master C-UP cable.',
    fix: 'Verify Master DIP 5-6-7 = OFF-ON-OFF, move cable to Master C-UP port, confirm Pin 4 (CAN-H) & Pin 5 (CAN-L) continuity, and reboot stack.',
  },
  {
    code: 'Cold Lockout',
    severity: 'info',
    title: 'Low-Temp Charge Pause (< 0°C)',
    cause: 'Internal cell temperature is below freezing; BMS blocks cell charging while activating internal -H pads.',
    meterCheck: 'Clamp DC bus while PV/Grid is active: expect 5A–9.5A per pack feeding heaters while LCD reports 0A net cell charge.',
    fix: 'Keep PV or Grid charge source active (≥ 0.05C / ~5A per pack). Heater draws 250–480W/pack until cells warm past 12°C, then charging resumes automatically.',
  },
  {
    code: 'OVP / Cell High',
    severity: 'warning',
    title: 'High Battery Voltage Trip (> 57.6V)',
    cause: 'Open-loop bulk voltage set too high (≥ 58.4V) or single unbalanced cell hitting 3.65V during bulk tail.',
    meterCheck: 'Measure DC bus voltage at Sunon12 BATT+/BATT− lugs; compare against Elekeeper individual cell delta (> 50 mV indicates imbalance).',
    fix: 'Lower absorption to 55.6V–56.0V, allow top balancing at 55.2V for 2 hours, or enable closed-loop Pylon CAN BMS control.',
  },
  {
    code: 'PV Over-Volt',
    severity: 'critical',
    title: 'MPPT DC Bus > 500 Vdc',
    cause: 'Too many solar panels wired in series; cold morning temperatures drove string Voc past 500V.',
    meterCheck: 'Turn PV rotary switch OFF and measure open-circuit voltage at PV1/PV2 isolator input with CAT III 600V+ multimeter.',
    fix: 'Open PV isolator immediately and split long strings into parallel strings or reduce panels per series string so cold Voc < 480V.',
  },
  {
    code: 'BUS Imbalance',
    severity: 'warning',
    title: 'Uneven Pack Current / SOC Drift',
    cause: 'Unequal jumper cable lengths, loose busbar lug, or non-diagonal inverter main cable take-off.',
    meterCheck: 'Use a DC clamp meter on each pack’s positive lead under a 4 kW load; healthy packs share current within ±10%.',
    fix: 'Verify diagonal take-off (+ from top of busbar, − from bottom), verify equal-length leads, and re-torque all M8 lugs to 10–12 Nm.',
  },
  {
    code: 'N-G Fault',
    severity: 'critical',
    title: 'GFCI Trip / Neutral-Ground Loop',
    cause: 'Second Neutral-to-Ground bonding screw left installed inside critical-loads subpanel while grid is connected.',
    meterCheck: 'With AC breakers OFF, verify single N-G bond exists at main service entrance only and subpanel neutral bar is isolated from chassis.',
    fix: 'Remove the green bonding screw/strap in the backup subpanel so neutral and equipment ground remain strictly separated downstream.',
  },
];

export interface BootSequenceStep {
  id: string;
  order: number;
  label: string;
  component: string;
  detail: string;
  expectedFeedback: string;
}

export const BOOT_SEQUENCE: BootSequenceStep[] = [
  {
    id: 'boot-slaves',
    order: 1,
    label: 'Switch ON Slave Packs (#2–#N)',
    component: 'RX-LFP48100H Slaves',
    detail: 'Flip the front Power Rocker Switch to (I) on all Slave packs first while Sunon12 breakers remain OFF.',
    expectedFeedback: 'Green RUN LEDs flash; ALM stays off; packs enter standby.',
  },
  {
    id: 'boot-master',
    order: 2,
    label: 'Switch ON Master Pack (#1)',
    component: 'RX-LFP48100H Master',
    detail: 'Flip Master Pack #1 Power Switch to (I). Wait 5 seconds for auto-addressing across the C-DOWN/C-UP chain.',
    expectedFeedback: 'M/S indicator locks Master role; green RUN + SOC LEDs illuminate.',
  },
  {
    id: 'boot-300a',
    order: 3,
    label: 'Close Sunon12 300A Battery Breaker',
    component: 'Sunon12 Internal Bay',
    detail: 'Close the red 300A DC Battery Breaker inside the lower wiring bay to pre-charge capacitors and boot the inverter.',
    expectedFeedback: 'Upper LCD touchscreen powers on; bus voltage reads ~51–53 Vdc.',
  },
  {
    id: 'boot-bms',
    order: 4,
    label: 'Verify Pylon CAN & Live SOC %',
    component: 'Sunon12 LCD Menu',
    detail: 'Set Battery Type = Lithium (PYL). Confirm real-time SOC %, total Ah capacity, and zero Error 49 faults. Reinstall wiring cover.',
    expectedFeedback: 'LCD displays live SOC %, BMS charge limit, and cell temperature.',
  },
  {
    id: 'boot-pv',
    order: 5,
    label: 'Rotate Left-Side PV Switch ON',
    component: 'Sunon12 DC PV Isolator',
    detail: 'Close external PV isolator (if installed) and turn the left-side red rotary PV Switch to ON.',
    expectedFeedback: 'MPPT1 & MPPT2 lock within 90–450V window and begin ramping watts.',
  },
  {
    id: 'boot-ac',
    order: 6,
    label: 'Close AC Grid (63A) & Load (125A)',
    component: 'Sunon12 AC Breakers',
    detail: 'Close Grid 63A first to sync split-phase 60Hz, then close Load 125A (and Smart/Gen 60A as needed).',
    expectedFeedback: '120V/240V split-phase output online; system fully commissioned.',
  },
];
