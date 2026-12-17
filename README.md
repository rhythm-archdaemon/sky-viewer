# Sky Viewer

A free-to-use, 360° desktop sky viewer that runs entirely in the browser. It has a minimal, mystical aesthetic and supports both real-time and time-traveled views. Pick a place on Earth and a moment in time, and look up.

> Status: early development. The architecture below is the plan; checkboxes in the roadmap are ticked only once an outcome is verified.

Notion Link: Notion Link : https://app.notion.com/p/43123ed93d5a800c98befc98ff8d9848?v=43123ed93d5a80b0b9eb000c86471e73&source=copy_link

## Goals

- Accurate: the sky matches the chosen location and time (verified against a reference such as Stellarium).
- Smooth: 60 FPS on the agreed desktop hardware.
- Approachable: simple controls, no account, no paywall, no intrusive ads.

### MVP definition

A desktop user can:

- Explore a 360° star sphere built from a real, filtered catalog.
- Set an observer location and date/time, and reset to now.
- See a sky aligned to that location and time.
- See magnitude and color styling, plus horizon and cardinal references.

Target: 60 FPS on agreed desktop hardware.

## Architecture

### Core principle

Each star is stored once as a fixed unit vector (RA/Dec, J2000) in a GPU buffer. Changing the observer's location or time never touches the stars. It only changes one rotation matrix (equatorial to local horizontal), applied to the whole celestial sphere. Proper motion for time travel is applied in the vertex shader from an epoch uniform.

The camera sits at the origin and looks outward. The horizon is fixed, and the sky rotates relative to it.

### System overview

```mermaid
flowchart TD
    B[Catalog build script] --> C[Static host / CDN]
    C --> M
    S[Optional service - later] -.-> M
    subgraph Browser [Browser - client only]
        M[Main thread<br/>UI, state, astro math, Three.js]
        W[Web Worker<br/>ephemerides, catalog decode]
        L[(Local cache<br/>IndexedDB / Cache API)]
        M <--> W
        M <--> L
    end
```

- Build time: an offline script filters a star catalog and packs it into a compact binary.
- Static host / CDN: serves the app and the versioned, immutable catalog files. This is all the MVP needs on the server side.
- Main thread: UI, state store, time and sky-matrix math, and the Three.js scene.
- Web Worker: expensive calculations (Sun, Moon, planets, rise/set, catalog decode). It returns typed arrays via transferable buffers and never touches Three.js objects.
- Local cache: IndexedDB and the Cache API hold catalog assets, preferences, and the last location.
- Optional service: not part of the MVP. It could later provide sponsor configuration, location search, or analytics.

### Runtime update flow

When the user changes the place or time, or the clock ticks:

1. The state store updates.
2. Sky matrix (main thread, synchronous): one matrix is computed and the star field is correct on the next frame.
3. Ephemeris (worker, asynchronous): Sun, Moon, and planet positions come back as a typed array. If a result is not ready, the renderer shows the last known position instead of stalling.
4. The Three.js frame combines the matrix and body positions.

### Technology choices

| Area | Choice |
|---|---|
| Language / build | TypeScript, Vite |
| Rendering | Three.js with a custom star shader |
| Ephemerides | `astronomy-engine` (Sun, Moon, planets, sidereal time) |
| Catalog | Hipparcos/Tycho-2 derived, magnitude-filtered, binary format |
| Off-main-thread work | Web Worker |
| Client storage | IndexedDB, Cache API |

> Licensing note: verify the licence of the chosen catalog source before release. Some derived catalogs are CC BY-SA, and share-alike terms could affect white-label embeds.

## Folder structure

```
sky-viewer/
├─ tools/catalog-build/      # offline: filter + pack catalog → public/data/
├─ public/data/              # hashed, immutable static assets
├─ src/
│  ├─ astro-math/            # pure TS, no DOM/Three (unit-tested)
│  ├─ time/                  # clock, Julian date, playback
│  ├─ state/                 # observer + time + layer store
│  ├─ catalog/               # loader, decoder, magnitude tiers
│  ├─ render/                # Three.js scene, star shader, horizon, camera
│  ├─ workers/
│  │  └─ ephemeris.ts        # astronomy-engine, returns Float32Array
│  ├─ cache/                 # IndexedDB / Cache API wrappers
│  ├─ layers/                # constellations, astrology, sponsor slots
│  └─ ui/                    # location/time pickers, reset-to-now
└─ tests/                    # alignment checks vs. reference values
```

### Directory guide

| Path | Responsibility |
|---|---|
| `tools/catalog-build/` | Offline script. Ingests the source catalog, filters by magnitude, and emits typed arrays (RA, Dec, magnitude, B−V, proper motion). Not shipped to users. |
| `public/data/` | Output of the build script. Files are named by content hash and cached as immutable. |
| `src/astro-math/` | Pure functions: Julian date, sidereal time, precession, equatorial to horizontal, optional refraction. No DOM or Three.js imports, so it is unit-testable and reusable in a white-label embed. |
| `src/time/` | Clock with real-time, fixed, and playback modes. UTC internally; convert only at the UI edge. |
| `src/state/` | Single source of truth: latitude, longitude, elevation, epoch, mode, enabled layers. |
| `src/catalog/` | Loads and decodes the binary catalog into GPU-ready buffers. Supports lazy-loading fainter magnitude tiers. |
| `src/render/` | Three.js scene: star `Points` and shader (magnitude to size/brightness, B−V to color), horizon, cardinal labels, camera controls. Renders on demand when idle. |
| `src/workers/` | Web Worker entry points. Ephemeris first; later astrology calculations. Communicates via `postMessage` with transferable buffers. |
| `src/cache/` | Thin wrappers around IndexedDB and the Cache API. |
| `src/layers/` | Plugin-style layers (constellations, planets/Moon, astrology, sponsor slots) that attach to the engine without changing it. |
| `src/ui/` | Location and date/time pickers, reset-to-now, layer toggles. Kept thin; the canvas does the heavy lifting. |
| `tests/` | Unit tests for `astro-math` and alignment checks against reference values. |

### Conventions

- `astro-math` and the ephemeris code never import rendering code.
- The worker never touches Three.js objects.
- Time is UTC everywhere except the UI edge.
- Stars are not recomputed per frame; only the sky matrix changes.

## Roadmap

Work through phases in order, and tasks top to bottom. Check a task off only when its outcome has been verified. Phases are estimates relative to project start, with no committed dates or owners.

### Phase 1: Engine (MVP)

- [ ] `astro-math` functions with unit tests
- [ ] Catalog build script and first binary catalog
- [ ] Star shader (magnitude and color styling)
- [ ] Horizon and cardinal references
- [ ] Camera controls (drag-to-look, zoom)
- [ ] Location and date/time UI, reset to now
- [ ] Alignment verified against a reference at three or more locations/times

### Phase 2: Performance and foundations

- [ ] Ephemeris worker
- [ ] Caching (static assets, preferences, last location)
- [ ] Magnitude tiers with lazy loading
- [ ] 60 FPS benchmark on agreed hardware, recorded

### Phase 3: Layers

- [ ] Constellations
- [ ] Sun, Moon, planets
- [ ] Astrology layer (zodiac wheel, houses)

### Phase 4: Monetization surface

- [ ] Sponsor/partner slot API
- [ ] Themed embeds
- [ ] White-label embed build
- [ ] Optional backend service, only if needed

## Business model

Free to use. Monetization favors context-aware partnerships, niche sponsorships, and potential white-label embeds. It deliberately avoids pop-ups, intrusive banners, and feature paywalls.

## Verification targets

- Polaris altitude is approximately the observer's latitude.
- Known stars are within about 1° of a reference (e.g. Stellarium) at three or more locations and times.
- 60 FPS with the full catalog at the target resolution, measured and recorded.
- Time travel is smooth across day boundaries and DST changes.

## Getting started

Commands will be filled in once the project is scaffolded.

```bash
# install
npm install

# run the dev server
npm run dev

# build the catalog (offline step)
npm run catalog:build

# run tests
npm test
```