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

type RingPoint = [number, number];

function simplifyGeoRing(ring: readonly RingPoint[], tolerance: number): RingPoint[] {
  if (ring.length <= 4) {
    return ring.map(([x, y]) => [Number(x.toFixed(1)), Number(y.toFixed(1))]);
  }

  const kept: RingPoint[] = [ring[0]];
  const tolSq = tolerance * tolerance;
  for (let i = 1; i < ring.length - 1; i++) {
    const prev = kept[kept.length - 1];
    const dx = ring[i][0] - prev[0];
    const dy = ring[i][1] - prev[1];
    if (dx * dx + dy * dy >= tolSq) {
      kept.push(ring[i]);
    }
  }
  kept.push(ring[ring.length - 1]);

  const source = kept.length >= 4 ? kept : ring.slice(0, 4);
  return source.map(([x, y]) => [Number(x.toFixed(1)), Number(y.toFixed(1))]);
}

function buildLightweightUsaGeoJson(rawJson: string): string {
  const parsed = JSON.parse(rawJson) as {
    features: Array<{
      properties: { name: string };
      geometry: {
        type: "Polygon" | "MultiPolygon";
        coordinates: RingPoint[][] | RingPoint[][][];
      };
    }>;
  };

  const featureLines = parsed.features.map((feature) => {
    const simplified = {
      type: "Feature" as const,
      properties: { name: feature.properties.name },
      geometry: {
        type: feature.geometry.type,
        coordinates:
          feature.geometry.type === "Polygon"
            ? (feature.geometry.coordinates as RingPoint[][]).map((ring) =>
                simplifyGeoRing(ring, 0.45),
              )
            : (feature.geometry.coordinates as RingPoint[][][]).map((poly) =>
                poly.map((ring) => simplifyGeoRing(ring, 0.45)),
              ),
      },
    };
    return `    ${JSON.stringify(simplified)},`;
  });

  return [
    "const USA_GEO_JSON = {",
    '  type: "FeatureCollection",',
    "  features: [",
    ...featureLines,
    "  ],",
    "} as const;",
  ].join("\n");
}

function transformBlockToStandaloneSource(
  source: string,
  globeHelper: string,
  usaGeoHelper: string,
): string {
  const usesGlobeHelper = source.includes("createMonochromeGlobeTexture");
  const usesUsaGeo = source.includes("ensureRegionsMapRegistered");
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
      /import\s*\{[^}]*\}\s*from\s*"@\/components\/blocks\/block-viewport-context";?\n/,
      "",
    )
    .replace(/import\s*\{[^}]*\}\s*from\s*"@\/components\/chart-frame";?\n/, "")
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/components\/charts\/webgl-demos";?\n/,
      "",
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/components\/charts\/geo-regions";?\n/,
      'import { GeoComponent } from "echarts/components";\nimport * as echarts from "echarts/core";\n',
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/hooks\/use-chart-sound";?\n/,
      "",
    )
    .replace(
      /import\s*\{[^}]*\}\s*from\s*"@\/hooks\/use-monochrome-tokens";?\n/,
      'import { useEChartsTheme } from "@/hooks/use-echarts-theme";\nimport { resolveColor } from "@/lib/shadcn-echarts/themes";\n',
    )
    .replaceAll(
      "  ensureRegionsMapRegistered();\n",
      [
        "  echarts.use([GeoComponent]);",
        '  if (!echarts.getMap("USA")) {',
        '    echarts.registerMap("USA", USA_GEO_JSON as never, {',
        "      Alaska: { left: -131, top: 25, width: 15 },",
        "      Hawaii: { left: -110, top: 28, width: 5 },",
        '      "Puerto Rico": { left: -76, top: 26, width: 2 },',
        "    });",
        "  }\n",
      ].join("\n"),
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
    .replace(/\s*onEvents=\{soundEvents\}/g, "")
    .replace(/<ChartFrame[^>]*>\s*([\s\S]*?)\s*<\/ChartFrame>/g, "$1")
    .replaceAll("[tokens.card, tokens.mode]", "[mode]")
    .replaceAll("tokens.chart1", 'resolveColor("var(--chart-1)")')
    .replaceAll("tokens.chart2", 'resolveColor("var(--chart-2)")')
    .replaceAll("tokens.chart3", 'resolveColor("var(--chart-3)")')
    .replaceAll("tokens.chart4", 'resolveColor("var(--chart-4)")')
    .replaceAll("tokens.chart5", 'resolveColor("var(--chart-5)")')
    .replaceAll(
      "tokens.mutedForeground",
      'resolveColor("var(--muted-foreground)")',
    )
    .replaceAll("tokens.muted", 'resolveColor("var(--muted)")')
    .replaceAll("tokens.card", 'resolveColor("var(--card)")')
    .replaceAll("tokens.foreground", 'resolveColor("var(--foreground)")')
    .replaceAll("tokens.border", 'resolveColor("var(--border)")')
    .replaceAll("tokens.mode", "mode")
    .replace(/\[[^\]"'`]*\btokens\b[^\]"'`]*\]/g, (depArray) =>
      depArray.replace(/\btokens\b/g, "mode"),
    );

  if (usesUsaGeo && usaGeoHelper) {
    out = `${out.trimEnd()}\n\n${usaGeoHelper}\n`;
  }

  if (usesGlobeHelper && globeHelper) {
    out = `${out.trimEnd()}\n\n${globeHelper}\n`;
  }

  return `${out.trimEnd()}\n`;
}

export async function getPreparedBlocks(): Promise<BlockMetadata[]> {
  const blocksDir = join(process.cwd(), "components", "blocks");
  const chartsDir = join(process.cwd(), "components", "charts");
  const [webglDemosSource, usaGeoRaw] = await Promise.all([
    readFile(join(chartsDir, "webgl-demos.tsx"), "utf8"),
    readFile(join(chartsDir, "usa.geo.json"), "utf8"),
  ]);
  const globeHelper = extractGlobeTextureHelper(webglDemosSource);
  const usaGeoHelper = buildLightweightUsaGeoJson(usaGeoRaw);

  return Promise.all(
    BLOCKS_CATALOG.map(async (item) => {
      const fileSource = await readFile(join(blocksDir, item.fileName), "utf8");
      const rawCode = transformBlockToStandaloneSource(
        fileSource,
        globeHelper,
        usaGeoHelper,
      );
      const highlightedCode = await highlightCode(rawCode, "tsx");

      return {
        ...item,
        rawCode,
        highlightedCode,
      };
    }),
  );
}
