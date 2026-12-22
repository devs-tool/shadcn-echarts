"use client";

import { useShortcut } from "@ui-sdk/react/shortcuts";
import {
  BarChart3Icon,
  BookOpenIcon,
  CornerDownLeftIcon,
  Grid2x2Icon,
  LayersIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SplineIcon,
  SunIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";

import { useChartRenderer } from "@/components/chart-renderer-provider";
import { useAppSound } from "@/components/sound-provider";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { useFeedback } from "@/hooks/use-feedback";
import { CHARTS_CATALOG } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";

const DOC_LINKS = [
  {
    title: "Introduction",
    href: ROUTES.DOCS,
    keywords: ["docs", "overview", "intro", "echarts"],
  },
  {
    title: "Installation",
    href: ROUTES.DOCS_INSTALLATION,
    keywords: ["install", "npm", "pnpm", "shadcn", "ssr", "echarts-gl", "3d"],
  },
  {
    title: "Theming",
    href: ROUTES.DOCS_THEMING,
    keywords: ["theme", "dark", "light", "css", "tokens", "monochrome", "preset"],
  },
  {
    title: "Registry",
    href: ROUTES.DOCS_REGISTRY,
    keywords: ["registry", "json", "copy-and-own", "cli", "namespace"],
  },
  {
    title: "Agent skills",
    href: ROUTES.DOCS_SKILLS,
    keywords: ["skills", "agent", "ai", "claude", "cursor", "codex", "skills.sh"],
  },
  {
    title: "Components",
    href: ROUTES.DOCS_COMPONENTS,
    keywords: ["components", "charts", "all", "36"],
  },
  {
    title: "Dashboard blocks",
    href: ROUTES.BLOCKS,
    keywords: ["blocks", "dashboard", "templates", "saas", "observability", "trading", "geo", "3d"],
  },
  {
    title: "Charts",
    href: ROUTES.CHARTS,
    keywords: ["gallery", "showcase", "examples", "monochrome", "charts"],
  },
] as const;

export function CommandMenu() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { renderer, toggleRenderer } = useChartRenderer();
  const { enabled: soundEnabled, toggleEnabled } = useAppSound();
  const feedback = useFeedback("open");
  const [open, setOpen] = React.useState(false);

  useShortcut("mod+k", (event) => {
    event.preventDefault();
    setOpen((prev) => {
      if (!prev) {
        feedback("open");
      }
      return !prev;
    });
  });

  useShortcut("/", (event) => {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT")
    ) {
      return;
    }
    event.preventDefault();
    feedback("open");
    setOpen(true);
  });

  const navigate = React.useCallback(
    (href: string) => {
      setOpen(false);
      feedback("click");
      router.push(href);
    },
    [feedback, router],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        data-sound="custom"
        aria-label="Search documentation and charts"
        onClick={() => {
          feedback("open");
          setOpen(true);
        }}
        className="sm:hidden"
      >
        <SearchIcon className="size-4" />
      </Button>

      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            data-sound="custom"
            data-command-trigger=""
            aria-label="Search documentation and charts"
            onClick={() => feedback("open")}
            className="hidden w-52 justify-between px-2.5 text-xs font-normal sm:inline-flex lg:w-60"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <SearchIcon className="size-3.5 shrink-0" />
              <span className="text-muted-foreground">Search docs...</span>
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </Button>
        }
      />
      <DialogBackdrop />
      <DialogContent className="overflow-hidden p-0">
        <DialogTitle className="sr-only">Search documentation</DialogTitle>
        <DialogDescription className="sr-only">
          Search documentation pages, chart components, and actions.
        </DialogDescription>
        <Command
          onAction={(value) => {
            if (value.startsWith("nav:")) {
              navigate(value.slice(4));
              return;
            }
            if (value === "action:theme") {
              setTheme(resolvedTheme === "dark" ? "light" : "dark");
              setOpen(false);
              return;
            }
            if (value === "action:renderer") {
              feedback("toggle");
              toggleRenderer();
              setOpen(false);
              return;
            }
            if (value === "action:sound") {
              toggleEnabled();
              setOpen(false);
            }
          }}
        >
          <CommandInput placeholder="Search docs, charts, or actions..." />
          <CommandList>
            <CommandEmpty>Nothing matches that query.</CommandEmpty>

            <CommandGroup>
              <CommandGroupLabel>Docs</CommandGroupLabel>
              {DOC_LINKS.map((item) => (
                <CommandItem
                  key={item.href}
                  value={`nav:${item.href}`}
                  label={item.title}
                  keywords={[...item.keywords]}
                >
                  <BookOpenIcon />
                  <CommandItemText>{item.title}</CommandItemText>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup>
              <CommandGroupLabel>Charts</CommandGroupLabel>
              {CHARTS_CATALOG.map((chart) => {
                const href = `${ROUTES.DOCS_COMPONENTS}/${chart.slug}`;
                return (
                  <CommandItem
                    key={chart.slug}
                    value={`nav:${href}`}
                    label={`${chart.title} ${chart.componentName}`}
                    keywords={[
                      chart.slug,
                      chart.componentName,
                      chart.group,
                      chart.category,
                    ]}
                  >
                    {chart.category === "3d" ? (
                      <LayersIcon />
                    ) : (
                      <BarChart3Icon />
                    )}
                    <CommandItemText>{chart.title}</CommandItemText>
                    {chart.category === "3d" ? (
                      <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                        3D
                      </span>
                    ) : null}
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandGroup>
              <CommandGroupLabel>Actions</CommandGroupLabel>
              <CommandItem
                value="action:theme"
                label="Toggle color theme"
                keywords={["theme", "dark", "light", "mode"]}
              >
                {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
                <CommandItemText>
                  Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
                </CommandItemText>
              </CommandItem>
              <CommandItem
                value="action:renderer"
                label="Switch chart renderer"
                keywords={["renderer", "svg", "canvas", "vector", "bitmap", "echarts"]}
              >
                {renderer === "svg" ? <Grid2x2Icon /> : <SplineIcon />}
                <CommandItemText>
                  Switch to {renderer === "svg" ? "Canvas" : "SVG"} renderer
                </CommandItemText>
              </CommandItem>
              <CommandItem
                value="action:sound"
                label="Toggle sound effects"
                keywords={["sound", "audio", "mute"]}
              >
                {soundEnabled ? <Volume2Icon /> : <VolumeXIcon />}
                <CommandItemText>
                  {soundEnabled ? "Mute sound effects" : "Enable sound effects"}
                </CommandItemText>
              </CommandItem>
              <CommandItem
                value={`nav:${ROUTES.LLMS}`}
                label="Open llms.txt"
                keywords={["llms", "ai", "markdown"]}
              >
                <SparklesIcon />
                <CommandItemText>View llms.txt index</CommandItemText>
              </CommandItem>
            </CommandGroup>
          </CommandList>

          <div className="flex items-center justify-between px-3.5 py-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Kbd>
                <CornerDownLeftIcon />
              </Kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              Close
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
