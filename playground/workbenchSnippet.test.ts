import { describe, expect, it } from "vitest";
import {
  DEFAULT_EQUALIZER_GRID_CONFIG,
  DEFAULT_LIQUID_BLOBS_CONFIG,
  DEFAULT_NEON_LINES_CONFIG,
  DEFAULT_PULSE_RING_CONFIG,
  DEFAULT_RADIAL_SPIKES_CONFIG,
  DEFAULT_ROUNDED_WOBBLE_BARS_CONFIG,
  DEFAULT_SPECTRUM_BARS_VFX_CONFIG,
  DEFAULT_STARFIELD_BURST_CONFIG,
  DEFAULT_TUNNEL_WAVES_CONFIG,
  DEFAULT_VORTEX_RINGS_CONFIG,
  DEFAULT_WAVEFORM_RIBBON_CONFIG,
  VFX_EFFECT_IDS,
} from "waveform-component";
import {
  serializeVfxSnippet,
  VFX_SNIPPET_BUILDERS,
  type VfxSnippetState,
} from "./workbenchSnippet";

function snippetState(
  patch: Partial<VfxSnippetState["configs"]> = {},
  bandScale = "log",
): VfxSnippetState {
  return {
    bandScale,
    configs: {
      "equalizer-grid": DEFAULT_EQUALIZER_GRID_CONFIG,
      "liquid-blobs": DEFAULT_LIQUID_BLOBS_CONFIG,
      "neon-lines": DEFAULT_NEON_LINES_CONFIG,
      "pulse-ring": DEFAULT_PULSE_RING_CONFIG,
      "radial-spikes": DEFAULT_RADIAL_SPIKES_CONFIG,
      "rounded-wobble-bars": DEFAULT_ROUNDED_WOBBLE_BARS_CONFIG,
      "spectrum-bars": DEFAULT_SPECTRUM_BARS_VFX_CONFIG,
      "starfield-burst": DEFAULT_STARFIELD_BURST_CONFIG,
      "tunnel-waves": DEFAULT_TUNNEL_WAVES_CONFIG,
      "vortex-rings": DEFAULT_VORTEX_RINGS_CONFIG,
      "waveform-ribbon": DEFAULT_WAVEFORM_RIBBON_CONFIG,
      ...patch,
    },
  };
}

describe("VFX snippet registry", () => {
  it("registers one builder for every catalog effect id", () => {
    expect(Object.keys(VFX_SNIPPET_BUILDERS).sort()).toEqual([...VFX_EFFECT_IDS].sort());
    for (const id of VFX_EFFECT_IDS) {
      expect(typeof VFX_SNIPPET_BUILDERS[id]).toBe("function");
    }
  });

  it("serializes Pulse Ring from registry state", () => {
    const snippet = serializeVfxSnippet(
      "pulse-ring",
      snippetState({
        "pulse-ring": {
          ...DEFAULT_PULSE_RING_CONFIG,
          quality: "high",
          thickness: 0.12,
        },
      }),
    );
    expect(snippet).toContain("<PulseRing");
    expect(snippet).toContain('quality: "high"');
    expect(snippet).toContain("thickness: 0.120");
    expect(snippet).toContain('frequencyScale: "log"');
  });

  it("looks up Waveform Ribbon from the same registry", () => {
    const snippet = serializeVfxSnippet(
      "waveform-ribbon",
      snippetState({
        "waveform-ribbon": {
          ...DEFAULT_WAVEFORM_RIBBON_CONFIG,
          reflectionStrength: 0.5,
        },
      }),
    );
    expect(snippet).toContain("<WaveformRibbon");
    expect(snippet).toContain("reflectionStrength: 0.50");
  });
});
