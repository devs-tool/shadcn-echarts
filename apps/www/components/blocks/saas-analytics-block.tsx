"use client";

import {
  AreaChart,
  BarChart,
  FunnelChart,
  HeatmapChart,
} from "@devstool/shadcn-echarts";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BarChart3Icon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  DollarSignIcon,
  FolderKanbanIcon,
  LayersIcon,
  LayoutDashboardIcon,
  PercentIcon,
  RepeatIcon,
  SearchIcon,
  Settings2Icon,
  UsersIcon,
} from "lucide-react";
import * as React from "react";

import {
  useBlockSidebarOpen,
  useBlockViewport,
} from "@/components/blocks/block-viewport-context";
import { ChartFrame } from "@/components/chart-frame";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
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

type PlanSegment = "all" | "enterprise" | "team" | "pro";
type TimeRange = "90d" | "30d" | "7d";
type NavSection = "overview" | "revenue" | "cohorts" | "workspaces" | "billing";

const WORKSPACE_SEGMENTS: readonly {
  id: PlanSegment;
  name: string;
  tier: string;
}[] = [
  { id: "all", name: "Acme Ledger", tier: "All plans" },
  { id: "enterprise", name: "Enterprise", tier: "612 orgs" },
  { id: "team", name: "Team", tier: "5,420 orgs" },
  { id: "pro", name: "Pro", tier: "18,778 orgs" },
];

const SEGMENT_METRICS: Record<
  PlanSegment,
  {
    mrr: string;
    mrrDelta: string;
    mrrUp: boolean;
    ndr: string;
    ndrDelta: string;
    accounts: string;
    accountsDelta: string;
    conversion: string;
    conversionDelta: string;
    scale: number;
  }
> = {
  all: {
    mrr: "$428.4k",
    mrrDelta: "+14.2%",
    mrrUp: true,
    ndr: "118.4%",
    ndrDelta: "+3.1 pts",
    accounts: "24,810",
    accountsDelta: "+8.5%",
    conversion: "31.6%",
    conversionDelta: "+2.4 pts",
    scale: 1,
  },
  enterprise: {
    mrr: "$248.0k",
    mrrDelta: "+18.6%",
    mrrUp: true,
    ndr: "126.2%",
    ndrDelta: "+4.8 pts",
    accounts: "612",
    accountsDelta: "+11.2%",
    conversion: "44.0%",
    conversionDelta: "+3.9 pts",
    scale: 0.58,
  },
  team: {
    mrr: "$124.2k",
    mrrDelta: "+10.4%",
    mrrUp: true,
    ndr: "112.0%",
    ndrDelta: "+1.7 pts",
    accounts: "5,420",
    accountsDelta: "+7.1%",
    conversion: "29.4%",
    conversionDelta: "+1.6 pts",
    scale: 0.29,
  },
  pro: {
    mrr: "$56.2k",
    mrrDelta: "-1.8%",
    mrrUp: false,
    ndr: "99.4%",
    ndrDelta: "-0.6 pts",
    accounts: "18,778",
    accountsDelta: "+6.4%",
    conversion: "22.8%",
    conversionDelta: "+0.8 pts",
    scale: 0.13,
  },
};

const RANGE_SERIES: Record<
  TimeRange,
  { labels: string[]; base: number[]; expansion: number[] }
> = {
  "90d": {
    labels: [
      "Apr 1", "Apr 15", "May 1", "May 15", "Jun 1",
      "Jun 15", "Jul 1", "Jul 15", "Aug 1", "Aug 15", "Sep 1", "Sep 15",
    ],
    base: [260, 274, 286, 298, 312, 325, 342, 356, 372, 389, 410, 428],
    expansion: [34, 38, 42, 46, 50, 54, 58, 63, 68, 72, 75, 78],
  },
  "30d": {
    labels: ["Sep 1", "Sep 6", "Sep 11", "Sep 16", "Sep 21", "Sep 26", "Sep 30"],
    base: [388, 394, 401, 408, 416, 422, 428],
    expansion: [70, 71, 73, 74, 76, 77, 78],
  },
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    base: [418, 420, 421, 423, 425, 426, 428],
    expansion: [74, 75, 75, 76, 77, 77, 78],
  },
};

const COHORTS = ["W0", "W1", "W2", "W3", "W4", "W5", "W6"];
const COHORT_NAMES = ["Jun", "Jul", "Aug", "Sep", "Oct"];
const COHORT_MATRIX: [number, number, number][] = [
  [0, 0, 100], [1, 0, 74], [2, 0, 66], [3, 0, 58], [4, 0, 54], [5, 0, 51], [6, 0, 49],
  [0, 1, 100], [1, 1, 78], [2, 1, 69], [3, 1, 61], [4, 1, 57], [5, 1, 54], [6, 1, 52],
  [0, 2, 100], [1, 2, 81], [2, 2, 72], [3, 2, 65], [4, 2, 61], [5, 2, 59], [6, 2, 57],
  [0, 3, 100], [1, 3, 83], [2, 3, 75], [3, 3, 68], [4, 3, 64], [5, 3, 62], [6, 3, 60],
  [0, 4, 100], [1, 4, 86], [2, 4, 78], [3, 4, 72], [4, 4, 69], [5, 4, 67], [6, 4, 65],
];

const WORKSPACES = [
  { name: "Linear Labs", plan: "enterprise", mrr: "$14,800", seats: 142, status: "Active" },
  { name: "Northstar Cloud", plan: "enterprise", mrr: "$11,200", seats: 98, status: "Active" },
  { name: "Vanguard Data", plan: "team", mrr: "$4,650", seats: 48, status: "Expanding" },
  { name: "Metric Studio", plan: "team", mrr: "$3,200", seats: 34, status: "Active" },
  { name: "Kite Telemetry", plan: "pro", mrr: "$890", seats: 12, status: "Trial" },
] as const;

const SIDEBAR_NAV: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "revenue", label: "Revenue", icon: BarChart3Icon },
  { id: "cohorts", label: "Cohorts", icon: UsersIcon },
  { id: "workspaces", label: "Workspaces", icon: FolderKanbanIcon },
  { id: "billing", label: "Billing", icon: CreditCardIcon },
];

export function SaasAnalyticsBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const viewport = useBlockViewport();
  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();
  const [activeNav, setActiveNav] = React.useState<NavSection>("overview");
  const [segment, setSegment] = React.useState<PlanSegment>("all");
  const [range, setRange] = React.useState<TimeRange>("90d");
  const [secondaryTab, setSecondaryTab] = React.useState<
    "cohorts" | "funnel" | "mix"
  >("cohorts");
  const [query, setQuery] = React.useState("");

  const metrics = SEGMENT_METRICS[segment];
  const activeWorkspace =
    WORKSPACE_SEGMENTS.find((item) => item.id === segment) ??
    WORKSPACE_SEGMENTS[0];

  const mrrOption = React.useMemo(() => {
    const seriesData = RANGE_SERIES[range];
    return {
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 8, right: 12, top: 32, bottom: 8 },
      xAxis: {
        type: "category" as const,
        data: seriesData.labels,
        boundaryGap: false,
      },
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
          data: seriesData.base.map((v) => Math.round(v * metrics.scale)),
        },
        {
          name: "Expansion ($k)",
          type: "line" as const,
          smooth: true,
          stack: "mrr",
          showSymbol: false,
          lineStyle: { width: 1.5, color: tokens.chart3 },
          areaStyle: { color: tokens.chart3, opacity: 0.12 },
          data: seriesData.expansion.map((v) => Math.round(v * metrics.scale)),
        },
      ],
    };
  }, [metrics.scale, range, tokens]);

  const planOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      legend: { top: 0, right: 0 },
      grid: { left: 8, right: 10, top: 32, bottom: 8 },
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
      grid: { left: 32, right: 8, top: 8, bottom: 24 },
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

  const filteredWorkspaces = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKSPACES.filter((row) => {
      const matchesSegment = segment === "all" || row.plan === segment;
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.plan.toLowerCase().includes(q);
      return matchesSegment && matchesQuery;
    });
  }, [query, segment]);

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
                    <LayersIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {activeWorkspace.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {activeWorkspace.tier}
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-48">
                  <DropdownMenuLabel>Segments</DropdownMenuLabel>
                  {WORKSPACE_SEGMENTS.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => setSegment(item.id)}
                    >
                      <span className="flex-1">{item.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.tier}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {SIDEBAR_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        tooltip={item.label}
                        isActive={activeNav === item.id}
                        onClick={() => setActiveNav(item.id)}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Settings">
                    <Settings2Icon className="size-4" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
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
                  <Avatar className="size-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">NS</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-xs leading-tight">
                    <span className="truncate font-medium">Nadia Sato</span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      nadia@acme.dev
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="end" className="w-44">
                  <DropdownMenuItem>Account</DropdownMenuItem>
                  <DropdownMenuItem>Export CSV</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="@container/main min-h-0 bg-background">
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden @md/main:inline-flex">
                  <span className="text-muted-foreground">Analytics</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden @md/main:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="capitalize">
                    {activeNav}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Tabs
            value={range}
            onValueChange={(value) => {
              if (value) {
                setRange(value as TimeRange);
              }
            }}
          >
            <TabsList variant="segmented" aria-label="Time range">
              <TabsTab value="7d">7d</TabsTab>
              <TabsTab value="30d">30d</TabsTab>
              <TabsTab value="90d">90d</TabsTab>
            </TabsList>
          </Tabs>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-1 pb-5 lg:px-5 lg:pb-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>MRR</span>
                <DollarSignIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {metrics.mrr}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                {metrics.mrrUp ? (
                  <ArrowUpIcon className="size-3" />
                ) : (
                  <ArrowDownIcon className="size-3" />
                )}
                <span>{metrics.mrrDelta} vs prior period</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Net retention</span>
                <RepeatIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {metrics.ndr}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>{metrics.ndrDelta} rolling 12m</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Workspaces</span>
                <UsersIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {metrics.accounts}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>{metrics.accountsDelta} active 30d</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Trial conversion</span>
                <PercentIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {metrics.conversion}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>{metrics.conversionDelta} 14d window</span>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium tracking-tight text-foreground">
                Revenue over time
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {activeWorkspace.tier}
              </span>
            </div>
            <ChartFrame height={240} label="Revenue over time">
              <AreaChart
                option={mrrOption}
                height={240}
                onEvents={soundEvents}
              />
            </ChartFrame>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium tracking-tight text-foreground">
                  Retention & conversion
                </h3>
                <Tabs
                  value={secondaryTab}
                  onValueChange={(value) => {
                    if (value) {
                      setSecondaryTab(value as "cohorts" | "funnel" | "mix");
                    }
                  }}
                >
                  <TabsList variant="segmented" aria-label="Breakdown chart">
                    <TabsTab value="cohorts">Cohorts</TabsTab>
                    <TabsTab value="funnel">Funnel</TabsTab>
                    <TabsTab value="mix">Plans</TabsTab>
                  </TabsList>
                </Tabs>
              </div>
              <Tabs value={secondaryTab}>
                <TabsPanel value="cohorts">
                  <ChartFrame height={225} label="Weekly cohort retention">
                    <HeatmapChart
                      option={cohortOption}
                      height={225}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
                <TabsPanel value="funnel">
                  <ChartFrame height={225} label="Onboarding funnel">
                    <FunnelChart
                      option={funnelOption}
                      height={225}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
                <TabsPanel value="mix">
                  <ChartFrame height={225} label="Bookings by tier">
                    <BarChart
                      option={planOption}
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
                  Top workspaces
                </h3>
                <div className="relative w-36">
                  <SearchIcon className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Filter..."
                    aria-label="Filter workspaces"
                    className="h-7 pl-7 text-xs"
                  />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workspace</TableHead>
                    <TableHead className="hidden @sm/main:table-cell">
                      Plan
                    </TableHead>
                    <TableHead className="text-right">MRR</TableHead>
                    <TableHead className="hidden @md/main:table-cell">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWorkspaces.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="hidden capitalize text-muted-foreground @sm/main:table-cell">
                        {row.plan}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {row.mrr}
                      </TableCell>
                      <TableCell className="hidden @md/main:table-cell">
                        <Badge variant="outline">{row.status}</Badge>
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
