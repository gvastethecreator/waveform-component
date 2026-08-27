# Contributing

Thanks for helping improve Waveform Component.

## Before you start

- Search existing issues before opening a new one.
- Keep changes focused on the public frame, source, renderer, React, or Signal Workbench contracts.
- Preserve the headless boundary: importing the package must not access browser globals, audio devices, or media permissions.
- Keep renderer differences explicit. Unsupported modes must remain visible and recoverable.

## Local workflow

Use Node.js 24.15.0 and pnpm 11.21.0.

```sh
pnpm install --frozen-lockfile
pnpm run verify:tracer
pnpm run test:e2e
pnpm run build:pages
```

Add the smallest test that proves changed public behavior. For renderer or visual changes, test the affected renderer, reduced motion, and a narrow viewport when relevant.

## Pull requests

Describe the user-visible or public API change, the affected renderers and sources, and the exact verification you ran. Include screenshots for visual changes.
