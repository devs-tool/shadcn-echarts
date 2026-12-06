"use client";

import {
  BarChart,
  CandlestickChart,
  LineChart,
  TreemapChart,
} from "@devstool/shadcn-echarts";
import {
  ActivityIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  BarChart2Icon,
  BookOpenIcon,
  CandlestickChartIcon,
  ChevronsUpDownIcon,
  DollarSignIcon,
  LayersIcon,
  ShieldAlertIcon,
  WalletIcon,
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
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { useChartSoundEvents } from "@/hooks/use-chart-sound";
import { useMonochromeTokens } from "@/hooks/use-monochrome-tokens";

type SymbolId = "NDX-100" | "SPX-500" | "BTC-USD";
type SessionHorizon = "1D" | "1W" | "1M";

const SYMBOLS: Record<
  SymbolId,
  {
    name: string;
    price: string;
    change: string;
    up: boolean;
    volume: string;
    volDelta: string;
    realizedVol: string;
    nav: string;
    scale: number;
  }
> = {
  "NDX-100": {
    name: "Nasdaq 100",
    price: "$214.85",
    change: "+2.48%",
    up: true,
    volume: "18.42M",
    volDelta: "+19.4%",
    realizedVol: "16.8%",
    nav: "$14.28M",
    scale: 1,
  },
  "SPX-500": {
    name: "S&P 500",
    price: "$591.20",
    change: "+1.12%",
    up: true,
    volume: "31.80M",
    volDelta: "+8.6%",
    realizedVol: "11.4%",
    nav: "$14.28M",
    scale: 2.75,
  },
  "BTC-USD": {
    name: "Bitcoin Spot",
    price: "$96,420",
    change: "-0.84%",
    up: false,
    volume: "4.92B",
    volDelta: "+34.2%",
    realizedVol: "42.1%",
    nav: "$14.28M",
    scale: 448,
  },
};

const SESSIONS = [
  "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
];

const BASE_OHLC: [number, number, number, number][] = [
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

const VOL_DATA = [
  1.4, 1.1, 1.8, 2.1, 1.3, 0.9, 1.0, 1.6, 1.9, 1.2, 1.5, 1.7, 1.3, 2.2,
];
const REALIZED_VOL = [
  18.4, 18.1, 17.9, 18.3, 17.6, 17.4, 17.2, 17.5, 17.1, 16.9, 16.8, 17.0, 16.9,
  16.8,
];

const FILLS = [
  { id: "ORD-8941", symbol: "NDX-100", side: "Buy", qty: "1,200", price: "$214.60", pnl: "+$14,820" },
  { id: "ORD-8938", symbol: "SPX-500", side: "Buy", qty: "850", price: "$590.85", pnl: "+$8,410" },
  { id: "ORD-8932", symbol: "BTC-USD", side: "Hedge", qty: "4.5", price: "$96,880", pnl: "-$2,070" },
  { id: "ORD-8924", symbol: "NDX-100", side: "Buy", qty: "600", price: "$212.10", pnl: "+$11,650" },
] as const;

export function FinancialTradingBlock() {
  const tokens = useMonochromeTokens();
  const soundEvents = useChartSoundEvents();
  const viewport = useBlockViewport();
  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();
  const [symbol, setSymbol] = React.useState<SymbolId>("NDX-100");
  const [horizon, setHorizon] = React.useState<SessionHorizon>("1D");
  const [chartView, setChartView] = React.useState<
    "candles" | "volume" | "volatility"
  >("candles");

  const activeSymbol = SYMBOLS[symbol];
  const horizonMultiplier = horizon === "1D" ? 1 : horizon === "1W" ? 1.02 : 1.05;

  const candleOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 10, right: 12, top: 14, bottom: 10 },
      xAxis: { type: "category" as const, data: SESSIONS },
      yAxis: { type: "value" as const, scale: true },
      series: [
        {
          name: symbol,
          type: "candlestick" as const,
          data: BASE_OHLC.map((bar) =>
            bar.map((v) =>
              Number((v * activeSymbol.scale * horizonMultiplier).toFixed(2)),
            ),
          ),
          itemStyle: {
            color: tokens.card,
            color0: tokens.chart1,
            borderColor: tokens.chart1,
            borderColor0: tokens.chart1,
          },
        },
      ],
    }),
    [activeSymbol.scale, horizonMultiplier, symbol, tokens],
  );

  const sectorOption = React.useMemo(
    () => ({
      tooltip: { trigger: "item" as const },
      series: [
        {
          name: "Exposure",
          type: "treemap" as const,
          left: 0,
          right: 0,
          top: 6,
          bottom: 6,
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
              value: 36,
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
              name: "Futures",
              value: 18,
              itemStyle: { color: tokens.chart3 },
              label: { color: tokens.card },
            },
            {
              name: "Rates",
              value: 11,
              itemStyle: { color: tokens.chart4 },
              label: { color: tokens.foreground },
            },
            {
              name: "Cash",
              value: 9,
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
      grid: { left: 8, right: 10, top: 14, bottom: 8 },
      xAxis: { type: "category" as const, data: SESSIONS },
      yAxis: { type: "value" as const },
      series: [
        {
          name: "Volume (M)",
          type: "bar" as const,
          barMaxWidth: 16,
          itemStyle: { color: tokens.chart2, borderRadius: [3, 3, 0, 0] },
          data: VOL_DATA.map((v) => Number((v * horizonMultiplier).toFixed(2))),
        },
      ],
    }),
    [horizonMultiplier, tokens],
  );

  const volCurveOption = React.useMemo(
    () => ({
      tooltip: { trigger: "axis" as const },
      grid: { left: 8, right: 10, top: 14, bottom: 8 },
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
                    <CandlestickChartIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-mono text-xs font-medium">
                      {symbol}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {activeSymbol.name}
                    </span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-48">
                  <DropdownMenuLabel>Instruments</DropdownMenuLabel>
                  {(Object.keys(SYMBOLS) as SymbolId[]).map((id) => (
                    <DropdownMenuItem key={id} onClick={() => setSymbol(id)}>
                      <span className="flex-1 font-mono text-xs">{id}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {SYMBOLS[id].change}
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
            <SidebarGroupLabel>Watchlist</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {(Object.keys(SYMBOLS) as SymbolId[]).map((id) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      tooltip={id}
                      isActive={symbol === id}
                      onClick={() => setSymbol(id)}
                    >
                      <CandlestickChartIcon className="size-4" />
                      <span className="font-mono text-xs">{id}</span>
                      <SidebarMenuBadge>{SYMBOLS[id].change}</SidebarMenuBadge>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Desk</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Order book" isActive>
                    <BookOpenIcon className="size-4" />
                    <span>Order book</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Sleeves">
                    <LayersIcon className="size-4" />
                    <span>Sleeves</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Risk limits">
                    <ShieldAlertIcon className="size-4" />
                    <span>Risk limits</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Settlement">
                    <WalletIcon className="size-4" />
                    <span>Settlement</span>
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
                  <span className="text-muted-foreground">Execution</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden @md/main:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-mono text-xs">
                    {symbol}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Tabs
            value={horizon}
            onValueChange={(value) => {
              if (value) {
                setHorizon(value as SessionHorizon);
              }
            }}
          >
            <TabsList variant="segmented" aria-label="Session horizon">
              <TabsTab value="1D">1D</TabsTab>
              <TabsTab value="1W">1W</TabsTab>
              <TabsTab value="1M">1M</TabsTab>
            </TabsList>
          </Tabs>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-1 pb-5 lg:px-5 lg:pb-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last price</span>
                <DollarSignIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeSymbol.price}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                {activeSymbol.up ? (
                  <ArrowUpIcon className="size-3" />
                ) : (
                  <ArrowDownIcon className="size-3" />
                )}
                <span>{activeSymbol.change} session</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Volume</span>
                <BarChart2Icon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeSymbol.volume}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>{activeSymbol.volDelta} vs 20d avg</span>
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Realized vol</span>
                <ActivityIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeSymbol.realizedVol}
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                -1.2 pts 20d
              </p>
            </div>

            <div className="bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Portfolio NAV</span>
                <WalletIcon className="size-3.5 text-muted-foreground/70" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
                {activeSymbol.nav}
              </p>
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <ArrowUpIcon className="size-3" />
                <span>+$342k today</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-12">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium tracking-tight text-foreground">
                  {symbol} price action
                </h3>
                <Tabs
                  value={chartView}
                  onValueChange={(value) => {
                    if (value) {
                      setChartView(
                        value as "candles" | "volume" | "volatility",
                      );
                    }
                  }}
                >
                  <TabsList variant="segmented" aria-label="Trading chart view">
                    <TabsTab value="candles">Candles</TabsTab>
                    <TabsTab value="volume">Volume</TabsTab>
                    <TabsTab value="volatility">Volatility</TabsTab>
                  </TabsList>
                </Tabs>
              </div>
              <Tabs value={chartView}>
                <TabsPanel value="candles">
                  <ChartFrame height={240} label="Intraday OHLC candlesticks">
                    <CandlestickChart
                      option={candleOption}
                      height={240}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
                <TabsPanel value="volume">
                  <ChartFrame height={240} label="Bucketed trade volume">
                    <BarChart
                      option={volumeOption}
                      height={240}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
                <TabsPanel value="volatility">
                  <ChartFrame height={240} label="Realized volatility curve">
                    <LineChart
                      option={volCurveOption}
                      height={240}
                      onEvents={soundEvents}
                    />
                  </ChartFrame>
                </TabsPanel>
              </Tabs>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 @4xl/main:col-span-4">
              <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
                Sleeve exposure
              </h3>
              <ChartFrame height={240} label="Sleeve allocation treemap">
                <TreemapChart
                  option={sectorOption}
                  height={240}
                  onEvents={soundEvents}
                />
              </ChartFrame>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h3 className="mb-3 text-sm font-medium tracking-tight text-foreground">
              Recent fills
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden @md/main:table-cell">
                    Order
                  </TableHead>
                  <TableHead>Instrument</TableHead>
                  <TableHead className="hidden @sm/main:table-cell">
                    Side
                  </TableHead>
                  <TableHead className="hidden text-right @md/main:table-cell">
                    Size
                  </TableHead>
                  <TableHead className="text-right">Fill</TableHead>
                  <TableHead className="text-right">P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FILLS.map((fill) => (
                  <TableRow key={fill.id}>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground @md/main:table-cell">
                      {fill.id}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-medium">
                      {fill.symbol}
                    </TableCell>
                    <TableCell className="hidden @sm/main:table-cell">
                      <Badge variant="outline">{fill.side}</Badge>
                    </TableCell>
                    <TableCell className="hidden text-right font-mono text-xs tabular-nums @md/main:table-cell">
                      {fill.qty}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {fill.price}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-medium tabular-nums">
                      {fill.pnl}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
