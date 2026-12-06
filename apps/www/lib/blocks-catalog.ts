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

export const BLOCKS_CATALOG: readonly Omit<
  BlockMetadata,
  "highlightedCode" | "rawCode"
>[] = [
  {
    slug: "saas-analytics",
    fileName: "saas-analytics-block.tsx",
    title: "SaaS revenue",
    category: "Analytics",
    description:
      "Recurring revenue, cohort retention heatmap, conversion funnel, and workspace table.",
    charts: ["area-chart", "bar-chart", "heatmap-chart", "funnel-chart"],
  },
  {
    slug: "observability-monitor",
    fileName: "observability-monitor-block.tsx",
    title: "API observability",
    category: "Observability",
    description:
      "Latency percentiles, SLO gauge, service topology Sankey, and endpoint metrics.",
    charts: ["line-chart", "gauge-chart", "bar-chart", "sankey-chart"],
  },
  {
    slug: "financial-trading",
    fileName: "financial-trading-block.tsx",
    title: "Trading desk",
    category: "Finance",
    description:
      "Intraday OHLC candlesticks, exposure treemap, volume profile, and order fills.",
    charts: ["candlestick-chart", "treemap-chart", "bar-chart", "line-chart"],
  },
  {
    slug: "geo-operations",
    fileName: "geo-operations-block.tsx",
    title: "Network backbone",
    category: "Geospatial",
    description:
      "US fiber corridors, hub egress throughput, rollout calendar, and POP health.",
    charts: ["lines-chart", "bar-chart", "calendar-chart"],
  },
  {
    slug: "webgl-telemetry",
    fileName: "webgl-telemetry-block.tsx",
    title: "WebGL telemetry",
    category: "3D & WebGL",
    description:
      "3D edge globe, ScatterGL point cloud, Bar3D utilization matrix, and GPU pools.",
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
      /import\s*\{[\s\S]*?\}\s*from\s*"@\/components\/blocks\/block-viewport-context";?\n/,
      "",
    )
    .replace(/import\s*\{[^}]*\}\s*from\s*"@\/components\/chart-frame";?\n/, "")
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
    .replaceAll("  const viewport = useBlockViewport();\n", "")
    .replaceAll(
      "  const [sidebarOpen, setSidebarOpen] = useBlockSidebarOpen();",
      "  const [sidebarOpen, setSidebarOpen] = React.useState(true);",
    )
    .replaceAll(
      'collapsible={viewport === "mobile" ? "offcanvas" : "icon"}',
      'collapsible="icon"',
    )
    .replaceAll("    <SidebarProvider\n      contained\n", "    <SidebarProvider\n")
    .replaceAll(" onEvents={soundEvents}", "")
    .replaceAll("\n                  onEvents={soundEvents}", "")
    .replaceAll("\n                    onEvents={soundEvents}", "")
    .replace(/<ChartFrame[^>]*>\s*([\s\S]*?)\s*<\/ChartFrame>/g, "$1")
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
    .replaceAll(", tokens]", ", mode]")
    .replaceAll("[tokens,", "[mode,")
    .replaceAll("[tokens]", "[mode]")
    .replaceAll("[texture, tokens]", "[texture, mode]");

  if (usesGlobeHelper && globeHelper) {
    out = `${out.trimEnd()}\n\n${globeHelper}\n`;
  }

  return `${out.trimEnd()}\n`;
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
