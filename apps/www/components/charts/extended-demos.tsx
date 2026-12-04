"use client";

import {
  BoxplotChart,
  ChordChart,
  CustomChart,
  GeoChart,
  GraphChart,
  LinesChart,
  MapChart,
  MatrixChart,
  ParallelChart,
  PictorialBarChart,
  SankeyChart,
  SunburstChart,
  ThemeRiverChart,
  TreeChart,
} from "@devstool/shadcn-echarts";
import * as React from "react";

import { ChartFrame } from "@/components/chart-frame";
import {
  ensureRegionsMapRegistered,
  USA_MAP_NAME,
} from "@/components/charts/geo-regions";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

export function BoxplotLatencyDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      grid: { left: 10, right: 12, top: 18, bottom: 22, containLabel: true },
      xAxis: {
        type: "category" as const,
        data: ["API", "Edge", "SSR", "Canvas", "SVG"],
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
        axisLabel: { formatter: "{value}ms" },
      },
      series: [
        {
          name: "Latency",
          type: "boxplot" as const,
          itemStyle: {
            color: tokens.muted,
            borderColor: tokens.chart1,
            borderWidth: 1.5,
          },
          data: [
            [18, 28, 34, 46, 62],
            [12, 18, 24, 31, 44],
            [24, 34, 42, 55, 74],
            [8, 12, 16, 22, 30],
            [11, 16, 21, 29, 39],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Boxplot chart">
      <BoxplotChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function ChordFlowDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          type: "chord" as const,
          clockwise: false,
          radius: ["66%", "76%"],
          label: { show: true, color: tokens.foreground, fontSize: 11 },
          lineStyle: { color: "source" as const, opacity: 0.45 },
          data: [
            { name: "Core", itemStyle: { color: tokens.chart1 } },
            { name: "Themes", itemStyle: { color: tokens.chart2 } },
            { name: "Presets", itemStyle: { color: tokens.chart3 } },
            { name: "SSR", itemStyle: { color: tokens.chart4 } },
          ],
          links: [
            { source: "Core", target: "Themes", value: 18 },
            { source: "Core", target: "Presets", value: 14 },
            { source: "Themes", target: "Presets", value: 10 },
            { source: "Core", target: "SSR", value: 9 },
            { source: "Themes", target: "SSR", value: 6 },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Chord chart">
      <ChordChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function CustomRangeDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 16, top: 18, bottom: 22, containLabel: true },
      xAxis: { type: "value" as const, min: 0, max: 100, splitNumber: 4 },
      yAxis: {
        type: "category" as const,
        data: ["Parse", "Theme", "Layout", "Paint"],
      },
      series: [
        {
          name: "Phase window",
          type: "custom" as const,
          renderItem: (
            _params: unknown,
            api: {
              value: (idx: number) => number;
              coord: (val: [number, number]) => [number, number];
              size: (val: [number, number]) => [number, number];
            },
          ) => {
            const categoryIndex = api.value(0);
            const start = api.coord([api.value(1), categoryIndex]);
            const end = api.coord([api.value(2), categoryIndex]);
            const barHeight = api.size([0, 1])[1] * 0.42;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - barHeight / 2,
                width: Math.max(4, end[0] - start[0]),
                height: barHeight,
                r: 5,
              },
              style: {
                fill: categoryIndex % 2 === 0 ? tokens.chart1 : tokens.chart3,
              },
            };
          },
          encode: { x: [1, 2], y: 0 },
          data: [
            [0, 4, 28],
            [1, 18, 52],
            [2, 42, 78],
            [3, 66, 94],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Custom chart">
      <CustomChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function GeoRegionsDemo({ height = 250 }: { height?: number }) {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: {
        trigger: "item" as const,
        formatter: (params: { name?: string; value?: number[] | number }) => {
          const score = Array.isArray(params.value)
            ? params.value[2]
            : params.value;
          return `${params.name ?? "Region"}: ${score ?? 0}ms`;
        },
      },
      geo: {
        map: USA_MAP_NAME,
        roam: false,
        top: 10,
        bottom: 10,
        itemStyle: {
          areaColor: tokens.muted,
          borderColor: tokens.border,
          borderWidth: 0.75,
        },
        emphasis: {
          itemStyle: { areaColor: tokens.chart4 },
          label: { show: false },
        },
      },
      series: [
        {
          name: "Edge POPs",
          type: "scatter" as const,
          coordinateSystem: "geo" as const,
          z: 4,
          animationDurationUpdate: 250,
          symbolSize: (val: number[]) => Math.max(7, (val[2] ?? 10) * 0.24),
          itemStyle: { color: tokens.chart1 },
          data: [
            { name: "San Francisco", value: [-122.42, 37.77, 56] },
            { name: "Seattle", value: [-122.33, 47.61, 38] },
            { name: "Los Angeles", value: [-118.24, 34.05, 52] },
            { name: "Denver", value: [-104.99, 39.74, 34] },
            { name: "Dallas", value: [-96.8, 32.78, 48] },
            { name: "Chicago", value: [-87.63, 41.88, 54] },
            { name: "Atlanta", value: [-84.39, 33.75, 42] },
            { name: "New York", value: [-74.01, 40.71, 66] },
            { name: "Boston", value: [-71.06, 42.36, 40] },
            { name: "Miami", value: [-80.19, 25.76, 36] },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Geo chart">
      <GeoChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function GraphNetworkDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          type: "graph" as const,
          layout: "none" as const,
          symbolSize: 28,
          roam: false,
          label: {
            show: true,
            fontSize: 10,
            color: tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
          },
          edgeSymbol: ["none", "arrow"],
          edgeSymbolSize: [4, 7],
          lineStyle: { color: tokens.chart3, width: 1.5, curveness: 0.14 },
          data: [
            { name: "Chart", x: 180, y: 120, itemStyle: { color: tokens.chart1 } },
            { name: "Theme", x: 70, y: 55, itemStyle: { color: tokens.chart2 } },
            { name: "Preset", x: 70, y: 185, itemStyle: { color: tokens.chart2 } },
            { name: "2D", x: 300, y: 55, itemStyle: { color: tokens.chart3 } },
            { name: "3D", x: 300, y: 185, itemStyle: { color: tokens.chart3 } },
          ],
          links: [
            { source: "Theme", target: "Chart" },
            { source: "Preset", target: "Chart" },
            { source: "Chart", target: "2D" },
            { source: "Chart", target: "3D" },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Graph chart">
      <GraphChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function LinesRoutesDemo({ height = 250 }: { height?: number }) {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      geo: {
        map: USA_MAP_NAME,
        roam: false,
        top: 10,
        bottom: 10,
        itemStyle: {
          areaColor: tokens.muted,
          borderColor: tokens.border,
          borderWidth: 0.75,
        },
        emphasis: {
          itemStyle: { areaColor: tokens.chart4 },
          label: { show: false },
        },
      },
      series: [
        {
          name: "Replication",
          type: "lines" as const,
          coordinateSystem: "geo" as const,
          lineStyle: {
            color: tokens.chart1,
            width: 1.5,
            opacity: 0.72,
            curveness: 0.22,
          },
          effect: {
            show: true,
            period: 4,
            trailLength: 0.25,
            symbolSize: 3.5,
            color: tokens.chart1,
          },
          data: [
            {
              name: "San Francisco to Denver",
              coords: [
                [-122.42, 37.77],
                [-104.99, 39.74],
              ],
            },
            {
              name: "San Francisco to Dallas",
              coords: [
                [-122.42, 37.77],
                [-96.8, 32.78],
              ],
            },
            {
              name: "Seattle to Chicago",
              coords: [
                [-122.33, 47.61],
                [-87.63, 41.88],
              ],
            },
            {
              name: "Los Angeles to Dallas",
              coords: [
                [-118.24, 34.05],
                [-96.8, 32.78],
              ],
            },
            {
              name: "Denver to Chicago",
              coords: [
                [-104.99, 39.74],
                [-87.63, 41.88],
              ],
            },
            {
              name: "Dallas to Atlanta",
              coords: [
                [-96.8, 32.78],
                [-84.39, 33.75],
              ],
            },
            {
              name: "Chicago to New York",
              coords: [
                [-87.63, 41.88],
                [-74.01, 40.71],
              ],
            },
            {
              name: "Chicago to Boston",
              coords: [
                [-87.63, 41.88],
                [-71.06, 42.36],
              ],
            },
            {
              name: "Atlanta to Miami",
              coords: [
                [-84.39, 33.75],
                [-80.19, 25.76],
              ],
            },
            {
              name: "New York to Miami",
              coords: [
                [-74.01, 40.71],
                [-80.19, 25.76],
              ],
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Lines chart">
      <LinesChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const USA_CHOROPLETH_DATA = [
  { name: "Alabama", value: 48 },
  { name: "Alaska", value: 22 },
  { name: "Arizona", value: 66 },
  { name: "Arkansas", value: 34 },
  { name: "California", value: 98 },
  { name: "Colorado", value: 74 },
  { name: "Connecticut", value: 62 },
  { name: "Delaware", value: 44 },
  { name: "District of Columbia", value: 86 },
  { name: "Florida", value: 88 },
  { name: "Georgia", value: 78 },
  { name: "Hawaii", value: 41 },
  { name: "Idaho", value: 36 },
  { name: "Illinois", value: 84 },
  { name: "Indiana", value: 58 },
  { name: "Iowa", value: 46 },
  { name: "Kansas", value: 42 },
  { name: "Kentucky", value: 49 },
  { name: "Louisiana", value: 52 },
  { name: "Maine", value: 28 },
  { name: "Maryland", value: 72 },
  { name: "Massachusetts", value: 82 },
  { name: "Michigan", value: 70 },
  { name: "Minnesota", value: 64 },
  { name: "Mississippi", value: 32 },
  { name: "Missouri", value: 56 },
  { name: "Montana", value: 24 },
  { name: "Nebraska", value: 38 },
  { name: "Nevada", value: 59 },
  { name: "New Hampshire", value: 45 },
  { name: "New Jersey", value: 80 },
  { name: "New Mexico", value: 39 },
  { name: "New York", value: 95 },
  { name: "North Carolina", value: 76 },
  { name: "North Dakota", value: 19 },
  { name: "Ohio", value: 73 },
  { name: "Oklahoma", value: 47 },
  { name: "Oregon", value: 68 },
  { name: "Pennsylvania", value: 79 },
  { name: "Rhode Island", value: 54 },
  { name: "South Carolina", value: 57 },
  { name: "South Dakota", value: 21 },
  { name: "Tennessee", value: 65 },
  { name: "Texas", value: 92 },
  { name: "Utah", value: 61 },
  { name: "Vermont", value: 26 },
  { name: "Virginia", value: 85 },
  { name: "Washington", value: 89 },
  { name: "West Virginia", value: 29 },
  { name: "Wisconsin", value: 60 },
  { name: "Wyoming", value: 16 },
  { name: "Puerto Rico", value: 37 },
];

export function MapChoroplethDemo({ height = 250 }: { height?: number }) {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        min: 10,
        max: 100,
        show: false,
        inRange: {
          color: [
            tokens.chart5,
            tokens.chart4,
            tokens.chart3,
            tokens.chart2,
            tokens.chart1,
          ],
        },
      },
      series: [
        {
          name: "Requests",
          type: "map" as const,
          map: USA_MAP_NAME,
          roam: false,
          top: 10,
          bottom: 10,
          itemStyle: { borderColor: tokens.card, borderWidth: 0.75 },
          emphasis: {
            label: { show: false },
            itemStyle: { areaColor: tokens.chart1 },
          },
          data: USA_CHOROPLETH_DATA,
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Map chart">
      <MapChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const MATRIX_LABELS = ["Area", "Bar", "Line", "Pie", "Radar"];
const MATRIX_DATA: [number, number, number][] = [
  [0, 0, 10],
  [1, 0, 8],
  [2, 0, 9],
  [3, 0, 4],
  [4, 0, 3],
  [0, 1, 8],
  [1, 1, 10],
  [2, 1, 7],
  [3, 1, 5],
  [4, 1, 4],
  [0, 2, 9],
  [1, 2, 7],
  [2, 2, 10],
  [3, 2, 3],
  [4, 2, 5],
  [0, 3, 4],
  [1, 3, 5],
  [2, 3, 3],
  [3, 3, 10],
  [4, 3, 6],
  [0, 4, 3],
  [1, 4, 4],
  [2, 4, 5],
  [3, 4, 6],
  [4, 4, 10],
];

export function MatrixCorrelationDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { position: "top" as const },
      grid: { left: 10, right: 10, top: 10, bottom: 20, containLabel: true },
      xAxis: { type: "category" as const, data: MATRIX_LABELS },
      yAxis: { type: "category" as const, data: MATRIX_LABELS },
      visualMap: {
        min: 0,
        max: 10,
        show: false,
        inRange: {
          color: [
            tokens.chart5,
            tokens.chart4,
            tokens.chart3,
            tokens.chart2,
            tokens.chart1,
          ],
        },
      },
      series: [
        {
          name: "Co-occurrence",
          type: "heatmap" as const,
          data: MATRIX_DATA,
          itemStyle: {
            borderRadius: 4,
            borderColor: tokens.card,
            borderWidth: 3,
          },
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Matrix chart">
      <MatrixChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function ParallelMetricsDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      parallelAxis: [
        { dim: 0, name: "Size" },
        { dim: 1, name: "Paint" },
        { dim: 2, name: "FPS" },
        { dim: 3, name: "Score" },
      ],
      parallel: { left: 26, right: 26, top: 32, bottom: 20 },
      series: [
        {
          name: "Profiles",
          type: "parallel" as const,
          lineStyle: { width: 2, opacity: 0.75, color: tokens.chart1 },
          data: [
            [18, 6, 60, 96],
            [24, 8, 60, 94],
            [32, 11, 58, 91],
            [44, 15, 55, 86],
            [52, 19, 52, 82],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Parallel chart">
      <ParallelChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function PictorialEqualizerDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 18, bottom: 22, containLabel: true },
      xAxis: {
        type: "category" as const,
        data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      },
      yAxis: { type: "value" as const, splitNumber: 4 },
      series: [
        {
          name: "Throughput",
          type: "pictorialBar" as const,
          symbol: "roundRect",
          symbolRepeat: true,
          symbolSize: ["62%", 6],
          symbolMargin: 3,
          itemStyle: { color: tokens.chart1 },
          data: [62, 78, 94, 81, 108, 72, 88],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Pictorial bar chart">
      <PictorialBarChart
        option={option}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function SankeyTrafficDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          type: "sankey" as const,
          left: 12,
          right: 76,
          top: 12,
          bottom: 12,
          nodeWidth: 12,
          nodeGap: 12,
          label: { color: tokens.foreground, fontSize: 11 },
          lineStyle: { color: tokens.chart3, opacity: 0.35, curveness: 0.5 },
          data: [
            { name: "Docs", itemStyle: { color: tokens.chart1 } },
            { name: "GitHub", itemStyle: { color: tokens.chart2 } },
            { name: "shadcn CLI", itemStyle: { color: tokens.chart1 } },
            { name: "npm", itemStyle: { color: tokens.chart3 } },
            { name: "2D Charts", itemStyle: { color: tokens.chart2 } },
            { name: "3D Charts", itemStyle: { color: tokens.chart4 } },
          ],
          links: [
            { source: "Docs", target: "shadcn CLI", value: 48 },
            { source: "Docs", target: "npm", value: 26 },
            { source: "GitHub", target: "shadcn CLI", value: 32 },
            { source: "GitHub", target: "npm", value: 18 },
            { source: "shadcn CLI", target: "2D Charts", value: 68 },
            { source: "shadcn CLI", target: "3D Charts", value: 12 },
            { source: "npm", target: "2D Charts", value: 36 },
            { source: "npm", target: "3D Charts", value: 8 },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Sankey chart">
      <SankeyChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function SunburstTaxonomyDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          type: "sunburst" as const,
          radius: ["22%", "88%"],
          itemStyle: { borderColor: tokens.card, borderWidth: 2, borderRadius: 4 },
          label: { fontSize: 10, rotate: "radial" as const },
          data: [
            {
              name: "2D",
              itemStyle: { color: tokens.chart1 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
              children: [
                {
                  name: "Axis",
                  value: 10,
                  itemStyle: { color: tokens.chart2 },
                  label: {
                    color:
                      tokens.mode === "dark"
                        ? "rgb(20,20,20)"
                        : "rgb(250,250,250)",
                  },
                },
                {
                  name: "Radial",
                  value: 7,
                  itemStyle: { color: tokens.chart3 },
                },
                {
                  name: "Graph",
                  value: 5,
                  itemStyle: { color: tokens.chart4 },
                },
                {
                  name: "Geo",
                  value: 4,
                  itemStyle: { color: tokens.chart5 },
                },
              ],
            },
            {
              name: "3D",
              itemStyle: { color: tokens.chart3 },
              children: [
                {
                  name: "3D",
                  value: 7,
                  itemStyle: { color: tokens.chart4 },
                },
                {
                  name: "GL",
                  value: 3,
                  itemStyle: { color: tokens.chart5 },
                },
              ],
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Sunburst chart">
      <SunburstChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function ThemeRiverTrendsDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      singleAxis: {
        top: 24,
        bottom: 24,
        type: "time" as const,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: tokens.mutedForeground, fontSize: 11 },
        splitLine: { show: true, lineStyle: { color: tokens.border } },
      },
      series: [
        {
          type: "themeRiver" as const,
          label: { show: false },
          data: [
            ["2026/01/01", 12, "Bar"],
            ["2026/02/01", 18, "Bar"],
            ["2026/03/01", 24, "Bar"],
            ["2026/04/01", 29, "Bar"],
            ["2026/05/01", 34, "Bar"],
            ["2026/01/01", 10, "Area"],
            ["2026/02/01", 15, "Area"],
            ["2026/03/01", 20, "Area"],
            ["2026/04/01", 23, "Area"],
            ["2026/05/01", 27, "Area"],
            ["2026/01/01", 8, "Pie"],
            ["2026/02/01", 11, "Pie"],
            ["2026/03/01", 14, "Pie"],
            ["2026/04/01", 16, "Pie"],
            ["2026/05/01", 19, "Pie"],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Theme river chart">
      <ThemeRiverChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function TreeHierarchyDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          type: "tree" as const,
          top: 16,
          left: 64,
          bottom: 16,
          right: 84,
          symbolSize: 8,
          itemStyle: { color: tokens.chart1, borderColor: tokens.chart1 },
          lineStyle: { color: tokens.chart3, width: 1.4 },
          label: {
            position: "left" as const,
            verticalAlign: "middle" as const,
            align: "right" as const,
            fontSize: 11,
            color: tokens.foreground,
          },
          leaves: {
            label: {
              position: "right" as const,
              verticalAlign: "middle" as const,
              align: "left" as const,
            },
          },
          data: [
            {
              name: "Chart",
              children: [
                {
                  name: "2D",
                  children: [
                    { name: "Area" },
                    { name: "Bar" },
                    { name: "Line" },
                  ],
                },
                {
                  name: "Themes",
                  children: [{ name: "Light" }, { name: "Dark" }],
                },
                {
                  name: "SSR",
                  children: [{ name: "SVG" }],
                },
              ],
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Tree chart">
      <TreeChart
        option={option}
        height={height}
        animateOnMount={false}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}
