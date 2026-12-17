# 10 · Open items (as of 2026-12-17)

## Needs the team / owner

| # | Item | Why it matters |
|---|---|---|
| 1 | Approve the force-push that fixes the author of commit `2b7f126` | Commit history shows the wrong email |
| 2 | Rotate the ElevenLabs key and remove it from Notion; add the new key to `.env` | Exposed secret |
| 3 | Provide the MongoDB **Atlas** URI (`.env`) and allow the dev IP | Server can't run without it |
| 4 | Choose target hardware and browsers for the 60 FPS goal | Notion decision log, open |
| 5 | Choose the magnitude cutoff (6.5 default vs 7.0) | Notion decision log, open |
| 6 | Choose the supported time range (tests cover 1900–2100) | Notion decision log, open |
| 7 | Deliver the Blender horizon render (column 0 = North, horizon row documented, transparent sky) | Replaces the placeholder |
| 8 | Approve downloading the NASA CGI Moon Kit texture (licence check) | Moon surface detail |
| 9 | Install Zed, Git LFS and (optionally) a local MongoDB | Tooling |

## Engineering work remaining in Phase 1
- Manual alignment check against Stellarium at 3+ locations/times, logged in `verification/`.
- Moon check against USNO / JPL Horizons at several dates.
- Benchmark on the agreed hardware; a Windows / Chrome run.
- Moon albedo texture and orientation from the parallactic angle (needs item 8).
- Optional: KTX2 textures once `toktx` is available.

## Next phase (Phase 2 per README)
- Wire the ephemeris worker (batching for scrubbing; rise/set/phase events).
- Caching: textures, preferences, last location.
- Lazy-loaded magnitude tiers.
- Recorded 60 FPS benchmark.
- Code-splitting to bring the 187 KB gzip bundle down.
