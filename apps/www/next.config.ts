import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const acceptsMarkdown = {
  type: "header" as const,
  key: "accept",
  value: "(?<accept>.*text/markdown.*)",
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  async headers() {
    const link = [
      '</docs>; rel="service-doc"',
      '</llms.txt>; rel="describedby"',
      '</public/registry.json>; rel="alternate"',
    ].join(", ");

    return [
      {
        source: "/",
        headers: [{ key: "Link", value: link }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/charts",
        destination: "/",
        permanent: true,
      },
      {
        source: "/install",
        destination: "/docs/installation",
        permanent: true,
      },
      {
        source: "/theming",
        destination: "/docs/theming",
        permanent: true,
      },
      {
        source: "/components",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/docs.mdx",
        destination: "/docs.md",
        permanent: true,
      },
      {
        source: "/docs/:path*.mdx",
        destination: "/docs/:path*.md",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          destination: "/llms.txt",
          has: [acceptsMarkdown],
        },
        {
          source: "/docs.md",
          destination: "/llms.md/docs",
        },
        {
          source: "/docs",
          destination: "/llms.md/docs",
          has: [acceptsMarkdown],
        },
        {
          source: "/docs/:path*.md",
          destination: "/llms.md/docs/:path*",
        },
        {
          source: "/docs/:path*",
          destination: "/llms.md/docs/:path*",
          has: [acceptsMarkdown],
        },
      ],
    };
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
