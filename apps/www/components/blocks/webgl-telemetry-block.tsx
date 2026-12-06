"use client";

import {
  Bar3DChart,
  Globe3DChart,
  ScatterGLChart,
} from "@devstool/shadcn-echarts";
import {
  BoxIcon,
  ChevronsUpDownIcon,
  CpuIcon,
  GlobeIcon,
  LayersIcon,
  PaletteIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
} from "lucide-react";
import * as React from "react";

import {
  useBlockSidebarOpen,
  useBlockViewport,
} from "@/components/blocks/block-viewport-context";
import { ChartFrame } from "@/components/chart-frame";
import { createMonochromeGlobeTexture } from "@/components/charts/webgl-demos";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

type SampleDensity = "4800" | "2400";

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
    const z = Math.round(
      14 + Math.sin(x * 0.7) * 8 + Math.cos(y * 0.8) * 6 + x + y,
    );
    return [x, y, z];
  },
);

const GPU_NODES = [
  { pool: "us-west-h100", load: "84%", vram: "612 GB", state: "Active" },
  { pool: "us-east-h100", load: "91%", vram: "744 GB", state: "Active" },
  { pool: "eu-central-l40", load: "68%", vram: "384 GB", state: "Active" },
  { pool: "ap-east-h100", load: "77%", vram: "518 GB", state: "Active" },
  { pool: "sa-east-a100", load: "54%", vram: "240 GB", state: "Idle" },
] as const;

export function WebGLTelemetryBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const viewport = useBlockViewport();
  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();
  const [density, setDensity] = React.useState<SampleDensity>("4800");
  const [autoRotate, setAutoRotate] = React.useState(true);

  const texture = React.useMemo(
    () => createMonochromeGlobeTexture(tokens.mode, tokens.card),
    [tokens.card, tokens.mode],
  );

  const globeOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      globe: {
        globeRadius: 100,
        globeOuterRadius: 103,
        baseColor: "#ffffff",
        baseTexture: texture,
        shading: "color" as const,
        atmosphere: { show: false },
        viewControl: {
          autoRotate,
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
          symbolSize: 9,
          itemStyle: { color: tokens.chart1, opacity: 1 },
          data: GLOBE_HUBS,
        },
      ],
    }),
    [autoRotate, texture, tokens],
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
          data:
            density === "4800"
              ? SCATTER_GL_CLOUD
              : SCATTER_GL_CLOUD.slice(0, 2400),
        },
      ],
    }),
    [density, tokens],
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
    <SidebarProvider
      contained
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      style={{ "--sidebar-width": "14rem" } as React.CSSProperties}
    >
      <Sidebar
        variant="sidebar"
        collapsible={viewport === "mobile" ? "offcanvas" : "icon"}
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                    />
                  }
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <BoxIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">GPU Telemetry</span>
                    <span className="truncate text-xs text-muted-foreground">
                      echarts-gl
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Sample density</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => setDensity("4800")}>
                      4,800 points
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDensity("2400")}>
                      2,400 points
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Surfaces</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Edge globe" isActive>
                    <GlobeIcon className="size-4" />
                    <span>Edge globe</span>
                    <SidebarMenuBadge>8</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Scatter cloud">
                    <SparklesIcon className="size-4" />
                    <span>Scatter cloud</span>
                    <SidebarMenuBadge>{density}</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="3D workload">
                    <BoxIcon className="size-4" />
                    <span>3D workload</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Compute</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="H100 inference">
                    <CpuIcon className="size-4" />
                    <span>H100 inference</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Shader buffers">
                    <LayersIcon className="size-4" />
                    <span>Shader buffers</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="@container/main min-h-0 bg-background">
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden @md/main:inline-flex">
                  <span className="text-muted-foreground">WebGL</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden @md/main:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Telemetry</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={autoRotate ? "Pause orbit" : "Start orbit"}
              onClick={() => setAutoRotate((prev) => !prev)}
            >
              {autoRotate ? <PauseIcon /> : <PlayIcon />}
              <span className="hidden @md/main:inline">
                {autoRotate ? "Pause" : "Orbit"}
              </span>
            </Button>

            <Tabs
              value={density}
              onValueChange={(value) => {
                if (value) {
                  setDensity(value as SampleDensity);
                }
              }}
            >
              <TabsList variant="segmented" aria-label="Point density">
                <TabsTab value="4800">4.8k</TabsTab>
                <TabsTab value="2400">2.4k</TabsTab>
              </TabsList>
            </Tabs>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-1 pb-5 lg:px-5 lg:pb-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>WebGL surfaces</span>
                <BoxIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                3
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                Globe, ScatterGL, Bar3D
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Telemetry points</span>
                <SparklesIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {density === "4800" ? "4,800" : "2,400"}
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                GPU instanced
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Global hubs</span>
                <GlobeIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                8
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                {autoRotate ? "Auto-orbit on" : "Orbit paused"}
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Theme bridge</span>
                <PaletteIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                OKLCH
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                Live token sync
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-6">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Global edge capacity
              </h3>
              <ChartFrame height={260} label="Global edge capacity globe">
                <Globe3DChart
                  option={globeOption}
                  height={260}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-6">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Cluster density ({density === "4800" ? "4.8k" : "2.4k"} pts)
              </h3>
              <ChartFrame height={260} label="GPU cluster density">
                <ScatterGLChart
                  option={scatterOption}
                  height={260}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-7">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Region utilization matrix
              </h3>
              <ChartFrame height={275} label="Weekly region utilization matrix">
                <Bar3DChart
                  option={bar3dOption}
                  height={275}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-5">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                GPU pools
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pool</TableHead>
                    <TableHead className="text-right">Load</TableHead>
                    <TableHead className="hidden text-right @sm/main:table-cell">
                      VRAM
                    </TableHead>
                    <TableHead className="hidden @md/main:table-cell">
                      State
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {GPU_NODES.map((node) => (
                    <TableRow key={node.pool}>
                      <TableCell className="font-mono text-xs font-medium">
                        {node.pool}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {node.load}
                      </TableCell>
                      <TableCell className="hidden text-right font-mono text-xs tabular-nums @sm/main:table-cell">
                        {node.vram}
                      </TableCell>
                      <TableCell className="hidden @md/main:table-cell">
                        <Badge variant="outline">{node.state}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
