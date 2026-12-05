export const PACKAGE_NAME = "@devstool/shadcn-echarts";
export const NAMESPACE = "@devstool";
export const GITHUB_REGISTRY_PREFIX = "devs-tool/shadcn-echarts";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://shadcn-echarts.devstool.dev"
).replace(/\/$/, "");

export const SITE = {
  name: "shadcn-echarts",
  packageName: PACKAGE_NAME,
  namespace: NAMESPACE,
  registryPrefix: GITHUB_REGISTRY_PREFIX,
  url: SITE_URL,
  title: "shadcn-echarts | Apache ECharts for shadcn/ui",
  description:
    "36 Apache ECharts components styled for shadcn/ui with live dark and light mode sync, quiet defaults, and standalone registry installs.",
  tagline: "Apache ECharts components styled for shadcn/ui.",
  author: "noobships",
  authorUrl: "https://github.com/noobships",
  orgUrl: "https://github.com/devs-tool",
  githubUrl: "https://github.com/devs-tool/shadcn-echarts",
  npmUrl: "https://www.npmjs.com/package/@devstool/shadcn-echarts",
  issuesUrl: "https://github.com/devs-tool/shadcn-echarts/issues",
  licenseUrl: "https://github.com/devs-tool/shadcn-echarts/blob/main/LICENSE",
  version: "0.4.0",
} as const;

export const ROUTES = {
  HOME: "/",
  DOCS: "/docs",
  DOCS_INSTALLATION: "/docs/installation",
  DOCS_THEMING: "/docs/theming",
  DOCS_REGISTRY: "/docs/registry",
  DOCS_SKILLS: "/docs/skills",
  DOCS_COMPONENTS: "/docs/components",
  CHARTS: "/charts",
  BLOCKS: "/blocks",
  LLMS: "/llms.txt",
  LLMS_FULL: "/llms-full.txt",
  LLMS_MD_DOCS: "/llms.md/docs",
  SITEMAP: "/sitemap.xml",
  ROBOTS: "/robots.txt",
  OG: "/og",
} as const;

export function registryItemUrl(name: string): string {
  return `${SITE.url}/r/${name}.json`;
}

export function githubAddManyCommand(
  names: readonly string[],
  pm: "pnpm" | "npm" | "bun" | "yarn" = "npm",
): string {
  const runner =
    pm === "pnpm"
      ? "pnpm dlx"
      : pm === "bun"
        ? "bunx --bun"
        : pm === "yarn"
          ? "yarn dlx"
          : "npx";
  const targets = names.map((name) => `${GITHUB_REGISTRY_PREFIX}/${name}`).join(" ");
  return `${runner} shadcn@latest add ${targets}`;
}

export function githubAddCommand(
  name: string,
  pm: "pnpm" | "npm" | "bun" | "yarn" = "npm",
): string {
  return githubAddManyCommand([name], pm);
}
