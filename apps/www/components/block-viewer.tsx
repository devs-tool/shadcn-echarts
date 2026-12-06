"use client";

import {
  MonitorIcon,
  RotateCwIcon,
  SmartphoneIcon,
  TabletIcon,
  TerminalIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import {
  type BlockViewport,
  BlockViewportProvider,
} from "@/components/blocks/block-viewport-context";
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
import { usePackageManager } from "@/hooks/use-package-manager";
import { githubAddManyCommand, ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type BlockTab = "preview" | "code";

const VIEWPORT_FRAMES: Record<BlockViewport, string> = {
  desktop:
    "w-full [&_[data-slot=sidebar-wrapper]]:min-h-[680px]",
  tablet:
    "mx-auto h-[740px] w-full max-w-[768px] overflow-x-hidden overflow-y-auto border-x border-border bg-background [&_[data-slot=sidebar-wrapper]]:min-h-full",
  mobile:
    "mx-auto my-5 h-[680px] w-full max-w-[390px] overflow-x-hidden overflow-y-auto rounded-[24px] border border-border bg-background [&_[data-slot=sidebar-wrapper]]:min-h-full",
};

interface BlockViewerProps {
  slug: string;
  title: string;
  charts: readonly string[];
  rawCode: string;
  highlightedCode: string;
  children: React.ReactNode;
}

export function BlockViewer({
  slug,
  title,
  charts,
  rawCode,
  highlightedCode,
  children,
}: BlockViewerProps) {
  const [tab, setTab] = React.useState<BlockTab>("preview");
  const [viewport, setViewport] = React.useState<BlockViewport>("desktop");
  const [remountKey, setRemountKey] = React.useState(0);
  const [pm] = usePackageManager();
  const feedback = useFeedback("tick");

  const installCommand = React.useMemo(
    () => githubAddManyCommand(charts, pm),
    [charts, pm],
  );

  const shortCommand = React.useMemo(() => {
    const runner =
      pm === "pnpm"
        ? "pnpm dlx"
        : pm === "bun"
          ? "bunx --bun"
          : pm === "yarn"
            ? "yarn dlx"
            : "npx";
    const lead = charts[0] ?? "bar-chart";
    const extra = charts.length > 1 ? ` +${charts.length - 1}` : "";
    return `${runner} shadcn add ${lead}${extra}`;
  }, [charts, pm]);

  return (
    <section
      id={slug}
      aria-labelledby={`block-heading-${slug}`}
      className="scroll-mt-20 space-y-3"
    >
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <TabsList variant="segmented" aria-label={`${title} view`}>
              <TabsIndicator />
              <TabsTab value="preview" data-sound="custom">
                Preview
              </TabsTab>
              <TabsTab value="code" data-sound="custom">
                Code
              </TabsTab>
            </TabsList>

            <h2
              id={`block-heading-${slug}`}
              className="truncate text-sm font-medium tracking-tight text-foreground"
            >
              {title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tab === "preview" ? (
              <div
                role="group"
                aria-label="Preview viewport width"
                className="hidden items-center gap-0.5 rounded-lg border border-border p-0.5 md:inline-flex"
              >
                {(
                  [
                    {
                      id: "desktop",
                      label: "Desktop viewport",
                      icon: MonitorIcon,
                    },
                    {
                      id: "tablet",
                      label: "Tablet viewport",
                      icon: TabletIcon,
                    },
                    {
                      id: "mobile",
                      label: "Mobile viewport",
                      icon: SmartphoneIcon,
                    },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <Button
                    key={id}
                    type="button"
                    variant={viewport === id ? "secondary" : "ghost"}
                    size="icon-xs"
                    aria-label={label}
                    aria-pressed={viewport === id}
                    data-sound="custom"
                    onClick={() => {
                      feedback("tick");
                      setViewport(id);
                    }}
                  >
                    <Icon />
                  </Button>
                ))}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Reload ${title} preview`}
                  data-sound="custom"
                  onClick={() => {
                    feedback("tick");
                    setRemountKey((prev) => prev + 1);
                  }}
                >
                  <RotateCwIcon />
                </Button>
              </div>
            ) : null}

            <div
              title={installCommand}
              className="flex items-center gap-1.5 rounded-lg border border-border py-0.5 pr-1 pl-2.5"
            >
              <TerminalIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <code className="max-w-[190px] truncate font-mono text-xs text-foreground/90 sm:max-w-[260px]">
                {shortCommand}
              </code>
              <CopyButton value={installCommand} size="icon-xs" />
            </div>
          </div>
        </div>

        <TabsPanel value="preview">
          <div
            className={cn(
              "overflow-hidden rounded-xl border border-border",
              viewport === "desktop" ? "bg-background" : "bg-muted/25",
            )}
          >
            <div
              className={cn(
                "relative isolate overflow-hidden transition-[max-width] duration-200",
                VIEWPORT_FRAMES[viewport],
              )}
            >
              <BlockViewportProvider value={viewport}>
                <div key={remountKey}>{children}</div>
              </BlockViewportProvider>
            </div>
          </div>
        </TabsPanel>

        <TabsPanel value="code">
          <div
            data-slot="block-source"
            className="shiki-code relative overflow-hidden rounded-xl bg-code text-code-foreground"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-1 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-foreground/85">
                  components/blocks/{slug}.tsx
                </span>
                <div className="hidden flex-wrap items-center gap-2 sm:flex">
                  {charts.map((chartSlug) => (
                    <Link
                      key={chartSlug}
                      href={`${ROUTES.DOCS_COMPONENTS}/${chartSlug}`}
                      className="font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {chartSlug}
                    </Link>
                  ))}
                </div>
              </div>
              <CopyButton value={rawCode} size="icon-sm" />
            </div>
            <div
              className="max-h-[640px] overflow-auto"
              // Safe: server-highlighted build-time Shiki HTML from local source.
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </div>
        </TabsPanel>
      </Tabs>
    </section>
  );
}
