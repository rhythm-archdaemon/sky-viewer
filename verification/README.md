# Verification log

Tolerance: about 1° for stars (README). Automated reference: astronomy-engine's independent `Horizon()` pipeline (`tests/astro-math/alignment.test.ts`).

## Automated (runs in `npm test`)

| Locations / epochs | Objects | Result |
|---|---|---|
| Kathmandu 2026, London 2000, Sydney 2035, Reykjavík 1900, Quito 2100 | Sirius, Vega, Polaris, Canopus, Betelgeuse, Moon (topocentric) | All within 0.05° |
| Same | Polaris altitude vs latitude | Within 1° (1.3° in 1900, because of precession) |
| 2025-03-14 full Moon, 2025-03-29 new Moon, 2025-04-05 first quarter | Phase and bright limb | > 99% lit, < 1% lit, PA in the western half |

## Manual

| Date | Location | UTC | Check | Result |
|---|---|---|---|---|
| 2026-12-17 | Kathmandu | 16:15 (22:00 local) | Orion in the ESE, belt clearly visible | ✅ Matches expectation |
| 2026-12-17 | Kathmandu | ~09:58 | Moon at about az 122°, alt 47°, half lit, lit side toward the Sun (SW) | ✅ |
| — | 3+ locations | — | Stellarium side-by-side | ⏳ To do |
| — | 3+ dates | — | Moon vs USNO / JPL Horizons | ⏳ To do |
