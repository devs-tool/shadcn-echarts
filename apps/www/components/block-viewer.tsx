"use client";

import {
  MonitorIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import {
  type PackageManager,
  usePackageManager,
} from "@/hooks/use-package-manager";
import {
  githubAddManyCommand,
  ROUTES,
} from "@/lib/site-config";
import { cn } from "@/lib/utils";

type BlockTab = "preview" | "code";
type ViewportSize = "desktop" | "tablet" | "mobile";

const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "pnpm",
  "npm",
  "bun",
  "yarn",
];

const VIEWPORT_WIDTHS: Record<ViewportSize, string> = {
  desktop: "w-full",
  tablet: "mx-auto w-full max-w-[768px] border-x border-line",
  mobile: "mx-auto w-full max-w-[390px] border-x border-line",
};

interface BlockViewerProps {
  slug: string;
  title: string;
  category: string;
  description: string;
  charts: readonly string[];
  rawCode: string;
  highlightedCode: string;
  children: React.ReactNode;
}

export function BlockViewer({
  slug,
  title,
  category,
  description,
  charts,
  rawCode,
  highlightedCode,
  children,
}: BlockViewerProps) {
  const [tab, setTab] = React.useState<BlockTab>("preview");
  const [viewport, setViewport] = React.useState<ViewportSize>("desktop");
  const [pm, setPm] = usePackageManager();
  const feedback = useFeedback("tick");

  const installCommand = React.useMemo(
    () => githubAddManyCommand(charts, pm),
    [charts, pm],
  );

  return (
    <section
      id={slug}
      aria-labelledby={`block-heading-${slug}`}
      className="scroll-mt-20 space-y-4"
    >
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={`block-heading-${slug}`}
              className="text-lg font-medium tracking-tight text-foreground sm:text-xl"
            >
              {title}
            </h2>
            <span className="rounded border border-line px-1.5 py-0.5 text-[11px] text-muted-foreground">
              {category}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {charts.map((chartSlug) => (
            <Link
              key={chartSlug}
              href={`${ROUTES.DOCS_COMPONENTS}/${chartSlug}`}
              className="rounded-md border border-line bg-transparent px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {chartSlug}
            </Link>
          ))}
        </div>
      </div>

      {/* Flush-left command bar for installing this block's chart primitives */}
      <div className="overflow-hidden rounded-xl bg-code text-code-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-1">
          <Tabs
            value={pm}
            onValueChange={(value) => {
              if (value) {
                feedback("tick");
                setPm(value as PackageManager);
              }
            }}
          >
            <TabsList aria-label="Package manager" className="-ml-2.5">
              <TabsIndicator />
              {PACKAGE_MANAGERS.map((key) => (
                <TabsTab key={key} value={key} data-sound="custom">
                  {key}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>

          <CopyButton value={installCommand} size="icon-sm" />
        </div>

        <div className="no-scrollbar overflow-x-auto px-4 pt-1 pb-3.5">
          <code className="block font-mono text-[13px] whitespace-nowrap text-foreground">
            <span className="mr-2 text-muted-foreground select-none">$</span>
            {installCommand}
          </code>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (value) {
            feedback("tick");
            setTab(value as BlockTab);
          }
        }}
        className="gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label={`${title} view`}>
            <TabsIndicator />
            <TabsTab value="preview" data-sound="custom">
              Preview
            </TabsTab>
            <TabsTab value="code" data-sound="custom">
              Code
            </TabsTab>
          </TabsList>

          {tab === "preview" ? (
            <div
              role="group"
              aria-label="Preview viewport width"
              className="hidden items-center gap-1 md:flex"
            >
              {(
                [
                  { id: "desktop", label: "Desktop viewport", icon: MonitorIcon },
                  { id: "tablet", label: "Tablet viewport", icon: TabletIcon },
                  { id: "mobile", label: "Mobile viewport", icon: SmartphoneIcon },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <Button
                  key={id}
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={label}
                  aria-pressed={viewport === id}
                  data-sound="custom"
                  onClick={() => {
                    feedback("tick");
                    setViewport(id);
                  }}
                  className={cn(
                    "bg-transparent",
                    viewport === id
                      ? "border-foreground/40 text-foreground"
                      : "border-line text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                </Button>
              ))}
            </div>
          ) : null}
        </div>

        <TabsPanel value="preview">
          <div className="overflow-hidden rounded-xl border border-line bg-surface/40">
            <div
              className={cn(
                "@container/block transition-[max-width] duration-200",
                VIEWPORT_WIDTHS[viewport],
              )}
            >
              {children}
            </div>
          </div>
        </TabsPanel>

        <TabsPanel value="code">
          <div
            data-slot="block-source"
            className="shiki-code relative overflow-hidden rounded-xl bg-code text-code-foreground"
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs text-muted-foreground">
              <span className="font-mono">components/blocks/{slug}.tsx</span>
              <CopyButton value={rawCode} size="icon-sm" />
            </div>
            <div
              className="max-h-[560px] overflow-auto"
              // Safe: server-highlighted build-time Shiki HTML from local source.
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </div>
        </TabsPanel>
      </Tabs>
    </section>
  );
}
