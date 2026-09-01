# Code map · waveform-component

generated: 2026-08-31T20:20:18Z
commit: 90ded6934efa
scope: .

counts: 20 nodes · 66 edges · 0 flows · 0 unknown

## Modules

- `external-dependencies` · `fixtures/external-consumer/src/app.tsx` · external · External
  callers: fixtures (imports), other-modules (imports), playground (imports), src (imports), src-analysis (imports), src-capabilities (imports), src-color (imports), src-core (imports), src-live (imports), src-overlays (imports), src-react (imports), src-recorded (imports), src-renderers (imports), src-session (imports), src-vfx (imports), vite-config (imports), vite-lib-config (imports)
  callees: (none)
  tests: (none)
  entry: fixtures/external-consumer/src/app.tsx:waveform-component

- `fixtures` · `fixtures` · module · Fixtures
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: fixtures/external-consumer/src/app.tsx:ExternalConsumerExample

- `other-modules` · `playwright.config.ts` · module · Other Modules
  callers: repository (calls)
  callees: external-dependencies (imports)
  tests: (none)
  entry: playwright.config.ts:port

- `playground` · `playground` · module · Playground
  callers: (none)
  callees: external-dependencies (imports)
  tests: playground/App.test.tsx, playground/workbenchSnippet.test.ts
  entry: playground/App.tsx:useSpectrumPresentation

- `repository` · `package.json` · module · Repository
  callers: (none)
  callees: other-modules (calls), vite-lib-config (calls)
  tests: (none)
  entry: package.json:{

- `src` · `src` · module · Src
  callers: src-analysis (imports), src-capabilities (imports), src-color (imports), src-core (imports), src-live (imports), src-overlays (imports), src-react (imports), src-recorded (imports), src-renderers (imports), src-session (imports), src-vfx (imports)
  callees: external-dependencies (imports), src-analysis (imports), src-capabilities (imports), src-color (imports), src-core (imports), src-live (imports), src-overlays (imports), src-react (imports), src-recorded (imports), src-renderers (imports), src-session (imports), src-vfx (imports)
  tests: src/analysis/channels.test.ts, src/config.test.ts, src/core/staticFrame.test.ts, src/core/waveformGeometry.test.ts, src/live/MicrophoneSource.test.ts
  entry: src/index.ts:export {

- `src-analysis` · `src/analysis` · module · Src
  callers: src (imports), src-core (imports), src-entries (imports), src-react (imports), src-renderers (imports), src-vfx (imports)
  callees: external-dependencies (imports), src (imports), src-core (imports)
  tests: src/analysis/bands.test.ts, src/analysis/channels.test.ts, src/analysis/meter.test.ts, src/analysis/meterDynamics.test.ts, src/analysis/spectrum.test.ts
  entry: src/analysis/bands.ts:createBandEnergyFrameFromSpectrum

- `src-capabilities` · `src/capabilities` · module · Src
  callers: src (imports)
  callees: external-dependencies (imports), src (imports)
  tests: src/capabilities/meterControls.test.ts, src/capabilities/spectrumControls.test.ts
  entry: src/capabilities/meterControls.ts:getMeterControlAvailability

- `src-color` · `src/color` · module · Src
  callers: src (imports), src-renderers (imports)
  callees: external-dependencies (imports), src (imports)
  tests: src/color/spectrumColor.test.ts
  entry: src/color/spectrumColor.ts:spectrumRangeRole

- `src-core` · `src/core` · service · Src
  callers: src (imports), src-analysis (imports), src-live (imports), src-react (imports), src-recorded (imports), src-renderers (imports), src-session (imports)
  callees: external-dependencies (imports), src (imports), src-analysis (imports)
  tests: src/analysis/channels.test.ts, src/core/meterGeometry.test.ts, src/core/spectrumGeometry.test.ts, src/core/staticFrame.test.ts, src/core/waveformGeometry.test.ts
  entry: src/core/meterGeometry.ts:buildMeterRects

- `src-entries` · `src/entries` · module · Src
  callers: (none)
  callees: src-analysis (imports), src-react (imports), src-renderers (imports), src-session (imports), src-vfx (imports)
  tests: (none)
  entry: src/entries/analysis.ts:export {

- `src-live` · `src/live` · module · Src
  callers: src (imports), src-react (imports)
  callees: external-dependencies (imports), src (imports), src-core (imports), src-session (imports)
  tests: src/live/MicrophoneSource.test.ts
  entry: src/live/MicrophoneSource.ts:createMicrophoneSource

- `src-overlays` · `src/overlays` · module · Src
  callers: src (imports), src-react (imports)
  callees: external-dependencies (imports), src (imports)
  tests: src/overlays/coordinates.test.ts
  entry: src/overlays/coordinates.ts:normalizedValueFromPoint

- `src-react` · `src/react` · module · Src
  callers: src (imports), src-entries (imports)
  callees: external-dependencies (imports), src (imports), src-analysis (imports), src-core (imports), src-live (imports), src-overlays (imports), src-recorded (imports), src-renderers (imports), src-session (imports), src-vfx (imports)
  tests: src/react/DomRenderer.test.tsx, src/react/Envelope.test.tsx, src/react/Meter.test.tsx, src/react/NeonGrid.test.tsx, src/react/OrganicParticle.test.tsx
  entry: src/react/BandVfxSurface.tsx:BandVfxSurface

- `src-recorded` · `src/recorded` · module · Src
  callers: src (imports), src-react (imports)
  callees: external-dependencies (imports), src (imports), src-core (imports), src-session (imports)
  tests: src/react/RecordedWaveformPlayer.test.tsx, src/recorded/RecordedAudioSource.test.ts
  entry: src/recorded/RecordedAudioSource.ts:createRecordedAudioSource

- `src-renderers` · `src/renderers` · module · Src
  callers: src (imports), src-entries (imports), src-react (imports)
  callees: external-dependencies (imports), src (imports), src-analysis (imports), src-color (imports), src-core (imports), src-vfx (imports)
  tests: src/renderers/canvas2d.test.ts, src/renderers/canvasMeter.test.ts, src/renderers/canvasSpectrum.test.ts, src/renderers/capabilities.test.ts, src/renderers/dom.test.ts
  entry: src/renderers/canvas2d.ts:syncCanvasSize

- `src-session` · `src/session` · module · Src
  callers: src (imports), src-entries (imports), src-live (imports), src-react (imports), src-recorded (imports)
  callees: external-dependencies (imports), src (imports), src-core (imports)
  tests: src/live/MicrophoneSource.test.ts, src/react/RecordedWaveformPlayer.test.tsx, src/react/SessionWaveform.test.tsx, src/recorded/RecordedAudioSource.test.ts, src/session/WaveformSession.test.ts
  entry: src/session/WaveformSession.ts:createWaveformSession

- `src-vfx` · `src/vfx` · module · Src
  callers: src (imports), src-entries (imports), src-react (imports), src-renderers (imports)
  callees: external-dependencies (imports), src (imports), src-analysis (imports)
  tests: src/renderers/capabilities.test.ts, src/renderers/webgl2OrganicParticle.test.ts, src/vfx/neonGrid.test.ts, src/vfx/organicParticle.test.ts, src/vfx/pulseRing.test.ts
  entry: src/vfx/controlFactories.ts:vfxNumberControl

- `vite-config` · `vite.config.ts` · module · Vite.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vite.config.ts:import tailwindcss from "@tailwindcss/vite";

- `vite-lib-config` · `vite.lib.config.ts` · module · Vite.Lib.Config
  callers: repository (calls)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vite.lib.config.ts:import react from "@vitejs/plugin-react";

## Edges

- fixtures -> external-dependencies · imports
- other-modules -> external-dependencies · imports
- playground -> external-dependencies · imports
- repository -> other-modules · calls
- repository -> vite-lib-config · calls
- src -> external-dependencies · imports
- src -> src-analysis · imports
- src -> src-capabilities · imports
- src -> src-color · imports
- src -> src-core · imports
- src -> src-live · imports
- src -> src-overlays · imports
- src -> src-react · imports
- src -> src-recorded · imports
- src -> src-renderers · imports
- src -> src-session · imports
- src -> src-vfx · imports
- src-analysis -> external-dependencies · imports
- src-analysis -> src · imports
- src-analysis -> src-core · imports
- src-capabilities -> external-dependencies · imports
- src-capabilities -> src · imports
- src-color -> external-dependencies · imports
- src-color -> src · imports
- src-core -> external-dependencies · imports
- src-core -> src · imports
- src-core -> src-analysis · imports
- src-entries -> src-analysis · imports
- src-entries -> src-react · imports
- src-entries -> src-renderers · imports
- src-entries -> src-session · imports
- src-entries -> src-vfx · imports
- src-live -> external-dependencies · imports
- src-live -> src · imports
- src-live -> src-core · imports
- src-live -> src-session · imports
- src-overlays -> external-dependencies · imports
- src-overlays -> src · imports
- src-react -> external-dependencies · imports
- src-react -> src · imports
- src-react -> src-analysis · imports
- src-react -> src-core · imports
- src-react -> src-live · imports
- src-react -> src-overlays · imports
- src-react -> src-recorded · imports
- src-react -> src-renderers · imports
- src-react -> src-session · imports
- src-react -> src-vfx · imports
- src-recorded -> external-dependencies · imports
- src-recorded -> src · imports
- src-recorded -> src-core · imports
- src-recorded -> src-session · imports
- src-renderers -> external-dependencies · imports
- src-renderers -> src · imports
- src-renderers -> src-analysis · imports
- src-renderers -> src-color · imports
- src-renderers -> src-core · imports
- src-renderers -> src-vfx · imports
- src-session -> external-dependencies · imports
- src-session -> src · imports
- src-session -> src-core · imports
- src-vfx -> external-dependencies · imports
- src-vfx -> src · imports
- src-vfx -> src-analysis · imports
- vite-config -> external-dependencies · imports
- vite-lib-config -> external-dependencies · imports

## Unknown

- none

## Flows

- none
