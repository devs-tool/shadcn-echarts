"use client";

import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { SHOWCASE_DEMO_MAP } from "@/components/charts/demo-registry";
import { buttonVariants } from "@/components/ui/button";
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

function GalleryCard({
  chart,
  visible,
}: {
  chart: ChartCatalogItem;
  visible: boolean;
}) {
  const Demo = SHOWCASE_DEMO_MAP[chart.slug];

  return (
    <article
      className={cn(
        "flex-col justify-between gap-4 rounded-xl border border-line bg-transparent p-5 transition-colors hover:border-foreground/25",
        visible ? "flex" : "hidden",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium tracking-tight text-foreground">
              {chart.title}
            </h3>
            {chart.requiresGL ? (
              <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                WebGL
              </span>
            ) : null}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {chart.description}
          </p>
        </div>

        <Link
          href={`${ROUTES.DOCS_COMPONENTS}/${chart.slug}`}
          aria-label={`Open ${chart.title} documentation`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "shrink-0",
          )}
        >
          <ArrowUpRightIcon className="size-3.5" />
        </Link>
      </div>

      <div>{Demo ? <Demo height={260} /> : null}</div>
    </article>
  );
}

export function ChartsGallery() {
  const [group, setGroup] = React.useState<GalleryFilter>("all");
  const feedback = useFeedback("tick");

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
          <TabsList aria-label="Chart categories">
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
        {LIVE_CHARTS.map((chart) => (
          <GalleryCard
            key={chart.slug}
            chart={chart}
            visible={group === "all" || chart.group === group}
          />
        ))}
      </div>
    </div>
  );
}
