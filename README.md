# ⚗️ Pixel Physics

![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?style=flat-square&logo=tailwindcss)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-FF4154?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-43_passing-22C55E?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

**A browser-based falling-sand physics simulator with 21 reactive elements — paint, watch, and experiment.**

---

## Problem Statement

Falling-sand simulators (The Powder Toy, Noita, Sandspiel) are a beloved genre of sandbox toy. They're mesmerizing, educational, and impossible to put down. Yet most implementations either require a desktop install, a Flash plugin, or are too simplified to be satisfying.

Pixel Physics brings the full experience to the modern browser — no install, no plugins, just open and play. It runs at 60 fps on a 300×200 grid (60,000 cells) using typed arrays and an efficient pixel renderer. The simulation is a pure cellular automaton: each cell updates based on its neighbors, with probabilistic rules that create emergent behavior.

Whether you're building a sand castle, flooding it with water, setting oil on fire with sparks, or watching acid eat through wood, there's always something surprising happening. The physics are deliberately simplified but carefully tuned to feel satisfying and believable.

---

## Features

- **21 reactive element types** — Sand, Water, Stone, Wood, Fire, Smoke, Steam, Lava, Ice, Oil, Acid, Plant, Soil, Metal, Snow, Gas, Void, Clone, Spark, Ash, Air
- **Real-time physics at 60 fps** — 60,000 cells simulated per frame using `Uint8Array` + `Uint32Array` for maximum performance
- **Rich interactions** — fire burns wood → ash, lava melts ice → water, steam condenses → water, acid corrodes everything, void destroys neighbors, clone replicates elements, spark ignites gas/oil
- **Brush painting** — click or drag to paint with configurable brush sizes (1–20 cell radius)
- **Speed control** — 5 simulation speeds from 0.25× (slow motion) to 4× (fast forward)
- **Play/Pause + Reset** — freeze the simulation mid-action or wipe the canvas
- **Keyboard shortcuts** — Space (pause), R (reset), [ ] (brush size)
- **Mobile-friendly** — touch events with pointer interpolation for smooth strokes
- **Glassmorphism dark UI** — frosted glass panels, gradient accents, indigo glow on active element
- **Framer Motion animations** — staggered sidebar entry, active indicator spring animation, micro-interactions on all buttons
- **Live stats HUD** — FPS counter, active cell count, generation counter, selected element

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| **TypeScript 5.4** | Language | Strict typing catches off-by-one grid errors at compile time |
| **React 18** | UI framework | Familiar component model for the control panel; simulation runs outside React entirely |
| **Vite 5** | Build tool | Sub-2s builds, HMR for UI work, excellent TypeScript support |
| **Tailwind CSS 3** | Styling | Utility classes for rapid dark-mode UI, no stylesheet bloat |
| **Framer Motion 11** | Animations | Declarative spring animations for panel entries and micro-interactions |
| **HTML5 Canvas API** | Rendering | `ImageData` + `Uint32Array` for bulk pixel writes — fastest possible 2D renderer |
| **Vitest 1** | Testing | Vite-native test runner, no config overhead, fast |
| **nginx (Docker)** | Production server | Tiny Alpine image with gzip, cache headers, SPA fallback |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser                          │
│  ┌──────────────────┐    ┌────────────────────────┐ │
│  │   React UI       │    │  Simulation Loop       │ │
│  │  ControlPanel    │    │  (requestAnimationFrame)│ │
│  │  ElementButton   │◄───┤                        │ │
│  │  SimCanvas       │    │  Simulator.step()       │ │
│  │  App             │    │   ├─ updateSand()       │ │
│  └────────┬─────────┘    │   ├─ updateWater()      │ │
│           │ paint()      │   ├─ updateFire()       │ │
│           ▼              │   └─ updateXxx()...     │ │
│  ┌────────────────────┐  │                         │ │
│  │    Grid            │  │  Renderer.render()      │ │
│  │  Uint8Array types  │◄─┤   └─ ImageData bulk     │ │
│  │  Uint32Array colors│  │      pixel write        │ │
│  │  Uint8Array temp   │  │                         │ │
│  │  Uint8Array life   │  └────────────────────────┘ │
│  └────────────────────┘                             │
└─────────────────────────────────────────────────────┘
```

The simulation is completely decoupled from React. The `useSimulation` hook holds refs to `Simulator` and `Renderer` instances. The animation loop runs in `requestAnimationFrame`, calls `sim.step()` N times per frame based on the speed setting, then calls `renderer.render()` which bulk-copies pixel colors into a `Uint32Array` and pushes it to the canvas with `putImageData`.

React only re-renders when stats change (every 500ms) or UI state changes (element selection, brush size, pause).

---

## Project Structure

```
pixel-physics/
├── src/
│   ├── simulation/
│   │   ├── elements.ts     # Element definitions: colors, density, flammability, category
│   │   ├── grid.ts         # Grid data structure: Uint8Array storage, in-bounds checks, swap
│   │   ├── simulator.ts    # Physics engine: per-element update rules, neighbor effects
│   │   └── renderer.ts     # Canvas renderer: bulk pixel writes via ImageData
│   ├── components/
│   │   ├── SimCanvas.tsx   # Canvas wrapper: mouse/touch event handling, paint interpolation
│   │   ├── ControlPanel.tsx # Sidebar: element palette, speed, brush, stats, shortcuts
│   │   └── ElementButton.tsx # Individual element selector button with color swatch
│   ├── hooks/
│   │   └── useSimulation.ts # Ties everything together: RAF loop, stats, paint API
│   ├── types/
│   │   └── index.ts        # ElementType enum, ElementDef, SimStats, BrushState interfaces
│   ├── test/
│   │   └── setup.ts        # Vitest setup file
│   ├── App.tsx             # Root component: layout, keyboard shortcuts
│   ├── main.tsx            # React entry point
│   └── index.css           # Tailwind directives + global styles + custom utilities
├── tests/
│   ├── grid.test.ts        # 14 tests: Grid operations, boundary checks, circle draw
│   ├── elements.test.ts    # 17 tests: Element definitions, palette categories
│   └── simulator.test.ts   # 12 tests: Physics behavior — falling, settling, burning, void
├── public/
│   └── favicon.svg         # SVG favicon with element color squares
├── Dockerfile              # Multi-stage: Node builder → nginx alpine runner
├── docker-compose.yml      # Production: nginx on port 8080
├── docker-compose.dev.yml  # Dev: Vite HMR on port 5173
├── nginx.conf              # Gzip, cache headers, SPA fallback
├── vite.config.ts          # Build config: React plugin, path aliases, Vitest config
├── tsconfig.json           # Strict TypeScript config
├── tailwind.config.js      # Custom colors matching element palette
└── .env.example            # Documented environment variables
```

---

## Quick Start (Docker)

```bash
# Clone and run
git clone https://github.com/AgastyaTeja1/project-2026-05-14-pixel-physics.git
cd project-2026-05-14-pixel-physics

# Copy env (optional — app has sensible defaults)
cp .env.example .env

# Build and launch
docker-compose up -d

# Open in browser
open http://localhost:8080
```

---

## Local Dev Setup

### Prerequisites

- Node.js 20+
- npm 9+

### Install

```bash
npm install
```

### Run dev server

```bash
npm run dev
# → http://localhost:5173
```

### Build for production

```bash
npm run build
npm run preview
# → http://localhost:4173
```

### Type check

```bash
npm run type-check
```

### Lint

```bash
npm run lint
```

### Test

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Pixel Physics` | Browser tab title | `My Physics Lab` |
| `VITE_APP_VERSION` | No | `1.0.0` | App version string | `2.0.0` |
| `VITE_GRID_WIDTH` | No | `300` | Simulation grid width in cells | `400` |
| `VITE_GRID_HEIGHT` | No | `200` | Simulation grid height in cells | `300` |
| `VITE_CELL_SIZE` | No | `3` | Pixels per cell (affects canvas resolution) | `4` |

---

## Physics Engine

### Element Interactions

| Interaction | Trigger | Result |
|---|---|---|
| Fire + Wood/Oil/Plant/Gas | Fire adjacent to flammable | Ignites flammable (probabilistic) |
| Fire + Water | Fire adjacent to water | Water → Steam |
| Lava + Ice | Lava adjacent to ice | Ice → Water |
| Lava + Wood/Plant | Lava adjacent to flammable | Ignites flammable |
| Fire burnout | Lifetime reaches 0 | Fire → Smoke or Empty |
| Smoke burnout | Lifetime reaches 0 | Smoke → Empty |
| Steam cooldown | Lifetime reaches 0 | Steam → Water or Empty |
| Spark burnout | Lifetime reaches 0 | Spark → Empty |
| Spark + Gas/Oil | Spark adjacent | Ignites Gas/Oil |
| Acid + most elements | Acid adjacent | Destroys neighbor (and maybe self) |
| Void + any non-void | Void adjacent | Destroys neighbor |
| Clone + any element | Clone adjacent to element + empty | Copies element into empty space |
| Plant + Soil | Plant adjacent to soil | Plant grows into soil |
| Snow + Fire/Lava/Steam | Snow adjacent to heat | Snow → Water |

### Movement Rules

| Element | Movement |
|---|---|
| Sand | Falls down, slides diagonally on slopes |
| Water | Falls down, flows sideways up to 3 cells |
| Snow | Falls down (70% chance per step), melts near heat |
| Ash | Falls down (40% chance — floats lazily) |
| Lava / Oil / Acid | Falls down, diagonal fall, flows sideways |
| Fire | Rises upward with horizontal drift, flickers |
| Smoke | Rises with random drift, dissipates |
| Steam | Rises quickly, condenses back to water |
| Gas | Rises slowly, spreads horizontally |
| Stone / Metal / Wood | Immovable |
| Clone / Void | Immovable |

### Density System

Higher density elements displace lower density ones:
`Metal (250) > Lava (150) > Stone (128) > Sand (80) > Soil (85) > Ice (90) > Water (50) > Oil (40) > Ash (20) > Snow (30) > Fire/Steam/Gas (1)`

---

## Database Schema

No database — state is in-memory only (TypeScript typed arrays).

Grid storage per cell (5 bytes):
```
types[i]       : Uint8  — ElementType enum value (0-20)
colors[i]      : Uint32 — RGBA packed color for rendering
temperature[i] : Uint8  — heat level 0-255 (reserved for future use)
lifetime[i]    : Uint8  — remaining lifetime for transient elements (fire, smoke, steam, spark)
updated[i]     : Uint8  — per-frame update flag, prevents double-stepping
```

Total memory for 300×200 grid: `60,000 × 5 bytes = ~300 KB`

---

## Design System

### Colors

| Token | Hex | Usage |
|---|---|---|
| Background | `#0d0d0d` | Page and canvas background |
| Surface | `rgba(255,255,255,0.05)` | Glassmorphism panel backgrounds |
| Border | `rgba(255,255,255,0.10)` | Panel borders |
| Accent | `#6366f1` (indigo-500) | Active selection, glow effects |
| Success | `#22c55e` (emerald-500) | Running state indicator |
| Warning | `#f59e0b` (amber-500) | Paused state indicator |
| Danger | `#ef4444` (red-500) | Reset button |

### Design Trends Implemented

1. **Glassmorphism** — All sidebar panels use `backdrop-blur-md bg-white/5 border border-white/10` creating frosted-glass depth against the dark canvas
2. **Gradient accents** — Header icon uses `linear-gradient(135deg, #6366f1, #a855f7)` with `box-shadow` glow; active element indicator glows with element color
3. **Motion UI** — Framer Motion `initial/animate` on sidebar with `x: 20 → 0` entry; `whileHover: scale: 1.05` and `whileTap: scale: 0.95` on all buttons; `layoutId="activeIndicator"` spring-animates the active dot between elements
4. **Micro-interactions** — Button press feedback via `whileTap`, hover state color shifts on all controls, brush size visual previews scale with selection
5. **Neubrutalism elements** — Keyboard shortcut keys use `bg-white/10 px-1 rounded` badge style; category headers use tight uppercase tracking with high contrast
6. **Dark mode** — Full dark-only design; `color-scheme: dark` in `:root`

---

## Performance

- **Grid traversal** — bottom-to-top row order ensures falling elements don't move twice per frame. Alternates left/right scan direction each frame to eliminate directional bias
- **Typed arrays** — `Uint8Array` and `Uint32Array` are cache-friendly contiguous memory. No object allocation per cell
- **Bulk rendering** — A single `putImageData()` call per frame writes all 60,000 pixels at once, avoiding per-pixel canvas state changes
- **Update flag** — `updated[i]` prevents double-updating cells that already moved, allowing O(width × height) worst case per frame
- **React isolation** — The simulation loop runs entirely in `useRef` values and never triggers React re-renders. Stats update at 2 Hz (every 500ms)
- **Manual chunking** — Framer Motion and React split into separate chunks for parallel loading

---

## Security

- **No server** — pure static SPA, no API surface
- **No external data** — no network requests at runtime
- **Content headers** — nginx sets `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`
- **No eval / dynamic code** — simulation runs as typed compiled TypeScript

---

## Known Limitations

- **Single-threaded** — simulation runs on the main thread. On very slow devices the browser may throttle the RAF
- **No persistence** — grid state is not saved between page refreshes
- **No undo** — can't undo strokes, only full reset
- **Gas behavior** — simplified rising/spreading, not a full pressure-based gas model
- **Temperature system** — temperature array is initialized but not yet used for gradual melting/freezing (only binary checks for adjacent fire/lava)
- **No audio** — no sound effects
- **No shareable URLs** — can't encode grid state in URL for sharing

---

## Deployment

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up
```

### Fly.io

```bash
fly launch --dockerfile Dockerfile
fly deploy
```

### DigitalOcean App Platform

1. Connect GitHub repo
2. Select "Dockerfile" as build method
3. Set port to `80`

### VPS / bare metal

```bash
docker-compose up -d
# Runs on port 8080 by default
```

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-element`
3. Make changes following existing patterns
4. Add tests for new element physics in `tests/simulator.test.ts`
5. Ensure `npm test` and `npm run build` pass
6. Open a PR with description of the new element/behavior

**Coding standards:**
- TypeScript strict mode — no `any`, no `!` non-null assertions
- Element definitions go in `src/simulation/elements.ts`
- Physics rules go in `src/simulation/simulator.ts` as a named `updateXxx` function
- Follow the density/category system for new elements

---

## License

MIT © 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
