"use client";

import { BarChart, CalendarChart, LinesChart } from "@devstool/shadcn-echarts";
import * as React from "react";

import {
  BlockCanvas,
  BlockChartPanel,
  BlockKpiGrid,
  type BlockKpiItem,
} from "@/components/blocks/block-primitives";
import {
  ensureRegionsMapRegistered,
  USA_MAP_NAME,
} from "@/components/charts/geo-regions";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

const KPIS: readonly BlockKpiItem[] = [
  { label: "Active edge regions", value: "14 hubs", delta: "0 degraded" },
  { label: "Backbone egress", value: "1.82 Tbps", delta: "+8.6% 7d" },
  { label: "Median US RTT", value: "22.4 ms", delta: "-3.1 ms 30d" },
  { label: "90d uptime SLA", value: "99.98%", delta: "2 minor alerts" },
];

const FIBER_ROUTES = [
  { coords: [[-122.42, 37.77], [-87.63, 41.88]] },
  { coords: [[-122.42, 37.77], [-96.8, 32.78]] },
  { coords: [[-118.24, 34.05], [-104.99, 39.74]] },
  { coords: [[-104.99, 39.74], [-87.63, 41.88]] },
  { coords: [[-96.8, 32.78], [-84.39, 33.75]] },
  { coords: [[-87.63, 41.88], [-74.01, 40.71]] },
  { coords: [[-84.39, 33.75], [-74.01, 40.71]] },
  { coords: [[-84.39, 33.75], [-80.19, 25.76]] },
];

const CALENDAR_DEPLOY_DAYS: [string, number][] = Array.from(
  { length: 90 },
  (_, idx) => {
    const date = new Date(Date.UTC(2026, 6, 1 + idx));
    const iso = date.toISOString().slice(0, 10);
    const val = ((idx * 11 + 5) % 9) + 1;
    return [iso, val];
  },
);

export function GeoOperationsBlock() {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const geoRoutesOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      geo: {
        map: USA_MAP_NAME,
        roam: false,
        top: 8,
        bottom: 8,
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
          name: "Backbone link",
          type: "lines" as const,
          coordinateSystem: "geo" as const,
          lineStyle: {
            color: tokens.chart1,
            width: 1.5,
            opacity: 0.75,
            curveness: 0.22,
          },
          effect: {
            show: true,
            period: 5,
            symbolSize: 4,
            color: tokens.chart1,
            trailLength: 0.25,
          },
          data: FIBER_ROUTES,
        },
      ],
    }),
    [tokens],
  );

  const popBarOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 14, top: 10, bottom: 10 },
      xAxis: { type: "value" as const },
      yAxis: {
        type: "category" as const,
        data: ["MIA", "ATL", "DFW", "ORD", "SJC", "IAD"],
      },
      series: [
        {
          name: "Egress (Gbps)",
          type: "bar" as const,
          barMaxWidth: 16,
          itemStyle: { color: tokens.chart1, borderRadius: [0, 4, 4, 0] },
          data: [185, 220, 265, 310, 390, 450],
        },
      ],
    }),
    [tokens],
  );

  const calendarOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        min: 1,
        max: 9,
        inRange: { color: [tokens.muted, tokens.chart3, tokens.chart1] },
      },
      calendar: {
        top: 24,
        left: 36,
        right: 14,
        bottom: 10,
        range: ["2026-07-01", "2026-09-28"],
        cellSize: ["auto" as const, 16],
        itemStyle: {
          color: tokens.card,
          borderColor: tokens.border,
          borderWidth: 1,
        },
        splitLine: { lineStyle: { color: tokens.border, width: 1 } },
      },
      series: [
        {
          name: "Deployments",
          type: "heatmap" as const,
          coordinateSystem: "calendar" as const,
          data: CALENDAR_DEPLOY_DAYS,
        },
      ],
    }),
    [tokens],
  );

  return (
    <BlockCanvas
      title="Backbone & regional POP operations"
      subtitle="GeoJSON origin-destination traffic arcs, hub egress capacity, and 90-day release cadence"
      badge="North America · 14 PoPs"
    >
      <BlockKpiGrid items={KPIS} />

      <div className="grid grid-cols-1 gap-4 @3xl/block:grid-cols-12">
        <BlockChartPanel
          title="Inter-PoP fiber corridors"
          description="Live traffic trajectories across primary US hubs"
          height={250}
          className="@3xl/block:col-span-7"
        >
          <LinesChart option={geoRoutesOption} height={250} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Hub egress throughput (Gbps)"
          description="Peak sustained outbound bandwidth by site"
          height={250}
          className="@3xl/block:col-span-5"
        >
          <BarChart option={popBarOption} height={250} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="90-day rollout & check activity"
          description="Daily edge config deployments (Jul–Sep)"
          height={180}
          className="@3xl/block:col-span-12"
        >
          <CalendarChart option={calendarOption} height={180} onEvents={soundEvents} />
        </BlockChartPanel>
      </div>
    </BlockCanvas>
  );
}
