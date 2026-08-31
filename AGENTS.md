# Agent Guide — Waveform Component

Reusable React 19 waveform package plus a Vite 8 Signal Workbench playground. Pure frontend. No backend, credentials, telemetry, or remote audio.

Stack: **pnpm@12.0.0**, **Node.js 24.15.0**, Vite 8, React 19. Do not swap the package manager, Vite, or React.

`.scratch/` is local operator storage. It is gitignored. Public clones do not include it. Keep the PRD, issues, plans, and evidence on disk. Do not track them.

## Source of truth

- Product and behavior: `.scratch/waveform-component/PRD.md` when present locally.
- Work frontier: `.scratch/waveform-component/issues/` in dependency order when present locally. Finished tickets with unique notes live under `.scratch/archive/`.
- Public architecture: `docs/architecture.md`.
- Durable execution record: `.scratch/planning/` when present locally.
- Code map: `docs/codemap/codemap.md`.
- Repo-native gate: `pnpm run verify:tracer`.

## Boundaries

- OBS plugins under ignored `.scratch/references/` are behavior and control research only. Never copy GPL source or shaders.
- The playground must consume public exports from `waveform-component`. Package modules must not import playground code.
- Avoid browser globals at module scope so package import remains SSR-safe.
- Keep analysis and geometry pure. Source ownership and cleanup must be explicit.
- Preserve focused verification per issue. Run the full batch only at major checkpoints.
- Documented logs land in `logs/`.
- CI and `engines.pnpm` pin pnpm 12. Do not add `packageManager` until pnpm 12.0.0 can freeze `packageManagerDependencies` (https://github.com/pnpm/pnpm/issues/14124).
- `test:consumer` must pass `--ignore-workspace`, `--lockfile-dir fixtures/external-consumer`, and `--config.node-linker=hoisted`. Isolated pnpm 12 layouts omit the top-level package links TypeScript needs.
