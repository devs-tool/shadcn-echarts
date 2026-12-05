import Link from "next/link";

import { SiteFooterWordmark } from "@/components/site-footer-wordmark";
import { ROUTES, SITE } from "@/lib/site-config";

const DOCS_LINKS = [
  { href: ROUTES.DOCS, label: "Introduction" },
  { href: ROUTES.DOCS_INSTALLATION, label: "Installation" },
  { href: ROUTES.DOCS_THEMING, label: "Theming" },
  { href: ROUTES.DOCS_COMPONENTS, label: "Components" },
  { href: ROUTES.BLOCKS, label: "Blocks" },
  { href: ROUTES.DOCS_SKILLS, label: "Skills" },
] as const;

const RESOURCE_LINKS = [
  { href: SITE.githubUrl, label: "GitHub", external: true },
  { href: SITE.npmUrl, label: "npm", external: true },
  { href: ROUTES.DOCS_REGISTRY, label: "Registry" },
  { href: ROUTES.LLMS, label: "llms.txt", mono: true },
  { href: ROUTES.LLMS_FULL, label: "llms-full.txt", mono: true },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-line bg-background">
      <div className="container-wrapper pt-10 sm:pt-12">
        <div className="flex flex-col justify-between gap-10 pb-6 sm:flex-row sm:items-start sm:pb-8">
          <div className="max-w-xs space-y-2">
            <p className="text-sm font-medium tracking-tight text-foreground">
              {SITE.name}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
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
            </p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Docs</p>
              <nav
                aria-label="Documentation links"
                className="flex flex-col gap-2 text-sm"
              >
                {DOCS_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-foreground/85 transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">
                Resources
              </p>
              <nav
                aria-label="Resource links"
                className="flex flex-col gap-2 text-sm"
              >
                {RESOURCE_LINKS.map((item) => {
                  const isExternal = "external" in item && item.external;
                  const isMono = "mono" in item && item.mono;
                  const className = isMono
                    ? "font-mono text-[13px] text-foreground/85 transition-colors hover:text-foreground"
                    : "text-foreground/85 transition-colors hover:text-foreground";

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
        </div>

        <SiteFooterWordmark />
      </div>
    </footer>
  );
}
