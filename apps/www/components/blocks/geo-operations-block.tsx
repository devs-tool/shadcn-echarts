"use client";

import { BarChart, CalendarChart, LinesChart } from "@devstool/shadcn-echarts";
import {
  ActivityIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarDaysIcon,
  ChevronsUpDownIcon,
  GlobeIcon,
  NetworkIcon,
  RadioIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import * as React from "react";

import {
  useBlockSidebarOpen,
  useBlockViewport,
} from "@/components/blocks/block-viewport-context";
import { ChartFrame } from "@/components/chart-frame";
import { useChartRenderer } from "@/components/chart-renderer-provider";
import {
  ensureRegionsMapRegistered,
  USA_MAP_NAME,
} from "@/components/charts/geo-regions";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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

type CorridorFilter = "all" | "west" | "east";

const CORRIDOR_ITEMS: readonly { value: CorridorFilter; label: string }[] = [
  { value: "all", label: "All corridors" },
  { value: "west", label: "West Coast" },
  { value: "east", label: "East Coast" },
];

const FIBER_ROUTES: {
  corridor: "west" | "east";
  coords: [[number, number], [number, number]];
}[] = [
  { corridor: "west", coords: [[-122.42, 37.77], [-87.63, 41.88]] },
  { corridor: "west", coords: [[-122.42, 37.77], [-96.8, 32.78]] },
  { corridor: "west", coords: [[-118.24, 34.05], [-104.99, 39.74]] },
  { corridor: "west", coords: [[-104.99, 39.74], [-87.63, 41.88]] },
  { corridor: "east", coords: [[-96.8, 32.78], [-84.39, 33.75]] },
  { corridor: "east", coords: [[-87.63, 41.88], [-74.01, 40.71]] },
  { corridor: "east", coords: [[-84.39, 33.75], [-74.01, 40.71]] },
  { corridor: "east", coords: [[-84.39, 33.75], [-80.19, 25.76]] },
];

const POP_METRICS: readonly {
  pop: string;
  corridor: "west" | "east";
  egress: number;
  rtt: number;
  status: string;
}[] = [
  { pop: "IAD · Ashburn", corridor: "east", egress: 450, rtt: 18.2, status: "Nominal" },
  { pop: "SJC · San Jose", corridor: "west", egress: 390, rtt: 21.0, status: "Nominal" },
  { pop: "ORD · Chicago", corridor: "west", egress: 310, rtt: 22.4, status: "Nominal" },
  { pop: "DFW · Dallas", corridor: "west", egress: 265, rtt: 24.8, status: "Nominal" },
  { pop: "ATL · Atlanta", corridor: "east", egress: 220, rtt: 20.1, status: "Maintenance" },
  { pop: "MIA · Miami", corridor: "east", egress: 185, rtt: 26.4, status: "Nominal" },
];

function computeMedianRtt(pops: readonly { rtt: number }[]): number {
  if (pops.length === 0) {
    return 0;
  }
  const sorted = pops.map((item) => item.rtt).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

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
  const { renderer } = useChartRenderer();
  const viewport = useBlockViewport();
  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();
  const [corridor, setCorridor] = React.useState<CorridorFilter>("all");

  const activeCorridor =
    CORRIDOR_ITEMS.find((item) => item.value === corridor) ?? CORRIDOR_ITEMS[0];

  const visibleRoutes = React.useMemo(
    () =>
      corridor === "all"
        ? FIBER_ROUTES
        : FIBER_ROUTES.filter((route) => route.corridor === corridor),
    [corridor],
  );

  const visiblePops = React.useMemo(
    () =>
      corridor === "all"
        ? POP_METRICS
        : POP_METRICS.filter((pop) => pop.corridor === corridor),
    [corridor],
  );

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
            trailLength: renderer === "canvas" ? 0.25 : 0,
          },
          data: visibleRoutes.map((route) => ({ coords: route.coords })),
        },
      ],
    }),
    [tokens, visibleRoutes, renderer],
  );

  const popBarOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 8, right: 14, top: 10, bottom: 10 },
      xAxis: { type: "value" as const },
      yAxis: {
        type: "category" as const,
        data: [...visiblePops].reverse().map((p) => p.pop.slice(0, 3)),
      },
      series: [
        {
          name: "Egress (Gbps)",
          type: "bar" as const,
          barMaxWidth: 16,
          itemStyle: { color: tokens.chart1, borderRadius: [0, 4, 4, 0] },
          data: [...visiblePops].reverse().map((p) => p.egress),
        },
      ],
    }),
    [tokens, visiblePops],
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
        left: 34,
        right: 12,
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

  const totalEgress = visiblePops.reduce((sum, item) => sum + item.egress, 0);
  const medianRtt = computeMedianRtt(visiblePops);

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
                    <GlobeIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">Backbone Ops</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {activeCorridor.label}
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Corridors</DropdownMenuLabel>
                    {CORRIDOR_ITEMS.map((item) => (
                      <DropdownMenuItem
                        key={item.value}
                        onClick={() => setCorridor(item.value)}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Corridors</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {CORRIDOR_ITEMS.map((item) => (
                  <SidebarMenuItem key={item.value}>
                    <SidebarMenuButton
                      tooltip={item.label}
                      isActive={corridor === item.value}
                      onClick={() => setCorridor(item.value)}
                    >
                      <NetworkIcon className="size-4" />
                      <span>{item.label}</span>
                      <SidebarMenuBadge>
                        {item.value === "all"
                          ? POP_METRICS.length
                          : POP_METRICS.filter((p) => p.corridor === item.value)
                              .length}
                      </SidebarMenuBadge>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Telemetry</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Fiber routes" isActive>
                    <GlobeIcon className="size-4" />
                    <span>Fiber routes</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="BGP peers">
                    <RadioIcon className="size-4" />
                    <span>BGP peers</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Link health">
                    <ActivityIcon className="size-4" />
                    <span>Link health</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Rollout windows">
                    <CalendarDaysIcon className="size-4" />
                    <span>Rollouts</span>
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
                  <span className="text-muted-foreground">Backbone</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden @md/main:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>North America</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Tabs
            value={corridor}
            onValueChange={(value) => {
              if (value) {
                setCorridor(value as CorridorFilter);
              }
            }}
          >
            <TabsList variant="segmented" aria-label="Corridor filter">
              <TabsTab value="all">All</TabsTab>
              <TabsTab value="west">West</TabsTab>
              <TabsTab value="east">East</TabsTab>
            </TabsList>
          </Tabs>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-1 pb-5 lg:px-5 lg:pb-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Active POPs</span>
                <GlobeIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {visiblePops.length}
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                0 degraded
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Backbone egress</span>
                <ZapIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {(totalEgress / 1000).toFixed(2)} Tbps
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>+8.6% 7d</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Median RTT</span>
                <ActivityIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {medianRtt.toFixed(1)} ms
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowDownIcon className="size-3" />
                <span>-3.1 ms 30d</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>90d SLA</span>
                <ShieldCheckIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                99.98%
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                2 minor alerts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-7">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Inter-POP fiber corridors
              </h3>
              <ChartFrame height={245} label="Inter-POP fiber corridors">
                <LinesChart
                  option={geoRoutesOption}
                  height={245}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-5">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Egress by hub (Gbps)
              </h3>
              <ChartFrame height={245} label="Hub egress throughput">
                <BarChart
                  option={popBarOption}
                  height={245}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-7">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                90-day rollout cadence
              </h3>
              <ChartFrame height={180} label="90-day rollout calendar">
                <CalendarChart
                  option={calendarOption}
                  height={180}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-5">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Regional POP health
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Site</TableHead>
                    <TableHead className="text-right">RTT</TableHead>
                    <TableHead className="hidden @sm/main:table-cell">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visiblePops.map((pop) => (
                    <TableRow key={pop.pop}>
                      <TableCell className="font-mono text-xs font-medium">
                        {pop.pop}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {pop.rtt.toFixed(1)} ms
                      </TableCell>
                      <TableCell className="hidden @sm/main:table-cell">
                        <Badge variant="outline">{pop.status}</Badge>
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
