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
import { CHARTS_CATALOG } from "@/lib/charts-catalog";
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

function GalleryCard({
  slug,
  title,
  visible,
}: {
  slug: string;
  title: string;
  visible: boolean;
}) {
  const Demo = SHOWCASE_DEMO_MAP[slug];

  return (
    <article
      className={cn(
        "flex-col justify-between gap-4 rounded-xl border border-line bg-transparent p-5 transition-colors hover:border-foreground/25",
        visible ? "flex" : "hidden",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium tracking-tight text-foreground">
          {title}
        </h2>

        <Link
          href={`${ROUTES.DOCS_COMPONENTS}/${slug}`}
          aria-label={`Open ${title} documentation`}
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
                {item === "all" ? `All (${LIVE_CHARTS.length})` : item}
              </TabsTab>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {LIVE_CHARTS.map((chart) => (
          <GalleryCard
            key={chart.slug}
            slug={chart.slug}
            title={chart.title}
            visible={group === "all" || chart.group === group}
          />
        ))}
      </div>
    </div>
  );
}
