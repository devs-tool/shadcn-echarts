export const DEMO_SOURCES: Record<string, string> = {
  "area-chart": `"use client"

import { AreaChart } from "@/components/charts/area-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  grid: { left: 16, right: 16, top: 20, bottom: 24, containLabel: true },
  xAxis: {
    type: "category" as const,
    boundaryGap: false,
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  yAxis: { type: "value" as const },
  series: [
    {
      name: "Requests",
      type: "line" as const,
      smooth: true,
      data: [1420, 1890, 1650, 2340, 2790, 2410, 3120],
      areaStyle: { opacity: 0.16 },
    },
    {
      name: "Cached",
      type: "line" as const,
      smooth: true,
      data: [980, 1280, 1190, 1680, 1980, 1790, 2380],
      areaStyle: { opacity: 0.08 },
    },
  ],
}

export function AreaChartExample() {
  return <AreaChart option={option} height={300} />
}`,

  "bar-chart": `"use client"

import { BarChart } from "@/components/charts/bar-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  legend: { top: 0, right: 0 },
  grid: { left: 16, right: 16, top: 36, bottom: 24, containLabel: true },
  xAxis: {
    type: "category" as const,
    data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  yAxis: { type: "value" as const },
  series: [
    {
      name: "Registry",
      type: "bar" as const,
      stack: "total",
      data: [320, 380, 410, 460, 520, 490, 560, 610, 580, 640, 710, 790],
    },
    {
      name: "npm",
      type: "bar" as const,
      stack: "total",
      data: [180, 210, 240, 260, 290, 310, 330, 360, 340, 390, 420, 460],
    },
  ],
}

export function BarChartExample() {
  return <BarChart option={option} height={300} />
}`,

  "boxplot-chart": `"use client"

import { BoxplotChart } from "@/components/charts/boxplot-chart"

const option = {
  tooltip: { trigger: "item" as const },
  xAxis: { type: "category" as const, data: ["API", "Edge", "SSR", "Canvas", "SVG"] },
  yAxis: { type: "value" as const, axisLabel: { formatter: "{value}ms" } },
  series: [
    {
      name: "Latency",
      type: "boxplot" as const,
      data: [
        [18, 28, 34, 46, 62],
        [12, 18, 24, 31, 44],
        [24, 34, 42, 55, 74],
        [8, 12, 16, 22, 30],
        [11, 16, 21, 29, 39],
      ],
    },
  ],
}

export function BoxplotChartExample() {
  return <BoxplotChart option={option} height={300} />
}`,

  "calendar-chart": `"use client"

import { CalendarChart } from "@/components/charts/calendar-chart"

const data: [string, number][] = [
  ["2026-01-04", 3],
  ["2026-01-12", 7],
  ["2026-02-02", 9],
  ["2026-02-18", 5],
  ["2026-03-09", 8],
  ["2026-04-14", 6],
]

const option = {
  tooltip: { position: "top" as const },
  visualMap: { min: 0, max: 10, show: false },
  calendar: { range: ["2026-01-01", "2026-05-20"], cellSize: ["auto", 18] },
  series: [{ type: "heatmap" as const, coordinateSystem: "calendar" as const, data }],
}

export function CalendarChartExample() {
  return <CalendarChart option={option} height={240} />
}`,

  "candlestick-chart": `"use client"

import { CandlestickChart } from "@/components/charts/candlestick-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  xAxis: { type: "category" as const, data: ["M1", "M2", "M3", "M4", "M5", "M6"] },
  yAxis: { type: "value" as const, scale: true },
  series: [
    {
      name: "Index",
      type: "candlestick" as const,
      data: [
        [112, 124, 108, 129],
        [124, 118, 115, 130],
        [118, 132, 116, 136],
        [132, 127, 122, 138],
        [127, 141, 125, 146],
        [141, 152, 138, 156],
      ],
    },
  ],
}

export function CandlestickChartExample() {
  return <CandlestickChart option={option} height={300} />
}`,

  "chord-chart": `"use client"

import { ChordChart } from "@/components/charts/chord-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "chord" as const,
      radius: ["66%", "76%"],
      data: [{ name: "Core" }, { name: "Themes" }, { name: "Presets" }, { name: "SSR" }],
      links: [
        { source: "Core", target: "Themes", value: 18 },
        { source: "Core", target: "Presets", value: 14 },
        { source: "Themes", target: "Presets", value: 10 },
        { source: "Core", target: "SSR", value: 9 },
      ],
    },
  ],
}

export function ChordChartExample() {
  return <ChordChart option={option} height={300} />
}`,

  "custom-chart": `"use client"

import { CustomChart } from "@/components/charts/custom-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  xAxis: { type: "value" as const, min: 0, max: 100 },
  yAxis: { type: "category" as const, data: ["Parse", "Theme", "Layout", "Paint"] },
  series: [
    {
      type: "custom" as const,
      renderItem: (_params: unknown, api: any) => {
        const idx = api.value(0)
        const start = api.coord([api.value(1), idx])
        const end = api.coord([api.value(2), idx])
        const h = api.size([0, 1])[1] * 0.42
        return {
          type: "rect",
          shape: { x: start[0], y: start[1] - h / 2, width: end[0] - start[0], height: h, r: 5 },
          style: api.style(),
        }
      },
      data: [[0, 4, 28], [1, 18, 52], [2, 42, 78], [3, 66, 94]],
    },
  ],
}

export function CustomChartExample() {
  return <CustomChart option={option} height={300} />
}`,

  "funnel-chart": `"use client"

import { FunnelChart } from "@/components/charts/funnel-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      name: "Conversion",
      type: "funnel" as const,
      gap: 4,
      data: [
        { value: 100, name: "Visited" },
        { value: 74, name: "Explored" },
        { value: 48, name: "Copied CLI" },
        { value: 29, name: "Installed" },
      ],
    },
  ],
}

export function FunnelChartExample() {
  return <FunnelChart option={option} height={300} />
}`,

  "gauge-chart": `"use client"

import { GaugeChart } from "@/components/charts/gauge-chart"

const option = {
  series: [
    {
      name: "Cache efficiency",
      type: "gauge" as const,
      startAngle: 205,
      endAngle: -25,
      progress: { show: true, width: 12, roundCap: true },
      pointer: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      detail: { formatter: "{value}%" },
      data: [{ value: 94, name: "Cache hit rate" }],
    },
  ],
}

export function GaugeChartExample() {
  return <GaugeChart option={option} height={300} />
}`,

  "geo-chart": `"use client"

import * as echarts from "echarts/core"
import { GeoChart } from "@/components/charts/geo-chart"

// Register your GeoJSON map once before rendering
// echarts.registerMap("USA", usaGeoJson, {
//   Alaska: { left: -131, top: 25, width: 15 },
//   Hawaii: { left: -110, top: 28, width: 5 },
// })

const option = {
  tooltip: { trigger: "item" as const },
  geo: { map: "USA", roam: false },
  series: [
    {
      name: "Edge POPs",
      type: "scatter" as const,
      coordinateSystem: "geo" as const,
      data: [
        { name: "San Francisco", value: [-122.42, 37.77, 56] },
        { name: "Chicago", value: [-87.63, 41.88, 54] },
        { name: "New York", value: [-74.01, 40.71, 66] },
      ],
    },
  ],
}

export function GeoChartExample() {
  return <GeoChart option={option} height={300} />
}`,

  "graph-chart": `"use client"

import { GraphChart } from "@/components/charts/graph-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "graph" as const,
      layout: "none" as const,
      symbolSize: 28,
      label: { show: true },
      data: [
        { name: "Chart", x: 180, y: 120 },
        { name: "Theme", x: 70, y: 55 },
        { name: "Preset", x: 70, y: 185 },
        { name: "2D", x: 300, y: 55 },
        { name: "3D", x: 300, y: 185 },
      ],
      links: [
        { source: "Theme", target: "Chart" },
        { source: "Preset", target: "Chart" },
        { source: "Chart", target: "2D" },
        { source: "Chart", target: "3D" },
      ],
    },
  ],
}

export function GraphChartExample() {
  return <GraphChart option={option} height={300} />
}`,

  "heatmap-chart": `"use client"

import { HeatmapChart } from "@/components/charts/heatmap-chart"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
const hours = ["08h", "10h", "12h", "14h", "16h", "18h", "20h"]
const data: [number, number, number][] = [
  [0, 0, 2], [1, 0, 5], [2, 0, 7], [3, 0, 4], [4, 0, 6], [5, 0, 3], [6, 0, 1],
  [0, 1, 3], [1, 1, 8], [2, 1, 9], [3, 1, 7], [4, 1, 5], [5, 1, 4], [6, 1, 2],
  [0, 2, 4], [1, 2, 6], [2, 2, 10], [3, 2, 8], [4, 2, 9], [5, 2, 5], [6, 2, 3],
]

const option = {
  tooltip: { position: "top" as const },
  xAxis: { type: "category" as const, data: hours },
  yAxis: { type: "category" as const, data: days },
  visualMap: { min: 0, max: 10, show: false },
  series: [{ name: "Builds", type: "heatmap" as const, data }],
}

export function HeatmapChartExample() {
  return <HeatmapChart option={option} height={300} />
}`,

  "line-chart": `"use client"

import { LineChart } from "@/components/charts/line-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  legend: { top: 0, right: 0 },
  xAxis: {
    type: "category" as const,
    boundaryGap: false,
    data: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"],
  },
  yAxis: { type: "value" as const, axisLabel: { formatter: "{value}ms" } },
  series: [
    { name: "P99", type: "line" as const, smooth: true, data: [148, 132, 168, 212, 194, 176, 152] },
    { name: "P50", type: "line" as const, smooth: true, data: [42, 38, 51, 64, 58, 49, 44] },
  ],
}

export function LineChartExample() {
  return <LineChart option={option} height={300} />
}`,

  "lines-chart": `"use client"

import { LinesChart } from "@/components/charts/lines-chart"

const option = {
  geo: { map: "USA", roam: false },
  series: [
    {
      name: "Replication",
      type: "lines" as const,
      coordinateSystem: "geo" as const,
      lineStyle: { width: 1.5, curveness: 0.22 },
      data: [
        { coords: [[-122.42, 37.77], [-87.63, 41.88]] },
        { coords: [[-87.63, 41.88], [-74.01, 40.71]] },
        { coords: [[-96.8, 32.78], [-80.19, 25.76]] },
      ],
    },
  ],
}

export function LinesChartExample() {
  return <LinesChart option={option} height={300} />
}`,

  "map-chart": `"use client"

import { MapChart } from "@/components/charts/map-chart"

const option = {
  tooltip: { trigger: "item" as const },
  visualMap: { min: 10, max: 100, show: false },
  series: [
    {
      name: "Requests",
      type: "map" as const,
      map: "USA",
      data: [
        { name: "California", value: 98 },
        { name: "New York", value: 95 },
        { name: "Texas", value: 92 },
        { name: "Washington", value: 89 },
      ],
    },
  ],
}

export function MapChartExample() {
  return <MapChart option={option} height={300} />
}`,

  "matrix-chart": `"use client"

import { MatrixChart } from "@/components/charts/matrix-chart"

const labels = ["Area", "Bar", "Line", "Pie", "Radar"]
const option = {
  tooltip: { position: "top" as const },
  xAxis: { type: "category" as const, data: labels },
  yAxis: { type: "category" as const, data: labels },
  visualMap: { min: 0, max: 10, show: false },
  series: [
    {
      name: "Co-occurrence",
      type: "heatmap" as const,
      data: [
        [0, 0, 10], [1, 0, 8], [2, 0, 9],
        [0, 1, 8], [1, 1, 10], [2, 1, 7],
        [0, 2, 9], [1, 2, 7], [2, 2, 10],
      ],
    },
  ],
}

export function MatrixChartExample() {
  return <MatrixChart option={option} height={300} />
}`,

  "parallel-chart": `"use client"

import { ParallelChart } from "@/components/charts/parallel-chart"

const option = {
  parallelAxis: [
    { dim: 0, name: "Size" },
    { dim: 1, name: "Paint" },
    { dim: 2, name: "FPS" },
    { dim: 3, name: "Score" },
  ],
  series: [
    {
      type: "parallel" as const,
      data: [
        [18, 6, 60, 96],
        [24, 8, 60, 94],
        [32, 11, 58, 91],
        [44, 15, 55, 86],
      ],
    },
  ],
}

export function ParallelChartExample() {
  return <ParallelChart option={option} height={300} />
}`,

  "pictorial-bar-chart": `"use client"

import { PictorialBarChart } from "@/components/charts/pictorial-bar-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  xAxis: { type: "category" as const, data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  yAxis: { type: "value" as const },
  series: [
    {
      name: "Throughput",
      type: "pictorialBar" as const,
      symbol: "roundRect",
      symbolRepeat: true,
      symbolSize: ["62%", 6],
      symbolMargin: 3,
      data: [62, 78, 94, 81, 108, 72, 88],
    },
  ],
}

export function PictorialBarChartExample() {
  return <PictorialBarChart option={option} height={300} />
}`,

  "pie-chart": `"use client"

import { PieChart } from "@/components/charts/pie-chart"

const option = {
  tooltip: { trigger: "item" as const },
  legend: { bottom: 0 },
  series: [
    {
      name: "Framework share",
      type: "pie" as const,
      radius: ["54%", "78%"],
      center: ["50%", "42%"],
      padAngle: 2,
      itemStyle: { borderRadius: 6 },
      label: { show: false },
      data: [
        { name: "Next.js", value: 44 },
        { name: "Vite", value: 27 },
        { name: "React Router", value: 16 },
        { name: "Astro", value: 13 },
      ],
    },
  ],
}

export function PieChartExample() {
  return <PieChart option={option} height={300} />
}`,

  "radar-chart": `"use client"

import { RadarChart } from "@/components/charts/radar-chart"

const option = {
  tooltip: { trigger: "item" as const },
  legend: { bottom: 0 },
  radar: {
    radius: "60%",
    indicator: [
      { name: "Tree-shake", max: 100 },
      { name: "Theme sync", max: 100 },
      { name: "SSR SVG", max: 100 },
      { name: "Types", max: 100 },
      { name: "Registry", max: 100 },
      { name: "Presets", max: 100 },
    ],
  },
  series: [
    {
      type: "radar" as const,
      data: [
        { name: "shadcn-echarts", value: [96, 98, 94, 97, 99, 95] },
        { name: "Baseline", value: [54, 48, 40, 72, 35, 52] },
      ],
    },
  ],
}

export function RadarChartExample() {
  return <RadarChart option={option} height={300} />
}`,

  "sankey-chart": `"use client"

import { SankeyChart } from "@/components/charts/sankey-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "sankey" as const,
      data: [
        { name: "Docs" },
        { name: "GitHub" },
        { name: "shadcn CLI" },
        { name: "npm" },
        { name: "2D Charts" },
        { name: "3D Charts" },
      ],
      links: [
        { source: "Docs", target: "shadcn CLI", value: 48 },
        { source: "Docs", target: "npm", value: 26 },
        { source: "GitHub", target: "shadcn CLI", value: 32 },
        { source: "shadcn CLI", target: "2D Charts", value: 68 },
        { source: "npm", target: "2D Charts", value: 36 },
      ],
    },
  ],
}

export function SankeyChartExample() {
  return <SankeyChart option={option} height={300} />
}`,

  "scatter-chart": `"use client"

import { ScatterChart } from "@/components/charts/scatter-chart"

const option = {
  tooltip: { trigger: "item" as const },
  xAxis: { type: "value" as const, name: "kB" },
  yAxis: { type: "value" as const, name: "ms" },
  series: [
    {
      name: "2D modules",
      type: "scatter" as const,
      symbolSize: 10,
      data: [[14, 4.2], [18, 5.1], [22, 6.4], [27, 7.0], [31, 8.3]],
    },
  ],
}

export function ScatterChartExample() {
  return <ScatterChart option={option} height={300} />
}`,

  "sunburst-chart": `"use client"

import { SunburstChart } from "@/components/charts/sunburst-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "sunburst" as const,
      radius: ["22%", "88%"],
      data: [
        {
          name: "2D",
          children: [
            { name: "Axis", value: 10 },
            { name: "Radial", value: 7 },
            { name: "Graph", value: 5 },
          ],
        },
        {
          name: "3D",
          children: [
            { name: "3D", value: 7 },
            { name: "GL", value: 3 },
          ],
        },
      ],
    },
  ],
}

export function SunburstChartExample() {
  return <SunburstChart option={option} height={300} />
}`,

  "theme-river-chart": `"use client"

import { ThemeRiverChart } from "@/components/charts/theme-river-chart"

const option = {
  tooltip: { trigger: "axis" as const },
  singleAxis: { type: "time" as const },
  series: [
    {
      type: "themeRiver" as const,
      data: [
        ["2026/01/01", 12, "Bar"],
        ["2026/02/01", 18, "Bar"],
        ["2026/03/01", 24, "Bar"],
        ["2026/01/01", 10, "Area"],
        ["2026/02/01", 15, "Area"],
        ["2026/03/01", 20, "Area"],
      ],
    },
  ],
}

export function ThemeRiverChartExample() {
  return <ThemeRiverChart option={option} height={300} />
}`,

  "tree-chart": `"use client"

import { TreeChart } from "@/components/charts/tree-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "tree" as const,
      data: [
        {
          name: "Chart",
          children: [
            { name: "2D", children: [{ name: "Area" }, { name: "Bar" }, { name: "Line" }] },
            { name: "Themes", children: [{ name: "Light" }, { name: "Dark" }] },
            { name: "SSR", children: [{ name: "SVG" }] },
          ],
        },
      ],
    },
  ],
}

export function TreeChartExample() {
  return <TreeChart option={option} height={300} />
}`,

  "treemap-chart": `"use client"

import { TreemapChart } from "@/components/charts/treemap-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      name: "Modules",
      type: "treemap" as const,
      roam: false,
      breadcrumb: { show: false },
      data: [
        { name: "Cartesian 2D", value: 10 },
        { name: "Distribution", value: 7 },
        { name: "3D & WebGL", value: 10 },
        { name: "Relational", value: 4 },
        { name: "Spatial & matrix", value: 5 },
      ],
    },
  ],
}

export function TreemapChartExample() {
  return <TreemapChart option={option} height={300} />
}`,

  "bar-3d-chart": `"use client"

import { Bar3DChart } from "@/components/charts/bar-3d-chart"

const hours = ["00h", "04h", "08h", "12h", "16h", "20h"]
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
const data: [number, number, number][] = days.flatMap((_, day) =>
  hours.map((__, hour) => [hour, day, ((day * 5 + hour * 3) % 14) + 4]),
)

const option = {
  tooltip: { trigger: "item" as const },
  visualMap: { show: false, min: 4, max: 18 },
  xAxis3D: { type: "category" as const, data: hours },
  yAxis3D: { type: "category" as const, data: days },
  zAxis3D: { type: "value" as const },
  grid3D: { boxWidth: 140, boxDepth: 85, boxHeight: 75 },
  series: [{ type: "bar3D", shading: "lambert", data }],
}

export function Bar3DChartExample() {
  return <Bar3DChart option={option} height={340} />
}`,

  "globe-3d-chart": `"use client"

import { Globe3DChart } from "@/components/charts/globe-3d-chart"

const option = {
  tooltip: { trigger: "item" as const },
  globe: {
    shading: "lambert" as const,
    atmosphere: { show: true },
    viewControl: { autoRotate: true },
  },
  series: [
    {
      name: "Edge POPs",
      type: "scatter3D",
      coordinateSystem: "globe",
      symbolSize: 8,
      data: [
        { name: "San Francisco", value: [-122.42, 37.77, 18] },
        { name: "New York", value: [-74.01, 40.71, 24] },
        { name: "London", value: [-0.12, 51.51, 22] },
        { name: "Tokyo", value: [139.69, 35.69, 25] },
      ],
    },
  ],
}

export function Globe3DChartExample() {
  return <Globe3DChart option={option} height={340} />
}`,

  "graph-gl-chart": `"use client"

import { GraphGLChart } from "@/components/charts/graph-gl-chart"

const option = {
  tooltip: { trigger: "item" as const },
  series: [
    {
      type: "graphGL",
      layout: "forceAtlas2",
      forceAtlas2: { steps: 1, stopThreshold: 1, edgeWeightInfluence: 4 },
      nodes: [
        { name: "Edge", x: -10, y: 8, value: 14 },
        { name: "Router", x: 0, y: 0, value: 18 },
        { name: "Worker", x: 12, y: 6, value: 12 },
        { name: "Store", x: 4, y: -10, value: 10 },
      ],
      edges: [
        { source: "Edge", target: "Router" },
        { source: "Router", target: "Worker" },
        { source: "Router", target: "Store" },
      ],
    },
  ],
}

export function GraphGLChartExample() {
  return <GraphGLChart option={option} height={340} />
}`,

  "line-3d-chart": `"use client"

import { Line3DChart } from "@/components/charts/line-3d-chart"

const points = Array.from({ length: 200 }, (_, i) => {
  const t = (i / 200) * Math.PI * 8
  const r = 0.35 + (i / 200) * 0.65
  return [Math.cos(t) * r, Math.sin(t) * r, i / 200]
})

const option = {
  visualMap: { show: false, dimension: 2, min: 0, max: 1 },
  xAxis3D: { type: "value" as const },
  yAxis3D: { type: "value" as const },
  zAxis3D: { type: "value" as const },
  grid3D: { boxWidth: 100, boxDepth: 100, boxHeight: 90 },
  series: [{ type: "line3D", data: points, lineStyle: { width: 3 } }],
}

export function Line3DChartExample() {
  return <Line3DChart option={option} height={340} />
}`,

  "lines-3d-chart": `"use client"

import { Lines3DChart } from "@/components/charts/lines-3d-chart"

const option = {
  globe: {
    shading: "lambert" as const,
    viewControl: { autoRotate: true },
  },
  series: [
    {
      type: "lines3D",
      coordinateSystem: "globe",
      effect: { show: true, trailWidth: 2, trailLength: 0.25 },
      lineStyle: { width: 1.25, opacity: 0.4 },
      data: [
        [[-122.42, 37.77], [-74.01, 40.71]],
        [[-74.01, 40.71], [-0.12, 51.51]],
        [[103.82, 1.35], [139.69, 35.69]],
      ],
    },
  ],
}

export function Lines3DChartExample() {
  return <Lines3DChart option={option} height={340} />
}`,

  "lines-gl-chart": `"use client"

import * as echarts from "echarts/core"
import { GeoComponent } from "echarts/components"
import { LinesGLChart } from "@/components/charts/lines-gl-chart"

// Register GeoComponent and your GeoJSON map once before rendering:
// echarts.use([GeoComponent])
// echarts.registerMap("USA", usaGeoJson)

const option = {
  geo: { map: "USA", roam: true },
  series: [
    {
      type: "linesGL",
      coordinateSystem: "geo",
      lineStyle: { width: 1, opacity: 0.85, curveness: 0.22 },
      data: [
        { coords: [[-122.42, 37.77], [-87.63, 41.88]] },
        { coords: [[-87.63, 41.88], [-74.01, 40.71]] },
        { coords: [[-96.8, 32.78], [-80.19, 25.76]] },
      ],
    },
  ],
}

export function LinesGLChartExample() {
  return <LinesGLChart option={option} height={340} />
}`,

  "map-3d-chart": `"use client"

import * as echarts from "echarts/core"
import { GeoComponent } from "echarts/components"
import { Map3DChart } from "@/components/charts/map-3d-chart"

// Register GeoComponent and your GeoJSON map once before rendering:
// echarts.use([GeoComponent])
// echarts.registerMap("USA", usaGeoJson)

const option = {
  tooltip: { trigger: "item" as const },
  visualMap: { show: false, min: 60, max: 100 },
  series: [
    {
      type: "map3D",
      map: "USA",
      shading: "lambert",
      regionHeight: 2.6,
      data: [
        { name: "California", value: 98 },
        { name: "New York", value: 95 },
        { name: "Texas", value: 92 },
        { name: "Washington", value: 89 },
      ],
    },
  ],
}

export function Map3DChartExample() {
  return <Map3DChart option={option} height={340} />
}`,

  "scatter-3d-chart": `"use client"

import { Scatter3DChart } from "@/components/charts/scatter-3d-chart"

const option = {
  tooltip: { trigger: "item" as const },
  visualMap: { show: false, dimension: 2, min: 10, max: 90 },
  xAxis3D: { type: "value" as const, name: "X" },
  yAxis3D: { type: "value" as const, name: "Y" },
  zAxis3D: { type: "value" as const, name: "Z" },
  grid3D: { boxWidth: 105, boxDepth: 105, boxHeight: 90 },
  series: [
    {
      type: "scatter3D",
      symbolSize: 8,
      data: [
        [22, 24, 20],
        [55, 58, 48],
        [80, 32, 74],
        [44, 62, 54],
      ],
    },
  ],
}

export function Scatter3DChartExample() {
  return <Scatter3DChart option={option} height={340} />
}`,

  "scatter-gl-chart": `"use client"

import { ScatterGLChart } from "@/components/charts/scatter-gl-chart"

const points = Array.from({ length: 24000 }, (_, i) => [
  Math.sin(i * 0.017) * 28 + (i % 13),
  Math.cos(i * 0.019) * 24 + (i % 11),
])

const option = {
  tooltip: { trigger: "item" as const },
  xAxis: { type: "value" as const, scale: true },
  yAxis: { type: "value" as const, scale: true },
  series: [{ type: "scatterGL", symbolSize: 2.5, progressive: 1e5, data: points }],
}

export function ScatterGLChartExample() {
  return <ScatterGLChart option={option} height={340} />
}`,

  "surface-3d-chart": `"use client"

import { Surface3DChart } from "@/components/charts/surface-3d-chart"

const option = {
  tooltip: { trigger: "item" as const },
  visualMap: { show: false, dimension: 2, min: -0.9, max: 0.9 },
  xAxis3D: { type: "value" as const },
  yAxis3D: { type: "value" as const },
  zAxis3D: { type: "value" as const, min: -1, max: 1 },
  grid3D: { boxWidth: 110, boxDepth: 110, boxHeight: 75 },
  series: [
    {
      type: "surface",
      parametric: false,
      shading: "lambert",
      equation: {
        x: { step: 0.14, min: -3, max: 3 },
        y: { step: 0.14, min: -3, max: 3 },
        z: (x: number, y: number) =>
          Math.sin(x * x + y * y) * Math.exp(-0.12 * (x * x + y * y)),
      },
    },
  ],
}

export function Surface3DChartExample() {
  return <Surface3DChart option={option} height={340} />
}`,
};
