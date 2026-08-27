import { useCallback, useMemo } from "react";
import type { HTMLAttributes } from "react";
import { renderDomSpectrum } from "../renderers/domSpectrum";
import { renderCanvasSpectrum } from "../renderers/canvasSpectrum";
import { renderSvgSpectrum } from "../renderers/svgSpectrum";
import { resolveSpectrumConfig } from "../spectrumConfig";
import type { SpectrumConfigInput, SpectrumFrame } from "../types";
import { CanvasSurface, type CanvasSurfaceDrawContext } from "./CanvasSurface";
import { DomSurface } from "./DomSurface";
import { SvgSurface } from "./SvgSurface";

export interface SpectrumProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  readonly ariaLabel?: string;
  readonly config?: SpectrumConfigInput;
  readonly data: SpectrumFrame;
  readonly height?: number | string;
}

export function Spectrum({
  ariaLabel = "Audio spectrum",
  className,
  config,
  data,
  height = 240,
  style,
  ...containerProps
}: SpectrumProps) {
  const resolvedConfig = useMemo(() => resolveSpectrumConfig(config, data), [config, data]);
  const draw = useCallback(
    ({ context, size }: CanvasSurfaceDrawContext) => {
      renderCanvasSpectrum(
        context,
        data,
        { width: size.cssWidth, height: size.cssHeight },
        resolvedConfig,
      );
    },
    [data, resolvedConfig],
  );

  const binLabel = `${data.bins.length} ordered ${data.bins.length === 1 ? "bin" : "bins"}`;
  const svgLabel = `${ariaLabel}. ${binLabel}, ${data.sampleRate} Hz sample rate.`;
  const buildSvgScene = useCallback(
    (
      viewport: Parameters<typeof renderSvgSpectrum>[1],
      options: Parameters<typeof renderSvgSpectrum>[3],
    ) => renderSvgSpectrum(data, viewport, resolvedConfig, options),
    [data, resolvedConfig],
  );
  const buildDomScene = useCallback(
    (
      viewport: Parameters<typeof renderDomSpectrum>[1],
      options: Parameters<typeof renderDomSpectrum>[3],
    ) => renderDomSpectrum(data, viewport, resolvedConfig, options),
    [data, resolvedConfig],
  );
  if (config?.renderer === "dom")
    return (
      <DomSurface
        {...containerProps}
        ariaLabel={svgLabel}
        buildScene={buildDomScene}
        className={className}
        data-spectrum-color-mode={resolvedConfig.colorMode}
        data-spectrum-layout={resolvedConfig.layout}
        data-spectrum-state={data.state}
        height={height}
        style={style}
      />
    );
  if (config?.renderer === "svg")
    return (
      <SvgSurface
        {...containerProps}
        ariaLabel={svgLabel}
        buildScene={buildSvgScene}
        className={className}
        data-spectrum-color-mode={resolvedConfig.colorMode}
        data-spectrum-layout={resolvedConfig.layout}
        data-spectrum-state={data.state}
        height={height}
        style={style}
      />
    );
  return (
    <CanvasSurface
      {...containerProps}
      ariaLabel={ariaLabel}
      canvasLabel={svgLabel}
      className={className}
      data-spectrum-color-mode={resolvedConfig.colorMode}
      data-spectrum-layout={resolvedConfig.layout}
      data-spectrum-state={data.state}
      draw={draw}
      height={height}
      style={style}
    />
  );
}
