# Agent guide

Reusable React 19 waveform package plus a Vite 8 Signal Workbench playground. Frontend only. No backend, credentials, telemetry, or remote audio.

Required runtime is Node 24.15.0. Do not swap the package manager, Vite, or React.

## Boundaries

- Never copy GPL source or shaders from local OBS plugin references.
- The playground must consume public exports. Package modules must not import playground code.
- Avoid browser globals at module scope so package import remains SSR-safe.
- Keep analysis and geometry pure. Source ownership and cleanup must be explicit.
- Keep the current package manager pin. Do not add a package manager field in package.json.
- Consumer tests need ignore-workspace, lockfile-dir fixtures/external-consumer, and hoisted node-linker.

## Verification

- Run the tracer verification script before merging.
- Documented logs land in the logs directory.
