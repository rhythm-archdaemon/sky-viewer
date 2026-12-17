# 01 · Requirements intake

## Sources read

| Source | What it contributed |
|---|---|
| `README.md` (repo; re-pulled mid-session after an update added the Moon and the Blender horizon) | Product goals, MVP definition, core principle (one sky matrix), two frames, folder structure, roadmap, verification targets |
| Notion · **Sky-Viewer** (main page) | Product concept, P0–P4 backlog (tasks 01–20), system overview, risks, decision log, definition of done |
| Notion · **Phase 0** | Detailed breakdown of tasks 01–07: implementation steps, pitfalls, alternatives (look controller, IndexedDB cache, Kathmandu fallback, `date-fns-tz`/`luxon`, custom `ShaderMaterial`, Vitest) |
| Notion · **Sources Lists** | Data sources: HYG, OpenNGC, Astronomy Engine, Swiss Ephemeris/Moira, CelesTrak + satellite.js, IMO, NASA Exoplanet Archive, JPL Horizons |

As instructed, no other Notion pages were read.

## Access history

1. No Notion link was in the README or the message, so I asked for it.
2. The link pointed to a private workspace and the browser showed a sign-in wall.
3. The user connected the Notion connector, after which all three pages were read.

## Constraints captured

- **Database:** MongoDB, later specified as **MongoDB Atlas**.
- **IDE:** Zed.
- **Layout:** the main project folder stays minimal and uncluttered; non-build information lives in a separate folder outside it.
- **Architecture (README):** client-only MVP on a static host; backend optional and later; the worker never touches Three.js; UTC everywhere except the UI.
- **Quality bar:** "a solid build"; tasks are ticked only once verified (Notion definition of done).
