# 05 · Zed IDE setup

Open `Sky-Viewer/sky-viewer/` in Zed. The project settings are versioned in `.zed/`.

| File | Contents |
|---|---|
| `.zed/settings.json` | 2-space tabs; format on save with the project's Prettier; ESLint fix-all on format; `vtsls` language server using the workspace TypeScript; `node_modules`/`dist` excluded from scans |
| `.zed/tasks.json` | `task: spawn` entries: dev web, dev server, test, test watch, check, db seed, catalog build |

Zed is **not installed** on this Mac yet (it was not on the PATH during the session).
