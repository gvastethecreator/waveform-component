# GitHub Pages deployment

Signal Workbench is published as the repository's GitHub Pages site.

The `Deploy GitHub Pages` workflow verifies the library, packed external consumer, unit tests, and Chromium flows before building the playground with the `/waveform-component/` base path. It uploads `dist-playground` through GitHub's Pages artifact flow.

## Local production check

```sh
pnpm install --frozen-lockfile
pnpm run build:pages
pnpm exec vite preview --outDir dist-playground --host 127.0.0.1 --base=/waveform-component/
```

Open `http://127.0.0.1:4173/waveform-component/`.

The site has no backend or required secrets. Microphone permission is requested only after the user selects **Connect microphone**. Recorded audio remains local to the browser.
