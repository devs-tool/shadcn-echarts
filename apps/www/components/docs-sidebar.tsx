"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { useFeedback } from "@/hooks/use-feedback";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const GETTING_STARTED_LINKS = [
  { href: ROUTES.DOCS, label: "Introduction" },
  { href: ROUTES.DOCS_INSTALLATION, label: "Installation" },
  { href: ROUTES.DOCS_THEMING, label: "Theming" },
  { href: ROUTES.DOCS_REGISTRY, label: "Registry" },
  { href: ROUTES.DOCS_SKILLS, label: "Skills" },
  { href: ROUTES.DOCS_COMPONENTS, label: "Components" },
] as const;

export function DocsSidebar() {
  const pathname = usePathname() ?? "";
  const feedback = useFeedback("click");

  return (
    <aside
      aria-label="Documentation navigation"
      className="sticky top-(--header-height) hidden h-[calc(100svh-var(--header-height))] w-56 shrink-0 py-8 pr-2 lg:block xl:w-60"
    >
      <div className="no-scrollbar flex h-full flex-col gap-6 overflow-y-auto pb-10">
        <div>
          <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
            Getting started
          </p>
          <ul className="space-y-0.5">
            {GETTING_STARTED_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => feedback("click")}
                    className={cn(
                      "flex items-center rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                      isActive
                        ? "bg-foreground/[0.06] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
            2D charts
          </p>
          <ul className="space-y-0.5">
            {CHARTS_2D.map((chart) => {
              const href = `${ROUTES.DOCS_COMPONENTS}/${chart.slug}`;
              const isActive = pathname === href;
              return (
                <li key={chart.slug}>
                  <Link
                    href={href}
                    onClick={() => feedback("click")}
                    className={cn(
                      "flex items-center rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                      isActive
                        ? "bg-foreground/[0.06] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground",
                    )}
                  >
                    {chart.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
            3D & WebGL
          </p>
          <ul className="space-y-0.5">
            {CHARTS_3D.map((chart) => {
              const href = `${ROUTES.DOCS_COMPONENTS}/${chart.slug}`;
              const isActive = pathname === href;
              return (
                <li key={chart.slug}>
                  <Link
                    href={href}
                    onClick={() => feedback("click")}
                    className={cn(
                      "flex items-center rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                      isActive
                        ? "bg-foreground/[0.06] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground",
                    )}
                  >
                    {chart.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}
