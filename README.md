# ELEVATE X — Intelligent Vertical Mobility

Touchscreen elevator operating interface simulation for **Tower A, Lift 01**.

> **Simulation Notice:** This is a frontend-only HCI/UX simulation. It does not control physical elevator hardware or contact real emergency services.

## Stack

- React 19, TypeScript (strict mode, no `any`), Vite
- Tailwind CSS v4 with CSS variable design tokens (`src/styles/tokens.css`)
- Self-hosted Inter variable font (`@fontsource-variable/inter`) with tabular numerals
- Motion (`motion/react`), Lucide React, React Router, Zustand
- Recharts (used only on `/maintenance`, clearly labelled **Sample data**)
- Vitest & React Testing Library

## Setup

```bash
npm install
npm run dev
```

### Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run typecheck` | Run strict TypeScript check (`tsc -b --noEmit`) |
| `npm run test` | Run Vitest unit & UI tests |
| `npm run build` | Type check + production bundle |
| `npm run preview` | Preview production build |

## Routes

- `/` — Main Dashboard (40 / 35 / 25 zero-scroll layout at 1920 × 1080)
- `/floors` — Large floor selection & building directory
- `/motion` — Live motion telemetry, next floor, ETA, progress & shaft
- `/doors` — Animated door states & manual controls
- `/emergency` — Emergency assistance & Reset simulation
- `/accessibility` — Large text, high contrast, reduced motion, wheelchair reach, audio guidance, voice assist
- `/help` — Operating instructions & sample support details
- `/overload` — Capacity warning & corrective steps
- `/settings` — Brightness, sound, volume, English/Hindi language, dark/high-contrast theme
- `/maintenance` — Availability, subsystem health & service log (`Sample data`)

## Two-Minute Live Demo Script

1. **Normal trip (`G → 12`):** On `/`, tap floor `12` (marks pending cyan), then press **Confirm**. Watch the floor digit, direction arrow, ETA countdown, and shaft cabin move together (1.2 s/floor). Note that floor buttons and door buttons lock while moving with a visible reason. On arrival at `12`, watch doors open (1.5 s), dwell (4 s), and close (1.5 s).
2. **Door reopen & dwell skip:** Press **Door Open** while idle at `12`. During dwell, press **Door Close** to skip remaining wait; then press **Door Open** mid-close to confirm instant reversal.
3. **Return trip (`12 → B3`):** Select `B3` and confirm, or use **Demo Panel → Jump to Floor** while idle.
4. **Alarm (separate from Emergency):** Press and hold **Alarm** for 1 second. Observe the pulsing amber simulated alert and audio bell while normal lift operation stays available. Click **Silence** to clear.
5. **Overload (`14` passengers):** Open **Demo Panel → Set 14 (Over)**. Watch the interface auto-surface `/overload`, hold doors open, and block travel. Click **Clear (13)** or `-1` to confirm automatic recovery.
6. **Emergency mid-trip:** Start a trip (e.g., `G → 12`), click **Emergency**, review the confirmation modal, and click **Activate Emergency (Sim)**. Observe pending trips clearing, stopping at the nearest floor ahead, doors held open, and `/emergency` appearing. Confirm only **Reset simulation** restores normal service.
7. **Accessibility & i18n:** Open `/accessibility` to enable **Wheelchair Reach Mode**, **Large Text**, **High Contrast**, **Reduced Motion**, and **Voice Assist** (with simulated mode fallback). Open `/settings` to switch language to **हिन्दी (Hindi)**.
8. **Maintenance (`Sample data`):** Open `/maintenance` to inspect Recharts utilization and service history.
