import { useCallback, useMemo } from "react";
import type { HTMLAttributes } from "react";
import { resolveMeterConfig } from "../meterConfig";
import { renderDomMeter } from "../renderers/domMeter";
import { renderCanvasMeter } from "../renderers/canvasMeter";
import { renderSvgMeter } from "../renderers/svgMeter";
import type { MeterConfigInput, MeterFrame, MeterHistoryPoint } from "../types";
import { CanvasSurface, type CanvasSurfaceDrawContext } from "./CanvasSurface";
import { DomSurface } from "./DomSurface";
import { SvgSurface } from "./SvgSurface";

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  readonly ariaLabel?: string;
  readonly config?: MeterConfigInput;
  readonly data: MeterFrame;
  readonly height?: number | string;
  readonly history?: readonly MeterHistoryPoint[];
}

export function Meter({
  ariaLabel = "Audio level meter",
  className,
  config,
  data,
  height = 240,
  history = [],
  style,
  ...containerProps
}: MeterProps) {
  const resolvedConfig = useMemo(() => resolveMeterConfig(config, data), [config, data]);
  const draw = useCallback(
    ({ context, size }: CanvasSurfaceDrawContext) => {
      renderCanvasMeter(
        context,
        data,
        { width: size.cssWidth, height: size.cssHeight },
        resolvedConfig,
        history,
      );
    },
    [data, history, resolvedConfig],
  );

  const label = meterAriaLabel(ariaLabel, data, resolvedConfig.measurement);
  const buildSvgScene = useCallback(
    (
      viewport: Parameters<typeof renderSvgMeter>[1],
      options: Parameters<typeof renderSvgMeter>[4],
    ) => renderSvgMeter(data, viewport, resolvedConfig, history, options),
    [data, history, resolvedConfig],
  );
  const buildDomScene = useCallback(
    (
      viewport: Parameters<typeof renderDomMeter>[1],
      options: Parameters<typeof renderDomMeter>[4],
    ) => renderDomMeter(data, viewport, resolvedConfig, history, options),
    [data, history, resolvedConfig],
  );
  if (config?.renderer === "dom")
    return (
      <DomSurface
        {...containerProps}
        ariaLabel={label}
        buildScene={buildDomScene}
        className={className}
        data-meter-layout={resolvedConfig.layout}
        data-meter-measurement={resolvedConfig.measurement}
        data-meter-mode={resolvedConfig.mode}
        data-meter-state={data.state}
        height={height}
        style={style}
      />
    );
  if (config?.renderer === "svg")
    return (
      <SvgSurface
        {...containerProps}
        ariaLabel={label}
        buildScene={buildSvgScene}
        className={className}
        data-meter-layout={resolvedConfig.layout}
        data-meter-measurement={resolvedConfig.measurement}
        data-meter-mode={resolvedConfig.mode}
        data-meter-state={data.state}
        height={height}
        style={style}
      />
    );
  return (
    <CanvasSurface
      {...containerProps}
      ariaLabel={ariaLabel}
      canvasLabel={label}
      className={className}
      data-meter-layout={resolvedConfig.layout}
      data-meter-measurement={resolvedConfig.measurement}
      data-meter-mode={resolvedConfig.mode}
      data-meter-state={data.state}
      draw={draw}
      height={height}
      style={style}
    />
  );
}

function meterAriaLabel(label: string, frame: MeterFrame, measurement: "peak" | "rms"): string {
  if (frame.state === "empty" || frame.channels.length === 0)
    return `${label}. Empty ${measurement.toUpperCase()} meter.`;
  const channelValues = frame.channels
    .map(
      (channel, index) =>
        `Channel ${index + 1}: RMS ${formatDecibels(channel.rmsDbfs)}, peak ${formatDecibels(channel.peakDbfs)}`,
    )
    .join(". ");
  return `${label}. ${measurement.toUpperCase()} display. ${channelValues}. Values use dBFS referenced to amplitude 1.`;
}

function formatDecibels(value: number): string {
  return `${value.toFixed(1)} dBFS`;
}
