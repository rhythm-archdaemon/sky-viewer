# Sky Viewer

A free-to-use, 360° desktop sky viewer that runs entirely in the browser. It has a minimal, mystical aesthetic and supports both real-time and time-traveled views. Pick a place on Earth and a moment in time, and look up: a real star catalog, an accurately placed and lit Moon, and a Blender-rendered horizon.

> Status: early development. The architecture below is the plan; roadmap items are ticked only once an outcome is verified.

## Goals

- Accurate: the sky, including the Moon's position, phase, and orientation, matches the chosen location and time (verified against references such as Stellarium, USNO, or JPL Horizons).
- Smooth: 60 FPS on the agreed desktop hardware.
- Approachable: simple controls, no account, no paywall, no intrusive ads.

### MVP definition

A desktop user can:

- Explore a 360° star sphere built from a real, filtered catalog.
- Set an observer location and date/time, and reset to now.
- See a sky aligned to that location and time.
- See magnitude and color styling for stars.
- See the Moon at its correct position, phase, size, and orientation.
- See a Blender-rendered horizon image and cardinal references.

Target: 60 FPS on agreed desktop hardware.

## Architecture

### Core principle

Each star is stored once as a fixed unit vector (RA/Dec, J2000) in a GPU buffer. Changing the observer's location or time never touches the stars. It only changes one rotation matrix (equatorial to local horizontal), applied to the whole celestial sphere. Proper motion for time travel is applied in the vertex shader from an epoch uniform.

The camera sits at the origin, looking outward. The horizon is fixed, and the sky rotates relative to it.

### Two coordinate frames

| Frame     | Contents                                  | Behavior                                                                   |
| --------- | ----------------------------------------- | -------------------------------------------------------------------------- |
| Celestial | Stars, constellations, Sun, Moon, planets | Rotates with the sky matrix                                                |
| Observer  | Horizon image, cardinal labels, UI        | Fixed to the viewer; north at a known azimuth, horizon line at elevation 0 |

Solar-system bodies are requested in J2000 so they pass through the same sky matrix as the star catalog, with no frame mismatch.

### System overview

```mermaid
flowchart TD
    B[Build scripts<br/>catalog + textures] --> C[Static host / CDN]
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

- Build time: offline scripts filter a star catalog into a compact binary, and render/compress the horizon and Moon textures.
- Static host / CDN: serves the app plus versioned, immutable catalog and texture files. This is all the MVP needs on the server side.
- Main thread: UI, state store, time and sky-matrix math, and the Three.js scene.
- Web Worker: expensive calculations (Sun, Moon, planets, rise/set, catalog decode). It returns typed arrays via transferable buffers and never touches Three.js objects.
- Local cache: IndexedDB and the Cache API hold catalog and texture assets, preferences, and the last location.
- Optional service: not part of the MVP. It could later provide sponsor configuration, location search, or analytics.

### Runtime update flow

When the user changes the place or time, or the clock ticks:

1. The state store updates.
2. Sky matrix (main thread, synchronous): one matrix is computed and the star field is correct on the next frame.
3. Body state (worker or main thread): Sun, Moon, and planet data come back as a typed array. If a result is not ready, the renderer shows the last known position instead of stalling. In Phase 1 the Moon may be computed synchronously, since it is cheap.
4. The Three.js frame combines the matrix and body states, then draws the observer-frame horizon last.

### Render order

1. Star field (celestial frame)
2. Planets and Sun
3. Moon (lit mesh)
4. Horizon layer (observer frame, alpha-blended, depth writes off)

### Horizon layer

- A Blender-rendered 360° landscape strip (for example 8192×1024) mapped onto a cylinder or inner sphere around the camera.
- The render contains transparent sky: no baked-in stars or sky.
- Shipped as KTX2 (Basis) or WebP, hashed for immutable caching. Check GPU memory against the target hardware: a full 8192×2048 RGBA texture is about 64 MB uncompressed.
- The scenery is generic, not tied to the chosen latitude and longitude.
- A tint uniform can darken or color the horizon by twilight and Moon phase.

### Moon

- Position, distance, apparent diameter, phase, and libration come from `astronomy-engine`, using the topocentric option so parallax (up to about 1°) is included. The Moon therefore depends on latitude and longitude, not just time.
- Rendered as a sphere with a lunar albedo texture, lit by a directional light pointing at the Sun. Phase and terminator follow from the lighting.
- Disc orientation uses the parallactic angle, so the lit limb tilts correctly for the observer.
- Drawn at real angular size (about 0.5°). An optional "enlarge" toggle can exaggerate it, labelled as non-physical.
- Texture source candidate: NASA's CGI Moon Kit (public domain). Confirm licensing before release.

### Technology choices

| Area                 | Choice                                                            |
| -------------------- | ----------------------------------------------------------------- |
| Language / build     | TypeScript, Vite                                                  |
| Rendering            | Three.js with a custom star shader and a lit Moon mesh            |
| Ephemerides          | `astronomy-engine` (Sun, Moon, planets, sidereal time, libration) |
| Catalog              | Hipparcos/Tycho-2 derived, magnitude-filtered, binary format      |
| Horizon art          | Blender render, compressed to KTX2 or WebP                        |
| Off-main-thread work | Web Worker                                                        |
| Client storage       | IndexedDB, Cache API                                              |

> Licensing note: verify the licence of the chosen catalog source and of any textures or HDRIs before release. Some derived catalogs are CC BY-SA, and share-alike terms could affect white-label embeds.

## Folder structure

```
sky-viewer/
├─ assets-src/blender/       # .blend sources, render settings (not shipped)
├─ tools/
│  ├─ catalog-build/         # offline: filter + pack catalog → public/data/
│  └─ texture-build/         # offline: render → KTX2/WebP, hash → public/textures/
├─ public/
│  ├─ data/                  # hashed, immutable catalog assets
│  └─ textures/
│     ├─ horizon/            # hashed horizon strips
│     └─ moon/               # albedo (and optional normal/displacement)
├─ src/
│  ├─ astro-math/
│  │  └─ moon-geometry.ts    # bright-limb and parallactic angle (unit-tested)
│  ├─ time/                  # clock, Julian date, playback
│  ├─ state/                 # observer + time + layer store
│  ├─ catalog/               # loader, decoder, magnitude tiers
│  ├─ render/
│  │  ├─ horizon.ts          # observer-frame horizon layer
│  │  ├─ moon.ts             # lit mesh, phase, libration
│  │  └─ bodies.ts           # Sun/planets, shared body-state handling
│  ├─ workers/
│  │  └─ ephemeris.ts        # astronomy-engine, returns typed arrays
│  ├─ cache/                 # IndexedDB / Cache API wrappers
│  ├─ layers/                # constellations, astrology, sponsor slots
│  ├─ api/                   # client for the optional service (timeouts + fallbacks)
│  └─ ui/                    # location/time pickers, reset-to-now
├─ server/src/               # optional service: Fastify + MongoDB (never blocks the client)
├─ tests/                    # alignment, Moon, time-zone and server checks
└─ .zed/                     # shared Zed editor settings and tasks
```

### Directory guide

| Path                       | Responsibility                                                                                                                                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets-src/blender/`      | Source `.blend` files and render settings for the horizon art. Not shipped to users. Use Git LFS for large binaries.                                                                                                                   |
| `tools/catalog-build/`     | Offline script. Ingests the source catalog, filters by magnitude, and emits typed arrays (RA, Dec, magnitude, B−V, proper motion).                                                                                                     |
| `tools/texture-build/`     | Offline pipeline. Takes Blender renders and Moon textures, compresses them (KTX2/WebP), hashes filenames, and writes to `public/textures/`.                                                                                            |
| `public/data/`             | Output of the catalog build. Files are named by content hash and cached as immutable.                                                                                                                                                  |
| `public/textures/horizon/` | Compressed horizon strips, one or more environments.                                                                                                                                                                                   |
| `public/textures/moon/`    | Lunar albedo and optional normal or displacement maps.                                                                                                                                                                                 |
| `src/astro-math/`          | Pure functions: Julian date, sidereal time, precession, equatorial to horizontal, optional refraction, Moon bright-limb and parallactic angle. No DOM or Three.js imports, so it is unit-testable and reusable in a white-label embed. |
| `src/time/`                | Clock with real-time, fixed, and playback modes. UTC internally; convert only at the UI edge.                                                                                                                                          |
| `src/state/`               | Single source of truth: latitude, longitude, elevation, epoch, mode, enabled layers.                                                                                                                                                   |
| `src/catalog/`             | Loads and decodes the binary catalog into GPU-ready buffers. Supports lazy-loading fainter magnitude tiers.                                                                                                                            |
| `src/render/`              | Three.js scene: star `Points` and shader, Moon mesh, Sun and planet sprites, horizon layer, cardinal labels, camera controls. Renders on demand when idle.                                                                             |
| `src/workers/`             | Web Worker entry points. Ephemeris first; later astrology calculations. Communicates via `postMessage` with transferable buffers.                                                                                                      |
| `src/cache/`               | Thin wrappers around IndexedDB and the Cache API.                                                                                                                                                                                      |
| `src/layers/`              | Plugin-style layers (constellations, astrology, sponsor slots) that attach to the engine without changing it. The horizon and Moon are core renderer features, not plugins.                                                            |
| `src/ui/`                  | Location and date/time pickers, reset-to-now, layer toggles. Kept thin; the canvas does the heavy lifting.                                                                                                                             |
| `tests/`                   | Unit tests for `astro-math`, alignment checks, and Moon checks against reference values.                                                                                                                                               |

### Conventions

- `astro-math` and the ephemeris code never import rendering code.
- The worker never touches Three.js objects.
- Time is UTC everywhere except the UI edge.
- Stars are not recomputed per frame; only the sky matrix changes.
- Angles, axes and units follow `src/astro-math/conventions.ts`: RA in degrees, longitude +East, azimuth 0° = North / 90° = East, Three.js +Y = zenith and −Z = North.
- The client never depends on the server. ESLint enforces the astro-math/worker import boundary.
- Horizon art contains no baked-in sky, and its north seam and elevation-0 line are documented in `assets-src/blender/`.

## Roadmap

Work through phases in order, and tasks top to bottom. Check a task off only when its outcome has been verified. Phases are estimates relative to project start, with no committed dates or owners.

### Phase 1: Engine (MVP)

- [x] `astro-math` functions with unit tests
- [x] Catalog build script and first binary catalog
- [x] Star shader (magnitude and color styling)
- [x] Camera controls (drag-to-look, zoom)
- [x] Location and date/time UI, reset to now
- [ ] Blender horizon render and texture pipeline (pipeline done with a placeholder strip; Blender art pending)
- [x] Horizon layer and cardinal references
- [x] Moon: position, phase, size, orientation (lit sphere; albedo texture pending)
- [ ] Alignment verified against a reference at three or more locations/times (automated vs astronomy-engine at 5 locations/epochs; manual Stellarium pass pending)
- [ ] Moon verified against a reference at several dates and locations (automated vs astronomy-engine; USNO/JPL Horizons pass pending)

### Phase 2: Performance and foundations

- [ ] Ephemeris worker (batching for time scrubbing, rise/set/phase events)
- [ ] Caching (static assets, textures, preferences, last location)
- [ ] Magnitude tiers with lazy loading
- [ ] 60 FPS benchmark on agreed hardware, recorded

### Phase 3: Layers

- [ ] Constellations
- [ ] Planets and Sun
- [ ] Moon libration detail and earthshine
- [ ] Astrology layer (zodiac wheel, houses)
- [ ] Optional: twilight glow and Moon wash-out of faint stars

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
- Moon phase, altitude/azimuth, and apparent size match USNO or JPL Horizons at several dates and locations.
- The horizon aligns with a known azimuth marker (the north seam), and sits at elevation 0.
- 60 FPS with the full catalog, Moon, and horizon at the target resolution, measured and recorded.
- Time travel is smooth across day boundaries and DST changes.

## Getting started

Requires Node 22 or later (see `.nvmrc`). Open the `sky-viewer/` folder in Zed.

```bash
npm install
npm run dev            # web app → http://localhost:5173
npm run check          # typecheck + lint + format check + tests
npm run build          # production build → dist/
```

### Optional service (MongoDB)

The app runs fully without it. To work on the server:

```bash
cp .env.example .env   # set MONGODB_URI (local mongod or Atlas)
npm run db:seed        # idempotent: upserts city presets
npm run server:dev     # http://127.0.0.1:8787/api/health
```

We use **MongoDB Atlas**: put the `mongodb+srv://…` connection string in `.env` as `MONGODB_URI`, and allow your IP under Atlas → Network Access. Set `VITE_API_BASE=/api` in `.env` to make the browser use the service. Vite proxies `/api` to it in dev. Server tests use an in-memory MongoDB, so `npm test` needs no database.

### URL parameters (dev and verification)

| Param                | Effect                                                                   |
| -------------------- | ------------------------------------------------------------------------ |
| `?look=az,alt[,fov]` | Aim the camera (degrees; az 0 = N, 90 = E)                               |
| `?mag=7`             | Load the mag ≤ 7.0 tier instead of the default ≤ 6.5                     |
| `?bench`             | Render every frame. Read `window.__svBench()` in the console after ~10 s |
| `?bigmoon`           | Draw the Moon 4× its true size (non-physical, for inspection)            |

Keyboard: `Space` play/pause, `N` now, `[` / `]` step one hour.

### Offline asset builds

```bash
# put the HYG CSV (codeberg.org/astronexus/hyg) at tools/catalog-build/raw/hyg.csv
npm run catalog:build                 # default tiers: mag ≤ 6.5 and ≤ 7.0
npm run textures:build                # sources in tools/texture-build/sources.json → WebP
npm run textures:build -- --placeholder   # regenerate the procedural placeholder horizon
```

## Credits

Star data: HYG Database by Astronexus (CC BY-SA 4.0), compiled from Hipparcos, Yale Bright Star and Gliese. Ephemerides: Astronomy Engine by Don Cross (MIT).
