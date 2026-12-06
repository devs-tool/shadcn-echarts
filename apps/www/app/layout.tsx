import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ROUTES, SITE } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { JsonLd } from "@/seo/json-ld";

import "./globals.css";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "shadcn-echarts",
    "shadcn/ui charts",
    "Apache ECharts React",
    "shadcn registry",
    "ECharts Tailwind v4",
    "ECharts dark mode",
    "@devstool/shadcn-echarts",
  ],
  authors: [{ name: SITE.author, url: SITE.authorUrl }],
  creator: SITE.author,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    images: [
      {
        url: `${ROUTES.OG}?title=${encodeURIComponent(SITE.name)}&description=${encodeURIComponent(SITE.tagline)}`,
        width: 1200,
        height: 630,
        alt: SITE.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: [
      `${ROUTES.OG}?title=${encodeURIComponent(SITE.name)}&description=${encodeURIComponent(SITE.tagline)}`,
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

function getGlobalJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        url: SITE.url,
        description: SITE.description,
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${SITE.url}/#software`,
        name: SITE.packageName,
        description: SITE.description,
        codeRepository: SITE.githubUrl,
        programmingLanguage: ["TypeScript", "React"],
        license: "https://opensource.org/licenses/MIT",
        version: SITE.version,
      },
    ],
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={cn(fontSans.variable, fontMono.variable)}
    >
      <body suppressHydrationWarning className="flex min-h-svh flex-col">
        <JsonLd data={getGlobalJsonLd()} />
        <Providers>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
