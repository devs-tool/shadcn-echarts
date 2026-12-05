import { llms } from "fumadocs-core/source";

import { CHARTS_CATALOG } from "@/lib/charts-catalog";
import { GITHUB_REGISTRY_PREFIX, ROUTES, SITE } from "@/lib/site-config";
import { source } from "@/lib/source";

export const revalidate = false;

export function GET() {
  const base = SITE.url;
  const docIndex = llms(source)
    .index()
    .replace(/^#\s+(.+)$/m, "## $1")
    .replaceAll(
      /\]\((\/docs(?:\/[^)#\s]+)?)(#[^)]+)?\)/g,
      (_, pathname: string, hash = "") => `](${base}${pathname}.md${hash})`,
    )
    .trim();

  const chartIndex = CHARTS_CATALOG.map(
    (item) =>
      `- \`${item.slug}\` (${item.category.toUpperCase()}): ${item.description} Install: \`npx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/${item.slug}\``,
  ).join("\n");

  const body = `# ${SITE.name}

> ${SITE.description}

## Quick Install

- GitHub registry (copy-and-own): \`npx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/bar-chart\`
- npm package: \`pnpm add ${SITE.packageName} echarts react\`
- Agent skills (\`skills.sh\`): \`npx skills add ${GITHUB_REGISTRY_PREFIX}\`
- Registry index: ${base}/registry.json

${docIndex}

## Machine-Readable Endpoints

- [Full Documentation (${ROUTES.LLMS_FULL})](${base}${ROUTES.LLMS_FULL})
- [Dashboard Blocks (${ROUTES.BLOCKS})](${base}${ROUTES.BLOCKS})
- [Registry Index (/registry.json)](${base}/registry.json)

## All 36 Registry Charts

${chartIndex}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
