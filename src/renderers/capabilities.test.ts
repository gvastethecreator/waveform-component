import { describe, expect, it } from "vitest";
import { VFX_EFFECT_IDS } from "../vfx/schema";
import {
  CANVAS2D_RENDERER_CAPABILITIES,
  BUILTIN_RENDERER_CATALOG,
  CORE_RENDERER_CATALOG,
  DOM_RENDERER_CAPABILITIES,
  SVG_RENDERER_CAPABILITIES,
  WEBGL2_RENDERER_CAPABILITIES,
  getRendererSupport,
  getVfxControlAvailability,
} from "./capabilities";

describe("renderer capabilities", () => {
  it("publishes immutable Canvas, SVG, and DOM/CSS contracts with distinct budgets", () => {
    expect(CORE_RENDERER_CATALOG.canvas2d).toBe(CANVAS2D_RENDERER_CAPABILITIES);
    expect(CORE_RENDERER_CATALOG.svg).toBe(SVG_RENDERER_CAPABILITIES);
    expect(CORE_RENDERER_CATALOG.dom).toBe(DOM_RENDERER_CAPABILITIES);
    expect(SVG_RENDERER_CAPABILITIES.modes).toEqual([
      "waveform",
      "envelope",
      "spectrum",
      "meter",
      "stepped-meter",
    ]);
    expect(SVG_RENDERER_CAPABILITIES.semanticOverlays).toBe("shared-dom");
    expect(SVG_RENDERER_CAPABILITIES.supportsDenseRealtime).toBe(false);
    expect(SVG_RENDERER_CAPABILITIES.limits.maximumNodes).toBeGreaterThan(0);
    expect(Object.isFrozen(SVG_RENDERER_CAPABILITIES.limits)).toBe(true);
    expect(DOM_RENDERER_CAPABILITIES.modes).toEqual(["spectrum", "meter", "stepped-meter"]);
    expect(DOM_RENDERER_CAPABILITIES.layouts).toEqual(["rectangular"]);
    expect(DOM_RENDERER_CAPABILITIES.spectrumGeometries).toEqual(["bars"]);
    expect(DOM_RENDERER_CAPABILITIES.limits.maximumNodes).toBe(1024);
    expect(BUILTIN_RENDERER_CATALOG.webgl2).toBe(WEBGL2_RENDERER_CAPABILITIES);
    expect(WEBGL2_RENDERER_CAPABILITIES.modes).toEqual([
      "pulse-ring",
      "neon-lines",
      "equalizer-grid",
      "liquid-blobs",
      "waveform-ribbon",
      "rounded-wobble-bars",
      "spectrum-bars",
      "starfield-burst",
      "radial-spikes",
      "tunnel-waves",
      "vortex-rings",
    ]);
    expect(WEBGL2_RENDERER_CAPABILITIES.layouts).toEqual(["radial", "rectangular"]);
    expect(WEBGL2_RENDERER_CAPABILITIES.limits.maximumBands).toBe(16);
    expect(WEBGL2_RENDERER_CAPABILITIES.supportsVfx).toBe(true);
    expect(WEBGL2_RENDERER_CAPABILITIES.semanticOverlays).toBe("none");
    expect(WEBGL2_RENDERER_CAPABILITIES.modes).toEqual([...VFX_EFFECT_IDS]);
  });

  it("rejects frame/mode mismatches and reports SVG degradation instead of ignoring it", () => {
    expect(
      getRendererSupport("svg", {
        frameKind: "bands",
        mode: "spectrum",
        pointCount: 8192,
      }),
    ).toEqual({
      enabled: false,
      reasons: ["spectrum mode requires a spectrum frame, not bands."],
      warnings: ["SVG samples spectrum geometry to 512 points."],
    });
    expect(
      getRendererSupport("svg", {
        channelCount: 2,
        frameKind: "meter",
        historyCount: 64,
        mode: "stepped-meter",
      }),
    ).toEqual({
      enabled: true,
      reasons: [],
      warnings: ["SVG samples meter history to 16 layers."],
    });
  });

  it("explains unsupported DOM/CSS curves and radial layouts while reporting bounded sampling", () => {
    expect(
      getRendererSupport("dom", {
        frameKind: "spectrum",
        layout: "radial",
        mode: "spectrum",
        pointCount: 4096,
        spectrumGeometry: "curve",
      }),
    ).toEqual({
      enabled: false,
      reasons: [
        "DOM/CSS does not support radial layout.",
        "DOM/CSS does not support curve spectrum geometry.",
      ],
      warnings: ["DOM/CSS samples spectrum geometry to 256 points."],
    });
    expect(
      getRendererSupport("dom", {
        frameKind: "waveform",
        mode: "waveform",
        pointCount: 2048,
      }),
    ).toEqual({
      enabled: false,
      reasons: ["DOM/CSS does not support waveform mode."],
      warnings: [],
    });
  });

  it("maps every clean-room VFX only to canonical band energy and reports its bound", () => {
    expect(
      getRendererSupport("webgl2", {
        frameKind: "bands",
        mode: "pulse-ring",
        pointCount: 64,
      }),
    ).toEqual({
      enabled: true,
      reasons: [],
      warnings: ["WebGL2 samples band energy to 16 bands."],
    });
    expect(
      getRendererSupport("canvas2d", {
        frameKind: "bands",
        mode: "pulse-ring",
      }),
    ).toEqual({
      enabled: false,
      reasons: ["Canvas 2D does not support pulse-ring mode."],
      warnings: [],
    });
    expect(
      getRendererSupport("webgl2", {
        frameKind: "spectrum",
        mode: "pulse-ring",
      }),
    ).toEqual({
      enabled: false,
      reasons: ["pulse-ring mode requires a bands frame, not spectrum."],
      warnings: [],
    });
    for (const mode of [
      "neon-lines",
      "equalizer-grid",
      "waveform-ribbon",
      "rounded-wobble-bars",
      "spectrum-bars",
      "radial-spikes",
      "tunnel-waves",
      "vortex-rings",
      "liquid-blobs",
      "starfield-burst",
    ] as const) {
      expect(
        getRendererSupport("webgl2", {
          frameKind: "bands",
          layout: "rectangular",
          mode,
          pointCount: 8,
        }),
      ).toEqual({ enabled: true, reasons: [], warnings: [] });
      expect(
        getRendererSupport("svg", {
          frameKind: "bands",
          mode,
        }).reasons,
      ).toEqual([`SVG does not support ${mode} mode.`]);
    }
    expect(
      getRendererSupport("webgl2", {
        channelCount: 2,
        frameKind: "waveform",
        mode: "waveform",
      }).reasons,
    ).toEqual(["WebGL2 does not support waveform mode."]);
    expect(getVfxControlAvailability("webgl2")).toEqual({ enabled: true });
    expect(getVfxControlAvailability("canvas2d")).toEqual({
      enabled: false,
      reason: "Requires the WebGL2 rendering engine.",
    });
  });
});
