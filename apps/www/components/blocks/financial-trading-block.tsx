"use client";

import {
  BarChart,
  CandlestickChart,
  LineChart,
  TreemapChart,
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
  { label: "Last traded price", value: "$214.85", delta: "+2.48% session" },
  { label: "Session volume", value: "18.42M", delta: "+19.4% vs avg" },
  { label: "20D realized vol", value: "16.8%", delta: "-1.2 pts" },
  { label: "Portfolio NAV", value: "$14.28M", delta: "+$342k today" },
];

const SESSIONS = [
  "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
];

// [open, close, low, high]
const OHLC_DATA: [number, number, number, number][] = [
  [208.4, 209.6, 207.9, 210.1],
  [209.6, 209.0, 208.5, 210.4],
  [209.0, 210.8, 208.8, 211.2],
  [210.8, 211.9, 210.3, 212.5],
  [211.9, 211.1, 210.6, 212.3],
  [211.1, 212.0, 210.7, 212.4],
  [212.0, 211.5, 211.0, 212.8],
  [211.5, 212.9, 211.2, 213.4],
  [212.9, 213.7, 212.5, 214.1],
  [213.7, 213.1, 212.4, 214.2],
  [213.1, 214.0, 212.8, 214.5],
  [214.0, 214.6, 213.5, 215.1],
  [214.6, 214.1, 213.7, 215.2],
  [214.1, 214.85, 213.8, 215.4],
];

const VOL_DATA = [1.4, 1.1, 1.8, 2.1, 1.3, 0.9, 1.0, 1.6, 1.9, 1.2, 1.5, 1.7, 1.3, 2.2];
const REALIZED_VOL = [18.4, 18.1, 17.9, 18.3, 17.6, 17.4, 17.2, 17.5, 17.1, 16.9, 16.8, 17.0, 16.9, 16.8];

export function FinancialTradingBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const candleOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 12, right: 12, top: 14, bottom: 10 },
      xAxis: { type: "category" as const, data: SESSIONS },
      yAxis: { type: "value" as const, scale: true },
      series: [
        {
          name: "NDX-100",
          type: "candlestick" as const,
          data: OHLC_DATA,
          itemStyle: {
            color: tokens.card,
            color0: tokens.chart1,
            borderColor: tokens.chart1,
            borderColor0: tokens.chart1,
          },
        },
      ],
    }),
    [tokens],
  );

  const sectorOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Exposure",
          type: "treemap" as const,
          roam: false,
          nodeClick: false as const,
          breadcrumb: { show: false },
          itemStyle: {
            borderColor: tokens.card,
            borderWidth: 2,
          },
          label: { show: true, formatter: "{b}" },
          data: [
            {
              name: "Semiconductors",
              value: 38,
              itemStyle: { color: tokens.chart1 },
              label: { color: tokens.card },
            },
            {
              name: "Cloud Infra",
              value: 26,
              itemStyle: { color: tokens.chart2 },
              label: { color: tokens.card },
            },
            {
              name: "Index Futures",
              value: 18,
              itemStyle: { color: tokens.chart3 },
              label: { color: tokens.card },
            },
            {
              name: "Fixed Income",
              value: 11,
              itemStyle: { color: tokens.chart4 },
              label: { color: tokens.foreground },
            },
            {
              name: "Cash T-Bills",
              value: 7,
              itemStyle: { color: tokens.muted },
              label: { color: tokens.foreground },
            },
          ],
        },
      ],
    }),
    [tokens],
  );

  const volumeOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 14, bottom: 8 },
      xAxis: { type: "category" as const, data: SESSIONS },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "Volume (M)",
          type: "bar" as const,
          barMaxWidth: 14,
          itemStyle: { color: tokens.chart2, borderRadius: [3, 3, 0, 0] },
          data: VOL_DATA,
        },
      ],
    }),
    [tokens],
  );

  const volCurveOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 10, top: 14, bottom: 8 },
      xAxis: { type: "category" as const, data: SESSIONS, boundaryGap: false },
      yAxis: { type: "value" as const, scale: true },
      series: [
        {
          name: "Realized vol (%)",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart1 },
          data: REALIZED_VOL,
        },
      ],
    }),
    [tokens],
  );

  return (
    <BlockCanvas
      title="Execution & portfolio risk desk"
      subtitle="Intraday OHLC candlesticks, strategy weight treemap, bar volume profile, and realized volatility"
      badge="NDX-100 · Systematic"
    >
      <BlockKpiGrid items={KPIS} />

      <div className="grid grid-cols-1 gap-4 @3xl/block:grid-cols-12">
        <BlockChartPanel
          title="Intraday OHLC action"
          description="30-minute bars with hollow up candles"
          height={235}
          className="@3xl/block:col-span-8"
        >
          <CandlestickChart option={candleOption} height={235} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Sleeve allocation"
          description="Net notional exposure breakdown"
          height={235}
          className="@3xl/block:col-span-4"
        >
          <TreemapChart option={sectorOption} height={235} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Bucketed trade volume"
          description="Executed contracts per window (M)"
          height={210}
          className="@3xl/block:col-span-6"
        >
          <BarChart option={volumeOption} height={210} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="20D implied vs realized vol"
          description="Intraday volatility compression (%)"
          height={210}
          className="@3xl/block:col-span-6"
        >
          <LineChart option={volCurveOption} height={210} onEvents={soundEvents} />
        </BlockChartPanel>
      </div>
    </BlockCanvas>
  );
}
