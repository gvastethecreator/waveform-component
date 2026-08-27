import { useCallback } from "react";
import type { HTMLAttributes } from "react";
import { renderCanvasTimeDomain } from "../renderers/canvas2d";
import type { CanvasWaveformConfigInput, TimeDomainFrame } from "../types";
import { CanvasSurface, type CanvasSurfaceDrawContext } from "./CanvasSurface";

export interface TimeDomainCanvasProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "color"
> {
  readonly ariaLabel: string;
  readonly config?: CanvasWaveformConfigInput;
  readonly frame: TimeDomainFrame;
  readonly height?: number | string;
  readonly width?: number | string;
}

export function TimeDomainCanvas({
  ariaLabel,
  config,
  frame,
  ...containerProps
}: TimeDomainCanvasProps) {
  const draw = useCallback(
    ({ context, size }: CanvasSurfaceDrawContext) => {
      renderCanvasTimeDomain(
        context,
        frame,
        { width: size.cssWidth, height: size.cssHeight },
        config,
      );
    },
    [config, frame],
  );
  const canvasLabel = `${ariaLabel}. ${frame.channels.length} source channel${frame.channels.length === 1 ? "" : "s"}, ${frame.sampleCount} samples.`;
  return (
    <CanvasSurface
      {...containerProps}
      ariaLabel={ariaLabel}
      canvasLabel={canvasLabel}
      data-time-domain-mode={frame.kind}
      data-waveform-state={frame.state}
      draw={draw}
    />
  );
}
