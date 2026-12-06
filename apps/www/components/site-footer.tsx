import Link from "next/link";

import { FooterThemeSwitcher } from "@/components/footer-theme-switcher";
import { BrandSlash, DevstoolMark } from "@/components/logo";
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
      <div className="container-wrapper pt-12 sm:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 select-none">
                <a
                  href={SITE.orgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="devs-tool"
                  className="inline-flex items-center text-foreground transition-opacity hover:opacity-75"
                >
                  <DevstoolMark className="size-4" />
                </a>
                <BrandSlash className="size-4" />
                <Link
                  href={ROUTES.HOME}
                  className="text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
                >
                  {SITE.name}
                </Link>
              </div>

              <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
                <p>
                  Built by{" "}
                  <a
                    href={SITE.authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/85 transition-colors hover:text-foreground"
                  >
                    @{SITE.author}
                  </a>{" "}
                  under{" "}
                  <a
                    href={SITE.orgUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/85 transition-colors hover:text-foreground"
                  >
                    @devs-tool
                  </a>
                  .
                </p>
                <p className="font-mono text-[11px] text-muted-foreground/80">
                  MIT License · v{SITE.version}
                </p>
              </div>
            </div>

            <FooterThemeSwitcher />
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8">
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
              <p className="text-[13px] font-medium text-foreground">
                Resources
              </p>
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
                    <Link
                      key={item.href}
                      href={item.href}
                      className={className}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-14">
          <SiteFooterWordmark />
        </div>
      </div>
    </footer>
  );
}
