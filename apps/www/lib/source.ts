import { docs } from "@/.source/server";
import type { InferPageType } from "fumadocs-core/source";
import { loader } from "fumadocs-core/source";

import { ROUTES, SITE } from "@/lib/site-config";

export const source = loader({
  baseUrl: ROUTES.DOCS,
  source: docs.toFumadocsSource(),
});

export type DocsPage = InferPageType<typeof source>;

export function getPageImage(page: DocsPage): { url: string } {
  const params = new URLSearchParams({
    title: page.data.title,
    description: page.data.description ?? SITE.description,
  });

  return {
    url: `${ROUTES.OG}?${params.toString()}`,
  };
}

export function getPageMarkdownUrl(page: DocsPage): {
  segments: string[];
  url: string;
} {
  const segments = page.slugs.length > 0 ? page.slugs : [];
  const path =
    segments.length > 0
      ? `${ROUTES.DOCS}/${segments.join("/")}.md`
      : `${ROUTES.DOCS}.md`;

  return {
    segments,
    url: path,
  };
}

export async function getLLMText(page: DocsPage): Promise<string> {
  const processed = await page.data.getText("processed");
  const sections = [
    `# ${page.data.title}`,
    page.data.description ? `> ${page.data.description}` : null,
    `Canonical: ${SITE.url}${page.url}`,
    processed.trim(),
  ].filter(Boolean);

  return sections.join("\n\n");
}
