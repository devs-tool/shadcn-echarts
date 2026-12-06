"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

import { SHOWCASE_DEMO_MAP } from "@/components/charts/demo-registry";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import { CHARTS_CATALOG, type ChartCatalogItem } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const INTERACTIVE_TARGET_SELECTOR =
  'a, button, input, select, textarea, [role="tab"], [role="tablist"], [data-slot="tabs-list"], [data-slot="chart-frame"]';

const GALLERY_GROUPS = [
  "all",
  "Cartesian",
  "Distribution",
  "Relational",
  "Matrix",
  "Spatial",
  "3D & WebGL",
] as const;

type GalleryFilter = (typeof GALLERY_GROUPS)[number];

const LIVE_CHARTS = CHARTS_CATALOG.filter(
  (chart) => chart.slug in SHOWCASE_DEMO_MAP,
);

const GROUP_COUNTS = GALLERY_GROUPS.reduce<Record<GalleryFilter, number>>(
  (acc, item) => {
    acc[item] =
      item === "all"
        ? LIVE_CHARTS.length
        : LIVE_CHARTS.filter((chart) => chart.group === item).length;
    return acc;
  },
  {} as Record<GalleryFilter, number>,
);

function GalleryCard({ chart }: { chart: ChartCatalogItem }) {
  const router = useRouter();
  const pointerStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const Demo = SHOWCASE_DEMO_MAP[chart.slug];
  const href = `${ROUTES.DOCS_COMPONENTS}/${chart.slug}`;

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0) {
      pointerStartRef.current = null;
      return;
    }
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null;
    if (!target || target.closest(INTERACTIVE_TARGET_SELECTOR)) {
      return;
    }

    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (start) {
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (dx > 6 || dy > 6) {
        return;
      }
    }

    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }

    router.push(href);
  };

  const handleAuxClick = (event: React.MouseEvent<HTMLElement>) => {
    if (event.button !== 1) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (!target || target.closest(INTERACTIVE_TARGET_SELECTOR)) {
      return;
    }
    event.preventDefault();
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <article
      onPointerDown={handlePointerDown}
      onClick={handleCardClick}
      onAuxClick={handleAuxClick}
      className="group relative flex cursor-pointer flex-col justify-between gap-4 rounded-xl border border-line bg-transparent p-5 transition-colors hover:border-foreground/30 focus-within:border-foreground/40"
    >
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium tracking-tight text-foreground">
            <Link
              href={href}
              className="after:absolute after:inset-0 after:z-0 after:rounded-xl focus-visible:outline-none"
            >
              {chart.title}
            </Link>
          </h3>
          {chart.requiresGL ? (
            <span className="relative z-10 rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              WebGL
            </span>
          ) : null}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {chart.description}
        </p>
      </div>

      <div className="relative z-10">{Demo ? <Demo height={260} /> : null}</div>
    </article>
  );
}

export function FeaturedChartsGrid({ slugs }: { slugs: readonly string[] }) {
  const featuredCharts = React.useMemo(
    () =>
      slugs
        .map((slug) => LIVE_CHARTS.find((chart) => chart.slug === slug))
        .filter((chart): chart is ChartCatalogItem => Boolean(chart)),
    [slugs],
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {featuredCharts.map((chart) => (
        <GalleryCard key={chart.slug} chart={chart} visible />
      ))}
    </div>
  );
}

export function ChartsGallery() {
  const [group, setGroup] = React.useState<GalleryFilter>("all");
  const feedback = useFeedback("tick");
  const visibleCharts =
    group === "all"
      ? LIVE_CHARTS
      : LIVE_CHARTS.filter((chart) => chart.group === group);

  return (
    <div className="space-y-6">
      <Tabs
        value={group}
        onValueChange={(value) => {
          if (value) {
            feedback("tick");
            setGroup(value as GalleryFilter);
          }
        }}
      >
        <div className="no-scrollbar overflow-x-auto pb-1">
          <TabsList variant="line" aria-label="Chart categories">
            <TabsIndicator />
            {GALLERY_GROUPS.map((item) => (
              <TabsTab key={item} value={item} data-sound="custom">
                {item === "all"
                  ? `All (${GROUP_COUNTS.all})`
                  : `${item} (${GROUP_COUNTS[item]})`}
              </TabsTab>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visibleCharts.map((chart) => (
          <GalleryCard key={chart.slug} chart={chart} />
        ))}
      </div>
    </div>
  );
}
