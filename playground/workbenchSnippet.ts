import {
  isVfxEffectId,
  VFX_EFFECT_IDS,
  type EqualizerGridConfig,
  type LiquidBlobsConfig,
  type NeonLinesConfig,
  type RadialSpikesConfig,
  type RoundedWobbleBarsConfig,
  type SpectrumBarsVfxConfig,
  type StarfieldBurstConfig,
  type TunnelWavesConfig,
  type VfxEffectId,
  type VortexRingsConfig,
  type WaveformRibbonConfig,
} from "waveform-component";

export function workbenchIsVfxMode(mode: string): mode is VfxEffectId {
  return isVfxEffectId(mode);
}

export interface PulseRingSnippetConfig {
  readonly backgroundColor: string;
  readonly bandReactivity: number;
  readonly glowStrength: number;
  readonly motion: string;
  readonly primaryColor: string;
  readonly quality: string;
  readonly rotationSpeed: number;
  readonly secondaryColor: string;
  readonly sweepColor: string;
  readonly tertiaryColor: string;
  readonly thickness: number;
}

export interface VfxSnippetConfigs {
  readonly "equalizer-grid": EqualizerGridConfig;
  readonly "liquid-blobs": LiquidBlobsConfig;
  readonly "neon-lines": NeonLinesConfig;
  readonly "pulse-ring": PulseRingSnippetConfig;
  readonly "radial-spikes": RadialSpikesConfig;
  readonly "rounded-wobble-bars": RoundedWobbleBarsConfig;
  readonly "spectrum-bars": SpectrumBarsVfxConfig;
  readonly "starfield-burst": StarfieldBurstConfig;
  readonly "tunnel-waves": TunnelWavesConfig;
  readonly "vortex-rings": VortexRingsConfig;
  readonly "waveform-ribbon": WaveformRibbonConfig;
}

export interface VfxSnippetState {
  readonly bandScale: string;
  readonly configs: VfxSnippetConfigs;
}

type VfxSnippetBuilder = (state: VfxSnippetState) => string;

function vfxPreamble(bandScale: string): string {
  return `const bands = createBandEnergyFrameFromSpectrum(spectrum, { bandCount: 8, frequencyScale: "${bandScale}" });`;
}

function wrapVfxSnippet(bandScale: string, body: string): string {
  return `${vfxPreamble(bandScale)}\n\n${body}`;
}

export const VFX_SNIPPET_BUILDERS: Record<VfxEffectId, VfxSnippetBuilder> = {
  "equalizer-grid": ({ bandScale, configs }) => {
    const config = configs["equalizer-grid"];
    return wrapVfxSnippet(
      bandScale,
      `<EqualizerGrid
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "equalizer-grid",
    backgroundColor: "${config.backgroundColor}",
    gridColumns: ${config.gridColumns},
    gridRows: ${config.gridRows},
    cellGap: ${config.cellGap.toFixed(2)},
    cellReactivity: ${config.cellReactivity.toFixed(2)},
    randomSpeed: ${config.randomSpeed.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    gradientColor1: "${config.gradientColor1}",
    gradientColor2: "${config.gradientColor2}",
    gradientColor3: "${config.gradientColor3}",
    gradientColor4: "${config.gradientColor4}"
  }}
/>`,
    );
  },
  "liquid-blobs": ({ bandScale, configs }) => {
    const config = configs["liquid-blobs"];
    return wrapVfxSnippet(
      bandScale,
      `<LiquidBlobs
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "liquid-blobs",
    backgroundColor: "${config.backgroundColor}",
    blobCount: ${config.blobCount},
    blobSize: ${config.blobSize.toFixed(2)},
    driftSpeed: ${config.driftSpeed.toFixed(2)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    threshold: ${config.threshold.toFixed(2)},
    lowFrequencyReactivity: ${config.lowFrequencyReactivity.toFixed(2)},
    seed: ${config.seed},
    motion: "${config.motion}",
    quality: "${config.quality}",
    baseColor: "${config.baseColor}",
    blobColor: "${config.blobColor}",
    peakFlashColor: "${config.peakFlashColor}"
  }}
/>`,
    );
  },
  "neon-lines": ({ bandScale, configs }) => {
    const config = configs["neon-lines"];
    return wrapVfxSnippet(
      bandScale,
      `<NeonLines
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "neon-lines",
    backgroundColor: "${config.backgroundColor}",
    lineCount: ${config.lineCount},
    waveHeight: ${config.waveHeight.toFixed(2)},
    flowSpeed: ${config.flowSpeed.toFixed(2)},
    lineThickness: ${config.lineThickness.toFixed(3)},
    glowSize: ${config.glowSize.toFixed(2)},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    leftColor: "${config.leftColor}",
    rightColor: "${config.rightColor}",
    burstColor: "${config.burstColor}"
  }}
/>`,
    );
  },
  "pulse-ring": ({ bandScale, configs }) => {
    const config = configs["pulse-ring"];
    return wrapVfxSnippet(
      bandScale,
      `<PulseRing
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "pulse-ring",
    backgroundColor: "${config.backgroundColor}",
    thickness: ${config.thickness.toFixed(3)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    rotationSpeed: ${config.rotationSpeed.toFixed(2)},
    bandReactivity: ${config.bandReactivity.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    primaryColor: "${config.primaryColor}",
    secondaryColor: "${config.secondaryColor}",
    tertiaryColor: "${config.tertiaryColor}",
    sweepColor: "${config.sweepColor}"
  }}
/>`,
    );
  },
  "radial-spikes": ({ bandScale, configs }) => {
    const config = configs["radial-spikes"];
    return wrapVfxSnippet(
      bandScale,
      `<RadialSpikes
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "radial-spikes",
    backgroundColor: "${config.backgroundColor}",
    spikeCount: ${config.spikeCount},
    baseRadius: ${config.baseRadius.toFixed(2)},
    spikeHeight: ${config.spikeHeight.toFixed(2)},
    spikeWidth: ${config.spikeWidth.toFixed(2)},
    arcDegrees: ${config.arcDegrees},
    rotationDegrees: ${config.rotationDegrees},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    baseColor: "${config.baseColor}",
    tipColor: "${config.tipColor}"
  }}
/>`,
    );
  },
  "rounded-wobble-bars": ({ bandScale, configs }) => {
    const config = configs["rounded-wobble-bars"];
    return wrapVfxSnippet(
      bandScale,
      `<RoundedWobbleBars
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "rounded-wobble-bars",
    backgroundColor: "${config.backgroundColor}",
    barCount: ${config.barCount},
    wobbleIntensity: ${config.wobbleIntensity.toFixed(2)},
    mirrorVertically: ${config.mirrorVertically},
    barGap: ${config.barGap.toFixed(2)},
    glowIntensity: ${config.glowIntensity.toFixed(2)},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    leftColor: "${config.leftColor}",
    rightColor: "${config.rightColor}",
    burstFlashColor: "${config.burstFlashColor}"
  }}
/>`,
    );
  },
  "spectrum-bars": ({ bandScale, configs }) => {
    const config = configs["spectrum-bars"];
    return wrapVfxSnippet(
      bandScale,
      `<SpectrumBars
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "spectrum-bars",
    backgroundColor: "${config.backgroundColor}",
    barCount: ${config.barCount},
    heightReactivity: ${config.heightReactivity.toFixed(2)},
    gapSize: ${config.gapSize.toFixed(2)},
    verticalPosition: ${config.verticalPosition.toFixed(2)},
    randomSpeed: ${config.randomSpeed.toFixed(2)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    gradientColor1: "${config.gradientColor1}",
    gradientColor2: "${config.gradientColor2}",
    gradientColor3: "${config.gradientColor3}",
    gradientColor4: "${config.gradientColor4}"
  }}
/>`,
    );
  },
  "starfield-burst": ({ bandScale, configs }) => {
    const config = configs["starfield-burst"];
    return wrapVfxSnippet(
      bandScale,
      `<StarfieldBurst
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "starfield-burst",
    backgroundColor: "${config.backgroundColor}",
    starCount: ${config.starCount},
    burstSpeed: ${config.burstSpeed.toFixed(2)},
    starSize: ${config.starSize.toFixed(2)},
    trailLength: ${config.trailLength.toFixed(2)},
    transientReactivity: ${config.transientReactivity.toFixed(2)},
    seed: ${config.seed},
    motion: "${config.motion}",
    quality: "${config.quality}",
    coreColor: "${config.coreColor}",
    edgeColor: "${config.edgeColor}",
    trebleFlashColor: "${config.trebleFlashColor}"
  }}
/>`,
    );
  },
  "tunnel-waves": ({ bandScale, configs }) => {
    const config = configs["tunnel-waves"];
    return wrapVfxSnippet(
      bandScale,
      `<TunnelWaves
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "tunnel-waves",
    backgroundColor: "${config.backgroundColor}",
    ringDensity: ${config.ringDensity},
    tunnelSpeed: ${config.tunnelSpeed.toFixed(2)},
    tunnelDepth: ${config.tunnelDepth.toFixed(2)},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    centerColor: "${config.centerColor}",
    midColor: "${config.midColor}",
    outerColor: "${config.outerColor}"
  }}
/>`,
    );
  },
  "vortex-rings": ({ bandScale, configs }) => {
    const config = configs["vortex-rings"];
    return wrapVfxSnippet(
      bandScale,
      `<VortexRings
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "vortex-rings",
    backgroundColor: "${config.backgroundColor}",
    twistAmount: ${config.twistAmount.toFixed(2)},
    spinSpeed: ${config.spinSpeed.toFixed(2)},
    ringDensity: ${config.ringDensity},
    vortexRadius: ${config.vortexRadius.toFixed(2)},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    primaryColor: "${config.primaryColor}",
    secondaryColor: "${config.secondaryColor}",
    accentColor: "${config.accentColor}"
  }}
/>`,
    );
  },
  "waveform-ribbon": ({ bandScale, configs }) => {
    const config = configs["waveform-ribbon"];
    return wrapVfxSnippet(
      bandScale,
      `<WaveformRibbon
  data={bands}
  config={{
    renderer: "webgl2",
    mode: "waveform-ribbon",
    backgroundColor: "${config.backgroundColor}",
    waveHeight: ${config.waveHeight.toFixed(2)},
    flowSpeed: ${config.flowSpeed.toFixed(2)},
    ribbonThickness: ${config.ribbonThickness.toFixed(3)},
    glowStrength: ${config.glowStrength.toFixed(2)},
    reflectionStrength: ${config.reflectionStrength.toFixed(2)},
    energyReactivity: ${config.energyReactivity.toFixed(2)},
    motion: "${config.motion}",
    quality: "${config.quality}",
    leftColor: "${config.leftColor}",
    rightColor: "${config.rightColor}",
    peakFlashColor: "${config.peakFlashColor}"
  }}
/>`,
    );
  },
};

for (const id of VFX_EFFECT_IDS) {
  if (typeof VFX_SNIPPET_BUILDERS[id] !== "function") {
    throw new Error(`No snippet builder is registered for ${id}.`);
  }
}

export function serializeVfxSnippet(mode: VfxEffectId, state: VfxSnippetState): string {
  const builder = VFX_SNIPPET_BUILDERS[mode];
  if (!builder) throw new Error(`No snippet is registered for ${mode}.`);
  return builder(state);
}
