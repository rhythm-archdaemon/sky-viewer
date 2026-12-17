# Architecture overview (initialized 2026-12-17)

## Layout on disk

```
Sky-Viewer/
├─ sky-viewer/      # git repo: build only (github.com/rhythm-archdaemon/sky-viewer)
├─ project-docs/    # git worktree of the orphan branch "Documentations" (docs only)
└─ .claude/         # local tooling config (preview launcher), not in the repo
```

## Runtime

1. **Client (MVP, static).** Vite + TypeScript + Three.js. The camera is fixed at the origin and there are two frames:
   - *Celestial* group: its `matrix` is set from `skyMatrix(lat, LST)`. Stars are never recomputed.
   - *Observer* group: horizon, cardinals. Fixed.
2. **Ephemeris worker.** `astronomy-engine`, topocentric J2000 RA/Dec as a `Float32Array` (transferable). Each request carries an `id`, and `createBodyStateBuffer` drops stale results.
3. **Local cache.** IndexedDB key/value (`src/cache/idb.ts`).
4. **Optional service.** Fastify + MongoDB under `server/`. The client calls it only through `src/api/`, with a 2 s timeout and a bundled fallback.

## MongoDB

- DB `sky_viewer`. Collections are declared in `server/src/db.ts` (typed, plus `ensureIndexes`).
- `locations`: city presets. Indexes: unique `slug`, `2dsphere` on `geo`, text on `name`.
- Seeding is idempotent (`npm run db:seed`, upsert by slug).
- Tests use `mongodb-memory-server`, so no database is needed in CI.
- Planned collections (Phase 4/5, only if needed): `sponsors`, `embeds`, aggregate `telemetry` (no precise location; consent first).

## Conventions (enforced)

- `src/astro-math/conventions.ts` defines units and axes. Tests check N = −Z, E = +X, zenith = +Y.
- ESLint blocks `three`, render and UI imports inside `src/astro-math` and `src/workers`.
- UTC everywhere. `luxon` converts at the UI edge (tested for +05:45 and US DST).

## Quality gate

`npm run check` = `tsc -b` (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) + ESLint + Prettier + Vitest.
