# 0002 · Phase 1 implementation choices

- **Status:** accepted, 2026-12-17
- **Precession and nutation:** included through `astronomy-engine`'s `Rotation_EQJ_EQD`, composed with our sky matrix. Without it, time travel drifts about 1.4° per century.
- **Proper motion:** applied in the vertex shader from an epoch uniform (README core principle). Positions never change on the CPU.
- **Moon:** computed on the main thread (README allows this in Phase 1). Phase and terminator come from a real directional light in the celestial frame, not a drawn mask.
- **Star colour:** B−V → temperature (Ballesteros) → blackbody RGB, desaturated 45% for a calm look.
- **Catalog tiers:** 6.5 (default) and 7.0 from one build. `?mag=7` switches tier until the cutoff decision is made.
- **Horizon art:** WebP baseline from `sharp`. KTX2 deferred until `toktx` is available and GPU memory is measured.
- **API is opt-in:** the client calls the server only when `VITE_API_BASE` is set, so there are no 502s or waits when no server is running.
- **HYG version:** v4.1 from the official GitHub archive (the Codeberg v4.2 path returned 404). Same licence, so it can be swapped for v4.2 later.
