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
   - Recompute memoized options when `mode` switches and resolve any `"var(--...)"` tokens via `resolveOptionColorTokens(option)` (or `resolveColor(getCSSVariable(...))`) so gradient fills, border strokes (`"var(--card)"`), and color scales (`inRange.color`) invert cleanly between light and dark themes.
4. **Enforce crisp monochrome label contrast:**
   - In `FunnelChart` and `TreemapChart`, high-emphasis slices (`"var(--chart-1)"` / `"var(--chart-2)"`) invert brightness between light mode (dark fill -> light `"var(--card)"` label) and dark mode (white fill -> dark `"var(--card)"` label). Always pair high-contrast slice fills with resolved `label.color` matching `--card` and low-contrast fills (`--muted` / `--chart-4`) with resolved `label.color` matching `--foreground` (using `resolveOptionColorTokens(option)` or `resolveColor`).
5. **Lazy-mount dense multi-chart pages & manage WebGL budgets:**
   - For heavy 2D dashboards below the fold, one-shot `IntersectionObserver` gating (`threshold: 0.02`, `rootMargin: "160px 0px"`) defers initial mount until near-viewport.
   - Note that one-shot `IntersectionObserver` gating **only defers initial mount** and does **not** release or limit active WebGL contexts once mounted (contexts stay allocated until unmount/dispose). For multi-card 3D/GL grids, either unmount off-screen 3D/GL cards when they leave the viewport (`setShouldMount(entry.isIntersecting)` without disconnecting) or cap simultaneously mounted WebGL charts per page (browsers cap active WebGL contexts at ~8–16 per tab; use tabs or pagination for large galleries).

## Proven 4–5 Panel Archetypes

- **SaaS Revenue & Retention:** Top KPI row -> `AreaChart` (MRR/expansion stacked lines, 7 cols) + `BarChart` (bookings by tier, 5 cols) -> `HeatmapChart` (cohort retention matrix, 7 cols) + `FunnelChart` (onboarding conversion, 5 cols).
- **Observability & APM:** Top KPI row -> `LineChart` (p50/p95/p99 latencies, 8 cols) + `GaugeChart` (error budget, 4 cols) -> `BarChart` (stacked 2xx/4xx/5xx, 5 cols) + `SankeyChart` (gateway-to-store routing, 7 cols).
- **Financial Trading Desk:** Top KPI row -> `CandlestickChart` (intraday OHLC, 8 cols) + `TreemapChart` (strategy allocation, 4 cols) -> `BarChart` (volume profile, 6 cols) + `LineChart` (realized volatility, 6 cols).
- **Geo Operations:** Top KPI row -> `LinesChart` + GeoJSON basemap (`geo` corridors, 7 cols) + `BarChart` (regional egress, 5 cols) -> `CalendarChart` (90-day incident/deployment density, 12 cols).
