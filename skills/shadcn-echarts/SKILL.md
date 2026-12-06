---
name: shadcn-echarts
description: Build, style, theme, server-render, and compose data visualizations and dashboard blocks with shadcn-echarts (Apache ECharts v6 for shadcn/ui). Use whenever adding or debugging Area, Bar, Line, Pie, Heatmap, Candlestick, Sankey, Funnel, Gauge, Treemap, Sunburst, Boxplot, Radar, Geo, Map, Calendar, Matrix, Chord, Parallel, Custom, or multi-chart dashboards, live dark/light CSS token syncing, shadcn GitHub registry installs, or SSR SVG rendering via renderToSVGString.
license: MIT
metadata:
  author: devs-tool
  version: "0.4.0"
---

# shadcn-echarts

Apache ECharts v6 components styled cleanly for shadcn/ui: copy-and-own registry installs, automatic OKLCH/CSS token theme sync across light and dark mode, defaults-only presets, tree-shakeable 2D chart modules, and SSR SVG rendering.

## Core Decisions

1. **Choose install workflow first (inspect `components.json` and `package.json`):**
   - **Standalone shadcn registry (copy-and-own, recommended for app repos):** `npx shadcn@latest add devs-tool/shadcn-echarts/<chart-slug>` or `@devstool/<chart-slug>`. Installs files to `@components/charts/*`, `@lib/shadcn-echarts/*`, and `@hooks/use-echarts-theme.ts` with zero runtime dependency on `@devstool/shadcn-echarts` and zero collision with Recharts `ui/chart.tsx`.
   - **Tree-shakeable npm library:** `pnpm add @devstool/shadcn-echarts echarts react` with ESM/CJS unbundled subpaths (`@devstool/shadcn-echarts`, `@devstool/shadcn-echarts/themes`, `@devstool/shadcn-echarts/hooks`).
2. **Respect Next.js App Router `'use client'` boundaries:**
   - Every UI chart component (`BarChart`, `AreaChart`, `GeoChart`, etc.) is a client component. Wrap interactive wrappers with `'use client'`.
   - Server Components or Route Handlers rendering static markup must use `renderToSVGString` or `renderToSVGStringWithTheme` directly (never client components).
3. **Resolve `"var(--chart-1)"` / `oklch(...)` CSS tokens explicitly in custom options:**
   - The base `Chart` component runs `applyMinimalPreset` automatically (when `preset` is `true`), **not** `resolveOptionColorTokens`. ECharts Canvas/WebGL renderers cannot parse raw `"var(--chart-1)"` or `oklch(...)` strings inside custom `option` color fields on their own.
   - Wrap custom `option` objects containing CSS variables or modern color functions with `resolveOptionColorTokens(option)` (from `@devstool/shadcn-echarts/themes` or `@/lib/shadcn-echarts/themes`) — or read tokens via `resolveColor(getCSSVariable("--chart-1"))` — inside `useMemo` with `useEChartsTheme().mode` in the dependency array so tokens re-resolve immediately when `<html class="dark">` toggles.
4. **Never pass deprecated ECharts 5 options:**
   - `applyMinimalPreset` uses ECharts 6 outer-bounds grid positioning (`outerBoundsMode: "same"`, `outerBoundsContain: "axisLabel"`). Do not re-introduce `grid.containLabel`.
5. **For 3D & WebGL charts (`Bar3DChart`, `Globe3DChart`, `ScatterGLChart`, etc.):**
   - Defer to the sibling `shadcn-echarts-3d` skill (covers `echarts-gl@^2.1.0`, canvas locking, textures, camera sizing, and WebGL context limits).

## Quick Component Props Reference

All 26 2D chart components accept the same core props:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `option` | `EChartsCoreOption` (strict chart variant) | required | ECharts option object (`series[i].type` typed strictly; mark literal types `as const` in hooks) |
| `height` | `number \| string` | `"400px"` | Explicit container height (`Chart` uses `ResizeObserver` via `autoResize`) |
| `width` | `number \| string` | `"100%"` | Container width |
| `theme` | `string` | `undefined` | Omit (`undefined`) for automatic dark/light sync (`.dark`/`.light`, `data-theme`, `data-mode`, `prefers-color-scheme`), or pass `"light"`, `"dark"`, `"shadcn-light"`, `"shadcn-dark"`, or a custom theme name (never pass `"auto"`; theme objects are only for `initChart` / SSR helpers) |
| `preset` | `boolean` | `true` | Applies minimal shadcn defaults without overwriting explicit keys |
| `renderer` | `"canvas" \| "svg"` | `"canvas"` | Overridable per instance or via `<ChartProvider>` |
| `animateOnMount` | `boolean` | `true` | Seeds explicit 2D data frames so mount animations play reliably |
| `onEvents` | `Record<string, EChartsEventHandler>` | `undefined` | Binds ECharts events (e.g. `click`, `mouseover`, `datazoom`) |

## Deep References

Load only the specific reference file needed for your task:

- **CLI, GitHub registry targets, and npm package subpaths:** [references/cli-and-registry.md](references/cli-and-registry.md)
- **CSS token resolution, monochrome/custom themes, `ChartProvider`, and `applyMinimalPreset`:** [references/theming-and-presets.md](references/theming-and-presets.md)
- **Complete 26 2D chart catalog, GeoJSON registration, and strict option patterns:** [references/2d-charts-catalog.md](references/2d-charts-catalog.md)
- **Zero-runtime server SVG output with `renderToSVGString` / `renderToSVGStringWithTheme`:** [references/ssr-svg-rendering.md](references/ssr-svg-rendering.md)
- **Multi-chart dashboard block layouts, `@container` responsiveness, and high-contrast label tips:** [references/dashboard-blocks.md](references/dashboard-blocks.md)
