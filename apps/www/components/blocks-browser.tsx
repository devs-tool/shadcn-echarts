"use client";

import * as React from "react";

import { BlockViewer } from "@/components/block-viewer";
import { FinancialTradingBlock } from "@/components/blocks/financial-trading-block";
import { GeoOperationsBlock } from "@/components/blocks/geo-operations-block";
import { ObservabilityMonitorBlock } from "@/components/blocks/observability-monitor-block";
import { SaasAnalyticsBlock } from "@/components/blocks/saas-analytics-block";
import { WebGLTelemetryBlock } from "@/components/blocks/webgl-telemetry-block";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import type { BlockCategory, BlockMetadata } from "@/lib/blocks-catalog";

const BLOCK_FILTERS: readonly ("all" | BlockCategory)[] = [
  "all",
  "Analytics",
  "Observability",
  "Finance",
  "Geospatial",
  "3D & WebGL",
];

function renderBlockComponent(slug: string): React.ReactNode {
  switch (slug) {
    case "saas-analytics":
      return <SaasAnalyticsBlock />;
    case "observability-monitor":
      return <ObservabilityMonitorBlock />;
    case "financial-trading":
      return <FinancialTradingBlock />;
    case "geo-operations":
      return <GeoOperationsBlock />;
    case "webgl-telemetry":
      return <WebGLTelemetryBlock />;
    default:
      return null;
  }
}

export function BlocksBrowser({
  blocks,
}: {
  blocks: readonly (BlockMetadata & {
    rawCode: string;
    highlightedCode: string;
  })[];
}) {
  const [filter, setFilter] = React.useState<"all" | BlockCategory>("all");
  const [pendingSlug, setPendingSlug] = React.useState<string | null>(null);
  const feedback = useFeedback("tick");

  const visibleBlocks = React.useMemo(
    () =>
      filter === "all"
        ? blocks
        : blocks.filter((block) => block.category === filter),
    [blocks, filter],
  );

  const revealBlockByHash = React.useCallback(
    (rawHash: string) => {
      const slug = rawHash.replace(/^#/, "");
      if (!slug) {
        return;
      }

      const target = blocks.find((block) => block.slug === slug);
      if (!target) {
        return;
      }

      if (filter !== "all" && target.category !== filter) {
        setFilter("all");
        setPendingSlug(slug);
      }
    },
    [blocks, filter],
  );

  React.useEffect(() => {
    const syncFromLocation = () => {
      if (window.location.hash) {
        revealBlockByHash(window.location.hash);
      }
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname
      ) {
        return;
      }

      if (url.hash) {
        revealBlockByHash(url.hash);
      } else {
        setPendingSlug(null);
        setFilter("all");
      }
    };

    syncFromLocation();
    window.addEventListener("hashchange", syncFromLocation);
    window.addEventListener("popstate", syncFromLocation);
    document.addEventListener("click", handleDocumentClick, true);

    return () => {
      window.removeEventListener("hashchange", syncFromLocation);
      window.removeEventListener("popstate", syncFromLocation);
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [revealBlockByHash]);

  React.useEffect(() => {
    if (!pendingSlug) {
      return;
    }

    if (!visibleBlocks.some((block) => block.slug === pendingSlug)) {
      return;
    }

    let innerRaf = 0;
    const outerRaf = window.requestAnimationFrame(() => {
      innerRaf = window.requestAnimationFrame(() => {
        document
          .getElementById(pendingSlug)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        setPendingSlug(null);
      });
    });

    return () => {
      window.cancelAnimationFrame(outerRaf);
      window.cancelAnimationFrame(innerRaf);
    };
  }, [pendingSlug, visibleBlocks]);

  return (
    <div className="space-y-8">
      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (value) {
            feedback("tick");
            setFilter(value as "all" | BlockCategory);
          }
        }}
      >
        <div className="no-scrollbar overflow-x-auto pb-1">
          <TabsList variant="line" aria-label="Block categories">
            <TabsIndicator />
            {BLOCK_FILTERS.map((item) => (
              <TabsTab key={item} value={item} data-sound="custom">
                {item === "all" ? `All (${blocks.length})` : item}
              </TabsTab>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="space-y-14">
        {visibleBlocks.map((block) => (
          <BlockViewer
            key={block.slug}
            slug={block.slug}
            title={block.title}
            charts={block.charts}
            rawCode={block.rawCode}
            highlightedCode={block.highlightedCode}
          >
            {renderBlockComponent(block.slug)}
          </BlockViewer>
        ))}
      </div>
    </div>
  );
}
