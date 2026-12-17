# Benchmarks

Method: open `/?bench&mag=<tier>&look=180,40`, wait 10 s, then run `window.__svBench()` in the console (last 600 frames).

| Date | Commit | Hardware / browser | Stars | Canvas (px, DPR) | avg / p95 ms | FPS | Notes |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | uncommitted | Apple M5, ANGLE Metal (Claude desktop Chromium pane) | 15,598 (mag ≤ 7) | 1850×1964, DPR 2 | 16.66 / 17.7 | 60 (vsync cap) | Dev build, includes Moon + horizon strip |

Bundle: about 187 KB gzip JS (mostly three.js + astronomy-engine). Catalog: 209 KB (6.5) / 366 KB (7.0), cached in IndexedDB after the first load.
