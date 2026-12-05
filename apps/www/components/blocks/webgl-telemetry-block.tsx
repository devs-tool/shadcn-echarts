"use client";

import {
  Bar3DChart,
  Globe3DChart,
  ScatterGLChart,
} from "@devstool/shadcn-echarts";
import * as React from "react";

import {
  BlockCanvas,
  BlockChartPanel,
  BlockKpiGrid,
  type BlockKpiItem,
} from "@/components/blocks/block-primitives";
import { createMonochromeGlobeTexture } from "@/components/charts/webgl-demos";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

const KPIS: readonly BlockKpiItem[] = [
  { label: "WebGL surfaces", value: "3 active", delta: "Canvas-locked GL" },
  { label: "Rendered telemetry", value: "4,800 pts", delta: "GPU instanced" },
  { label: "Global PoP pins", value: "8 hubs", delta: "Auto-orbit globe" },
  { label: "Theme sync", value: "OKLCH", delta: "Dark & light safe" },
];

const GLOBE_HUBS: { name: string; value: [number, number, number] }[] = [
  { name: "San Francisco", value: [-122.42, 37.77, 18] },
  { name: "New York", value: [-74.01, 40.71, 24] },
  { name: "London", value: [-0.12, 51.51, 22] },
  { name: "Frankfurt", value: [8.68, 50.11, 19] },
  { name: "Tokyo", value: [139.69, 35.69, 25] },
  { name: "Singapore", value: [103.82, 1.35, 17] },
  { name: "Sydney", value: [151.21, -33.87, 14] },
  { name: "Sao Paulo", value: [-46.63, -23.55, 15] },
];

function deterministicUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SCATTER_GL_CLOUD: [number, number][] = Array.from(
  { length: 4800 },
  (_, idx) => {
    const cluster = idx % 3;
    const cx = cluster === 0 ? -24 : cluster === 1 ? 18 : 2;
    const cy = cluster === 0 ? -8 : cluster === 1 ? 16 : -22;
    const u1 = Math.max(deterministicUnit(idx * 2 + 1), 1e-4);
    const u2 = deterministicUnit(idx * 2 + 2);
    const radius = Math.sqrt(-2 * Math.log(u1)) * 9.5;
    const theta = u2 * Math.PI * 2;
    return [
      Number((cx + Math.cos(theta) * radius * 1.15).toFixed(2)),
      Number((cy + Math.sin(theta) * radius * 0.78).toFixed(2)),
    ];
  },
);

const BAR3D_WORKLOAD: [number, number, number][] = Array.from(
  { length: 42 },
  (_, idx) => {
    const x = idx % 7;
    const y = Math.floor(idx / 7);
    const z = Math.round(14 + Math.sin(x * 0.7) * 8 + Math.cos(y * 0.8) * 6 + x + y);
    return [x, y, z];
  },
);

export function WebGLTelemetryBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const texture = React.useMemo(
    () => createMonochromeGlobeTexture(tokens.mode),
    [tokens.mode],
  );

  const globeOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      globe: {
        globeRadius: 100,
        globeOuterRadius: 104,
        baseColor: "#ffffff",
        baseTexture: texture,
        shading: "lambert" as const,
        light: {
          main: { intensity: 1.05, alpha: 30, beta: 40 },
          ambient: { intensity: 0.65 },
        },
        viewControl: {
          autoRotate: true,
          autoRotateSpeed: 6,
          distance: 195,
          targetCoord: [-30, 26],
        },
      },
      series: [
        {
          name: "Global hubs",
          type: "scatter3D",
          coordinateSystem: "globe",
          symbolSize: 10,
          itemStyle: { color: tokens.chart1, opacity: 1 },
          data: GLOBE_HUBS,
        },
      ],
    }),
    [texture, tokens],
  );

  const scatterOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      grid: { left: 42, right: 16, top: 16, bottom: 28 },
      xAxis: { type: "value" as const },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "Telemetry samples",
          type: "scatterGL",
          symbolSize: 3,
          itemStyle: { color: tokens.chart1, opacity: 0.55 },
          data: SCATTER_GL_CLOUD,
        },
      ],
    }),
    [tokens],
  );

  const bar3dOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        min: 8,
        max: 34,
        inRange: {
          color: [tokens.chart4, tokens.chart3, tokens.chart2, tokens.chart1],
        },
      },
      xAxis3D: {
        type: "category" as const,
        name: "",
        data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      },
      yAxis3D: {
        type: "category" as const,
        name: "",
        data: ["US-W", "US-E", "EU-C", "EU-W", "AP-E", "AP-S"],
      },
      zAxis3D: { type: "value" as const, name: "" },
      grid3D: {
        boxWidth: 185,
        boxDepth: 95,
        boxHeight: 58,
        viewControl: { distance: 235, alpha: 24, beta: 38 },
        light: {
          main: { intensity: 1.15, shadow: true },
          ambient: { intensity: 0.45 },
        },
      },
      series: [
        {
          name: "Compute utilization",
          type: "bar3D",
          shading: "lambert",
          data: BAR3D_WORKLOAD,
        },
      ],
    }),
    [tokens],
  );

  return (
    <BlockCanvas
      title="WebGL 3D & GPU telemetry suite"
      subtitle="Synchronized Globe3D edges, 4.8k WebGL scatter clusters, and regional Bar3D utilization matrix"
      badge="echarts-gl · Canvas"
    >
      <BlockKpiGrid items={KPIS} />

      <div className="grid grid-cols-1 gap-4 @3xl/block:grid-cols-12">
        <BlockChartPanel
          title="Global edge capacity globe"
          description="Procedural graticule sphere + Scatter3D hub markers"
          height={265}
          className="@3xl/block:col-span-6"
        >
          <Globe3DChart option={globeOption} height={265} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="GPU cluster density (4.8k points)"
          description="WebGL-accelerated ScatterGL point cloud"
          height={265}
          className="@3xl/block:col-span-6"
        >
          <ScatterGLChart option={scatterOption} height={265} onEvents={soundEvents} />
        </BlockChartPanel>

        <BlockChartPanel
          title="Weekly region utilization matrix"
          description="Interactive 3D Bar3D workload distribution"
          height={280}
          className="@3xl/block:col-span-12"
        >
          <Bar3DChart option={bar3dOption} height={280} onEvents={soundEvents} />
        </BlockChartPanel>
      </div>
    </BlockCanvas>
  );
}
