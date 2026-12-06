"use client";

import {
  BarChart,
  GaugeChart,
  LineChart,
  SankeyChart,
} from "@devstool/shadcn-echarts";
import {
  ActivityIcon,
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  BellIcon,
  ChevronsUpDownIcon,
  CpuIcon,
  GaugeIcon,
  GitBranchIcon,
  SearchIcon,
  ServerIcon,
  ShieldCheckIcon,
} from "lucide-react";
import * as React from "react";

import {
  useBlockSidebarOpen,
  useBlockViewport,
} from "@/components/blocks/block-viewport-context";
import { ChartFrame } from "@/components/chart-frame";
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
import { Input } from "@/components/ui/input";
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
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

type ClusterId = "us-east-1" | "eu-central-1" | "ap-northeast-1";
type WindowRange = "24h" | "6h" | "1h";

const CLUSTERS: Record<
  ClusterId,
  {
    region: string;
    p95: string;
    p95Delta: string;
    rps: string;
    rpsDelta: string;
    slo: number;
    err: string;
    errDelta: string;
    offset: number;
  }
> = {
  "us-east-1": {
    region: "Virginia",
    p95: "41.2 ms",
    p95Delta: "-6.4%",
    rps: "184.6k/s",
    rpsDelta: "+11.0%",
    slo: 99.94,
    err: "0.06%",
    errDelta: "-0.02 pts",
    offset: 0,
  },
  "eu-central-1": {
    region: "Frankfurt",
    p95: "34.8 ms",
    p95Delta: "-9.1%",
    rps: "128.4k/s",
    rpsDelta: "+6.2%",
    slo: 99.97,
    err: "0.03%",
    errDelta: "-0.01 pts",
    offset: -5,
  },
  "ap-northeast-1": {
    region: "Tokyo",
    p95: "48.6 ms",
    p95Delta: "+2.1%",
    rps: "94.2k/s",
    rpsDelta: "+14.8%",
    slo: 99.91,
    err: "0.09%",
    errDelta: "+0.01 pts",
    offset: 7,
  },
};

const WINDOW_DATA: Record<
  WindowRange,
  { labels: string[]; p50: number[]; p95: number[]; p99: number[] }
> = {
  "24h": {
    labels: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"],
    p50: [18, 17, 21, 24, 22, 20, 19],
    p95: [34, 33, 41, 46, 42, 39, 36],
    p99: [61, 58, 79, 92, 84, 72, 65],
  },
  "6h": {
    labels: ["18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "24:00"],
    p50: [21, 22, 20, 19, 18, 19, 19],
    p95: [42, 44, 39, 38, 36, 37, 36],
    p99: [81, 86, 74, 70, 66, 68, 65],
  },
  "1h": {
    labels: ["-60m", "-50m", "-40m", "-30m", "-20m", "-10m", "Now"],
    p50: [20, 19, 19, 18, 19, 18, 19],
    p95: [38, 37, 39, 36, 37, 35, 36],
    p99: [69, 66, 71, 65, 67, 63, 65],
  },
};

const ENDPOINTS = [
  { route: "POST /v1/ingest", p95: "28 ms", rpm: "64.2k", status: "Healthy" },
  { route: "GET /v1/query", p95: "44 ms", rpm: "51.8k", status: "Healthy" },
  { route: "POST /v1/tokens", p95: "19 ms", rpm: "38.4k", status: "Healthy" },
  { route: "GET /v1/traces", p95: "68 ms", rpm: "18.1k", status: "Elevated" },
  { route: "POST /v1/webhooks", p95: "37 ms", rpm: "12.1k", status: "Healthy" },
] as const;

export function ObservabilityMonitorBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const viewport = useBlockViewport();
  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();
  const [cluster, setCluster] = React.useState<ClusterId>("us-east-1");
  const [windowRange, setWindowRange] = React.useState<WindowRange>("24h");
  const [bottomTab, setBottomTab] = React.useState<"topology" | "status">(
    "topology",
  );
  const [routeQuery, setRouteQuery] = React.useState("");

  const activeCluster = CLUSTERS[cluster];

  const latencyOption = React.useMemo(() => {
    const win = WINDOW_DATA[windowRange];
    const bump = (v: number) => Math.max(8, v + activeCluster.offset);
    return {
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 8, right: 10, top: 32, bottom: 8 },
      xAxis: { type: "category" as const, data: win.labels, boundaryGap: false },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "p99",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1.5,
            type: "dashed" as const,
            color: tokens.chart4,
          },
          data: win.p99.map(bump),
        },
        {
          name: "p95",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: tokens.chart1 },
          data: win.p95.map(bump),
        },
        {
          name: "p50",
          type: "line" as const,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.5, color: tokens.chart3 },
          data: win.p50.map(bump),
        },
      ],
    };
  }, [activeCluster.offset, tokens, windowRange]);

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
            lineStyle: {
              width: 10,
              color: [[1, tokens.muted]] as [number, string][],
            },
          },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: {
            show: true,
            offsetCenter: [0, "34%"] as [number, string],
            color: tokens.mutedForeground,
            fontSize: 11,
          },
          detail: {
            valueAnimation: false,
            formatter: "{value}%",
            offsetCenter: [0, "-4%"] as [number, string],
            fontSize: 22,
            color: tokens.foreground,
          },
          data: [{ value: activeCluster.slo, name: "30d budget" }],
        },
      ],
    }),
    [activeCluster.slo, tokens],
  );

  const statusOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 8, right: 10, top: 30, bottom: 8 },
      xAxis: {
        type: "category" as const,
        data: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      },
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

  const filteredEndpoints = React.useMemo(() => {
    const q = routeQuery.trim().toLowerCase();
    return q
      ? ENDPOINTS.filter((ep) => ep.route.toLowerCase().includes(q))
      : ENDPOINTS;
  }, [routeQuery]);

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
                    <ServerIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-mono text-xs font-medium">
                      {cluster}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {activeCluster.region}
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Clusters</DropdownMenuLabel>
                    {(Object.keys(CLUSTERS) as ClusterId[]).map((id) => (
                      <DropdownMenuItem key={id} onClick={() => setCluster(id)}>
                        <span className="flex-1 font-mono text-xs">{id}</span>
                        <span className="text-xs text-muted-foreground">
                          {CLUSTERS[id].region}
                        </span>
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
            <SidebarGroupLabel>Clusters</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {(Object.keys(CLUSTERS) as ClusterId[]).map((id) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      tooltip={id}
                      isActive={cluster === id}
                      onClick={() => setCluster(id)}
                    >
                      <ServerIcon className="size-4" />
                      <span className="font-mono text-xs">{id}</span>
                      <SidebarMenuBadge>
                        {CLUSTERS[id].slo.toFixed(2)}%
                      </SidebarMenuBadge>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Views</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Latency & SLO" isActive>
                    <ActivityIcon className="size-4" />
                    <span>Latency & SLO</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Trace topology">
                    <GitBranchIcon className="size-4" />
                    <span>Trace topology</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Worker pools">
                    <CpuIcon className="size-4" />
                    <span>Worker pools</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Alert rules">
                    <BellIcon className="size-4" />
                    <span>Alert rules</span>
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
                  <span className="text-muted-foreground">Observability</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden @md/main:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-mono text-xs">
                    {cluster}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Tabs
            value={windowRange}
            onValueChange={(value) => {
              if (value) {
                setWindowRange(value as WindowRange);
              }
            }}
          >
            <TabsList variant="segmented" aria-label="Time window">
              <TabsTab value="1h">1h</TabsTab>
              <TabsTab value="6h">6h</TabsTab>
              <TabsTab value="24h">24h</TabsTab>
            </TabsList>
          </Tabs>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-1 pb-5 lg:px-5 lg:pb-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Edge p95</span>
                <GaugeIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeCluster.p95}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                {activeCluster.p95Delta.startsWith("-") ? (
                  <ArrowDownIcon className="size-3" />
                ) : (
                  <ArrowUpIcon className="size-3" />
                )}
                <span>{activeCluster.p95Delta} vs 24h</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Throughput</span>
                <ActivityIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeCluster.rps}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                {activeCluster.rpsDelta.startsWith("-") ? (
                  <ArrowDownIcon className="size-3" />
                ) : (
                  <ArrowUpIcon className="size-3" />
                )}
                <span>{activeCluster.rpsDelta} peak</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>SLO uptime</span>
                <ShieldCheckIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeCluster.slo.toFixed(2)}%
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                99.90% target
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>5xx rate</span>
                <AlertCircleIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeCluster.err}
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                {activeCluster.errDelta} 1h
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-8">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Latency percentiles (ms)
              </h3>
              <ChartFrame height={235} label="Latency percentiles">
                <LineChart
                  option={latencyOption}
                  height={235}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-4">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                SLO availability
              </h3>
              <ChartFrame height={235} label="SLO availability">
                <GaugeChart
                  option={sloOption}
                  height={235}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-6">
              <Tabs
                value={bottomTab}
                onValueChange={(value) => {
                  if (value) {
                    setBottomTab(value as "topology" | "status");
                  }
                }}
                className="gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium tracking-tight text-foreground">
                    Service topology
                  </h3>
                  <TabsList variant="segmented" aria-label="Telemetry view">
                    <TabsTab value="topology">Topology</TabsTab>
                    <TabsTab value="status">HTTP codes</TabsTab>
                  </TabsList>
                </div>
                <TabsPanel value="topology">
                  <ChartFrame height={225} label="Service call topology">
                    <SankeyChart
                      option={topologyOption}
                      height={225}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
                <TabsPanel value="status">
                  <ChartFrame height={225} label="HTTP status distribution">
                    <BarChart
                      option={statusOption}
                      height={225}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
              </Tabs>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium tracking-tight text-foreground">
                  Top endpoints
                </h3>
                <div className="relative w-36">
                  <SearchIcon className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                  <Input
                    value={routeQuery}
                    onChange={(event) => setRouteQuery(event.target.value)}
                    placeholder="Route..."
                    aria-label="Filter routes"
                    className="h-7 pl-7 text-xs"
                  />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead className="text-right">p95</TableHead>
                    <TableHead className="hidden text-right @sm/main:table-cell">
                      Req/m
                    </TableHead>
                    <TableHead className="hidden @md/main:table-cell">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEndpoints.map((ep) => (
                    <TableRow key={ep.route}>
                      <TableCell className="font-mono text-xs font-medium">
                        {ep.route}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {ep.p95}
                      </TableCell>
                      <TableCell className="hidden text-right font-mono text-xs tabular-nums @sm/main:table-cell">
                        {ep.rpm}
                      </TableCell>
                      <TableCell className="hidden @md/main:table-cell">
                        <Badge variant="outline">{ep.status}</Badge>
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
