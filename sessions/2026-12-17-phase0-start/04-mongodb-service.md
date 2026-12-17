# 04 · MongoDB service (Atlas)

## Position in the architecture

The README and Notion both require a **client-only MVP**. MongoDB therefore backs an **optional** service (`server/`) for server-side features (city presets now; sponsors, embeds and aggregate telemetry later). The browser calls it only when `VITE_API_BASE` is set, with a 2 s timeout and bundled fallback data, so the sky never waits on the database.

## Implementation

| File | Purpose |
|---|---|
| `server/src/config.ts` | `zod`-validated env: `MONGODB_URI`, `MONGODB_DB`, `PORT`, `CORS_ORIGIN` |
| `server/src/db.ts` | Typed collections + `ensureIndexes()` (single place for schema) |
| `server/src/app.ts` | `buildApp(db)` (Fastify, CORS, `/api` prefix), testable without listening |
| `server/src/routes/health.ts` | `GET /api/health` pings MongoDB |
| `server/src/routes/locations.ts` | `GET /api/v1/locations?q=&limit=` with validation |
| `server/src/seed.ts` | Idempotent upsert by `slug` from `src/state/cities.ts` |

## Collections

| Collection | Fields | Indexes |
|---|---|---|
| `locations` | slug, name, latDeg, lonDeg, elevationM, timeZone, geo (GeoJSON point) | unique `slug`, `2dsphere` on `geo`, text on `name` |

## Atlas setup (to do by the team)

1. Put the `mongodb+srv://…` URI in `sky-viewer/.env` as `MONGODB_URI`.
2. Atlas → Network Access: allow the dev IP. Use a least-privilege DB user on `sky_viewer`.
3. `npm run db:seed`, then `npm run server:dev`, then check `GET http://127.0.0.1:8787/api/health`.
4. Optionally set `VITE_API_BASE=/api` so the browser uses it.

## Tests

`tests/server/locations.test.ts` runs against **mongodb-memory-server** (health, listing without internal fields, text search, input validation). No Atlas connection is needed for `npm test`.
