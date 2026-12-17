# 03 · Tooling and quality gate

| Tool | Choice | Config |
|---|---|---|
| Runtime | Node ≥ 22 (`.nvmrc` = 22; machine has 26) | `package.json` `engines` |
| Language | TypeScript, strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` | `tsconfig.base.json`; project references for app (DOM) and node (server, tools, tests) |
| Bundler | Vite (dev server :5173, `/api` proxy to :8787) | `vite.config.ts` |
| Tests | Vitest | `vite.config.ts` `test` block |
| Lint | ESLint flat config + typescript-eslint + architecture rule | `eslint.config.js` |
| Format | Prettier (single quotes, width 100) | `.prettierrc.json` |
| Editor basics | EditorConfig, LF line endings | `.editorconfig`, `.gitattributes` |
| Large files | Git LFS rules for `.blend/.exr/.hdr` | `.gitattributes` (Git LFS not installed yet) |

## Scripts

| Script | Does |
|---|---|
| `npm run dev` / `build` / `preview` | Web app |
| `npm run check` | **Quality gate:** typecheck + lint + format check + tests |
| `npm run server:dev` / `server:start` | Optional API (reads `.env`) |
| `npm run db:seed` | Idempotent MongoDB seed |
| `npm run catalog:build` | HYG CSV → hashed binary tiers |
| `npm run textures:build [-- --placeholder]` | Horizon images → hashed WebP + manifest |

## Dependencies

Runtime: `three`, `astronomy-engine`, `luxon`, `fastify`, `@fastify/cors`, `mongodb`, `zod`.
Dev: `typescript`, `vite`, `vitest`, `tsx`, `eslint` (+ plugins), `prettier`, `mongodb-memory-server`, `sharp`, type packages.
