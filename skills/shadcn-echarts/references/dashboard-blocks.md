# Composing Multi-Chart Dashboard Blocks

## Architecture Guidelines

1. **Install only the chart components the screen needs:**
   ```bash
   npx shadcn@latest add devs-tool/shadcn-echarts/area-chart \
     devs-tool/shadcn-echarts/bar-chart \
     devs-tool/shadcn-echarts/heatmap-chart \
     devs-tool/shadcn-echarts/funnel-chart
   ```
2. **Use `@container` or responsive grid spans with fixed chart heights:**
   - Every `Chart` defaults to `autoResize: true` (`ResizeObserver`), so charts automatically adapt when cards resize across Desktop, Tablet, and Mobile widths.
   - Always give each panel explicit pixel `height` (`210`–`280`) to maintain zero CLS.
3. **Sync all chart options in a block to one `useEChartsTheme().mode`:**
   - Recompute memoized options when `mode` switches so gradient fills, border strokes (`"var(--card)"`), and color scales (`inRange.color`) invert cleanly between light and dark themes.
4. **Enforce crisp monochrome label contrast:**
   - In `FunnelChart` and `TreemapChart`, high-emphasis slices (`"var(--chart-1)"` / `"var(--chart-2)"`) invert brightness between light mode (dark fill -> light `"var(--card)"` label) and dark mode (white fill -> dark `"var(--card)"` label). Always pair high-contrast slice fills with `label: { color: "var(--card)" }` and low-contrast fills (`"var(--muted)"` / `"var(--chart-4)"`) with `label: { color: "var(--foreground)" }`.
5. **Lazy-mount dense multi-chart pages & WebGL grids:**
   - If a page renders many WebGL or stacked charts below the fold, gate heavy cards with `IntersectionObserver` (`threshold: 0.02`, `rootMargin: "160px 0px"`) so charts mount smoothly before scrolling into view while staying well within browser WebGL context budgets.

## Proven 4–5 Panel Archetypes

- **SaaS Revenue & Retention:** Top KPI row -> `AreaChart` (MRR/expansion stacked lines, 7 cols) + `BarChart` (bookings by tier, 5 cols) -> `HeatmapChart` (cohort retention matrix, 7 cols) + `FunnelChart` (onboarding conversion, 5 cols).
- **Observability & APM:** Top KPI row -> `LineChart` (p50/p95/p99 latencies, 8 cols) + `GaugeChart` (error budget, 4 cols) -> `BarChart` (stacked 2xx/4xx/5xx, 5 cols) + `SankeyChart` (gateway-to-store routing, 7 cols).
- **Financial Trading Desk:** Top KPI row -> `CandlestickChart` (intraday OHLC, 8 cols) + `TreemapChart` (strategy allocation, 4 cols) -> `BarChart` (volume profile, 6 cols) + `LineChart` (realized volatility, 6 cols).
- **Geo Operations:** Top KPI row -> `LinesChart` + GeoJSON basemap (`geo` corridors, 7 cols) + `BarChart` (regional egress, 5 cols) -> `CalendarChart` (90-day incident/deployment density, 12 cols).
