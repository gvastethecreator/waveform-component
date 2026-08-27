import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { MicrophoneSource, RecordedAudioSource } from "waveform-component";
import App from "./App";
import { MicrophoneControl, RecordedSourceStatus } from "./sourceStatus";

describe("Signal Workbench tracer", () => {
  it("separates visual mode from rendering engine and updates real controls", () => {
    render(<App />);

    expect(screen.getByRole("group", { name: "Visual mode" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Waveform" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("combobox", { name: /Rendering engine/ })).toHaveValue("canvas2d");

    const amplitude = screen.getByRole("slider", { name: "Amplitude" });
    fireEvent.change(amplitude, { target: { value: "1.2" } });
    expect(screen.getByText("1.20×")).toBeInTheDocument();
  });

  it("applies spectrum capabilities to the real artifact and controls", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Spectrum" }));
    expect(screen.getByRole("heading", { name: "Broadcast spectrum" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Broadcast ordered spectrum preview/ })).toHaveAttribute(
      "data-spectrum-state",
      "ready",
    );

    const exponent = screen.getByRole("slider", { name: "Sine exponent" });
    expect(exponent).toBeDisabled();
    await user.selectOptions(screen.getByRole("combobox", { name: /Window/ }), "power-of-sine");
    expect(exponent).toBeEnabled();

    await user.selectOptions(screen.getByRole("combobox", { name: /Geometry/ }), "bars");
    expect(screen.getByRole("slider", { name: "Line width" })).toBeEnabled();
    expect(screen.getByRole("slider", { name: "Bar width" })).toBeEnabled();
    await user.selectOptions(screen.getByRole("combobox", { name: /Color mode/ }), "solid");
    expect(screen.getByRole("slider", { name: "Line width" })).toBeDisabled();

    fireEvent.change(screen.getByRole("slider", { name: "Low cutoff" }), {
      target: { value: "1000" },
    });
    expect(screen.getAllByText("1.0 kHz").length).toBeGreaterThanOrEqual(1);
  });

  it("gates radial geometry and the complete color grammar by capability", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Spectrum" }));
    expect(screen.getByRole("slider", { name: "Arc" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: /Pulse mapping/ })).toBeDisabled();

    await user.selectOptions(screen.getByRole("combobox", { name: /^Layout/ }), "radial");
    expect(screen.getByRole("slider", { name: "Arc" })).toBeEnabled();
    expect(screen.getByRole("checkbox", { name: /Invert radius/ })).toBeEnabled();
    expect(screen.getByRole("slider", { name: "Corner radius" })).toBeDisabled();
    expect(screen.getByText("RADIAL · LINE")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: /Color mode/ }), "gradient");
    expect(screen.getByRole("slider", { name: "Color ratio" })).toBeEnabled();
    expect(screen.getByLabelText("Crest color")).toBeEnabled();
    expect(screen.getByLabelText("Accent color")).toBeDisabled();

    await user.selectOptions(screen.getByRole("combobox", { name: /Color mode/ }), "pulse");
    expect(screen.getByRole("combobox", { name: /Pulse mapping/ })).toBeEnabled();
    expect(screen.getByLabelText("Accent color")).toBeEnabled();
    fireEvent.change(screen.getByRole("slider", { name: "Accent alpha" }), {
      target: { value: "0.5" },
    });
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  it("exposes honest dynamics, filtering, and source-policy capabilities", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Spectrum" }));
    expect(screen.getByRole("combobox", { name: /Smoothing/ })).toBeDisabled();
    expect(screen.getAllByText(/deterministic demo has no cadence/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("slider", { name: "Visual sync offset" })).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /Normalization/ }));
    expect(screen.getByRole("slider", { name: "Normalization target" })).toBeEnabled();
    fireEvent.change(screen.getByRole("slider", { name: "Maximum gain" }), {
      target: { value: "6" },
    });
    fireEvent.change(screen.getByRole("slider", { name: "Gaussian radius" }), {
      target: { value: "2" },
    });

    expect(screen.getByText("+6 dB")).toBeInTheDocument();
    expect(screen.getByText("2.00 bins")).toBeInTheDocument();
    expect(screen.getByText(/PEAK .* dBFS/)).toBeInTheDocument();
    expect(screen.getByText(/PROCESSED · CANVAS 2D/)).toBeInTheDocument();
  });

  it("keeps RMS, peak, continuous, and stepped meters as distinct public modes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Meter" }));
    expect(screen.getByRole("heading", { name: "Broadcast meter" })).toBeInTheDocument();
    const meter = screen.getByRole("img", {
      name: /Broadcast rms meter preview.*RMS display/i,
    });
    expect(meter).toHaveAttribute("data-meter-mode", "meter");
    expect(meter).toHaveAttribute("data-meter-measurement", "rms");
    expect(screen.getByRole("slider", { name: "Step width" })).toBeDisabled();
    expect(screen.getByText(/hard ceiling 16,384/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: /Meter preset/ }), "fast-peak");
    expect(screen.getByRole("img", { name: /PEAK display/i })).toHaveAttribute(
      "data-meter-measurement",
      "peak",
    );
    expect(screen.getByRole("checkbox", { name: /Fast meter peaks/ })).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Stepped meter" }));
    expect(screen.getByRole("img", { name: /stepped-meter preview/i })).toHaveAttribute(
      "data-meter-mode",
      "stepped-meter",
    );
    expect(screen.getByRole("slider", { name: "Step width" })).toBeEnabled();
  });

  it("gates radial meter geometry and bounded-history presentation controls", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Meter" }));

    expect(screen.getByRole("slider", { name: "Meter arc" })).toBeDisabled();
    await user.selectOptions(screen.getByRole("combobox", { name: /Meter layout/ }), "radial");
    expect(screen.getByRole("slider", { name: "Meter arc" })).toBeEnabled();
    expect(screen.getByRole("combobox", { name: /Meter orientation/ })).toBeDisabled();
    expect(screen.getByRole("img", { name: /RMS display/i })).toHaveAttribute(
      "data-meter-layout",
      "radial",
    );

    await user.click(screen.getByRole("checkbox", { name: /Show meter history/ }));
    expect(screen.getByRole("slider", { name: "History opacity" })).toBeDisabled();
    fireEvent.change(screen.getByRole("slider", { name: "History duration" }), {
      target: { value: "1000" },
    });
    expect(screen.getByText(/Capacity 21 frames/i)).toBeInTheDocument();
  });

  it("loads a deterministic preset and restores public defaults", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /^Transient preset thumbnail\./ }));
    expect(screen.getByRole("heading", { name: "Transient waveform" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("heading", { name: "Broadcast waveform" })).toBeInTheDocument();
    expect(screen.getByText("0.86×")).toBeInTheDocument();
  });

  it("preserves channel meaning across waveform and envelope layouts", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    expect(
      await screen.findByRole("img", {
        name: /Broadcast deterministic waveform preview.*2 source channels/,
      }),
    ).toHaveAttribute("data-time-domain-mode", "waveform");
    expect(screen.getByText("2 CH · STACKED")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: /Channel layout/ }), "overlay");
    expect(screen.getByText("2 CH · OVERLAY")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Channel spacing" })).toBeDisabled();

    await user.selectOptions(screen.getByRole("combobox", { name: /Channel mode/ }), "mono");
    expect(screen.getByText("1 CH · STACKED")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Envelope" }));
    expect(screen.getByRole("heading", { name: "Broadcast envelope" })).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Broadcast magnitude envelope preview/ }),
    ).toHaveAttribute("data-time-domain-mode", "envelope");
    await user.selectOptions(
      screen.getByRole("combobox", { name: /Amplitude placement/ }),
      "mirrored",
    );
    await user.selectOptions(screen.getByRole("combobox", { name: /Orientation/ }), "vertical");
    await user.selectOptions(screen.getByRole("combobox", { name: /Sizing/ }), "fixed");
    expect(screen.getByRole("slider", { name: "Component width" })).toBeEnabled();
    expect(screen.getByText(/CANVAS 2D · VERTICAL · FIXED/)).toBeInTheDocument();
    const amplitudeScale = container.querySelector(".signal-scale");
    expect(amplitudeScale).toHaveAttribute("data-orientation", "vertical");
    expect(
      [...(amplitudeScale?.querySelectorAll("span") ?? [])].map((label) => label.textContent),
    ).toEqual(["1.0", "0.0", "1.0"]);
  });

  it("surfaces the shared session lifecycle and owned demo source", async () => {
    render(<App />);

    expect(await screen.findByText("DEMO / READY")).toBeInTheDocument();
    expect(screen.getByText("owned")).toBeInTheDocument();
    expect(screen.getByText(/Epoch \d+/)).toBeInTheDocument();
  });

  it("switches Canvas, SVG, and DOM/CSS live without replacing session or controlled state", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    const engine = screen.getByRole("combobox", { name: /Rendering engine/ });
    const playheadControl = screen.getByRole("slider", {
      name: "Overlay playhead",
    });
    fireEvent.change(playheadControl, { target: { value: "0.63" } });
    const epoch = screen.getByText(/Epoch \d+/).textContent;

    await user.selectOptions(engine, "svg");
    const vector = screen.getByRole("img", {
      name: /Broadcast deterministic waveform preview.*2 source channels/,
    });
    expect(vector.tagName).toBe("svg");
    expect(vector).toHaveAttribute("data-renderer", "svg");
    expect(container.querySelector(".signal-stage")).toHaveAttribute("data-renderer", "svg");
    expect(screen.getByRole("slider", { name: "Playhead handle" })).toHaveAttribute(
      "aria-valuenow",
      "0.63",
    );
    expect(screen.getByText(epoch ?? "")).toBeInTheDocument();
    expect(
      screen.getByText(/SVG sampled .*canonical extrema|SVG samples time-domain/),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Spectrum" }));
    expect(screen.getByRole("img", { name: /ordered spectrum preview/ }).tagName).toBe("svg");
    expect(screen.getByText(/SVG samples spectrum geometry to 512 points/)).toBeInTheDocument();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('renderer: "svg"'));

    await user.selectOptions(engine, "dom");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "DOM/CSS does not support curve spectrum geometry",
    );
    const geometry = screen.getByRole("combobox", { name: /^Geometry/ });
    await user.selectOptions(geometry, "bars");
    const boxes = screen.getByRole("img", { name: /ordered spectrum preview/ });
    expect(boxes.tagName).toBe("DIV");
    expect(boxes).toHaveAttribute("data-renderer", "dom");
    expect(boxes).toHaveAttribute("data-dom-render-status", "ready");
    expect(Number(boxes.getAttribute("data-dom-node-count"))).toBeLessThanOrEqual(1024);
    expect(
      screen.getByText(/DOM\/CSS samples spectrum geometry to 256 points/, {
        selector: "#renderer-support-note",
      }),
    ).toBeVisible();
    expect(screen.getByText(epoch ?? "")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('renderer: "dom"'));

    await user.selectOptions(engine, "canvas2d");
    expect(screen.getByRole("img", { name: /ordered spectrum preview/ }).tagName).toBe("CANVAS");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(engine).toHaveValue("canvas2d");
  });

  it("exposes Pulse Ring as an honest WebGL2-only mode with a visible fallback", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    const engine = screen.getByRole("combobox", { name: /Rendering engine/ });
    const epoch = screen.getByText(/Epoch \d+/).textContent;

    await user.selectOptions(engine, "webgl2");
    expect(
      screen.getByText("Canvas 2D fallback · WebGL2 is scoped to clean-room VFX modes"),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Waveform" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pulse Ring" })).toBeEnabled();
    expect(screen.getByText(epoch ?? "")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Pulse Ring" }));
    const pulseRing = container.querySelector('[data-renderer="webgl2"][data-webgl-state]');
    expect(pulseRing).toHaveAttribute("data-webgl-state", "unavailable");
    expect(pulseRing).toHaveAttribute("data-webgl-resources", "0/0/0");
    expect(screen.getByText("WEBGL2_UNAVAILABLE")).toBeVisible();
    expect(screen.getByRole("status", { name: "Signal status" })).toHaveTextContent(
      /GPU unavailable/,
    );
    expect(
      screen.queryByRole("group", {
        name: "pulse-ring semantic interaction overlay",
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Semantic overlays/ })).toBeDisabled();

    fireEvent.change(screen.getByRole("slider", { name: "Ring thickness" }), {
      target: { value: "0.12" },
    });
    fireEvent.change(screen.getByRole("slider", { name: "Glow strength" }), {
      target: { value: "1.4" },
    });
    await user.selectOptions(screen.getByRole("combobox", { name: /GPU quality/ }), "high");
    expect(screen.getByText("12.0%")).toBeInTheDocument();
    expect(screen.getByText("1.40×")).toBeInTheDocument();
    expect(screen.getByText(/HIGH · 0.18 REV\/S/)).toBeInTheDocument();

    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<PulseRing"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('quality: "high"'));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("thickness: 0.120"));

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(engine).toHaveValue("canvas2d");
    expect(screen.getByRole("button", { name: "Waveform" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("configures reproducible Neon Lines and Equalizer Grid presets plus proof fixtures", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");

    await user.click(screen.getByRole("button", { name: "Neon Lines" }));
    expect(container.querySelector("canvas[data-webgl-canvas='neon-lines']")).toBeInTheDocument();
    expect(container.querySelector("[data-neon-lines-state='ready']")).toHaveAttribute(
      "data-webgl-state",
      "unavailable",
    );
    const neonPreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(neonPreset, "ember");
    expect(screen.getByRole("slider", { name: "Line count" })).toHaveValue("6");
    expect(screen.getByRole("slider", { name: "Wave height" })).toHaveValue("0.2");
    fireEvent.change(screen.getByRole("slider", { name: "Line count" }), {
      target: { value: "12" },
    });
    expect(neonPreset).toHaveValue("custom");
    await user.selectOptions(screen.getByRole("combobox", { name: /Energy fixture/ }), "zero");
    expect(container.querySelector(".signal-stage")).toHaveAttribute("data-vfx-scenario", "zero");

    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<NeonLines"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("lineCount: 12"));

    await user.click(screen.getByRole("button", { name: "Equalizer Grid" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='equalizer-grid']"),
    ).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: /VFX preset/ }), "signal-radar");
    expect(screen.getByRole("slider", { name: "Grid columns" })).toHaveValue("36");
    expect(screen.getByRole("slider", { name: "Grid rows" })).toHaveValue("14");
    await user.selectOptions(screen.getByRole("combobox", { name: /Energy fixture/ }), "overload");
    expect(container.querySelector(".signal-stage")).toHaveAttribute(
      "data-vfx-scenario",
      "overload",
    );
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<EqualizerGrid"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("gridColumns: 36"));

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Waveform" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps Ribbon and reactive bar schemas isolated across rapid VFX switching", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);

    await user.click(screen.getByRole("button", { name: "Waveform Ribbon" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='waveform-ribbon']"),
    ).toBeInTheDocument();
    const ribbonPreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(ribbonPreset, "ghost-mirror");
    expect(screen.getByRole("slider", { name: "Reflection" })).toHaveValue("0.78");
    fireEvent.change(screen.getByRole("slider", { name: "Reflection" }), {
      target: { value: "0.5" },
    });
    expect(ribbonPreset).toHaveValue("custom");
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<WaveformRibbon"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("reflectionStrength: 0.50"));

    await user.click(screen.getByRole("button", { name: "Wobble Bars" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='rounded-wobble-bars']"),
    ).toBeInTheDocument();
    const wobblePreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(wobblePreset, "candy-arc");
    expect(screen.getByRole("slider", { name: "Bar count" })).toHaveValue("46");
    expect(screen.getByRole("checkbox", { name: /^Mirror vertically/ })).not.toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: /^Mirror vertically/ }));
    expect(wobblePreset).toHaveValue("custom");
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<RoundedWobbleBars"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("mirrorVertically: true"));

    await user.click(screen.getByRole("button", { name: "Spectrum Bars VFX" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='spectrum-bars']"),
    ).toBeInTheDocument();
    await user.selectOptions(
      screen.getByRole("combobox", { name: /VFX preset/ }),
      "radar-spectrum",
    );
    expect(screen.getByRole("slider", { name: "Bar count" })).toHaveValue("72");
    expect(screen.getByRole("slider", { name: "Baseline position" })).toHaveValue("0.08");
    expect(container.querySelectorAll("canvas[data-webgl-canvas]")).toHaveLength(1);
    await user.selectOptions(screen.getByRole("combobox", { name: /Energy fixture/ }), "overload");
    expect(container.querySelector(".signal-stage")).toHaveAttribute(
      "data-vfx-scenario",
      "overload",
    );
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<SpectrumBars"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("barCount: 72"));

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Waveform" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps radial spatial schemas, presets, and copy output isolated", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);

    await user.click(screen.getByRole("button", { name: "Radial Spikes" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='radial-spikes']"),
    ).toBeInTheDocument();
    const radialPreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(radialPreset, "signal-arc");
    expect(screen.getByRole("slider", { name: "Spike count" })).toHaveValue("24");
    expect(screen.getByRole("slider", { name: "Arc" })).toHaveValue("190");
    fireEvent.change(screen.getByRole("slider", { name: "Rotation" }), {
      target: { value: "45" },
    });
    await user.selectOptions(screen.getByRole("combobox", { name: /Band spacing/ }), "linear");
    expect(radialPreset).toHaveValue("custom");
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<RadialSpikes"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("rotationDegrees: 45"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('frequencyScale: "linear"'));

    await user.click(screen.getByRole("button", { name: "Tunnel Waves" }));
    expect(container.querySelector("canvas[data-webgl-canvas='tunnel-waves']")).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: /VFX preset/ }), "deep-signal");
    expect(screen.getByRole("slider", { name: "Ring density" })).toHaveValue("9");
    expect(screen.getByRole("slider", { name: "Tunnel depth" })).toHaveValue("0.92");
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<TunnelWaves"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("ringDensity: 9"));

    await user.click(screen.getByRole("button", { name: "Vortex Rings" }));
    expect(container.querySelector("canvas[data-webgl-canvas='vortex-rings']")).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: /VFX preset/ }), "prism-vortex");
    expect(screen.getByRole("slider", { name: "Ring density" })).toHaveValue("32");
    expect(screen.getByRole("slider", { name: "Twist amount" })).toHaveValue("3.1");
    await user.selectOptions(screen.getByRole("combobox", { name: /Energy fixture/ }), "zero");
    expect(container.querySelector(".signal-stage")).toHaveAttribute("data-vfx-scenario", "zero");
    expect(container.querySelectorAll("canvas[data-webgl-canvas]")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<VortexRings"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("twistAmount: 3.10"));

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Waveform" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps seeded organic and particle presets, controls, fixtures, and copy isolated", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await screen.findByText("DEMO / READY");
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);

    await user.click(screen.getByRole("button", { name: "Liquid Blobs" }));
    expect(container.querySelector("canvas[data-webgl-canvas='liquid-blobs']")).toBeInTheDocument();
    const liquidPreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(liquidPreset, "magma-bloom");
    expect(screen.getByRole("slider", { name: "Blob count" })).toHaveValue("13");
    expect(screen.getByRole("slider", { name: "Merge threshold" })).toHaveValue("0.66");
    fireEvent.change(screen.getByRole("slider", { name: "Seed" }), {
      target: { value: "12345" },
    });
    expect(liquidPreset).toHaveValue("custom");
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<LiquidBlobs"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("seed: 12345"));
    expect(writeText).toHaveBeenLastCalledWith(
      expect.stringContaining("lowFrequencyReactivity: 1.55"),
    );

    await user.click(screen.getByRole("button", { name: "Starfield Burst" }));
    expect(
      container.querySelector("canvas[data-webgl-canvas='starfield-burst']"),
    ).toBeInTheDocument();
    const starPreset = screen.getByRole("combobox", { name: /VFX preset/ });
    await user.selectOptions(starPreset, "violet-warp");
    expect(screen.getByRole("slider", { name: "Star count" })).toHaveValue("54");
    expect(screen.getByRole("slider", { name: "Trail length" })).toHaveValue("0.42");
    await user.selectOptions(screen.getByRole("combobox", { name: /Energy fixture/ }), "overload");
    expect(container.querySelector(".signal-stage")).toHaveAttribute(
      "data-vfx-scenario",
      "overload",
    );
    await user.click(screen.getByRole("button", { name: /Copy code|Copied/ }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("<StarfieldBurst"));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("trailLength: 0.42"));
    expect(container.querySelectorAll("canvas[data-webgl-canvas]")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Reset" }));
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");
    await user.click(screen.getByRole("button", { name: "Liquid Blobs" }));
    expect(screen.getByRole("slider", { name: "Seed" })).toHaveValue("2731");
  });

  it("keeps semantic seeking, regions, markers, and overlapping handles host-controlled", async () => {
    const user = userEvent.setup();
    render(<App />);

    const overlay = screen.getByRole("group", {
      name: "waveform semantic interaction overlay",
    });
    const seek = screen.getByRole("slider", {
      name: "Seek deterministic signal",
    });
    const playhead = screen.getByRole("slider", { name: "Playhead handle" });
    expect(overlay).toHaveAttribute("data-overlay-orientation", "horizontal");
    expect(seek).toHaveAttribute("aria-valuenow", "0.32");
    expect(playhead).toHaveAttribute("aria-valuenow", "0.32");

    fireEvent.change(screen.getByRole("slider", { name: "Overlay playhead" }), {
      target: { value: "0.75" },
    });
    expect(seek).toHaveAttribute("aria-valuenow", "0.75");
    expect(playhead).toHaveAttribute("aria-valuenow", "0.75");

    fireEvent.keyDown(seek, { key: "ArrowRight" });
    expect(seek).toHaveAttribute("aria-valuenow", "0.76");
    expect(screen.getByText("Seek committed at 76%")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Playback loop region" }));
    expect(screen.getByRole("button", { name: "Playback loop region" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Transient marker" }));
    expect(screen.getByText("Transient marker activated")).toBeInTheDocument();

    const loopCueLane = screen
      .getByRole("button", { name: "Loop cue marker" })
      .getAttribute("data-overlay-lane");
    const loopHandleLane = screen
      .getByRole("slider", { name: "Loop start handle" })
      .getAttribute("data-overlay-lane");
    expect(loopCueLane).not.toBe(loopHandleLane);
  });

  it("maps direct spectrum handles into inspector state and gates radial geometry", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Spectrum" }));
    const lowHandle = screen.getByRole("slider", { name: "Low cutoff handle" });
    const middleHandle = screen.getByRole("slider", {
      name: "Middle threshold handle",
    });
    const crestHandle = screen.getByRole("slider", {
      name: "Crest threshold handle",
    });
    expect(middleHandle.getAttribute("aria-valuemax")).toBe(
      crestHandle.getAttribute("aria-valuenow"),
    );
    expect(crestHandle.getAttribute("aria-valuemin")).toBe(
      middleHandle.getAttribute("aria-valuenow"),
    );
    expect(lowHandle).toHaveAttribute("aria-valuenow", "20");
    fireEvent.keyDown(lowHandle, { key: "ArrowRight" });
    expect(lowHandle).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByRole("slider", { name: "Low cutoff" })).toHaveValue("30");
    expect(screen.getByText("Low cutoff committed at 30 Hz")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: /^Layout/ }), "radial");
    expect(
      screen.queryByRole("group", {
        name: "spectrum semantic interaction overlay",
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Unavailable · radial")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Overlay direction/ })).toBeDisabled();
  });

  it("tethers meter thresholds to horizontal and bottom-up vertical value axes", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole("button", { name: "Meter" }));
    const meterScale = container.querySelector(".meter-scale");
    expect(
      [...(meterScale?.querySelectorAll("span") ?? [])].map((label) => label.textContent),
    ).toEqual(["-60 dB", "-30 dB", "0 dB"]);
    const reactHandle = screen.getByRole("slider", {
      name: "React threshold handle",
    });
    const horizontalPosition = Number(reactHandle.getAttribute("data-overlay-position"));
    expect(reactHandle).toHaveAttribute("aria-orientation", "horizontal");
    expect(horizontalPosition).toBeGreaterThan(0);
    expect(horizontalPosition).toBeLessThan(1);

    await user.selectOptions(
      screen.getByRole("combobox", { name: /Meter orientation/ }),
      "vertical",
    );
    expect(
      [...(meterScale?.querySelectorAll("span") ?? [])].map((label) => label.textContent),
    ).toEqual(["0 dB", "-30 dB", "-60 dB"]);
    expect(reactHandle).toHaveAttribute("aria-orientation", "vertical");
    expect(Number(reactHandle.getAttribute("data-overlay-position"))).toBeCloseTo(
      1 - horizontalPosition,
      8,
    );
    const previous = Number(reactHandle.getAttribute("aria-valuenow"));
    fireEvent.keyDown(reactHandle, { key: "ArrowUp" });
    expect(reactHandle).toHaveAttribute("aria-valuenow", String(previous + 1));
    expect(screen.getByRole("slider", { name: "React level" })).toHaveValue(String(previous + 1));
    expect(screen.getByRole("combobox", { name: /Overlay direction/ })).toBeDisabled();
  });

  it("keeps a source-honest header, skip links, and a live readable status", async () => {
    render(<App />);
    await screen.findByText("DEMO / READY");
    expect(screen.getByText("Deterministic demo · signed PCM · 48 kHz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Skip to signal" })).toHaveAttribute(
      "href",
      "#artifact-title",
    );
    expect(screen.getByRole("link", { name: "Skip to controls" })).toHaveAttribute(
      "href",
      "#inspector",
    );
    const status = screen.getByRole("status", { name: "Signal status" });
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("DEMO / READY");
    expect(screen.getByRole("heading", { name: /waveform · canvas 2d/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Signal 013" })).not.toBeInTheDocument();
  });

  it("announces copy success and offers a selectable snippet when the clipboard is blocked", async () => {
    const user = userEvent.setup();
    render(<App />);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalled();
    expect(screen.getByText(/Copied Canvas 2D snippet/i)).toBeInTheDocument();

    writeText.mockRejectedValueOnce(new Error("denied"));
    await user.click(screen.getByRole("button", { name: /Copied|Copy code/ }));
    expect(screen.getByLabelText("Generated snippet")).toBeInTheDocument();
    expect(screen.getByText(/Clipboard unavailable/i)).toBeInTheDocument();
  });

  it("restores the demo without a full Reset and can undo Reset", async () => {
    const user = userEvent.setup();
    render(<App />);
    fireEvent.change(screen.getByRole("slider", { name: "Amplitude" }), {
      target: { value: "1.2" },
    });
    expect(screen.getByText("1.20×")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("0.86×")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo reset" }));
    expect(screen.getByText("1.20×")).toBeInTheDocument();
  });

  it("recovers when visual mode and rendering engine disagree", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole("combobox", { name: /Rendering engine/ }), "webgl2");
    expect(screen.getByRole("button", { name: "Open Pulse Ring" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pulse Ring" })).not.toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Open Pulse Ring" }));
    expect(screen.getByRole("button", { name: "Pulse Ring" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: /Rendering engine/ }),
      "canvas2d",
    );
    expect(screen.getByRole("button", { name: "Switch to WebGL2" })).toBeInTheDocument();
  });

  it("names the WebGL2 requirement on every disabled VFX mode button", () => {
    render(<App />);
    for (const name of [
      "Pulse Ring",
      "Neon Lines",
      "Equalizer Grid",
      "Waveform Ribbon",
      "Wobble Bars",
      "Spectrum Bars VFX",
      "Radial Spikes",
      "Tunnel Waves",
      "Vortex Rings",
      "Liquid Blobs",
      "Starfield Burst",
    ]) {
      expect(screen.getByRole("button", { name })).toHaveAttribute(
        "title",
        "Requires the WebGL2 rendering engine.",
      );
    }
  });

  it("detaches a live source with Use demo without Reset", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("DEMO / READY");
    await user.click(screen.getByRole("button", { name: "Connect microphone" }));
    expect(await screen.findByRole("button", { name: "Use demo" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use demo" }));
    expect(screen.queryByRole("button", { name: "Use demo" })).not.toBeInTheDocument();
    expect(await screen.findByText("DEMO / READY")).toBeInTheDocument();
    expect(screen.getByText("Deterministic demo · signed PCM · 48 kHz")).toBeInTheDocument();
  });

  it("offers Reconnect after microphone denial without a prior Disconnect", () => {
    const onReconnect = vi.fn();
    const snapshot = Object.freeze({ state: "denied" as const });
    render(
      <MicrophoneControl
        onDisconnect={() => {}}
        onReconnect={onReconnect}
        source={
          {
            getMicrophoneSnapshot: () => snapshot,
            subscribeMicrophone: () => () => {},
          } as unknown as MicrophoneSource
        }
      />,
    );
    expect(screen.getByRole("status", { name: "Microphone status" })).toHaveTextContent(
      "Microphone · denied",
    );
    expect(
      screen.getByText(
        "Permission denied. Allow microphone access in the browser, then reconnect.",
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reconnect microphone" }));
    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it("reports file decoding and decode errors in Source and transport", () => {
    const loadingSnapshot = Object.freeze({
      buffered: 0,
      currentTime: 0,
      duration: 0,
      name: "clip.wav",
      state: "loading" as const,
    });
    const errorSnapshot = Object.freeze({
      buffered: 0,
      currentTime: 0,
      duration: 0,
      name: "clip.wav",
      state: "error" as const,
    });
    const loading = {
      getTransportSnapshot: () => loadingSnapshot,
      subscribeTransport: () => () => {},
    } as unknown as RecordedAudioSource;
    const failed = {
      getTransportSnapshot: () => errorSnapshot,
      subscribeTransport: () => () => {},
    } as unknown as RecordedAudioSource;
    const { rerender } = render(<RecordedSourceStatus source={loading} />);
    expect(screen.getByRole("status")).toHaveTextContent("Decoding clip.wav…");
    rerender(<RecordedSourceStatus source={failed} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "clip.wav could not be decoded. Choose the file again or use demo.",
    );
  });

  it("keeps header status readable at 640px", () => {
    const css = readFileSync(join(process.cwd(), "playground/styles.css"), "utf8");
    const media = css.match(/@media \(max-width: 640px\) \{[\s\S]*?\.status-readout \{([^}]+)\}/);
    expect(media?.[1]).toMatch(/font-size:\s*0\.58rem/);
    expect(media?.[1]).not.toMatch(/font-size:\s*0\s*;/);
    render(<App />);
    expect(screen.getByRole("status", { name: "Signal status" })).toHaveClass("status-readout");
  });
});
