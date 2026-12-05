import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { highlightCode } from "@/lib/highlight-code";

export type BlockCategory =
  | "Analytics"
  | "Observability"
  | "Finance"
  | "Geospatial"
  | "3D & WebGL";

export interface BlockMetadata {
  slug: string;
  fileName: string;
  title: string;
  category: BlockCategory;
  description: string;
  charts: readonly string[];
  highlightedCode?: string;
  rawCode?: string;
}

export const BLOCKS_CATALOG: readonly Omit<BlockMetadata, "highlightedCode" | "rawCode">[] = [
  {
    slug: "saas-analytics",
    fileName: "saas-analytics-block.tsx",
    title: "SaaS revenue & retention analytics",
    category: "Analytics",
    description:
      "Multi-series MRR growth area, plan mix bar comparisons, 12-week retention heatmap, and onboarding activation funnel.",
    charts: ["area-chart", "bar-chart", "heatmap-chart", "funnel-chart"],
  },
  {
    slug: "observability-monitor",
    fileName: "observability-monitor-block.tsx",
    title: "Observability & latency monitor",
    category: "Observability",
    description:
      "Tail latency percentiles (p50/p95/p99), rolling SLO gauge, stacked HTTP status rates, and distributed service topology flow.",
    charts: ["line-chart", "gauge-chart", "bar-chart", "sankey-chart"],
  },
  {
    slug: "financial-trading",
    fileName: "financial-trading-block.tsx",
    title: "Financial trading & execution desk",
    category: "Finance",
    description:
      "Intraday OHLC candlesticks, portfolio allocation treemap, bucketed trade volume bars, and realized volatility curve.",
    charts: ["candlestick-chart", "treemap-chart", "bar-chart", "line-chart"],
  },
  {
    slug: "geo-operations",
    fileName: "geo-operations-block.tsx",
    title: "Global geo & backbone operations",
    category: "Geospatial",
    description:
      "Origin-destination US backbone fiber links, hub egress comparison bars, and 90-day release & incident calendar heatmap.",
    charts: ["lines-chart", "bar-chart", "calendar-chart"],
  },
  {
    slug: "webgl-telemetry",
    fileName: "webgl-telemetry-block.tsx",
    title: "3D WebGL telemetry suite",
    category: "3D & WebGL",
    description:
      "GPU-accelerated 3D edge hub globe, 4.8k point ScatterGL cluster cloud, and interactive regional Bar3D utilization matrix.",
    charts: ["globe-3d-chart", "scatter-gl-chart", "bar-3d-chart"],
  },
];

const CHART_EXPORT_TO_SLUG: Record<string, string> = {
  AreaChart: "area-chart",
  BarChart: "bar-chart",
  Bar3DChart: "bar-3d-chart",
  CalendarChart: "calendar-chart",
  CandlestickChart: "candlestick-chart",
  FunnelChart: "funnel-chart",
  GaugeChart: "gauge-chart",
  Globe3DChart: "globe-3d-chart",
  HeatmapChart: "heatmap-chart",
  LineChart: "line-chart",
  LinesChart: "lines-chart",
  SankeyChart: "sankey-chart",
  ScatterGLChart: "scatter-gl-chart",
  TreemapChart: "treemap-chart",
};

const BLOCK_UI_HELPERS = `function BlockCanvas({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 bg-background p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-4">
        <div className="space-y-0.5">
          <h3 className="text-base font-medium tracking-tight">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {badge ? (
          <span className="rounded-md border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {badge}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function BlockKpiGrid({
  items,
}: {
  items: readonly { label: string; value: string; delta: string }[];
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border px-3.5 py-3">
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="mt-1 font-mono text-xl font-medium tracking-tight tabular-nums">
            {item.value}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
            {item.delta}
          </p>
        </div>
      ))}
    </div>
  );
}

function BlockChartPanel({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  height?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={\`flex flex-col justify-between gap-3 rounded-lg border p-4 \${className ?? ""}\`}
    >
      <div className="space-y-0.5">
        <h4 className="text-sm font-medium tracking-tight">{title}</h4>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}`;

function extractGlobeTextureHelper(webglDemosSource: string): string {
  const match = webglDemosSource.match(
    /export (function createMonochromeGlobeTexture\([\s\S]*?\n\})/,
  );
  return match ? match[1] : "";
}

function transformBlockToStandaloneSource(
  source: string,
  globeHelper: string,
): string {
  const usesGlobeHelper = source.includes("createMonochromeGlobeTexture");
  let out = source
    .replace(
      /import\s*\{([^}]+)\}\s*from\s*"@devstool\/shadcn-echarts";?\n/,
      (_, list: string) => {
        const names = list
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        return (
          names
            .map((name) => {
              const slug = CHART_EXPORT_TO_SLUG[name];
              return slug
                ? `import { ${name} } from "@/components/charts/${slug}";`
                : `import { ${name} } from "@/components/charts/chart";`;
            })
            .join("\n") + "\n"
        );
      },
    )
    .replace(
      /import\s*\{[\s\S]*?\}\s*from\s*"@\/components\/blocks\/block-primitives";?\n/,
      "",
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/components\/charts\/webgl-demos";?\n/,
      "",
    )
    .replace(
      /import\s*\{[\s\S]*?\}\s*from\s*"@\/components\/charts\/geo-regions";?\n/,
      'import * as echarts from "echarts/core";\nimport usaGeoJson from "./usa.geo.json";\n',
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/hooks\/use-chart-sound";?\n/,
      "",
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/hooks\/use-monochrome-tokens";?\n/,
      'import { useEChartsTheme } from "@/hooks/use-echarts-theme";\n',
    )
    .replaceAll(
      "  ensureRegionsMapRegistered();\n",
      '  if (!echarts.getMap("USA")) echarts.registerMap("USA", usaGeoJson as never);\n',
    )
    .replaceAll("USA_MAP_NAME", '"USA"')
    .replaceAll(
      "  const tokens = useMonochromeTokens();",
      "  const { mode } = useEChartsTheme();",
    )
    .replaceAll("  const soundEvents = useChartSoundEvents();\n", "")
    .replaceAll(" onEvents={soundEvents}", "")
    .replaceAll("tokens.chart1", '"var(--chart-1)"')
    .replaceAll("tokens.chart2", '"var(--chart-2)"')
    .replaceAll("tokens.chart3", '"var(--chart-3)"')
    .replaceAll("tokens.chart4", '"var(--chart-4)"')
    .replaceAll("tokens.mutedForeground", '"var(--muted-foreground)"')
    .replaceAll("tokens.muted", '"var(--muted)"')
    .replaceAll("tokens.card", '"var(--card)"')
    .replaceAll("tokens.foreground", '"var(--foreground)"')
    .replaceAll("tokens.border", '"var(--border)"')
    .replaceAll("tokens.mode", "mode")
    .replaceAll("[tokens]", "[mode]")
    .replaceAll("[texture, tokens]", "[texture, mode]")
    .replaceAll("@3xl/block:", "lg:")
    .replaceAll("@md/block:", "md:")
    .replaceAll(",\n  type BlockKpiItem", "");

  out = out.replace(
    /const KPIS:\s*readonly BlockKpiItem\[\]\s*=/g,
    "const KPIS =",
  );

  const extraHelpers =
    usesGlobeHelper && globeHelper
      ? `${globeHelper}\n\n${BLOCK_UI_HELPERS}`
      : BLOCK_UI_HELPERS;

  return `${out.trimEnd()}\n\n${extraHelpers}\n`;
}

export async function getPreparedBlocks(): Promise<BlockMetadata[]> {
  const blocksDir = join(process.cwd(), "components", "blocks");
  const webglDemosSource = await readFile(
    join(process.cwd(), "components", "charts", "webgl-demos.tsx"),
    "utf8",
  );
  const globeHelper = extractGlobeTextureHelper(webglDemosSource);

  return Promise.all(
    BLOCKS_CATALOG.map(async (item) => {
      const fileSource = await readFile(join(blocksDir, item.fileName), "utf8");
      const rawCode = transformBlockToStandaloneSource(fileSource, globeHelper);
      const highlightedCode = await highlightCode(rawCode, "tsx");

      return {
        ...item,
        rawCode,
        highlightedCode,
      };
    }),
  );
}
