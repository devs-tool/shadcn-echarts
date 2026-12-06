# Complete 26 2D Charts Reference

## Component & Option Typing Rule

Every component exports a strict variant `XxxChartOption` requiring exact string literals for `series[].type`, axis types, and tooltip triggers. Inside `React.useMemo`, tag string literals with `as const` (`type: "bar" as const`, `trigger: "axis" as const`) or annotate `useMemo<BarChartOption>(...)`.

## Full 2D Inventory (26 Registry Slugs)

### Cartesian & Time-Series (9)
- **`area-chart` (`AreaChart`):** Uses ECharts `LineChart` with `areaStyle` (`opacity: 0.16`, `stack` optional). Add `boundaryGap: false` on `xAxis`.
- **`bar-chart` (`BarChart`):** Vertical, horizontal (`xAxis: { type: "value" }`, `yAxis: { type: "category" }`), stacked, or polar bars (`polar` + `angleAxis` + `radiusAxis`).
- **`line-chart` (`LineChart`):** Multi-series curves, percentile dashed envelopes (`lineStyle: { type: "dashed" }`), log/time axes.
- **`scatter-chart` (`ScatterChart`):** 2D correlations and bubble sizes via `[x, y, size]` + `symbolSize: (v) => ...`.
- **`boxplot-chart` (`BoxplotChart`):** `[min, Q1, median, Q3, max]` whiskers styled with `--chart-1` border and translucent fill.
- **`candlestick-chart` (`CandlestickChart`):** ECharts OHLC datum order is strictly **`[open, close, lowest, highest]`**. Style hollow bullish bars with `itemStyle: { color: "var(--card)", color0: "var(--chart-1)", borderColor: "var(--chart-1)", borderColor0: "var(--chart-1)" }` (wrap `option` with `resolveOptionColorTokens(option)` or pass resolved colors).
- **`pictorial-bar-chart` (`PictorialBarChart`):** Custom symbol repeat/scaled metric bars (`symbol: "roundRect"` or SVG `"path://..."`).
- **`theme-river-chart` (`ThemeRiverChart`):** Uses `singleAxis: { type: "time" }` and rows `[date, value, seriesName]`.
- **`custom-chart` (`CustomChart`):** Pass `renderItem(params, api)` returning ECharts graphic primitives (`rect`, `group`, `text`, etc.).

### Distribution & Hierarchy (7)
- **`pie-chart` (`PieChart`):** Pie, donut (`radius: ["45%", "75%"]`), or rose/nightingale (`roseType: "radius"`).
- **`funnel-chart` (`FunnelChart`):** Conversion pipelines. Set per-slice `label: { color: "var(--card)" }` on high-contrast slices (`chart1`–`chart3`) and wrap `option` with `resolveOptionColorTokens(option)` (or pass resolved colors) so text stays legible across dark/light themes.
- **`gauge-chart` (`GaugeChart`):** KPI ring dials (`progress: { show: true, roundCap: true }`, `axisLine.lineStyle.color: [[1, "var(--muted)"]]` wrapped via `resolveOptionColorTokens(option)`).
- **`radar-chart` (`RadarChart`):** Requires top-level `radar: { indicator: [{ name, max }] }` and `series: [{ type: "radar", data: [{ value: [...], name }] }]`.
- **`sunburst-chart` (`SunburstChart`):** Hierarchical ring partitions (`data: [{ name, value, children }]`, `radius: ["18%", "90%"]`).
- **`tree-chart` (`TreeChart`):** Orthogonal or radial tree (`layout: "orthogonal" | "radial"`, `expandAndCollapse: true`).
- **`treemap-chart` (`TreemapChart`):** Set `breadcrumb: { show: false }` for quiet cards and explicit per-node `label: { color }` for high-contrast fills.

### Relational & Network (4)
- **`chord-chart` (`ChordChart`):** Directional chord flows (`data` / `nodes` + `links` in ECharts 6 chord series).
- **`graph-chart` (`GraphChart`):** Force or circular node-edge graphs (`layout: "force" | "circular" | "none"`).
- **`parallel-chart` (`ParallelChart`):** High-dimensional comparisons requiring `parallelAxis: [{ dim: 0, name: "..." }, ...]`.
- **`sankey-chart` (`SankeyChart`):** Multi-stage attribution/service routing with `data: [{ name }]` and `links: [{ source, target, value }]`. Keep `right` padding (`~80px`) when right-side labels are long.

### Matrix & Calendar (3)
- **`calendar-chart` (`CalendarChart`):** Top-level `calendar: { range, cellSize: ["auto", 16] }` paired with `series: [{ type: "heatmap", coordinateSystem: "calendar", data: [["2026-08-01", 7]] }]`.
- **`heatmap-chart` (`HeatmapChart`):** X/Y category grids + `visualMap: { show: false, min, max, inRange: { color: [...] } }`.
- **`matrix-chart` (`MatrixChart`):** ECharts 6 top-level `matrix: { x: { data }, y: { data } }` coordinate system for structured tables/correlation cells.

### Geo & Spatial (3) — Map Registration Requirement

`GeoChart`, `MapChart`, and `LinesChart` **do not ship built-in world/country GeoJSON files**. Register your GeoJSON map once on the client before rendering:

```tsx
"use client";

import * as echarts from "echarts/core";
import { LinesChart } from "@/components/charts/lines-chart";
import usaGeoJson from "./usa.geo.json";

if (!echarts.getMap("USA")) {
  echarts.registerMap("USA", usaGeoJson as never, {
    Alaska: { left: -131, top: 25, width: 15 },
    Hawaii: { left: -110, top: 28, width: 5 },
  });
}
```

- **`geo-chart` (`GeoChart`):** `geo: { map: "USA", roam: true }` + `series: [{ type: "scatter", coordinateSystem: "geo", data: [[lon, lat, value]] }]`. Because `GeoChart` only registers `MapChart` + `GeoComponent`, call `echarts.use([ScatterChart])` (from `echarts/charts`) before rendering scatter overlays. Note that `GeoChartOption` is an alias for `MapChartOption` (which does not include `ScatterSeriesOption`), so cast `option as GeoChartOption` / `as never` when passing scatter overlays to `<GeoChart>`, or use `<Chart>` directly after calling `echarts.use([GeoComponent, ScatterChart])`.
- **`map-chart` (`MapChart`):** Choropleth `series: [{ type: "map", map: "USA", data: [{ name: "California", value: 98 }] }]` + `visualMap`.
- **`lines-chart` (`LinesChart`):** Origin-destination trajectories `series: [{ type: "lines", coordinateSystem: "geo", data: [{ coords: [[lon1, lat1], [lon2, lat2]] }] }]`.
