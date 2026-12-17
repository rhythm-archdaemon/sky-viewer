# 07 · Verification and benchmarks

## Automated: 62 tests, 8 files, all passing

| Suite | Checks |
|---|---|
| `astro-math/sidereal` | Meeus example 12.a GMST; east-longitude LST |
| `astro-math/coordinates` | Polaris ≈ latitude at 4 latitudes; meridian case; Three.js axes; sky matrix = per-star transform |
| `astro-math/alignment` | **Our pipeline vs astronomy-engine `Horizon()`** for Sirius, Vega, Polaris, Canopus, Betelgeuse and the Moon at Kathmandu 2026, London 2000, Sydney 2035, Reykjavík 1900, Quito 2100: **all within 0.05°**; Moon size 0.48°–0.58°; full, new and first-quarter phase checks |
| `time` | +05:45, US DST, paused clock, delta clamp |
| `catalog/format`, `built-catalog`, `star-style` | Binary round trip; built tiers decode, sorted, in range; Sirius brightest; colour sanity |
| `server/locations` | Health, listing, search, validation (in-memory MongoDB) |

## Manual browser checks (Claude desktop browser pane)
- Orientation: dragging moves N → E in the correct order.
- 2026-12-17 22:00 Kathmandu: **Orion** (belt, Betelgeuse, Rigel) appears in the ESE as expected.
- 2026-12-17 ~15:43 local: the **first-quarter Moon** sits at the expected position (az ~122°, alt ~47°), half lit, lit limb toward the Sun.
- Time-lapse at 1 d/s for 4 s: smooth, no console errors.

## Benchmark

| Hardware / browser | Stars | Canvas | avg / p95 frame | FPS |
|---|---|---|---|---|
| Apple M5, ANGLE Metal (Chromium pane) | 15,598 | 1850×1964 @ DPR 2 | 16.66 / 17.7 ms | **60** (vsync cap) |

Bundle: about 187 KB gzip JS. Catalog: 209 / 366 KB, cached after the first load.

## Not yet verified
- Side-by-side comparison with Stellarium (README asks for 3+ locations/times).
- Moon against USNO / JPL Horizons.
- 60 FPS on the agreed target hardware (not chosen yet) and on Windows browsers.
