import {
  ActivityIcon,
  ArrowUpRightIcon,
  BoxIcon,
  CandlestickChartIcon,
  GlobeIcon,
  LineChartIcon,
} from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/site-config";

const ENGINE_PILLARS = [
  {
    title: "Canvas, SVG & WebGL engines",
    description:
      "DOM SVG chart wrappers slow down once mark counts pass a few thousand nodes. Step up to HTML5 Canvas, 100k+ point WebGL (scatterGL, linesGL), or server-side renderToSVGString.",
  },
  {
    title: "36 chart primitives, not 7",
    description:
      "Ship candlesticks, cohort heatmaps, sankey flows, treemaps, calendars, geo maps, radar, matrix, chord, and 10 3D WebGL charts from one consistent component API.",
  },
  {
    title: "Token-synced & copy-and-own",
    description:
      "Dynamically converts --chart-1..5, --background, --foreground, and --border OKLCH tokens across dark and light themes — installed straight into your repo via shadcn add.",
  },
] as const;

const COMPARISON_ROWS = [
  {
    capability: "High-density data (100k+ points)",
    svgWrappers: "Degrades as thousands of SVG DOM nodes accumulate",
    echarts: "Canvas rendering + scatterGL, linesGL & graphGL on WebGL",
  },
  {
    capability: "Chart taxonomy",
    svgWrappers: "Core cartesian & radial primitives only",
    echarts: "36 components (26 2D + 10 3D/WebGL) sharing unified options",
  },
  {
    capability: "Financial, geo & scientific",
    svgWrappers: "Requires third-party map or custom canvas packages",
    echarts: "Built-in candlesticks, geo/map projections, surface3D & globe3D",
  },
  {
    capability: "CSS token theme sync",
    svgWrappers: "Static color strings or manual re-wiring",
    echarts: "Automatic OKLCH resolution on every CSS theme switch",
  },
  {
    capability: "Server rendering & ownership",
    svgWrappers: "Client-only or heavyweight package lock-in",
    echarts: "Zero-runtime renderToSVGString + standalone registry files",
  },
] as const;

const SOFTWARE_USE_CASES = [
  {
    title: "Product analytics",
    description: "MRR trajectories, activation funnels, and retention cohorts.",
    charts: "Area · Bar · Heatmap · Funnel",
    href: `${ROUTES.BLOCKS}#saas-analytics`,
    icon: LineChartIcon,
  },
  {
    title: "Observability & APM",
    description: "Tail latencies, error rate breakdowns, SLOs, and traces.",
    charts: "Line · Gauge · Sankey",
    href: `${ROUTES.BLOCKS}#observability-monitor`,
    icon: ActivityIcon,
  },
  {
    title: "Finance & trading",
    description: "OHLC price action, depth volume, and exposure weights.",
    charts: "Candlestick · Treemap · Bar",
    href: `${ROUTES.BLOCKS}#financial-trading`,
    icon: CandlestickChartIcon,
  },
  {
    title: "Geospatial operations",
    description: "Choropleth demand, active fiber routes, and uptime windows.",
    charts: "Geo · Lines · Calendar",
    href: `${ROUTES.BLOCKS}#geo-operations`,
    icon: GlobeIcon,
  },
  {
    title: "3D & WebGL telemetry",
    description: "Global edge globes, GPU scatter clouds, and 3D matrices.",
    charts: "Globe3D · ScatterGL · Bar3D",
    href: `${ROUTES.BLOCKS}#webgl-telemetry`,
    icon: BoxIcon,
  },
] as const;

export function HomePositioning() {
  return (
    <section
      aria-label="Why shadcn-echarts"
      className="container-wrapper space-y-12 py-8 lg:py-12"
    >
      <div className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
            Built for dashboards that outgrow SVG wrappers
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Keep shadcn/ui typography, tokens, and copy-and-own ergonomics while
            upgrading the underlying rendering engine to Apache ECharts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {ENGINE_PILLARS.map((pillar) => (
            <div key={pillar.title} className="bg-background p-5 sm:p-6">
              <h3 className="text-sm font-medium tracking-tight text-foreground">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-line bg-transparent">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface/60 text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Capability
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    DOM SVG wrappers
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-foreground">
                    shadcn-echarts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability}>
                    <th
                      scope="row"
                      className="px-4 py-3 font-medium whitespace-nowrap text-foreground"
                    >
                      {row.capability}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.svgWrappers}
                    </td>
                    <td className="px-4 py-3 text-foreground">{row.echarts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-medium tracking-tight text-foreground sm:text-xl">
            Where shadcn-echarts excels
          </h2>
          <Link
            href={ROUTES.BLOCKS}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>Open full dashboard blocks</span>
            <ArrowUpRightIcon className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SOFTWARE_USE_CASES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-line bg-transparent p-4 transition-colors hover:border-foreground/30"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <Icon className="size-4 text-foreground" />
                    <ArrowUpRightIcon className="size-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
                  </div>
                  <h3 className="text-sm font-medium tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {item.charts}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
