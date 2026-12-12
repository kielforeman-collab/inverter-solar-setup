import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  Download,
  Info,
  Printer,
  Square,
  X,
} from 'lucide-react';
import {
  BankSpecs,
  getBootSequence,
  getInstallSteps,
  getLcdSettings,
  InverterProfile,
  LcdSettingRow,
} from '../data/systemData';

interface PrintableChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  inverter: InverterProfile;
  bankSpecs: BankSpecs;
  checkedItems: Record<string, boolean>;
  onToggleCheckItem: (id: string) => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatLcdValue(
  row: LcdSettingRow,
  bankSpecs: BankSpecs
): string {
  if (row.dynamicField === 'chargeCurrent') {
    return `${bankSpecs.recommendedChargeAmps}A Rec (${bankSpecs.maxChargeAmps}A Max)`;
  }
  if (row.dynamicField === 'gridChargeCurrent') {
    return `${bankSpecs.maxGridChargeAmps}A Max`;
  }
  return row.closedLoopValue;
}

export const PrintableChecklistModal: React.FC<PrintableChecklistModalProps> = ({
  isOpen,
  onClose,
  inverter,
  bankSpecs,
  checkedItems,
  onToggleCheckItem,
}) => {
  const [siteName, setSiteName] = useState('');
  const [installerName, setInstallerName] = useState('');
  const [installDate, setInstallDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [serialNumber, setSerialNumber] = useState('');
  const [printBlankForm, setPrintBlankForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [printBlockedNotice, setPrintBlockedNotice] = useState(false);

  const printTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPrintBlockedNotice(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const installSteps = getInstallSteps(inverter);
  const lcdSettings = getLcdSettings(inverter);
  const bootSequence = getBootSequence(inverter);

  const totalItems = installSteps.reduce(
    (acc, step) => acc + step.checklist.length,
    0
  );
  const completedItems = installSteps.reduce(
    (acc, step) =>
      acc + step.checklist.filter((item) => Boolean(checkedItems[item.id])).length,
    0
  );

  const handleNativePrint = () => {
    setPrintBlockedNotice(false);
    let printDialogOpened = false;

    const onBeforePrint = () => {
      printDialogOpened = true;
      setPrintBlockedNotice(false);
    };

    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      window.print();
    } catch {
      printDialogOpened = false;
    }

    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
    }

    printTimerRef.current = window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!printDialogOpened) {
        setPrintBlockedNotice(true);
      }
    }, 350);
  };

  const buildPlainTextChecklist = (): string => {
    const lines: string[] = [];
    lines.push(`${inverter.name.toUpperCase()} & RX-LFP48100H FIELD COMMISSIONING CHECKLIST`);
    lines.push('================================================================');
    lines.push(`Site / Project : ${siteName || '____________________________'}`);
    lines.push(`Installer      : ${installerName || '____________________________'}`);
    lines.push(`Date           : ${installDate || '____________________________'}`);
    lines.push(`${inverter.shortName} S/N    : ${serialNumber || '____________________________'}`);
    lines.push('');
    lines.push('SYSTEM CONFIGURATION');
    lines.push(`- Inverter     : ${inverter.name} (${inverter.continuousKw} kW ${inverter.topology} · ${inverter.maxPvVoc}V Max Voc)`);
    lines.push(
      `- Battery Bank : ${bankSpecs.batteryCount}x RX-LFP48100H (${bankSpecs.nominalKwh} kWh nominal / ${bankSpecs.usableKwh} kWh usable)`
    );
    lines.push(`- DC Bus Wire  : ${bankSpecs.recommendedBusAwg}`);
    lines.push(`- Busbar/Brkr  : ${bankSpecs.busFuseRating} | Inverter Lug Torque: ${inverter.battLugTorqueLabel}`);
    lines.push(
      `- Charge Amps  : ${bankSpecs.recommendedChargeAmps}A Recommended (${bankSpecs.maxChargeAmps}A Max) | Grid Max: ${bankSpecs.maxGridChargeAmps}A`
    );
    lines.push(
      `- Cabinet Load : ~${bankSpecs.totalWeightLbs.toLocaleString()} lbs (~${bankSpecs.floorLoadPsf} lbs/sq ft)`
    );
    lines.push('');

    installSteps.forEach((step) => {
      lines.push(`STEP ${step.number}: ${step.title.toUpperCase()} (${step.estimatedTime})`);
      lines.push(`Tools: ${step.toolsRequired.join(', ')}`);
      step.checklist.forEach((item) => {
        const isChecked = !printBlankForm && Boolean(checkedItems[item.id]);
        const mark = isChecked ? '[x]' : '[ ]';
        const crit = item.critical ? '[CRITICAL] ' : '';
        lines.push(`  ${mark} ${crit}${item.text}`);
      });
      lines.push(`  ! SAFETY: ${step.safetyWarning}`);
      lines.push('');
    });

    lines.push(
      inverter.id === 'rx-12k'
        ? 'BMS & INVERTER APP SETTINGS QUICK REFERENCE (LED/Elekeeper only, no built-in LCD)'
        : 'BMS & INVERTER LCD QUICK REFERENCE'
    );
    lines.push(`- Master Pack #1 Protocol: ${inverter.bmsDipNote}`);
    lines.push('- Slave Packs (#2-#10) ADD DIP: All OFF (Factory Default)');
    lines.push(`- Master C-UP -> ${inverter.shortName} BMS/CAN Port: Pin 4 (CAN-H), Pin 5 (CAN-L)`);
    lcdSettings.forEach((row) => {
      lines.push(`- ${row.parameter}: ${formatLcdValue(row, bankSpecs)}`);
    });
    lines.push('');
    lines.push('6-STEP COLD-START POWER-UP ORDER (generic guidance, not manufacturer procedure)');
    bootSequence.forEach((b) => {
      lines.push(`  ${b.order}. ${b.label} — ${b.expectedFeedback}`);
    });
    lines.push('');
    lines.push('FINAL SIGN-OFF');
    lines.push(`[ ] DC Polarity Verified   [ ] Inverter Lugs ${inverter.battLugTorqueLabel}   [ ] Single N-G Bond Verified`);
    lines.push('Signature: ______________________________   Date: ______________');

    return lines.join('\n');
  };

  const handleCopyText = async () => {
    const text = buildPlainTextChecklist();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadHtml = () => {
    const stepsHtml = installSteps.map((step) => {
      const itemsHtml = step.checklist
        .map((item) => {
          const isChecked = !printBlankForm && Boolean(checkedItems[item.id]);
          return `
            <li class="check-item ${isChecked ? 'checked' : ''}">
              <span class="checkbox">${isChecked ? '&#10003;' : ''}</span>
              <span class="check-text">${
                item.critical ? '<strong class="crit">[CRITICAL]</strong> ' : ''
              }${escapeHtml(item.text)}</span>
            </li>`;
        })
        .join('');

      return `
        <section class="step-card">
          <div class="step-head">
            <div>
              <span class="step-num">STEP ${escapeHtml(step.number)}</span>
              <h2>${escapeHtml(step.title)}</h2>
            </div>
            <div class="step-meta">${escapeHtml(step.estimatedTime)}</div>
          </div>
          <div class="tools-line"><strong>Tools:</strong> ${escapeHtml(
            step.toolsRequired.join(' · ')
          )}</div>
          <ul class="check-list">${itemsHtml}</ul>
          <div class="safety-box"><strong>Safety Lockout:</strong> ${escapeHtml(
            step.safetyWarning
          )}</div>
        </section>`;
    }).join('');

    const lcdRowsHtml = lcdSettings.map(
      (row) => `
        <tr>
          <td><strong>${escapeHtml(row.parameter)}</strong></td>
          <td class="mono">${escapeHtml(formatLcdValue(row, bankSpecs))}</td>
          <td class="mono">${escapeHtml(row.openLoopValue)}</td>
        </tr>`
    ).join('');

    const bootHtml = bootSequence.map(
      (b) => `
        <li>
          <strong>${b.order}. ${escapeHtml(b.label)}</strong>
          <span class="muted"> — ${escapeHtml(b.expectedFeedback)}</span>
        </li>`
    ).join('');

    const htmlDoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(inverter.shortName)} Commissioning Checklist (${bankSpecs.batteryCount} Packs)</title>
  <style>
    @page { size: letter; margin: 0.5in; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      font-size: 12px;
      line-height: 1.45;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 28px 32px;
    }
    .print-bar {
      max-width: 820px;
      margin: 0 auto 14px auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: #0f172a;
      color: #ffffff;
      border-radius: 8px;
    }
    .print-btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;
    }
    .doc-header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }
    h1 { margin: 0; font-size: 18px; letter-spacing: -0.01em; }
    .sub { color: #475569; font-size: 11px; margin-top: 3px; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }
    .meta-box {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 6px 8px;
    }
    .meta-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; }
    .meta-val { font-size: 11px; font-weight: 600; margin-top: 2px; min-height: 15px; }
    .spec-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px;
      margin-bottom: 16px;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .step-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px 14px;
      margin-bottom: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .step-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .step-num { font-family: ui-monospace, monospace; font-size: 10px; font-weight: 700; color: #1d4ed8; }
    .step-head h2 { margin: 1px 0 0 0; font-size: 13px; }
    .step-meta { font-family: ui-monospace, monospace; font-size: 10px; color: #475569; }
    .tools-line { font-size: 10.5px; color: #475569; margin-bottom: 8px; }
    .check-list { list-style: none; padding: 0; margin: 0 0 8px 0; }
    .check-item { display: flex; align-items: flex-start; gap: 8px; padding: 4px 0; }
    .checkbox {
      width: 14px;
      height: 14px;
      border: 1.5px solid #334155;
      border-radius: 3px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .check-item.checked .checkbox { background: #0f172a; color: #ffffff; border-color: #0f172a; }
    .crit { color: #b91c1c; font-family: ui-monospace, monospace; font-size: 10.5px; }
    .safety-box {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #7f1d1d;
      border-radius: 4px;
      padding: 6px 8px;
      font-size: 10.5px;
    }
    .ref-section {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px 14px;
      margin-top: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ref-section h3 { margin: 0 0 8px 0; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; }
    .boot-list { margin: 6px 0 0 0; padding-left: 16px; }
    .boot-list li { margin-bottom: 4px; font-size: 11px; }
    .muted { color: #475569; }
    .signoff {
      margin-top: 16px;
      border-top: 2px solid #0f172a;
      padding-top: 12px;
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
      break-inside: avoid;
    }
    .sig-line { border-bottom: 1px solid #475569; height: 22px; margin-bottom: 4px; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .print-bar { display: none !important; }
      .sheet { border: none; border-radius: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span>${escapeHtml(inverter.name)} &amp; RX-LFP48100H Field Commissioning Checklist</span>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="doc-header">
      <div>
        <h1>${escapeHtml(inverter.name)} &amp; RX-LFP48100H Commissioning Checklist</h1>
        <div class="sub">${inverter.continuousKw} kW ${escapeHtml(inverter.topology)} · RX6075177 10-Bay Cabinet · ${escapeHtml(inverter.bmsProtocolShort)}</div>
      </div>
      <div class="mono" style="text-align:right;font-size:11px;">
        <strong>${bankSpecs.batteryCount}× RX-LFP48100H</strong><br />
        ${bankSpecs.nominalKwh} kWh (${bankSpecs.usableKwh} usable)
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-box"><div class="meta-label">Site / Project</div><div class="meta-val">${escapeHtml(siteName)}</div></div>
      <div class="meta-box"><div class="meta-label">Installer</div><div class="meta-val">${escapeHtml(installerName)}</div></div>
      <div class="meta-box"><div class="meta-label">Date</div><div class="meta-val mono">${escapeHtml(installDate)}</div></div>
      <div class="meta-box"><div class="meta-label">${escapeHtml(inverter.shortName)} S/N</div><div class="meta-val mono">${escapeHtml(serialNumber)}</div></div>
    </div>

    <div class="spec-strip">
      <div><div class="meta-label">Recommended DC Wire</div><div class="meta-val mono">${escapeHtml(bankSpecs.recommendedBusAwg)}</div></div>
      <div><div class="meta-label">${inverter.id === 'rx-12k' ? 'App' : 'LCD'} Charge Setting</div><div class="meta-val mono">${bankSpecs.recommendedChargeAmps}A Rec (${bankSpecs.maxChargeAmps}A Max)</div></div>
      <div><div class="meta-label">Busbar &amp; Inverter Lug Torque</div><div class="meta-val mono">300A Cu · ${escapeHtml(inverter.battLugTorqueLabel)}</div></div>
      <div><div class="meta-label">Est. Cabinet Load</div><div class="meta-val mono">${bankSpecs.totalWeightLbs.toLocaleString()} lbs (${bankSpecs.floorLoadPsf} psf)</div></div>
    </div>

    ${stepsHtml}

    <div class="ref-section">
      <h3>BMS DIP Addressing &amp; ${escapeHtml(inverter.shortName)} ${inverter.id === 'rx-12k' ? 'App' : 'LCD'} Settings (${bankSpecs.batteryCount} Packs)</h3>
      <p style="margin:0 0 8px 0;font-size:11px;">
        <strong>Master Pack #1 ADD DIP (Bits 5-6-7):</strong> <span class="mono">OFF-ON-OFF (0-1-0)</span> ·
        <strong>Slaves (#2–#10):</strong> <span class="mono">All OFF</span> ·
        <strong>CAN Pinout (Master C-UP → ${escapeHtml(inverter.shortName)} BMS):</strong> <span class="mono">Pin 4 CAN-H / Pin 5 CAN-L</span>
      </p>
      <table>
        <thead>
          <tr><th>Parameter</th><th>Closed-Loop (${escapeHtml(inverter.bmsProtocolShort)})</th><th>Open-Loop (USE)</th></tr>
        </thead>
        <tbody>${lcdRowsHtml}</tbody>
      </table>
    </div>

    <div class="ref-section">
      <h3>6-Step Cold-Start Energization Order (generic guidance, not manufacturer procedure)</h3>
      <ol class="boot-list">${bootHtml}</ol>
    </div>

    <div class="signoff">
      <div>
        <div class="sig-line"></div>
        <div class="meta-label">Lead Installer Signature &amp; License # (Polarity, ${escapeHtml(inverter.battLugTorqueLabel)} Inverter Lug Torque &amp; Single N-G Bond Verified)</div>
      </div>
      <div>
        <div class="sig-line"></div>
        <div class="meta-label">Commissioning Date</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inverter.id}-checklist-${bankSpecs.batteryCount}packs.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-checklist-title"
      className="print-modal-root fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 print:static print:inset-auto print:z-auto print:bg-white print:p-0 print:overflow-visible"
    >
      <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden print:max-w-none print:shadow-none print:border-0 print:rounded-none">
        {/* Sticky Screen-Only Action Bar */}
        <div className="no-print sticky top-0 z-20 bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          <div>
            <h2 id="print-checklist-title" className="text-sm sm:text-base font-semibold">
              Printable Commissioning Checklist
            </h2>
            <p className="text-xs text-slate-400 font-mono tabular-nums">
              All 6 Stages · {completedItems}/{totalItems} Checked · {bankSpecs.batteryCount}× RX-LFP48100H ({bankSpecs.nominalKwh} kWh)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPrintBlankForm((prev) => !prev)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                printBlankForm
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {printBlankForm ? 'Mode: Blank Sheet' : 'Mode: Keep Checks'}
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-blue-500/60 bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              {downloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Downloaded .html</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Printable Sheet</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNativePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close print checklist"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Helpful Sandbox Fallback Banner (Only shown if iframe blocks window.print()) */}
        {printBlockedNotice && (
          <div className="no-print bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
            <div className="flex items-start gap-2 max-w-2xl">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Your browser preview sandbox blocked the direct print dialog. Click{' '}
                <strong>Download Printable Sheet</strong> to save a standalone print-ready file you
                can open and print or save as PDF immediately, or use <strong>Copy Text</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold rounded-md bg-amber-700 text-white hover:bg-amber-800 transition-colors shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sheet (.html)</span>
            </button>
          </div>
        )}

        {/* Actual Printable Document Sheet (Always light paper theme for ink clarity) */}
        <div className="p-6 sm:p-8 space-y-6 print:p-0">
          {/* Sheet Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-blue-700 font-semibold">
                Field Commissioning Sign-Off Sheet
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                {inverter.name} &amp; RX-LFP48100H Install Checklist
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                {inverter.continuousKw} kW {inverter.topology} · RX6075177 10-Bay Cabinet · {inverter.bmsProtocolShort}
              </p>
            </div>
            <div className="text-right font-mono text-xs tabular-nums">
              <div className="font-bold text-slate-900">
                {bankSpecs.batteryCount}× RX-LFP48100H
              </div>
              <div className="text-slate-600">
                {bankSpecs.nominalKwh} kWh Nominal ({bankSpecs.usableKwh} Usable)
              </div>
            </div>
          </div>

          {/* Editable Project Metadata Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block border border-slate-300 rounded-lg p-2">
              <span className="block text-[10px] font-mono uppercase text-slate-500">
                Site / Project
              </span>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="e.g. Main Shop"
                className="w-full mt-0.5 text-xs font-medium text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-300 print:placeholder:text-transparent"
              />
            </label>
            <label className="block border border-slate-300 rounded-lg p-2">
              <span className="block text-[10px] font-mono uppercase text-slate-500">
                Installer
              </span>
              <input
                type="text"
                value={installerName}
                onChange={(e) => setInstallerName(e.target.value)}
                placeholder="Name / License"
                className="w-full mt-0.5 text-xs font-medium text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-300 print:placeholder:text-transparent"
              />
            </label>
            <label className="block border border-slate-300 rounded-lg p-2">
              <span className="block text-[10px] font-mono uppercase text-slate-500">
                Date
              </span>
              <input
                type="text"
                value={installDate}
                onChange={(e) => setInstallDate(e.target.value)}
                className="w-full mt-0.5 text-xs font-mono font-medium text-slate-900 bg-transparent focus:outline-none"
              />
            </label>
            <label className="block border border-slate-300 rounded-lg p-2">
              <span className="block text-[10px] font-mono uppercase text-slate-500">
                {inverter.shortName} Serial #
              </span>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Optional S/N"
                className="w-full mt-0.5 text-xs font-mono font-medium text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-300 print:placeholder:text-transparent"
              />
            </label>
          </div>

          {/* Bank Sizing Quick Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-500">DC Bus Cable</div>
              <div className="font-mono font-semibold text-slate-900 mt-0.5">
                {bankSpecs.recommendedBusAwg}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-500">
                {inverter.id === 'rx-12k' ? 'App Charge Current' : 'LCD Charge Current'}
              </div>
              <div className="font-mono font-semibold text-blue-700 mt-0.5 tabular-nums">
                {bankSpecs.recommendedChargeAmps}A Rec ({bankSpecs.maxChargeAmps}A Max)
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-500">Busbar &amp; Inverter Lug Torque</div>
              <div className="font-mono font-semibold text-slate-900 mt-0.5">
                300A Cu · {inverter.battLugTorqueLabel}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-500">Cabinet Weight</div>
              <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                {bankSpecs.totalWeightLbs.toLocaleString()} lbs ({bankSpecs.floorLoadPsf} psf)
              </div>
            </div>
          </div>

          {/* All 6 Steps */}
          <div className="space-y-4">
            {installSteps.map((step) => {
              const stepDone = step.checklist.filter((c) => Boolean(checkedItems[c.id])).length;
              return (
                <section
                  key={step.id}
                  className="border border-slate-300 rounded-lg p-4 print-break-inside-avoid"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 mb-2.5 border-b border-slate-200">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-mono font-bold text-blue-700">
                        STEP {step.number}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {step.estimatedTime}
                      {!printBlankForm && ` · ${stepDone}/${step.checklist.length} done`}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 mb-2.5">
                    <strong className="text-slate-800">Tools:</strong>{' '}
                    {step.toolsRequired.join(' · ')}
                  </div>

                  <div className="space-y-1.5">
                    {step.checklist.map((item) => {
                      const isChecked = !printBlankForm && Boolean(checkedItems[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (printBlankForm) setPrintBlankForm(false);
                            onToggleCheckItem(item.id);
                          }}
                          className="w-full text-left flex items-start gap-2.5 py-1 px-1.5 rounded hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-slate-900 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                          )}
                          <span className="text-xs text-slate-800 leading-relaxed">
                            {item.critical && (
                              <span className="font-mono font-bold text-red-700 mr-1">
                                [CRITICAL]
                              </span>
                            )}
                            {item.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 p-2.5 rounded bg-red-50 border border-red-200 text-[11px] text-red-950 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Safety Lockout:</strong> {step.safetyWarning}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Quick Reference: BMS DIP + settings matrix */}
          <div className="border border-slate-300 rounded-lg p-4 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              BMS Addressing &amp; {inverter.shortName}{' '}
              {inverter.id === 'rx-12k' ? 'App' : 'LCD'} Parameters ({bankSpecs.batteryCount} Packs)
            </h3>
            <p className="text-xs text-slate-700 mb-3">
              <strong>Master Pack #1 ADD DIP (Bits 5-6-7):</strong>{' '}
              <span className="font-mono font-semibold">OFF-ON-OFF (0-1-0)</span> ·{' '}
              <strong>Slaves (#2–#10):</strong>{' '}
              <span className="font-mono font-semibold">All OFF</span> ·{' '}
              <strong>Master C-UP → {inverter.shortName} BMS:</strong>{' '}
              <span className="font-mono font-semibold">Pin 4 CAN-H / Pin 5 CAN-L</span>
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300">
                    <th className="py-1.5 px-2 font-semibold text-slate-800">Parameter</th>
                    <th className="py-1.5 px-2 font-semibold text-slate-800">
                      Closed-Loop ({inverter.bmsProtocolShort})
                    </th>
                    <th className="py-1.5 px-2 font-semibold text-slate-800">
                      Open-Loop (USE)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lcdSettings.map((row) => (
                    <tr key={row.parameter}>
                      <td className="py-1.5 px-2 font-medium text-slate-900">{row.parameter}</td>
                      <td className="py-1.5 px-2 font-mono text-slate-900 tabular-nums">
                        {formatLcdValue(row, bankSpecs)}
                      </td>
                      <td className="py-1.5 px-2 font-mono text-slate-700 tabular-nums">
                        {row.openLoopValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6-Step Cold-Start Sequence */}
          <div className="border border-slate-300 rounded-lg p-4 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              6-Step Cold-Start Energization Order
            </h3>
            <ol className="space-y-1.5 text-xs text-slate-800">
              {bootSequence.map((step) => (
                <li key={step.id} className="flex items-start gap-2">
                  <span className="font-mono font-bold text-blue-700 shrink-0">
                    {step.order}.
                  </span>
                  <span>
                    <strong className="text-slate-900">{step.label}:</strong>{' '}
                    <span className="text-slate-600">{step.expectedFeedback}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Final Sign-Off Block */}
          <div className="pt-4 border-t-2 border-slate-900 grid grid-cols-1 sm:grid-cols-3 gap-6 print-break-inside-avoid">
            <div className="sm:col-span-2">
              <div className="h-7 border-b border-slate-500" />
              <div className="text-[10px] font-mono uppercase text-slate-500 mt-1">
                Lead Installer Signature (Polarity, {inverter.battLugTorqueLabel} Inverter Lug Torque &amp; Single N-G Bond Verified)
              </div>
            </div>
            <div>
              <div className="h-7 border-b border-slate-500" />
              <div className="text-[10px] font-mono uppercase text-slate-500 mt-1">
                Commissioning Date
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
