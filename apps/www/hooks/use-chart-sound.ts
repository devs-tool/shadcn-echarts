"use client";

import type { EChartsEventHandler } from "@devstool/shadcn-echarts";
import * as React from "react";

import { useAppSound } from "@/components/sound-provider";
import { useFeedback } from "@/hooks/use-feedback";

const HOVER_COOLDOWN_MS = 65;

/**
 * Wires subtle, throttled sound and haptic feedback to ECharts `onEvents`
 * on the showcase site without modifying the core chart library.
 */
export function useChartSoundEvents(
  extraEvents?: Record<string, EChartsEventHandler>,
): Record<string, EChartsEventHandler> {
  const { play } = useAppSound();
  const feedback = useFeedback("click");
  const lastHoverAtRef = React.useRef(0);
  const lastHoveredKeyRef = React.useRef<string>("");

  return React.useMemo(() => {
    const handleMouseOver: EChartsEventHandler = (params) => {
      const record = params as {
        seriesIndex?: number;
        dataIndex?: number;
        name?: string;
      };
      const key = `${record.seriesIndex ?? ""}:${record.dataIndex ?? ""}:${record.name ?? ""}`;
      if (key !== lastHoveredKeyRef.current) {
        lastHoveredKeyRef.current = key;
        const now = performance.now();
        if (now - lastHoverAtRef.current >= HOVER_COOLDOWN_MS) {
          lastHoverAtRef.current = now;
          play("tick");
        }
      }
      extraEvents?.mouseover?.(params);
    };

    const handleMouseOut: EChartsEventHandler = (params) => {
      lastHoveredKeyRef.current = "";
      extraEvents?.mouseout?.(params);
    };

    const handleClick: EChartsEventHandler = (params) => {
      feedback("click");
      extraEvents?.click?.(params);
    };

    const handleLegendChange: EChartsEventHandler = (params) => {
      play("toggle");
      extraEvents?.legendselectchanged?.(params);
    };

    return {
      ...extraEvents,
      mouseover: handleMouseOver,
      mouseout: handleMouseOut,
      click: handleClick,
      legendselectchanged: handleLegendChange,
    };
  }, [extraEvents, feedback, play]);
}
