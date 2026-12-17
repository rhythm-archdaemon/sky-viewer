# Phase 1 · Core star sphere MVP (Notion P0, weeks 1–2)

Status as of 2026-12-17. Definition of done: it works, tests and checks pass, docs are updated, limitations are recorded.

| # | Notion task | Status | Evidence | Remaining |
|---|---|---|---|---|
| 01 | Visual foundation and camera | ✅ Done | Yaw/pitch look controller, FOV zoom 5–100°, damping, resize, render-on-demand. N→E orientation checked in the browser | — |
| 02 | Real star catalog | ✅ Done | HYG v4.1 → `stars.m6.5` (8,920 stars, 209 KB) and `stars.m7` (15,598 stars, 366 KB). IndexedDB cache. Tests: decode, sorted, Sirius brightest | Cutoff decision (6.5 is the default) |
| 03 | Align stars to observer and time | ✅ Done (automated) | `celestialMatrix` = sky matrix · precession/nutation. Within 0.05° of astronomy-engine for 5 stars at 5 locations/epochs (1900–2100). Polaris ≈ latitude | Manual Stellarium spot-check |
| 04 | Time controls | ✅ Done | datetime picker, Now, play/pause, ±1 h, speeds 1×…1 d/s, keyboard shortcuts. dt clamp is tested | — |
| 05 | Location and time zones | ✅ Done | Kathmandu fallback, city presets (bundled + API), geolocation with denied/timeout/unavailable messages, manual lat/lon/zone. +05:45 and DST tests | Geolocation not tested in a real browser prompt |
| 06 | Polish basic sky | ✅ Done | Magnitude → size/alpha, B−V → blackbody colour (tested), ground, horizon strip, ring, N/E/S/W | Visual tuning with the team |
| 07 | Verify MVP | 🟡 Partly done | 62 automated tests. 60 FPS on an M5 with mag 7 (see benchmarks). Visual checks of Orion and the first-quarter Moon | Agreed target hardware, Stellarium/USNO comparison, Windows/Chrome run |

README-only Phase 1 items:

| Item | Status | Remaining |
|---|---|---|
| Blender horizon + texture pipeline | 🟡 Pipeline done (sharp → hashed WebP + manifest) with a procedural placeholder | Real Blender render. KTX2 (needs `toktx`) |
| Moon position/phase/size/orientation | ✅ Lit sphere, Sun-direction light, true angular size, topocentric | NASA CGI Moon Kit albedo texture (download + licence check) |

## Open decisions (owner: you)

- Target browsers and hardware for 60 FPS (only measured so far on an Apple M5 / Chromium)
- Magnitude cutoff: 6.5 (default) or 7.0. Both hold 60 FPS on the M5
- Supported time range (tests cover 1900–2100)
