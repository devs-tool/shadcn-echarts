"use client";

import { useEChartsTheme } from "@devstool/shadcn-echarts/hooks";
import { getCSSVariable, resolveColor } from "@devstool/shadcn-echarts/themes";
import * as React from "react";

import { useMounted } from "@/hooks/use-mounted";

export interface MonochromeTokens {
  mode: "light" | "dark";
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  foreground: string;
  mutedForeground: string;
  muted: string;
  border: string;
  card: string;
}

const LIGHT_FALLBACK: MonochromeTokens = {
  mode: "light",
  chart1: "rgb(23, 23, 23)",
  chart2: "rgb(64, 64, 64)",
  chart3: "rgb(115, 115, 115)",
  chart4: "rgb(163, 163, 163)",
  chart5: "rgb(212, 212, 212)",
  foreground: "rgb(23, 23, 23)",
  mutedForeground: "rgb(115, 115, 115)",
  muted: "rgb(245, 245, 245)",
  border: "rgb(229, 229, 229)",
  card: "rgb(255, 255, 255)",
};

const DARK_FALLBACK: MonochromeTokens = {
  mode: "dark",
  chart1: "rgb(245, 245, 245)",
  chart2: "rgb(196, 196, 196)",
  chart3: "rgb(148, 148, 148)",
  chart4: "rgb(102, 102, 102)",
  chart5: "rgb(64, 64, 64)",
  foreground: "rgb(245, 245, 245)",
  mutedForeground: "rgb(163, 163, 163)",
  muted: "rgb(38, 38, 38)",
  border: "rgba(255, 255, 255, 0.1)",
  card: "rgb(23, 23, 23)",
};

export function useMonochromeTokens(): MonochromeTokens {
  const mounted = useMounted();
  const { mode } = useEChartsTheme();

  return React.useMemo(() => {
    const fallback = mode === "dark" ? DARK_FALLBACK : LIGHT_FALLBACK;
    if (!mounted || typeof document === "undefined") {
      return fallback;
    }

    const read = (name: string, fb: string) =>
      resolveColor(getCSSVariable(name), { fallback: fb });

    return {
      mode,
      chart1: read("--chart-1", fallback.chart1),
      chart2: read("--chart-2", fallback.chart2),
      chart3: read("--chart-3", fallback.chart3),
      chart4: read("--chart-4", fallback.chart4),
      chart5: read("--chart-5", fallback.chart5),
      foreground: read("--foreground", fallback.foreground),
      mutedForeground: read("--muted-foreground", fallback.mutedForeground),
      muted: read("--muted", fallback.muted),
      border: read("--border", fallback.border),
      card: read("--card", fallback.card),
    };
  }, [mode, mounted]);
}
