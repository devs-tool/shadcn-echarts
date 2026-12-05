import type { Metadata } from "next";

import { ROUTES, SITE } from "@/lib/site-config";

export function createPageMetadata({
  title,
  description = SITE.description,
  path = "/",
  ogImage,
  ogType = "website",
}: {
  title?: string;
  description?: string;
  path?: string;
  ogImage?: string;
  ogType?: "website" | "article";
}): Metadata {
  const fullTitle = title ? `${title} · ${SITE.name}` : SITE.title;
  const resolvedOg =
    ogImage ??
    `${ROUTES.OG}?title=${encodeURIComponent(title ?? SITE.name)}&description=${encodeURIComponent(description)}`;

  return {
    title: title ?? SITE.title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: ogType,
      locale: "en_US",
      url: path,
      siteName: SITE.name,
      title: fullTitle,
      description,
      images: [
        {
          url: resolvedOg,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [resolvedOg],
    },
  };
}
