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
  blocks: readonly (BlockMetadata & { rawCode: string; highlightedCode: string })[];
}) {
  const [filter, setFilter] = React.useState<"all" | BlockCategory>("all");
  const feedback = useFeedback("tick");

  const visibleBlocks = React.useMemo(
    () =>
      filter === "all"
        ? blocks
        : blocks.filter((block) => block.category === filter),
    [blocks, filter],
  );

  return (
    <div className="space-y-10">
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
          <TabsList aria-label="Block categories">
            <TabsIndicator />
            {BLOCK_FILTERS.map((item) => (
              <TabsTab key={item} value={item} data-sound="custom">
                {item === "all" ? `All blocks (${blocks.length})` : item}
              </TabsTab>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="space-y-16">
        {visibleBlocks.map((block) => (
          <BlockViewer
            key={block.slug}
            slug={block.slug}
            title={block.title}
            category={block.category}
            description={block.description}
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
