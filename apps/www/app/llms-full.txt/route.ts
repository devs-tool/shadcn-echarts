import { CHARTS_CATALOG } from "@/lib/charts-catalog";
import { GITHUB_REGISTRY_PREFIX, SITE } from "@/lib/site-config";
import { getLLMText, source } from "@/lib/source";

export const revalidate = false;

export async function GET() {
  const docsMarkdown = await Promise.all(source.getPages().map(getLLMText));

  const registryAppendix = [
    "# Registry Component Reference (36 Charts + Base Chart)",
    "",
    `Base block: \`npx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/chart\``,
    "",
    ...CHARTS_CATALOG.map(
      (item) =>
        `- ${item.title} (\`${item.slug}\`, ${item.category.toUpperCase()}): ${item.description} | \`npx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/${item.slug}\` | \`${SITE.url}/r/${item.slug}.json\``,
    ),
  ].join("\n");

  return new Response([...docsMarkdown, registryAppendix].join("\n\n---\n\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
