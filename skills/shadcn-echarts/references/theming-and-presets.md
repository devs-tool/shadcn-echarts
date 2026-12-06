# Theming, CSS Tokens & Minimal Presets

## Live Dark / Light Theme Sync

By default, omitting `theme` (`theme={undefined}`) on `Chart` / `ChartProvider` enables automatic dark/light mode sync (do **not** pass `theme="auto"` — any defined string, including `"auto"`, is treated as a custom registered theme name and disables the DOM/media theme observer):

1. Watches `document.documentElement` mutations for `class`, `data-theme`, `data-mode`, and `data-color-scheme`, plus `window.matchMedia('(prefers-color-scheme: dark)')`.
2. Calls `registerShadcnTheme(mode)`, which reads live CSS custom properties via `extractShadcnColors()`:
   - Series colors: `--chart-1` through `--chart-5`
   - Surface & typography: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground`, `--border`, `--input`, `--primary`, `--primary-foreground`
3. Converts modern CSS color formats (`oklch(...)` with alpha, `color-mix(...)`, `var(--...)`) into explicit `rgb(...)` / `rgba(...)` strings using browser `CSS.supports` + `getComputedStyle` on the client and `culori` during SSR fallback (`resolveColor()`).
4. Calls `buildEChartsTheme(colors, mode)` to register `shadcn-light` or `shadcn-dark` and applies it dynamically via ECharts `setTheme`.

## Using CSS Variables Inside `option`

`<Chart>` does **not** automatically resolve CSS variables inside your `option` object (it only applies `applyMinimalPreset` automatically when `preset` is `true`). When you pass `"var(--chart-1)"`, `oklch(...)`, `oklab(...)`, or `color-mix(...)` inside custom `option` fields, explicitly opt in with `resolveOptionColorTokens(option)` (from `@devstool/shadcn-echarts/themes` or `@/lib/shadcn-echarts/themes`), which recursively resolves color keys (`color`, `color0`, `borderColor`, `borderColor0`, `textBorderColor`, `textShadowColor`, `backgroundColor`, `areaColor`, `fillerColor`, `shadowColor`, nested gradient `colorStops`, and nested color stop arrays such as gauge `axisLine.lineStyle.color`).

To keep colors reactive on dark ↔ light flips without unmounting the chart, call `resolveOptionColorTokens(option)` inside `React.useMemo` with `useEChartsTheme().mode` in the dependency array:

```tsx
"use client";

import { HeatmapChart } from "@/components/charts/heatmap-chart";
import { useEChartsTheme } from "@/hooks/use-echarts-theme";
import { resolveOptionColorTokens } from "@/lib/shadcn-echarts/themes"; // or "@devstool/shadcn-echarts/themes"
import { useMemo } from "react";

export function CohortHeatmap({ data }: { data: [number, number, number][] }) {
  const { mode } = useEChartsTheme();

  const option = useMemo(
    () =>
      resolveOptionColorTokens({
        xAxis: { type: "category" as const, data: ["W0", "W1", "W2", "W3"] },
        yAxis: { type: "category" as const, data: ["Sep", "Oct"] },
        visualMap: {
          show: false,
          min: 0,
          max: 100,
          inRange: {
            color: ["var(--muted)", "var(--chart-3)", "var(--chart-1)"],
          },
        },
        series: [
          {
            type: "heatmap" as const,
            data,
            itemStyle: { borderColor: "var(--card)", borderWidth: 2 },
          },
        ],
      }),
    [data, mode],
  );

  return <HeatmapChart option={option} height={240} />;
}
```

## Defaults-Only Minimal Preset (`preset={true}`)

`applyMinimalPreset` merges clean defaults **without overwriting user-specified keys**:

- **Grid & axes (ECharts 6):** `left: 12`, `right: 12`, `top: 8`, `bottom: 12`, `outerBoundsMode: "same"`, `outerBoundsContain: "axisLabel"`. Disables splitLine on category `yAxis`.
- **Tooltips:** `renderMode: "html"`, `appendToBody: true`, `confine: true`. If neither top-level `tooltip.formatter` nor any `series[].tooltip.formatter` is supplied, injects a clean shadcn popover HTML formatter.
- **Series defaults:** Rounded corners (`[6, 6, 6, 6]`, or `6` for polar) and `barMaxWidth: 48` on bars, `showSymbol: false` defaults on lines, type-specific `emphasis.focus` (`"adjacency"` for graph/sankey, `"self"` for heatmap/themeRiver, `"descendant"` for tree, `"series"` fallback).

Opt out globally (`<ChartProvider preset={false}>`) or per chart (`preset={false}`).
