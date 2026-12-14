# Inverter & Solar Install Guide

A graphical, step-by-step installation guide for 48 V split-phase inverter
systems built around RUiXU RX-LFP48100H rack batteries. Pick your inverter
and battery count, then work through mounting, DC busbars, BMS comms, PV
strings, AC wiring, and commissioning with checklists that remember where
you left off.

**Repository:** https://github.com/kielforeman-collab/inverter-solar-setup
**Deployment:** Vercel (project `inverter-solar-setup`, auto-deploys from
`main`). _Production URL to be confirmed by the maintainer — the Vercel
dashboard project page is
https://vercel.com/kielforeman-8831s-projects/inverter-solar-setup_

> ⚠️ **Safety disclaimer:** This app is a planning and reference guide
> only. It does not replace the manufacturer manuals for your exact
> hardware revision, local electrical code, or a qualified electrician.
> 48 V battery banks can deliver very high fault current and PV strings
> are live whenever light hits them. Verify every torque, conductor size,
> breaker rating, and menu setting against the manual that shipped with
> your unit before energizing anything.

## Supported hardware

| Inverter | Type | Continuous | MPPT | Max PV | Battery charge / discharge | Enclosure |
|---|---|---|---|---|---|---|
| RUiXU Sunon12 | Off-grid split-phase | 12 kW | 2×, 90–450 V, 500 V max Voc, 32 A/MPPT | 24 kW | 250 A / 272 A (default setting) | IP20 indoor |
| RUiXU RX-12K | Grid-tie / off-grid hybrid | 11.4 kW | 4×, 90–510 V, 600 V max Voc, 16 A/MPPT | 17.1 kW | 228 A / 228 A | NEMA 4X |
| EG4 12kPV | Grid-tie / off-grid hybrid | 8 kW | 2×, 120–500 V, 600 V max Voc, 25 A/MPPT (41.6 A combined cap) | 12 kW utilized | 167 A / 167 A | NEMA 4X |
| EG4 12000XP | Off-grid split-phase | 12 kW | 2×, 120–385 V, size strings to 480 V max (500 V absolute) | 24 kW utilized | 250 A / 250 A | IP20 indoor |

**Batteries:** 1–10× RUiXU RX-LFP48100H server-rack packs (51.2 V, 100 Ah,
5.12 kWh each; 51.2 kWh at ten packs) in the RX6075177 10-slot cabinet with
300 A copper busbars. The -H packs are self-heating (480 W heater per pack,
on at ≤5 °C, off at ≥12 °C) — budget roughly 4.8 kW of heater load for a
full ten-pack bank in the cold before meaningful charging.

Monitoring apps: SolarMan for the Sunon12, Elekeeper for the RX-12K
(LED/app only, no LCD), EG4 Monitor Center for both EG4 units.

## Features

- **Six guided install steps** — cabinet placement and clearances, DC
  busbars and grounding, BMS communication and ADD DIP addressing, PV
  string wiring, split-phase AC grid/gen/smart-load, and commissioning —
  each with tools required, key specs, safety warnings, and a checklist.
- **Persistent checklists** — checked items, inverter choice, battery
  count, and theme are saved in `localStorage`, so the guide survives
  reloads on the phone or tablet you're carrying around the install.
- **Interactive wiring diagram** with toggleable layers (DC power, comms,
  solar PV, AC/ground) that re-renders per inverter profile.
- **BMS DIP configurator** for the master/slave pack addressing and
  CAN protocol selection.
- **Inverter settings matrix** — closed-loop and open-loop battery
  settings per inverter, including the Sunon12 LF16 + BMS-CAN + Pylon-CAN
  menu path and the 57.6 V open-loop preset trap to avoid.
- **Field engineering tools**, including a PV string verifier (cold-weather
  Voc against each inverter's limit) with panel presets.
- **Printable checklist** — a clean print layout of the full install for
  the clipboard.
- **Dark mode** and a mobile-first layout that scales down to phone
  screens.

## Spec accuracy

The hardware data in `src/data/systemData.ts` was audited field-by-field
against the manufacturer manuals in December 2026 (RUiXU Sunon12 manual
V1.2, RUiXU RX-12K manual V1.1, EG4 12kPV connections guide, EG4 12000XP
manual V1.2.3, and the RUiXU RX-LFP48100H datasheet): 58 grouped findings
confirmed, 24 wrong values corrected (lug torques, conductor sizes, MPPT
windows, charge/discharge currents, monitoring apps, heater load, and
more). A small number of values remain labelled in-app as recommendations
or unverified where no manual source exists — treat those as planning
guidance, not manufacturer spec.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript 7](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/) build tooling (`@vitejs/plugin-react`)
- [Tailwind CSS 4](https://tailwindcss.com/) via `@tailwindcss/vite`
- [Lucide](https://lucide.dev/) icons (`lucide-react`)
- [Vercel Analytics](https://vercel.com/docs/analytics) (`@vercel/analytics`)
- No backend, no database — a static single-page app; all state is
  client-side `localStorage`.

## Local development

Requires Node.js and npm.

```bash
npm install
npm run dev      # Vite dev server on http://localhost:3000
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # TypeScript type-check (tsc --noEmit)
```

## Deployment

The app deploys to **Vercel** (`vercel.json`: Vite framework preset,
`npm run build`, output `dist/`). Pushes to `main` deploy to production;
pull requests get preview deployments. Web Analytics is integrated in the
app and also needs to be enabled in the Vercel project dashboard
(Analytics section) for data to flow.

A static landing page for the project lives in [`docs/`](docs/index.html)
and is served by GitHub Pages (Settings → Pages → deploy from `main`,
`/docs` folder).

## License

No license file yet — all rights reserved by the maintainer until one is
added.
