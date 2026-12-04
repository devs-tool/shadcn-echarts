"use client";

import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import {
  type ChartCatalogItem,
  CHARTS_2D,
  CHARTS_3D,
} from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";

function ComponentLinkGrid({ items }: { items: readonly ChartCatalogItem[] }) {
  const feedback = useFeedback("click");

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Link
          key={item.slug}
          id={item.slug}
          href={`${ROUTES.DOCS_COMPONENTS}/${item.slug}`}
          onClick={() => feedback("click")}
          className="group flex items-center justify-between py-1 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:underline"
        >
          <span>{item.title}</span>
          <ArrowUpRightIcon className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>
      ))}
    </div>
  );
}

export function ComponentsList() {
  const [filter, setFilter] = React.useState<"all" | "2d" | "3d">("all");
  const feedback = useFeedback("tick");

  return (
    <div data-slot="components-list" className="my-6 space-y-8">
      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (value) {
            feedback("tick");
            setFilter(value as "all" | "2d" | "3d");
          }
        }}
      >
        <TabsList aria-label="Component categories">
          <TabsIndicator />
          <TabsTab value="all" data-sound="custom">
            All ({CHARTS_2D.length + CHARTS_3D.length})
          </TabsTab>
          <TabsTab value="2d" data-sound="custom">
            2D ({CHARTS_2D.length})
          </TabsTab>
          <TabsTab value="3d" data-sound="custom">
            3D & WebGL ({CHARTS_3D.length})
          </TabsTab>
        </TabsList>
      </Tabs>

      {filter !== "3d" ? (
        <section id="2d-charts" className="space-y-4">
          <h2 className="text-base font-medium tracking-tight text-foreground">
            2D charts
          </h2>
          <ComponentLinkGrid items={CHARTS_2D} />
        </section>
      ) : null}

      {filter !== "2d" ? (
        <section id="3d-webgl-charts" className="space-y-4">
          <h2 className="text-base font-medium tracking-tight text-foreground">
            3D & WebGL charts
          </h2>
          <ComponentLinkGrid items={CHARTS_3D} />
        </section>
      ) : null}
    </div>
  );
}
