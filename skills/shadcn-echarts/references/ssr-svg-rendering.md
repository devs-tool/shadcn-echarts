# Server-Side SVG Rendering (SSR)

Use `renderToSVGString` or `renderToSVGStringWithTheme` in React Server Components, Next.js Route Handlers, email generators, or Node workers to produce static SVG markup with zero browser DOM.

## Rules & Requirements

1. `@devstool/shadcn-echarts` and registry utilities have `"sideEffects": false` and never auto-register ECharts charts at module import time.
2. You **must call `echarts.use([...])`** with the exact `echarts/charts` and `echarts/components` modules used by your `option` before calling `renderToSVGString`. (`SVGRenderer` is registered automatically.)
3. Always pass explicit `width` and `height` (defaults: `600x400`) and keep `animation: false` (default) for deterministic static SVG output.
4. Never pass `3D` / `echarts-gl` series (`bar3D`, `scatterGL`, `globe3D`, etc.) into `renderToSVGString`; `echarts-gl` is WebGL client-only.

## Route Handler / RSC Examples

```ts
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TitleComponent, LegendComponent } from "echarts/components";
import {
  renderToSVGString,
  renderToSVGStringWithTheme,
} from "@devstool/shadcn-echarts"; // or "@/lib/shadcn-echarts/core/ssr"

echarts.use([BarChart, LineChart, GridComponent, TitleComponent, LegendComponent]);

export function generateServerChartSvg() {
  return renderToSVGString(
    {
      xAxis: { type: "category", data: ["Mon", "Tue", "Wed", "Thu"] },
      yAxis: { type: "value" },
      series: [{ type: "bar", name: "Requests", data: [120, 195, 160, 240] }],
    },
    {
      width: 640,
      height: 320,
      theme: "shadcn-light",
      preset: true,
      animation: false,
    },
  );
}

// Inject explicit resolved palette tokens (e.g. from theme config) server-side
export function generateDarkThemedSvg() {
  return renderToSVGStringWithTheme(
    {
      xAxis: { type: "category", data: ["Q1", "Q2", "Q3", "Q4"] },
      yAxis: { type: "value" },
      series: [{ type: "line", smooth: true, data: [42, 68, 75, 91] }],
    },
    {
      chart1: "#fafafa",
      background: "#09090b",
      foreground: "#fafafa",
      muted: "#27272a",
      mutedForeground: "#a1a1aa",
      border: "rgba(255,255,255,0.12)",
    },
    "dark",
    { width: 640, height: 320 },
  );
}
```
