"use client";

import {
  AreaChart,
  BarChart,
  FunnelChart,
  HeatmapChart,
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
  { label: "Monthly recurring revenue", value: "$428.4k", delta: "+14.2% MoM" },
  { label: "Net dollar retention", value: "118.4%", delta: "+3.1 pts YoY" },
  { label: "Active workspaces", value: "24,810", delta: "+1,940 30d" },
  { label: "Trial conversion", value: "31.6%", delta: "+2.4 pts 30d" },
];

const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const MRR_BASE = [260, 282, 304, 331, 358, 392, 428];
const MRR_EXPANSION = [34, 41, 46, 54, 61, 69, 78];

const COHORTS = ["Wk 0", "Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"];
const COHORT_NAMES = ["Jun", "Jul", "Aug", "Sep", "Oct"];
const COHORT_MATRIX: [number, number, number][] = [
  [0, 0, 100], [1, 0, 74], [2, 0, 66], [3, 0, 58], [4, 0, 54], [5, 0, 51], [6, 0, 49],
  [0, 1, 100], [1, 1, 78], [2, 1, 69], [3, 1, 61], [4, 1, 57], [5, 1, 54], [6, 1, 52],
  [0, 2, 100], [1, 2, 81], [2, 2, 72], [3, 2, 65], [4, 2, 61], [5, 2, 59], [6, 2, 57],
  [0, 3, 100], [1, 3, 83], [2, 3, 75], [3, 3, 68], [4, 3, 64], [5, 3, 62], [6, 3, 60],
  [0, 4, 100], [1, 4, 86], [2, 4, 78], [3, 4, 72], [4, 4, 69], [5, 4, 67], [6, 4, 65],
];

export function SaasAnalyticsBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const mrrOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 10, right: 10, top: 32, bottom: 8 },
      xAxis: { type: "category" as const, data: MONTHS, boundaryGap: false },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "Base MRR ($k)",
          type: "line" as const,
          smooth: true,
          stack: "mrr",
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart1 },
          areaStyle: { color: tokens.chart1, opacity: 0.16 },
          data: MRR_BASE,
        },
        {
          name: "Expansion ($k)",
          type: "line" as const,
          smooth: true,
          stack: "mrr",
          showSymbol: false,
          lineStyle: { width: 1.5, color: tokens.chart3 },
          areaStyle: { color: tokens.chart3, opacity: 0.12 },
          data: MRR_EXPANSION,
        },
      ],
    }),
    [tokens],
  );

  const planOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 10, right: 10, top: 32, bottom: 8 },
      xAxis: { type: "category" as const, data: ["Pro", "Team", "Enterprise"] },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "New",
          type: "bar" as const,
          barMaxWidth: 22,
          itemStyle: { color: tokens.chart1, borderRadius: [4, 4, 0, 0] },
          data: [64, 92, 138],
        },
        {
          name: "Expansion",
          type: "bar" as const,
          barMaxWidth: 22,
          itemStyle: { color: tokens.chart4, borderRadius: [4, 4, 0, 0] },
          data: [28, 51, 86],
        },
      ],
    }),
    [tokens],
  );

  const cohortOption = React.useMemo(
    () => ({
      tooltip: { position: "top" as const },
      grid: { left: 36, right: 12, top: 10, bottom: 26 },
      xAxis: { type: "category" as const, data: COHORTS },
      yAxis: { type: "category" as const, data: COHORT_NAMES },
      visualMap: {
        show: false,
        min: 45,
        max: 100,
        inRange: { color: [tokens.muted, tokens.chart3, tokens.chart1] },
      },
      series: [
        {
          name: "Retention %",
          type: "heatmap" as const,
          data: COHORT_MATRIX,
          label: { show: true, formatter: "{@[2]}%" },
          itemStyle: {
            borderColor: tokens.card,
            borderWidth: 2,
            borderRadius: 3,
          },
        },
      ],
    }),
    [tokens],
  );

  const funnelOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Activation",
          type: "funnel" as const,
          left: "10%",
          top: 10,
          bottom: 10,
          width: "80%",
          gap: 3,
          itemStyle: { borderWidth: 0 },
          label: { show: true, position: "inside" as const },
          data: [
            {
              value: 100,
              name: "Workspace created",
              itemStyle: { color: tokens.chart1 },
              label: { color: tokens.card },
            },
            {
              value: 74,
              name: "SDK connected",
              itemStyle: { color: tokens.chart2 },
              label: { color: tokens.card },
            },
            {
              value: 51,
              name: "Team invited",
              itemStyle: { color: tokens.chart3 },
              label: { color: tokens.card },
            },
            {
              value: 32,
              name: "Paid upgrade",
              itemStyle: { color: tokens.chart4 },
              label: { color: tokens.foreground },
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  return (
    <BlockCanvas
      title="Revenue & retention analytics"
      subtitle="Multi-series growth trajectory, tier mix, cohort matrix, and conversion pipeline"
      badge="Q3 · Workspace ledger"
    >
      <BlockKpiGrid items={KPIS} />

      <div className="grid grid-cols-1 gap-4 @3xl/block:grid-cols-12">
        <BlockChartPanel
          title="MRR & net expansion"
          description="Layered base subscriptions vs expansion ($k)"
          height={230}
          className="@3xl/block:col-span-7"
        >
          <AreaChart option={mrrOption} height={230} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Bookings by tier"
          description="New logos vs seat upgrades ($k)"
          height={230}
          className="@3xl/block:col-span-5"
        >
          <BarChart option={planOption} height={230} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Weekly cohort retention"
          description="Monthly signup retention across weeks 0–6"
          height={220}
          className="@3xl/block:col-span-7"
        >
          <HeatmapChart option={cohortOption} height={220} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Onboarding conversion"
          description="Trial workspace progression to billing"
          height={220}
          className="@3xl/block:col-span-5"
        >
          <FunnelChart option={funnelOption} height={220} onEvents={soundEvents} />
        </BlockChartPanel>
      </div>
    </BlockCanvas>
  );
}
