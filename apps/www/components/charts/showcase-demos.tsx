"use client";

import {
  AreaChart,
  BarChart,
  CalendarChart,
  CandlestickChart,
  FunnelChart,
  GaugeChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  TreemapChart,
} from "@devstool/shadcn-echarts";
import { RollingNumber } from "@kitlangton/rolling-number/react";
import * as React from "react";

import { ChartFrame } from "@/components/chart-frame";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTab,
} from "@/components/ui/tabs";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useFeedback } from "@/hooks/use-feedback";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

type RangeKey = "7d" | "30d" | "90d";

const AREA_DATASETS: Record<
  RangeKey,
  {
    labels: string[];
    primary: number[];
    secondary: number[];
    totalRequests: number;
    p95Ms: number;
    cachePct: number;
  }
> = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    primary: [1420, 1890, 1650, 2340, 2790, 2410, 3120],
    secondary: [980, 1280, 1190, 1680, 1980, 1790, 2380],
    totalRequests: 15620,
    p95Ms: 42,
    cachePct: 94.2,
  },
  "30d": {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
    primary: [9840, 11200, 12650, 11920, 14300, 15180, 16890],
    secondary: [7120, 8240, 9450, 8810, 10900, 11640, 13100],
    totalRequests: 91980,
    p95Ms: 38,
    cachePct: 95.8,
  },
  "90d": {
    labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
    primary: [24100, 28900, 31400, 35800, 39200, 44600, 48900],
    secondary: [17900, 21400, 23900, 27500, 30400, 35200, 39100],
    totalRequests: 252900,
    p95Ms: 35,
    cachePct: 96.4,
  },
};

export function AreaTelemetryDemo({ height = 272 }: { height?: number }) {
  const [range, setRange] = React.useState<RangeKey>("30d");
  const tokens = useMonochromeTokens();
  const feedback = useFeedback("tick");
  const soundEvents = useChartSoundEvents();
  const current = AREA_DATASETS[range];

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 14, bottom: 20, containLabel: true },
      xAxis: {
        type: "category" as const,
        boundaryGap: false,
        data: current.labels,
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
      },
      series: [
        {
          name: "Registry hits",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart1 },
          itemStyle: { color: tokens.chart1 },
          areaStyle: {
            color: {
              type: "linear" as const,
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color:
                    tokens.mode === "dark"
                      ? "rgba(255,255,255,0.22)"
                      : "rgba(23,23,23,0.18)",
                },
                {
                  offset: 1,
                  color:
                    tokens.mode === "dark"
                      ? "rgba(255,255,255,0.01)"
                      : "rgba(23,23,23,0.01)",
                },
              ],
            },
          },
          data: current.primary,
        },
        {
          name: "Edge cache",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1.5,
            type: "dashed" as const,
            color: tokens.chart3,
          },
          itemStyle: { color: tokens.chart3 },
          areaStyle: { opacity: 0.04, color: tokens.chart3 },
          data: current.secondary,
        },
      ],
    }),
    [current, tokens],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div>
            <div className="text-xs text-muted-foreground">Requests</div>
            <div className="font-mono text-xl font-semibold tracking-tight tabular-nums">
              <RollingNumber value={current.totalRequests} duration={340} />
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">P95 render</div>
            <div className="font-mono text-xl font-semibold tracking-tight tabular-nums">
              <RollingNumber value={current.p95Ms} duration={300} />
              <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                ms
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Cache hit</div>
            <div className="font-mono text-xl font-semibold tracking-tight tabular-nums">
              <RollingNumber
                value={current.cachePct}
                format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                duration={300}
              />
              <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                %
              </span>
            </div>
          </div>
        </div>

        <Tabs
          value={range}
          onValueChange={(value) => {
            if (value) {
              feedback("tick");
              setRange(value as RangeKey);
            }
          }}
        >
          <TabsList variant="segmented" aria-label="Time window">
            <TabsIndicator />
            {(["7d", "30d", "90d"] as const).map((key) => (
              <TabsTab key={key} value={key} data-sound="custom">
                {key}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <ChartFrame height={height} label="Telemetry area chart">
        <AreaChart option={option} height={height} onEvents={soundEvents} />
      </ChartFrame>
    </div>
  );
}

const BAR_MODES = {
  monthly: {
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    desktop: [320, 380, 410, 460, 520, 490, 560, 610, 580, 640, 710, 790],
    mobile: [180, 210, 240, 260, 290, 310, 330, 360, 340, 390, 420, 460],
  },
  quarterly: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    desktop: [1110, 1470, 1750, 2140],
    mobile: [630, 860, 1030, 1270],
  },
} as const;

export function BarContributionDemo({ height = 260 }: { height?: number }) {
  const [granularity, setGranularity] = React.useState<"monthly" | "quarterly">(
    "monthly",
  );
  const feedback = useFeedback("tick");
  const soundEvents = useChartSoundEvents();
  const current = BAR_MODES[granularity];
  const total = React.useMemo(
    () =>
      current.desktop.reduce((acc, n) => acc + n, 0) +
      current.mobile.reduce((acc, n) => acc + n, 0),
    [current],
  );

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 8, right: 8, top: 14, bottom: 20, containLabel: true },
      xAxis: {
        type: "category" as const,
        data: [...current.labels],
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
      },
      series: [
        {
          name: "Registry",
          type: "bar" as const,
          stack: "installs",
          barMaxWidth: 26,
          data: [...current.desktop],
        },
        {
          name: "npm",
          type: "bar" as const,
          stack: "installs",
          barMaxWidth: 26,
          data: [...current.mobile],
        },
      ],
    }),
    [current],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-xl font-semibold tracking-tight tabular-nums">
            <RollingNumber value={total} duration={320} />
          </span>
          <span className="text-xs text-muted-foreground">installs</span>
        </div>

        <Tabs
          value={granularity}
          onValueChange={(value) => {
            if (value) {
              feedback("tick");
              setGranularity(value as "monthly" | "quarterly");
            }
          }}
        >
          <TabsList variant="segmented" aria-label="Interval">
            <TabsIndicator />
            {(
              [
                { value: "monthly", label: "Monthly" },
                { value: "quarterly", label: "Quarterly" },
              ] as const
            ).map((mode) => (
              <TabsTab key={mode.value} value={mode.value} data-sound="custom">
                {mode.label}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <ChartFrame height={height} label="Stacked bar chart">
        <BarChart option={option} height={height} onEvents={soundEvents} />
      </ChartFrame>
    </div>
  );
}

export function LinePercentilesDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0, itemWidth: 10, itemHeight: 10 },
      grid: { left: 8, right: 8, top: 30, bottom: 20, containLabel: true },
      xAxis: {
        type: "category" as const,
        boundaryGap: false,
        data: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"],
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
        axisLabel: { formatter: "{value}ms" },
      },
      series: [
        {
          name: "P99",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1.75,
            type: "dashed" as const,
            color: tokens.chart3,
          },
          itemStyle: { color: tokens.chart3 },
          data: [148, 132, 168, 212, 194, 176, 152],
        },
        {
          name: "P95",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart2 },
          itemStyle: { color: tokens.chart2 },
          data: [86, 78, 94, 118, 108, 97, 89],
        },
        {
          name: "P50",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2.5, color: tokens.chart1 },
          itemStyle: { color: tokens.chart1 },
          data: [42, 38, 51, 64, 58, 49, 44],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Latency percentile line chart">
      <LineChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const PIE_DATA = [
  { name: "Next.js", value: 44 },
  { name: "Vite", value: 27 },
  { name: "React Router", value: 16 },
  { name: "Astro", value: 13 },
];

export function PieDistributionDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const [selectedSlice, setSelectedSlice] = React.useState<{
    name: string;
    value: number;
  }>({ name: "All targets", value: 100 });

  const extraEvents = React.useMemo(
    () => ({
      mouseover: (params: unknown) => {
        const record = params as { name?: string; value?: number };
        if (record.name && typeof record.value === "number") {
          setSelectedSlice({ name: record.name, value: record.value });
        }
      },
      mouseout: () => {
        setSelectedSlice({ name: "All targets", value: 100 });
      },
      click: (params: unknown) => {
        const record = params as { name?: string; value?: number };
        if (record.name && typeof record.value === "number") {
          setSelectedSlice({ name: record.name, value: record.value });
        }
      },
    }),
    [],
  );

  const soundEvents = useChartSoundEvents(extraEvents);

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      legend: {
        bottom: 0,
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          name: "Framework share",
          type: "pie" as const,
          radius: ["54%", "78%"],
          center: ["50%", "42%"],
          padAngle: 2,
          itemStyle: {
            borderRadius: 6,
            borderColor: tokens.card,
            borderWidth: 2,
          },
          label: { show: false },
          data: PIE_DATA,
        },
      ],
    }),
    [tokens.card],
  );

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-[36%] z-10 flex -translate-y-1/2 flex-col items-center text-center">
        <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
          <RollingNumber value={selectedSlice.value} duration={240} />
          <span className="text-sm font-normal text-muted-foreground">%</span>
        </span>
        <span className="text-xs text-muted-foreground">
          {selectedSlice.name}
        </span>
      </div>
      <ChartFrame height={height} label="Donut distribution chart">
        <PieChart option={option} height={height} onEvents={soundEvents} />
      </ChartFrame>
    </div>
  );
}

export function RadarCapabilityDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      legend: {
        bottom: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { fontSize: 11 },
      },
      radar: {
        radius: "58%",
        center: ["50%", "44%"],
        axisName: { color: tokens.mutedForeground, fontSize: 11 },
        splitLine: { lineStyle: { color: tokens.border } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: tokens.border } },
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
          symbolSize: 4,
          data: [
            {
              name: "shadcn-echarts",
              value: [96, 98, 94, 97, 99, 95],
              lineStyle: { width: 2, color: tokens.chart1 },
              itemStyle: { color: tokens.chart1 },
              areaStyle: {
                color: tokens.chart1,
                opacity: tokens.mode === "dark" ? 0.18 : 0.14,
              },
            },
            {
              name: "Baseline",
              value: [54, 48, 40, 72, 35, 52],
              lineStyle: {
                width: 1.5,
                type: "dashed" as const,
                color: tokens.chart3,
              },
              itemStyle: { color: tokens.chart3 },
              areaStyle: {
                color: tokens.chart3,
                opacity: 0.06,
              },
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Radar benchmark chart">
      <RadarChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const HEATMAP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HEATMAP_HOURS = ["08h", "10h", "12h", "14h", "16h", "18h", "20h"];
const HEATMAP_DATA: [number, number, number][] = [
  [0, 0, 2],
  [1, 0, 5],
  [2, 0, 7],
  [3, 0, 4],
  [4, 0, 6],
  [5, 0, 3],
  [6, 0, 1],
  [0, 1, 3],
  [1, 1, 8],
  [2, 1, 9],
  [3, 1, 7],
  [4, 1, 5],
  [5, 1, 4],
  [6, 1, 2],
  [0, 2, 4],
  [1, 2, 6],
  [2, 2, 10],
  [3, 2, 8],
  [4, 2, 9],
  [5, 2, 5],
  [6, 2, 3],
  [0, 3, 2],
  [1, 3, 7],
  [2, 3, 8],
  [3, 3, 6],
  [4, 3, 7],
  [5, 3, 4],
  [6, 3, 2],
  [0, 4, 1],
  [1, 4, 4],
  [2, 4, 6],
  [3, 4, 5],
  [4, 4, 3],
  [5, 4, 2],
  [6, 4, 1],
];

export function HeatmapActivityDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { position: "top" as const },
      grid: { left: 8, right: 8, top: 8, bottom: 20, containLabel: true },
      xAxis: {
        type: "category" as const,
        data: HEATMAP_HOURS,
        splitArea: { show: false },
      },
      yAxis: {
        type: "category" as const,
        data: HEATMAP_DAYS,
        splitArea: { show: false },
      },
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
          name: "CI runs",
          type: "heatmap" as const,
          data: HEATMAP_DATA,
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
    <ChartFrame height={height} label="Monochrome heatmap chart">
      <HeatmapChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function ScatterCorrelationDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      legend: { top: 0, right: 0, itemWidth: 9, itemHeight: 9 },
      grid: { left: 10, right: 16, top: 32, bottom: 22, containLabel: true },
      xAxis: { type: "value" as const, name: "kB" },
      yAxis: { type: "value" as const, name: "ms", splitNumber: 4 },
      series: [
        {
          name: "2D modules",
          type: "scatter" as const,
          symbolSize: 10,
          itemStyle: { color: tokens.chart1 },
          data: [
            [14, 4.2],
            [18, 5.1],
            [22, 6.4],
            [27, 7.0],
            [31, 8.3],
            [36, 9.1],
            [42, 11.4],
          ],
        },
        {
          name: "Composite",
          type: "scatter" as const,
          symbolSize: 14,
          itemStyle: {
            color: tokens.chart3,
            borderColor: tokens.chart1,
            borderWidth: 1,
          },
          data: [
            [48, 12.2],
            [54, 14.0],
            [62, 16.5],
            [71, 18.8],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Scatter correlation chart">
      <ScatterChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function TreemapBundleDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Modules",
          type: "treemap" as const,
          roam: false,
          nodeClick: false as const,
          width: "100%",
          height: "100%",
          breadcrumb: { show: false },
          itemStyle: {
            borderColor: tokens.card,
            borderWidth: 2,
            gapWidth: 2,
          },
          label: {
            show: true,
            formatter: "{b}\n{c} items",
            fontSize: 11,
          },
          data: [
            {
              name: "Cartesian 2D",
              value: 10,
              itemStyle: { color: tokens.chart1 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              name: "Distribution",
              value: 7,
              itemStyle: { color: tokens.chart2 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              name: "3D & WebGL",
              value: 10,
              itemStyle: { color: tokens.chart3 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              name: "Relational",
              value: 4,
              itemStyle: { color: tokens.chart4 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(245,245,245)" : "rgb(20,20,20)",
              },
            },
            {
              name: "Spatial & matrix",
              value: 5,
              itemStyle: { color: tokens.chart5 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(245,245,245)" : "rgb(20,20,20)",
              },
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Treemap bundle chart">
      <TreemapChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const CALENDAR_DATA: [string, number][] = Array.from({ length: 140 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i));
  const iso = date.toISOString().slice(0, 10);
  const val = ((i * 7 + (i % 5) * 3) % 10) + (i % 7 === 0 ? 0 : 1);
  return [iso, val];
});

export function CalendarActivityDemo({ height = 220 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { position: "top" as const },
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
      calendar: {
        top: 32,
        left: 26,
        right: 14,
        bottom: 14,
        cellSize: ["auto", 18],
        range: ["2026-01-01", "2026-05-20"],
        itemStyle: {
          borderWidth: 2,
          borderColor: tokens.card,
          color: tokens.muted,
        },
        splitLine: { show: false },
        yearLabel: { show: false },
        dayLabel: { color: tokens.mutedForeground, fontSize: 10 },
        monthLabel: { color: tokens.mutedForeground, fontSize: 11 },
      },
      series: [
        {
          type: "heatmap" as const,
          coordinateSystem: "calendar" as const,
          data: CALENDAR_DATA,
          itemStyle: { borderRadius: 3 },
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Calendar activity chart">
      <CalendarChart
        option={option as never}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function CandlestickDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 18, bottom: 22, containLabel: true },
      xAxis: {
        type: "category" as const,
        data: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"],
      },
      yAxis: {
        type: "value" as const,
        scale: true,
        splitNumber: 4,
      },
      series: [
        {
          name: "Index",
          type: "candlestick" as const,
          itemStyle: {
            color: tokens.chart1,
            color0: tokens.card,
            borderColor: tokens.chart1,
            borderColor0: tokens.chart2,
            borderWidth: 1.5,
          },
          data: [
            [112, 124, 108, 129],
            [124, 118, 115, 130],
            [118, 132, 116, 136],
            [132, 127, 122, 138],
            [127, 141, 125, 146],
            [141, 135, 131, 144],
            [135, 149, 133, 154],
            [149, 158, 145, 162],
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Candlestick chart">
      <CandlestickChart
        option={option}
        height={height}
        onEvents={soundEvents}
      />
    </ChartFrame>
  );
}

export function FunnelPipelineDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Conversion",
          type: "funnel" as const,
          left: "12%",
          right: "12%",
          top: 16,
          bottom: 16,
          minSize: "38%",
          gap: 4,
          label: {
            position: "inside" as const,
            fontSize: 11,
            formatter: "{b} ({c}%)",
          },
          itemStyle: { borderColor: tokens.card, borderWidth: 1 },
          data: [
            {
              value: 100,
              name: "Visited",
              itemStyle: { color: tokens.chart1 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              value: 74,
              name: "Explored",
              itemStyle: { color: tokens.chart2 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              value: 48,
              name: "Copied CLI",
              itemStyle: { color: tokens.chart3 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(20,20,20)" : "rgb(250,250,250)",
              },
            },
            {
              value: 29,
              name: "Installed",
              itemStyle: { color: tokens.chart4 },
              label: {
                color:
                  tokens.mode === "dark" ? "rgb(245,245,245)" : "rgb(20,20,20)",
              },
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Funnel chart">
      <FunnelChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function GaugeUtilizationDemo({ height = 250 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Cache efficiency",
          type: "gauge" as const,
          startAngle: 205,
          endAngle: -25,
          radius: "86%",
          center: ["50%", "56%"],
          progress: {
            show: true,
            width: 12,
            roundCap: true,
            itemStyle: { color: tokens.chart1 },
          },
          axisLine: {
            roundCap: true,
            lineStyle: {
              width: 12,
              color: [[1, tokens.muted]] as [number, string][],
            },
          },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: {
            show: true,
            offsetCenter: [0, "24%"],
            fontSize: 12,
            color: tokens.mutedForeground,
          },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, "-6%"],
            fontSize: 28,
            fontWeight: 600,
            color: tokens.foreground,
            formatter: "{value}%",
          },
          data: [{ value: 94, name: "Cache hit rate" }],
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Gauge chart">
      <GaugeChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}
