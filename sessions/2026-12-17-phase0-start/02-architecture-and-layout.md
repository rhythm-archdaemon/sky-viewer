# 02 · Architecture and repo layout

## Disk layout

```
Sky-Viewer/
├─ sky-viewer/     # git repo, branch master: build only
├─ project-docs/   # git worktree of branch Documentations: docs only (this branch)
└─ .claude/        # local preview launcher, not versioned
```

The docs branch is an **orphan** branch, so documentation never mixes with code history.

## Runtime architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[UI controls] --> Store[(State store)]
    Store --> Math[astro-math<br/>celestialMatrix, Moon]
    Math --> Scene[Three.js scene]
    Loader[Catalog loader] --> IDB[(IndexedDB)]
    Loader --> Scene
    Worker[Ephemeris worker]:::later
  end
  CDN[Static host<br/>public/data, public/textures] --> Loader
  API[Optional API<br/>Fastify + MongoDB Atlas] -. opt-in via VITE_API_BASE .-> UI
  classDef later stroke-dasharray: 4 4
```

- **Celestial frame** (stars, Moon): one `Group` whose matrix is `celestialMatrix(lat, lon, t)` = sky matrix × precession/nutation. Stars are uploaded once and never recomputed.
- **Observer frame** (ground, horizon strip, ring, N/E/S/W): fixed and drawn last with depth testing off.
- **Render on demand:** a frame is drawn only when something changes (camera, time, location). `?bench` forces continuous rendering for measurements.

## Code layout (`sky-viewer/`)

| Path | Role |
|---|---|
| `src/astro-math/` | Pure maths: conventions, Julian date, sidereal time, coordinates, precession, Moon state and geometry |
| `src/time/` | Simulation clock, local↔UTC conversion |
| `src/state/` | Store, observer model, city presets (shared with the server seed) |
| `src/catalog/` | Binary format, loader with IndexedDB cache, star colour functions |
| `src/render/` | Scene, look controller, star shader, Moon, horizon, body-state buffer |
| `src/workers/` | Ephemeris worker (scaffolded, wired in Phase 2) |
| `src/api/` | Opt-in client for the optional server, with fallbacks |
| `src/ui/` | Time and location controls |
| `server/src/` | Fastify + MongoDB service |
| `tools/` | Offline catalog and texture builds |
| `tests/` | Vitest suites |

## Conventions (enforced)

`src/astro-math/conventions.ts`: RA in degrees, longitude +East, azimuth 0° = N / 90° = E, Three.js +Y = zenith, −Z = North, +X = East. ESLint blocks `three`, render and UI imports inside `astro-math` and `workers`.
