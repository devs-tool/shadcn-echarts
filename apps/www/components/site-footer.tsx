import Link from "next/link";

import { FooterThemeSwitcher } from "@/components/footer-theme-switcher";
import { SiteFooterWordmark } from "@/components/site-footer-wordmark";
import { ROUTES, SITE } from "@/lib/site-config";

const DOCS_LINKS = [
  { href: ROUTES.DOCS, label: "Introduction" },
  { href: ROUTES.DOCS_INSTALLATION, label: "Installation" },
  { href: ROUTES.DOCS_THEMING, label: "Theming" },
  { href: ROUTES.DOCS_REGISTRY, label: "Registry" },
  { href: ROUTES.DOCS_COMPONENTS, label: "Components" },
] as const;

const CHART_LINKS = [
  { href: "/#charts", label: "All 36 charts" },
  { href: `${ROUTES.DOCS_COMPONENTS}/area-chart`, label: "Area chart" },
  {
    href: `${ROUTES.DOCS_COMPONENTS}/candlestick-chart`,
    label: "Candlestick chart",
  },
  { href: `${ROUTES.DOCS_COMPONENTS}/map-chart`, label: "Map & geo" },
  { href: `${ROUTES.DOCS_COMPONENTS}/globe-3d-chart`, label: "3D & WebGL" },
] as const;

const BLOCK_LINKS = [
  { href: ROUTES.BLOCKS, label: "All blocks" },
  { href: `${ROUTES.BLOCKS}#saas-analytics`, label: "SaaS analytics" },
  { href: `${ROUTES.BLOCKS}#observability-monitor`, label: "Observability" },
  { href: `${ROUTES.BLOCKS}#financial-trading`, label: "Financial desk" },
  { href: `${ROUTES.BLOCKS}#geo-operations`, label: "Backbone geo" },
  { href: `${ROUTES.BLOCKS}#webgl-telemetry`, label: "3D telemetry" },
] as const;

const RESOURCE_LINKS = [
  { href: SITE.githubUrl, label: "GitHub", external: true },
  { href: SITE.npmUrl, label: "npm", external: true },
  { href: SITE.issuesUrl, label: "Issues", external: true },
  { href: ROUTES.LLMS, label: "llms.txt", mono: true },
  { href: ROUTES.LLMS_FULL, label: "llms-full.txt", mono: true },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-line bg-background">
      <div className="container-wrapper pt-12 sm:pt-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
          <div className="space-y-3.5">
            <p className="text-[13px] font-medium text-foreground">Docs</p>
            <nav
              aria-label="Documentation links"
              className="flex flex-col gap-2.5 text-sm"
            >
              {DOCS_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3.5">
            <p className="text-[13px] font-medium text-foreground">Charts</p>
            <nav
              aria-label="Chart links"
              className="flex flex-col gap-2.5 text-sm"
            >
              {CHART_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3.5">
            <p className="text-[13px] font-medium text-foreground">Blocks</p>
            <nav
              aria-label="Dashboard block links"
              className="flex flex-col gap-2.5 text-sm"
            >
              {BLOCK_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3.5">
            <p className="text-[13px] font-medium text-foreground">Resources</p>
            <nav
              aria-label="Resource links"
              className="flex flex-col gap-2.5 text-sm"
            >
              {RESOURCE_LINKS.map((item) => {
                const isExternal = "external" in item && item.external;
                const isMono = "mono" in item && item.mono;
                const className = isMono
                  ? "w-fit font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  : "w-fit text-muted-foreground transition-colors hover:text-foreground";

                if (isExternal) {
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={className}
                    >
                      {item.label}
                    </a>
                  );
                }

                return (
                  <Link key={item.href} href={item.href} className={className}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{SITE.name}</span>
            <span aria-hidden="true">·</span>
            <span>
              Built by{" "}
              <a
                href={SITE.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-foreground"
              >
                @{SITE.author}
              </a>{" "}
              under{" "}
              <a
                href={SITE.orgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-foreground"
              >
                @devs-tool
              </a>
              .
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px]">v{SITE.version} · MIT</span>
          </div>

          <FooterThemeSwitcher />
        </div>

        <SiteFooterWordmark />
      </div>
    </footer>
  );
}
