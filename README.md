# Avishkaar 2026 — Live Inauguration & 24-Hour Stage Countdown

A cinematic, 100% client-side auditorium stage application for **Avishkaar 2026** (J.N.N. College of Engineering, Shimoga). Designed for large projector displays, it guides the audience from standby through a 5-act **Neural Network Activation** inauguration into a persistent 24-hour hackathon countdown, a final 15-minute submission warning, and a zero-hour celebration.

## Experience Flow

1. **Standby (`STANDBY`)**
   - Pulsing concentric reactor core awaiting judge authorization via click, `Space`, or `Enter`.
2. **Neural Network Activation (`LAUNCHING`, ~28.8s)**
   - **Act 1 — The Awakening (`0s – 5s`)**: Near-black stage, central luminous seed node with electronic heartbeat pulses, and *"EVERY INNOVATION BEGINS WITH AN IDEA."*
   - **Act 2 — The Connection (`5s – 12s`)**: Organic neural mesh expansion with glowing data packets, tech labels (`AI`, `CODE`, `CLOUD`, `ENGINEERING`, `CREATIVITY`), and *"IDEAS CONNECT. POSSIBILITIES EXPAND."*
   - **Act 3 — The Convergence (`12s – 20s`)**: Full network complexity with inward-converging light streams and *"THOUSANDS OF POSSIBILITIES. ONE SHARED VISION."*
   - **Act 4 — The Activation (`20s – 27s`)**: Concentric energy wave, cosmic dust reformation into the **AVISHKAAR 2026** identity, confetti, and *"INNOVATION IS NO LONGER AN IDEA. IT STARTS NOW."*
   - **Act 5 — Countdown Reveal (`27s – 28.8s`)**: Smooth transition into the live countdown clock showing the exact remaining time.
3. **24-Hour Countdown (`COUNTDOWN`)**
   - Dynamic visual tiers (Cyan -> Amber at ≤12h -> Crimson at <1h).
   - **Submission Warning (Final 15 Minutes)**: Automatically displays **`TIME FOR SUBMISSION`** from `15:00` down to `00:01`.
   - **Zero-Hour Finale (`00:00:00`)**: Displays **`TIME'S UP // HACKING CONCLUDED`**, plays the finish horn, and fires finale confetti once.

## Reliability & Persistence

- **Exact 24-Hour Wall-Clock Timing**: Captures `startedAt` immediately when **IGNITE** is pressed and computes `endTime = startedAt + 24h` so the launch animation never adds extra time.
- **Refresh & Launch Recovery**: Persists state in `localStorage` (`avishkar_2026_event_state`). Refreshing mid-launch recovers directly into the live countdown; refreshing after zero remains in the concluded state.
- **Sleep / Tab-Switch Resync**: Resyncs immediately on `visibilitychange`, `focus`, and `pageshow` events and ensures the completion horn/confetti fire only once.

## Stage Operator Shortcuts

| Shortcut | Action | Notes |
| --- | --- | --- |
| `Space` / `Enter` | Ignite launch | Active in `STANDBY` only |
| `F` | Toggle fullscreen | Global operator shortcut |
| `M` | Toggle audio mute | Shows brief status toast |
| `Shift + E` | Extend countdown | Opens operator modal (`Hours`, `Minutes`, `Seconds`) during an active live countdown |
| `Shift + R` | Reset to standby | Requires double-press within 3s during a live event to prevent accidental resets |
| `Shift + T` | 10s test preview | Ephemeral in-memory preview from `STANDBY` only; blocked during live events |

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **GSAP** (choreographed 5-act timeline)
- **HTML5 Canvas** (`AmbientCanvas`, `NeuralNetworkCanvas`, `DustLogoCanvas`)
- **Web Audio API** (`StageAudioEngine` — 100% offline procedural synthesis with dynamics compression)
- **canvas-confetti**

## Run Locally

**Prerequisites:** Node.js (v18+ recommended)

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Run TypeScript checks and build for production:
   ```bash
   npm run lint
   npm run build
   ```
4. Preview the production build:
   ```bash
   npm run preview
   ```
