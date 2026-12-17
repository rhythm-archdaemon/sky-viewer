# Sky Viewer · Documentation (branch `Documentations`)

This branch holds **only documentation**. It is an orphan branch with no code history, so the build repo (`master`) stays lean. Every project document is published here.

Local checkout: `Sky-Viewer/project-docs/` is a git worktree of this branch, next to the code at `Sky-Viewer/sky-viewer/` (branch `master`).

## Structure

| Folder | Contents |
|---|---|
| [`sessions/`](sessions/) | **Step-by-step record of each working session**: what was done, why, how well it went, what is open. Start here |
| [`architecture/`](architecture/) | System design, frames and conventions, data flow, service boundaries (living documents) |
| [`decisions/`](decisions/) | Architecture Decision Records, `NNNN-title.md`, numbered and never rewritten (superseded instead) |
| [`phases/`](phases/) | Status of each roadmap phase against the Notion tasks and exit criteria |
| [`verification/`](verification/) | Accuracy checks against references (Stellarium, USNO, JPL Horizons) |
| [`benchmarks/`](benchmarks/) | FPS, load-time and bundle measurements |
| [`research/`](research/) | Data sources, licences, environment and secrets guidance |

## Session index

| Date | Session | Outcome |
|---|---|---|
| 2026-12-17 | [Phase 0 start: initialization + Phase 1 build](sessions/2026-12-17-phase0-start/00-overview.md) | Project scaffolded; Phase 1 tasks 01–06 done, 07 partly done; pushed as `Initialization : Phase 0 ( start )` |

## Conventions for new documents

- One session = one folder `sessions/YYYY-MM-DD-<slug>/` with numbered files (`00-overview.md` first, `NN-open-items.md` last).
- Living docs (`architecture/`, `phases/`, `verification/`, `benchmarks/`) are updated in place. ADRs are append-only.
- Dates are absolute. Never write secrets into any document.
- Commit messages: `docs: <what>`.
