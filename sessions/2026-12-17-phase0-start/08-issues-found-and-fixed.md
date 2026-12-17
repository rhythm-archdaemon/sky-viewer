# 08 · Issues found and fixed during the session

| # | Issue | Cause | Fix |
|---|---|---|---|
| 1 | `tsc -b` failed (TS6307) | Tests and tools import `src/` files outside the node project | Shared pure modules added to `tsconfig.node.json` `include` |
| 2 | Polaris test failed for 1900 | Real astronomy: precession put Polaris about 1.2° from the pole in 1900 | Tolerance depends on the epoch; the precise reference check already passed |
| 3 | Time-zone list blank | Chrome calls the zone `Asia/Katmandu`, not `Asia/Kathmandu` | The current zone is always added to the list |
| 4 | 502 errors in the console | The client called `/api` with no server running | API is opt-in through `VITE_API_BASE` |
| 5 | `THREE.Clock` deprecation warning | three.js deprecated `Clock` | Delta computed from `performance.now()` |
| 6 | Control bar squeezed into columns | `left: 50%` + `translateX(-50%)` limits shrink-to-fit width | Centred with margins + `width: max-content` |
| 7 | Stars too faint | Initial size and alpha mapping too conservative | Larger minimum size, higher base alpha, core + glow falloff |
| 8 | Credits showed a stale source string | Manifest built before the label change | Catalog rebuilt |
| 9 | Catalog tiers overwrote one manifest | One output per run | Build writes all tiers into one manifest |
| 10 | Commit authored with the wrong email | Identity question misread (the Claude account email was used, not the intended one) | Repo identity corrected to niraulasaurav2@gmail.com; commit amended and force-pushed with lease (`2b7f126` → `da7be82`), approved by the user |
