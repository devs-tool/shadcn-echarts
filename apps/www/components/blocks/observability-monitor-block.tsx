"use client";

import {
  BarChart,
  GaugeChart,
  LineChart,
  SankeyChart,
} from "@devstool/shadcn-echarts";
import * as React from "react";

import {
  BlockCanvas,
  BlockChartPanel,
  BlockKpiGrid,
  type BlockKpiItem,
} from "@/components/blocks/block-primitives";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

const KPIS: readonly BlockKpiItem[] = [
  { label: "Edge p95 latency", value: "41.2 ms", delta: "-6.4% vs 24h" },
  { label: "Request throughput", value: "184.6k/s", delta: "+11.0% peak" },
  { label: "Monthly SLO compliance", value: "99.94%", delta: "99.90% target" },
  { label: "5xx error ratio", value: "0.06%", delta: "-0.02 pts 1h" },
];

const BUCKETS = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"];
const P50 = [18, 17, 21, 24, 22, 20, 19];
const P95 = [34, 33, 41, 46, 42, 39, 36];
const P99 = [61, 58, 79, 92, 84, 72, 65];

export function ObservabilityMonitorBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const latencyOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 10, right: 10, top: 32, bottom: 8 },
      xAxis: { type: "category" as const, data: BUCKETS, boundaryGap: false },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "p99",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.5, type: "dashed" as const, color: tokens.chart4 },
          data: P99,
        },
        {
          name: "p95",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart1 },
          data: P95,
        },
        {
          name: "p50",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.5, color: tokens.chart3 },
          data: P50,
        },
      ],
    }),
    [tokens],
  );

  const sloOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "SLO uptime",
          type: "gauge" as const,
          startAngle: 210,
          endAngle: -30,
          min: 99,
          max: 100,
          progress: {
            show: true,
            width: 10,
            roundCap: true,
            itemStyle: { color: tokens.chart1 },
          },
          axisLine: {
            roundCap: true,
            lineStyle: { width: 10, color: [[1, tokens.muted]] as [number, string][] },
          },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: { show: true, offsetCenter: [0, "34%"] as [number, string], color: tokens.mutedForeground, fontSize: 11 },
          detail: {
            valueAnimation: false,
            formatter: "{value}%",
            offsetCenter: [0, "-4%"] as [number, string],
            fontSize: 22,
            color: tokens.foreground,
          },
          data: [{ value: 99.94, name: "30d error budget" }],
        },
      ],
    }),
    [tokens],
  );

  const statusOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 14, bottom: 8 },
      xAxis: { type: "category" as const, data: ["Mon", "Tue", "Wed", "Thu", "Fri"] },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "2xx",
          type: "bar" as const,
          stack: "http",
          barMaxWidth: 24,
          itemStyle: { color: tokens.chart2 },
          data: [410, 445, 432, 480, 465],
        },
        {
          name: "4xx",
          type: "bar" as const,
          stack: "http",
          barMaxWidth: 24,
          itemStyle: { color: tokens.chart4 },
          data: [22, 19, 25, 21, 18],
        },
        {
          name: "5xx",
          type: "bar" as const,
          stack: "http",
          barMaxWidth: 24,
          itemStyle: { color: tokens.chart1 },
          data: [3, 2, 4, 2, 2],
        },
      ],
    }),
    [tokens],
  );

  const topologyOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Request flow",
          type: "sankey" as const,
          left: 8,
          right: 84,
          top: 8,
          bottom: 8,
          nodeGap: 12,
          lineStyle: { color: "source" as const, curveness: 0.5, opacity: 0.25 },
          label: { color: tokens.foreground, fontSize: 11 },
          data: [
            { name: "Edge CDN", itemStyle: { color: tokens.chart1 } },
            { name: "Auth API", itemStyle: { color: tokens.chart2 } },
            { name: "Query Engine", itemStyle: { color: tokens.chart3 } },
            { name: "Write Ingest", itemStyle: { color: tokens.chart4 } },
            { name: "Read Cache", itemStyle: { color: tokens.chart2 } },
            { name: "Primary Store", itemStyle: { color: tokens.chart1 } },
          ],
          links: [
            { source: "Edge CDN", target: "Auth API", value: 42 },
            { source: "Edge CDN", target: "Query Engine", value: 84 },
            { source: "Edge CDN", target: "Write Ingest", value: 38 },
            { source: "Auth API", target: "Read Cache", value: 36 },
            { source: "Auth API", target: "Primary Store", value: 6 },
            { source: "Query Engine", target: "Read Cache", value: 58 },
            { source: "Query Engine", target: "Primary Store", value: 26 },
            { source: "Write Ingest", target: "Primary Store", value: 38 },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <BlockCanvas
      title="API latency & distributed trace monitor"
      subtitle="Percentile latency curves, SLO remaining budget, status codes, and upstream request routing"
      badge="us-east · cluster-04"
    >
      <BlockKpiGrid items={KPIS} />

      <div className="grid grid-cols-1 gap-4 @3xl/block:grid-cols-12">
        <BlockChartPanel
          title="Latency percentiles (ms)"
          description="Edge response distribution over 24 hours"
          height={230}
          className="@3xl/block:col-span-8"
        >
          <LineChart option={latencyOption} height={230} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="SLO availability"
          description="Rolling 30-day compliance target"
          height={230}
          className="@3xl/block:col-span-4"
        >
          <GaugeChart option={sloOption} height={230} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Status distribution"
          description="Stacked daily HTTP responses (k)"
          height={220}
          className="@3xl/block:col-span-5"
        >
          <BarChart option={statusOption} height={220} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Service call topology"
          description="Gateway request fan-out across storage backends"
          height={220}
          className="@3xl/block:col-span-7"
        >
          <SankeyChart option={topologyOption} height={220} onEvents={soundEvents} />
        </BlockChartPanel>
      </div>
    </BlockCanvas>
  );
}
