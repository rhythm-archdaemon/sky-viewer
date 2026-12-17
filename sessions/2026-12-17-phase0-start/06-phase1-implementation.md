# 06 · Phase 1 implementation (step by step)

Mapped to the Notion P0 tasks (01–07) and the README Phase 1 roadmap.

## 01 · Visual foundation and camera ✅
- `src/render/camera.ts`: a **yaw/pitch look controller** (the Notion alternative to `OrbitControls`). The camera stays at the origin; zoom changes the FOV (5°–100°); motion is exponentially damped.
- `src/render/scene.ts`: renderer (DPR capped at 2), `ResizeObserver`, render-on-demand loop, frame-time sampling, `lookAt(az, alt, fov)`.

## 02 · Real star catalog ✅
- Downloaded **HYG v4.1** (official GitHub archive; the Codeberg v4.2 path returned 404) into `tools/catalog-build/raw/` (gitignored).
- `tools/catalog-build/index.ts`: CSV → filter → sort brightest-first → binary `SVC1` format (RA, Dec, mag, B−V, proper motion) → content-hashed files and `catalog-manifest.json` with **two tiers**: 6.5 (8,920 stars) and 7.0 (15,598).
- `src/catalog/loader.ts`: reads the manifest and caches the tier in **IndexedDB** by hashed filename. `?mag=7` switches tier.

## 03 · Align stars to observer and time ✅
- `sidereal.ts` (GMST/LST, Meeus), `coordinates.ts` (eq→hor, axis mapping, `skyMatrix`), `precession.ts` (J2000 → date via astronomy-engine), giving `celestialMatrix(lat, lon, t)`.
- One matrix per change; nothing is computed per star on the CPU.

## 04 · Time controls ✅
- `src/time/clock.ts`: modes live / paused / scrub, speed presets 1× … 1 d/s, frame delta clamped to 0.25 s.
- UI: datetime picker, Now, play/pause, ±1 h, speed select; keys Space / N / [ / ].
- Live 1× ticks about once a second (keeps idle rendering on demand); playback ticks every frame.

## 05 · Location and time zones ✅
- Default **Kathmandu** (27.7172° N, 85.324° E, Asia/Kathmandu).
- `src/state/cities.ts`: 8 presets, shared by the client fallback and the MongoDB seed.
- `src/ui/location.ts`: geolocation with denied / timeout / unavailable messages; never blocks the app.
- Manual lat/lon (validated) and an IANA zone list. `luxon` converts local time to UTC (+05:45 and DST tested).

## 06 · Polish the basic sky ✅
- `src/render/stars.ts`: one `Points` draw call with a custom shader. Magnitude sets size and alpha (flux^0.3, clamped); B−V sets colour (`star-style.ts`: Ballesteros temperature → blackbody RGB, softened). **Proper motion** is applied in the shader from an epoch uniform.
- `src/render/horizon.ts`: opaque ground below 0°, 360° horizon strip, ring, N/E/S/W sprites.

## README items
- **Moon ✅** (`astro-math/moon.ts`, `render/moon.ts`): topocentric position (parallax included), true angular size (~0.5°), illuminated fraction, bright-limb and parallactic angles. A directional light from the Sun's direction in the same frame produces the phase and terminator tilt. `?bigmoon` draws it 4× larger for inspection. No albedo texture yet.
- **Horizon texture pipeline 🟡** (`tools/texture-build/`): sources in `sources.json` → `sharp` → hashed WebP + `manifest.json` (elevation range per strip; column 0 = North). A procedural **placeholder** strip is generated with `--placeholder`. The Blender art is still to come.

## Extras
- `?look=az,alt[,fov]`, `?bench`, `?mag=7`, `?bigmoon` URL parameters.
- The ephemeris worker (`src/workers/ephemeris.ts`) and the stale-result guard (`render/bodies.ts`) are scaffolded for Phase 2.
