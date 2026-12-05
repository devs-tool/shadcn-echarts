import { cn } from "cn";

import { SITE } from "@/lib/site-config";

export { cn };

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE.url}${normalized}`;
}

const UPPER_TOKENS: Record<string, string> = {
  "3d": "3D",
  api: "API",
  css: "CSS",
  gl: "GL",
  json: "JSON",
  og: "OG",
  ssr: "SSR",
  svg: "SVG",
  webgl: "WebGL",
};

export function formatTitleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => {
      const lower = part.toLowerCase();
      if (UPPER_TOKENS[lower]) {
        return UPPER_TOKENS[lower];
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
