# Server-Side SVG Rendering (SSR)

Use `renderToSVGString` or `renderToSVGStringWithTheme` in React Server Components, Next.js Route Handlers, email generators, or Node workers to produce static SVG markup with zero browser DOM.

## Rules & Requirements

1. `@devstool/shadcn-echarts` and registry utilities have `"sideEffects": false` and never auto-register ECharts charts at module import time.
2. You **must call `echarts.use([...])`** with the exact `echarts/charts` and `echarts/components` modules used by your `option` before calling `renderToSVGString`. (`SVGRenderer` is registered automatically.)
3. `SSRRenderOptions` (`{ width, height, renderer?, animation? }`) **requires** explicit numeric `width` and `height` (there are no defaults). Animations stay enabled unless you explicitly pass `animation: false` (in `opts` or inside `option`), so pass `animation: false` for deterministic static SVG output. `SSRRenderOptions` has no `theme` or `preset` fields — wrap `option` with `applyMinimalPreset(option, { mode })` first if you want minimal preset defaults on the server.
4. Never pass `3D` / `echarts-gl` series (`bar3D`, `scatterGL`, `globe3D`, etc.) into `renderToSVGString`; `echarts-gl` is WebGL client-only.

## Route Handler / RSC Examples

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TitleComponent, LegendComponent } from "echarts/components";
import {
  applyMinimalPreset,
  renderToSVGString,
  renderToSVGStringWithTheme,
} from "@devstool/shadcn-echarts"; // or "@/lib/shadcn-echarts/core/ssr" + "@/lib/shadcn-echarts/presets/minimal"
import { buildEChartsTheme } from "@devstool/shadcn-echarts/themes"; // or "@/lib/shadcn-echarts/themes"

echarts.use([BarChart, LineChart, GridComponent, TitleComponent, LegendComponent]);

export function generateServerChartSvg() {
  const option = applyMinimalPreset(
    {
      xAxis: { type: "category", data: ["Mon", "Tue", "Wed", "Thu"] },
      yAxis: { type: "value" },
      series: [{ type: "bar", name: "Requests", data: [120, 195, 160, 240] }],
    },
    { mode: "light" },
  );

  return renderToSVGString(option, {
    width: 640,
    height: 320,
    animation: false,
  });
}

// Pass a registered theme name or an ECharts theme object (built via buildEChartsTheme) as the 3rd arg
export function generateDarkThemedSvg() {
  const darkTheme = buildEChartsTheme(
    {
      chart1: "#fafafa",
      chart2: "#d4d4d8",
      chart3: "#a1a1aa",
      chart4: "#71717a",
      chart5: "#3f3f46",
      background: "#09090b",
      foreground: "#fafafa",
      muted: "#27272a",
      mutedForeground: "#a1a1aa",
      border: "rgba(255,255,255,0.12)",
      primary: "#fafafa",
      primaryForeground: "#09090b",
    },
    "dark",
  );

  return renderToSVGStringWithTheme(
    {
      xAxis: { type: "category", data: ["Q1", "Q2", "Q3", "Q4"] },
      yAxis: { type: "value" },
      series: [{ type: "line", smooth: true, data: [42, 68, 75, 91] }],
    },
    { width: 640, height: 320, animation: false },
    darkTheme,
  );
}
```
