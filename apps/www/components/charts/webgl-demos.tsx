"use client";

import {
  Bar3DChart,
  Globe3DChart,
  GraphGLChart,
  Line3DChart,
  Lines3DChart,
  LinesGLChart,
  Map3DChart,
  Scatter3DChart,
  ScatterGLChart,
  Surface3DChart,
} from "@devstool/shadcn-echarts";
import * as React from "react";

import { ChartFrame, useChartVisibility } from "@/components/chart-frame";
import {
  ensureRegionsMapRegistered,
  USA_CHOROPLETH_DATA,
  USA_MAP_NAME,
} from "@/components/charts/geo-regions";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

export function createMonochromeGlobeTexture(
  mode: "light" | "dark",
): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return undefined;
  }

  ctx.fillStyle = mode === "dark" ? "#171717" : "#f4f4f4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Latitude and longitude graticule lines
  ctx.strokeStyle =
    mode === "dark" ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)";
  ctx.lineWidth = 1.5;

  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * canvas.width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Equator emphasis
  ctx.strokeStyle =
    mode === "dark" ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.30)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();

  // Procedural stipple grid for continental surface cues
  ctx.fillStyle =
    mode === "dark" ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.22)";
  for (let gx = 10; gx < canvas.width; gx += 14) {
    for (let gy = 28; gy < canvas.height - 28; gy += 14) {
      const wave =
        Math.sin(gx * 0.014) * Math.cos(gy * 0.022) +
        0.35 * Math.cos(gx * 0.031 - gy * 0.019);
      if (wave > 0.2) {
        ctx.fillRect(gx, gy, 4, 4);
      }
    }
  }

  return canvas.toDataURL("image/png");
}

const BAR_3D_HOURS = [
  "00h",
  "02h",
  "04h",
  "06h",
  "08h",
  "10h",
  "12h",
  "14h",
  "16h",
  "18h",
  "20h",
  "22h",
];
const BAR_3D_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BAR_3D_DATA: [number, number, number][] = BAR_3D_DAYS.flatMap((_, day) =>
  BAR_3D_HOURS.map((__, hour): [number, number, number] => {
    const peak = Math.sin((hour / 11) * Math.PI) * 10;
    const weekdayBoost = day < 5 ? 4 : 1;
    const ripple = ((day * 7 + hour * 3) % 5) + 1;
    return [hour, day, Math.round(peak + weekdayBoost + ripple)];
  }),
);

export function Bar3DDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        min: 1,
        max: 20,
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
      xAxis3D: {
        type: "category" as const,
        data: BAR_3D_HOURS,
      },
      yAxis3D: {
        type: "category" as const,
        data: BAR_3D_DAYS,
      },
      zAxis3D: {
        type: "value" as const,
      },
      grid3D: {
        boxWidth: 145,
        boxDepth: 82,
        boxHeight: 72,
        light: {
          main: { intensity: 1.15, shadow: true },
          ambient: { intensity: 0.45 },
        },
        viewControl: {
          alpha: 24,
          beta: 38,
          distance: 222,
          autoRotate: false,
        },
      },
      series: [
        {
          name: "Throughput",
          type: "bar3D",
          shading: "lambert",
          data: BAR_3D_DATA,
          emphasis: {
            label: { show: false },
            itemStyle: { color: tokens.chart1 },
          },
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Bar 3D chart">
      <Bar3DChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const GLOBE_POPS: { name: string; value: [number, number, number] }[] = [
  { name: "San Francisco", value: [-122.42, 37.77, 18] },
  { name: "New York", value: [-74.01, 40.71, 24] },
  { name: "London", value: [-0.12, 51.51, 22] },
  { name: "Frankfurt", value: [8.68, 50.11, 19] },
  { name: "Tokyo", value: [139.69, 35.69, 25] },
  { name: "Singapore", value: [103.82, 1.35, 17] },
  { name: "Sydney", value: [151.21, -33.87, 14] },
  { name: "Sao Paulo", value: [-46.63, -23.55, 15] },
];

function Globe3DDemoContent({ height }: { height: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const isVisible = useChartVisibility();
  const texture = React.useMemo(
    () => createMonochromeGlobeTexture(tokens.mode),
    [tokens.mode],
  );

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      globe: {
        globeRadius: 100,
        globeOuterRadius: 104,
        baseColor: "#ffffff",
        baseTexture: texture,
        shading: "lambert" as const,
        atmosphere: {
          show: true,
          color:
            tokens.mode === "dark"
              ? "rgba(255,255,255,0.12)"
              : "rgba(0,0,0,0.06)",
          glowPower: 7,
        },
        light: {
          main: { intensity: 1.05, alpha: 30, beta: 40 },
          ambient: { intensity: 0.65 },
        },
        viewControl: {
          autoRotate: isVisible,
          autoRotateSpeed: 6,
          distance: 168,
          targetCoord: [-30, 26],
        },
      },
      series: [
        {
          name: "Edge POPs",
          type: "scatter3D",
          coordinateSystem: "globe",
          symbolSize: 10,
          itemStyle: { color: tokens.chart1, opacity: 1 },
          data: GLOBE_POPS,
        },
      ],
    }),
    [isVisible, texture, tokens],
  );

  return <Globe3DChart option={option} height={height} onEvents={soundEvents} />;
}

export function Globe3DDemo({ height = 340 }: { height?: number }) {
  return (
    <ChartFrame height={height} label="Globe 3D chart">
      <Globe3DDemoContent height={height} />
    </ChartFrame>
  );
}

const GRAPH_GL_NODES = Array.from({ length: 84 }, (_, idx) => {
  const cluster = idx % 4;
  const angle = (idx / 84) * Math.PI * 2 + cluster * 0.4;
  const radius = 10 + (idx % 6) * 2.5;
  const cx = cluster === 0 ? -26 : cluster === 1 ? 26 : cluster === 2 ? -20 : 20;
  const cy = cluster < 2 ? 12 : -12;
  return {
    name: `Node-${idx + 1}`,
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius * 0.85,
    value: 10 + (idx % 9) * 3,
    cluster,
  };
});

const GRAPH_GL_EDGES = GRAPH_GL_NODES.flatMap((node, idx) => {
  const edges: { source: string; target: string }[] = [
    { source: node.name, target: `Node-${((idx + 4) % 84) + 1}` },
  ];
  if (idx % 3 === 0) {
    edges.push({ source: node.name, target: `Node-${((idx + 17) % 84) + 1}` });
  }
  return edges;
});

export function GraphGLDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(() => {
    const palette = [tokens.chart1, tokens.chart2, tokens.chart3, tokens.chart4];
    return {
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Service mesh",
          type: "graphGL",
          zoom: 1.15,
          nodes: GRAPH_GL_NODES.map((node) => ({
            name: node.name,
            x: node.x,
            y: node.y,
            value: node.value,
            symbolSize: 5 + (node.value % 4),
            itemStyle: { color: palette[node.cluster], opacity: 0.92 },
          })),
          edges: GRAPH_GL_EDGES,
          lineStyle: {
            color: tokens.chart3,
            width: 1,
            opacity: 0.35,
          },
          layout: "forceAtlas2",
          forceAtlas2: {
            steps: 1,
            stopThreshold: 1,
            jitterTolerence: 0.4,
            edgeWeightInfluence: 2,
            gravity: 3.0,
            scaling: 0.45,
            gravityCenter: [0, 0],
          },
        },
      ],
    };
  }, [tokens]);

  return (
    <ChartFrame height={height} label="Graph GL chart">
      <GraphGLChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const LINE_3D_POINTS: [number, number, number][] = Array.from(
  { length: 240 },
  (_, i) => {
    const t = (i / 240) * Math.PI * 8;
    const r = 0.35 + (i / 240) * 0.65;
    return [
      Number((Math.cos(t) * r).toFixed(4)),
      Number((Math.sin(t) * r).toFixed(4)),
      Number((i / 240).toFixed(4)),
    ];
  },
);

export function Line3DDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        dimension: 2,
        min: 0,
        max: 1,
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
      xAxis3D: { type: "value" as const },
      yAxis3D: { type: "value" as const },
      zAxis3D: { type: "value" as const },
      grid3D: {
        boxWidth: 96,
        boxDepth: 96,
        boxHeight: 80,
        viewControl: {
          alpha: 24,
          beta: 40,
          distance: 230,
        },
      },
      series: [
        {
          name: "Harmonic helix",
          type: "line3D",
          data: LINE_3D_POINTS,
          lineStyle: { width: 3 },
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Line 3D chart">
      <Line3DChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const LINES_3D_ROUTES: [[number, number], [number, number]][] = [
  [[-122.42, 37.77], [-74.01, 40.71]],
  [[-74.01, 40.71], [-0.12, 51.51]],
  [[-0.12, 51.51], [8.68, 50.11]],
  [[8.68, 50.11], [103.82, 1.35]],
  [[103.82, 1.35], [139.69, 35.69]],
  [[139.69, 35.69], [-122.42, 37.77]],
  [[-74.01, 40.71], [-46.63, -23.55]],
  [[103.82, 1.35], [151.21, -33.87]],
];

function Lines3DDemoContent({ height }: { height: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const isVisible = useChartVisibility();
  const texture = React.useMemo(
    () => createMonochromeGlobeTexture(tokens.mode),
    [tokens.mode],
  );

  const option = React.useMemo(
    () => ({
      globe: {
        baseColor: "#ffffff",
        baseTexture: texture,
        shading: "lambert" as const,
        atmosphere: {
          show: true,
          color:
            tokens.mode === "dark"
              ? "rgba(255,255,255,0.10)"
              : "rgba(0,0,0,0.06)",
          glowPower: 7,
        },
        light: {
          main: { intensity: 1.05, alpha: 30, beta: 40 },
          ambient: { intensity: 0.65 },
        },
        viewControl: {
          autoRotate: isVisible,
          autoRotateSpeed: 5,
          distance: 168,
          targetCoord: [-20, 28],
        },
      },
      series: [
        {
          name: "Backbone arcs",
          type: "lines3D",
          coordinateSystem: "globe",
          effect: {
            show: isVisible,
            period: 3.5,
            trailWidth: 3,
            trailLength: 0.28,
            trailOpacity: 0.95,
            trailColor: tokens.chart1,
          },
          lineStyle: {
            width: 1.75,
            color: tokens.chart2,
            opacity: 0.65,
          },
          data: LINES_3D_ROUTES,
        },
      ],
    }),
    [isVisible, texture, tokens],
  );

  return <Lines3DChart option={option} height={height} onEvents={soundEvents} />;
}

export function Lines3DDemo({ height = 340 }: { height?: number }) {
  return (
    <ChartFrame height={height} label="Lines 3D chart">
      <Lines3DDemoContent height={height} />
    </ChartFrame>
  );
}

const LINES_GL_ROUTES: [[number, number], [number, number]][] = [
  [[-122.42, 37.77], [-122.33, 47.61]],
  [[-122.42, 37.77], [-118.24, 34.05]],
  [[-122.42, 37.77], [-104.99, 39.74]],
  [[-122.42, 37.77], [-96.8, 32.78]],
  [[-118.24, 34.05], [-104.99, 39.74]],
  [[-118.24, 34.05], [-96.8, 32.78]],
  [[-122.33, 47.61], [-87.63, 41.88]],
  [[-104.99, 39.74], [-87.63, 41.88]],
  [[-96.8, 32.78], [-87.63, 41.88]],
  [[-96.8, 32.78], [-84.39, 33.75]],
  [[-87.63, 41.88], [-74.01, 40.71]],
  [[-87.63, 41.88], [-71.06, 42.36]],
  [[-84.39, 33.75], [-74.01, 40.71]],
  [[-84.39, 33.75], [-80.19, 25.76]],
  [[-74.01, 40.71], [-71.06, 42.36]],
  [[-74.01, 40.71], [-80.19, 25.76]],
  [[-122.42, 37.77], [-87.63, 41.88]],
  [[-118.24, 34.05], [-74.01, 40.71]],
];

export function LinesGLDemo({ height = 340 }: { height?: number }) {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      geo: {
        map: USA_MAP_NAME,
        roam: true,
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
          name: "Fiber backbone",
          type: "linesGL",
          coordinateSystem: "geo",
          lineStyle: {
            color: tokens.chart1,
            width: 1,
            opacity: 0.88,
            curveness: 0.22,
          },
          data: LINES_GL_ROUTES.map((coords) => ({ coords })),
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Lines GL chart">
      <LinesGLChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function Map3DDemo({ height = 340 }: { height?: number }) {
  ensureRegionsMapRegistered();
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        min: 15,
        max: 100,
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
          name: "Regional demand",
          type: "map3D",
          map: USA_MAP_NAME,
          shading: "lambert",
          boxWidth: 115,
          regionHeight: 2.6,
          itemStyle: {
            color: tokens.muted,
            borderWidth: 0.65,
            borderColor: tokens.border,
          },
          emphasis: {
            label: { show: false },
            itemStyle: { color: tokens.chart1 },
          },
          light: {
            main: { intensity: 1.1, alpha: 42, beta: 24 },
            ambient: { intensity: 0.5 },
          },
          viewControl: {
            alpha: 48,
            beta: 6,
            distance: 98,
          },
          data: USA_CHOROPLETH_DATA,
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Map 3D chart">
      <Map3DChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const SCATTER_3D_DATA: [number, number, number][] = Array.from(
  { length: 180 },
  (_, idx) => {
    const cluster = idx % 3;
    const offset =
      cluster === 0
        ? [22, 24, 20]
        : cluster === 1
          ? [55, 58, 48]
          : [80, 32, 74];
    const jitter = (seed: number) => ((seed * 37) % 19) - 9;
    return [
      (offset[0] ?? 0) + jitter(idx + 1),
      (offset[1] ?? 0) + jitter(idx + 5),
      (offset[2] ?? 0) + jitter(idx + 11),
    ];
  },
);

export function Scatter3DDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        dimension: 2,
        min: 10,
        max: 90,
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
      xAxis3D: { type: "value" as const, name: "X" },
      yAxis3D: { type: "value" as const, name: "Y" },
      zAxis3D: { type: "value" as const, name: "Z" },
      grid3D: {
        boxWidth: 98,
        boxDepth: 98,
        boxHeight: 80,
        viewControl: {
          alpha: 22,
          beta: 42,
          distance: 235,
        },
      },
      series: [
        {
          name: "Clusters",
          type: "scatter3D",
          symbolSize: 8,
          itemStyle: { opacity: 0.88 },
          data: SCATTER_3D_DATA,
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Scatter 3D chart">
      <Scatter3DChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

const SCATTER_GL_DATA: [number, number][] = Array.from(
  { length: 24000 },
  (_, i) => {
    const t = i * 0.017;
    const band = i % 3;
    const cx = band === 0 ? -24 : band === 1 ? 18 : 2;
    const cy = band === 0 ? -10 : band === 1 ? 14 : -22;
    const r = ((i * 13) % 100) * 0.28;
    return [
      Number((cx + Math.cos(t) * r + ((i % 7) - 3) * 0.9).toFixed(2)),
      Number((cy + Math.sin(t * 1.15) * r * 0.8 + ((i % 5) - 2) * 0.9).toFixed(2)),
    ];
  },
);

export function ScatterGLDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      grid: { left: 10, right: 14, top: 14, bottom: 20, containLabel: true },
      xAxis: { type: "value" as const, scale: true },
      yAxis: { type: "value" as const, scale: true, splitNumber: 4 },
      series: [
        {
          name: "24k samples",
          type: "scatterGL",
          symbolSize: 2.5,
          progressive: 1e5,
          itemStyle: { color: tokens.chart1, opacity: 0.48 },
          data: SCATTER_GL_DATA,
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Scatter GL chart">
      <ScatterGLChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}

export function Surface3DDemo({ height = 340 }: { height?: number }) {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();

  const option = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      visualMap: {
        show: false,
        dimension: 2,
        min: -0.9,
        max: 0.9,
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
      xAxis3D: { type: "value" as const },
      yAxis3D: { type: "value" as const },
      zAxis3D: { type: "value" as const, min: -1, max: 1 },
      grid3D: {
        boxWidth: 102,
        boxDepth: 102,
        boxHeight: 68,
        viewControl: {
          alpha: 26,
          beta: 40,
          distance: 235,
        },
      },
      series: [
        {
          name: "Wave manifold",
          type: "surface",
          parametric: false,
          shading: "lambert",
          wireframe: {
            show: true,
            lineStyle: { color: tokens.border, width: 0.7 },
          },
          equation: {
            x: { step: 0.14, min: -3, max: 3 },
            y: { step: 0.14, min: -3, max: 3 },
            z: (x: number, y: number) =>
              Math.sin(x * x + y * y) * Math.exp(-0.12 * (x * x + y * y)),
          },
        },
      ],
    }),
    [tokens],
  );

  return (
    <ChartFrame height={height} label="Surface 3D chart">
      <Surface3DChart option={option} height={height} onEvents={soundEvents} />
    </ChartFrame>
  );
}
