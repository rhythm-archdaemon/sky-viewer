# 0001 · Initial stack and repo layout

- **Status:** accepted, 2026-12-17
- **Decision:** TypeScript + Vite + Three.js client. `astronomy-engine` for ephemerides. `luxon` for time zones. Optional Fastify + MongoDB service in `server/` inside the same repo. Vitest, ESLint, Prettier. Zed as the IDE.
- **Why MongoDB lives in an optional service:** the README and Notion both require a client-only MVP served from a static host. MongoDB backs the server-side features (presets, sponsors, embeds, telemetry) without becoming a dependency for viewing the sky.
- **Why a custom look controller instead of OrbitControls:** Notion Phase 0 · 01. OrbitControls is built to orbit an object outside the camera. Yaw/pitch with FOV zoom keeps the camera at the centre.
- **Why one package:** a single `package.json` keeps the root simple. Split into npm workspaces if the server grows its own deploy.
