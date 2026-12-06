import type { MetadataRoute } from "next";

import { ROUTES, SITE } from "@/lib/site-config";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE.url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE.url}${ROUTES.CHARTS}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE.url}${ROUTES.BLOCKS}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const docRoutes: MetadataRoute.Sitemap = source.getPages().map((page) => ({
    url: `${SITE.url}${page.url}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: page.url === ROUTES.DOCS ? 0.9 : 0.8,
  }));

  return [...staticRoutes, ...docRoutes];
}
