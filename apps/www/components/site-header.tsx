"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  EqualIcon,
  Grid2x2Icon,
  MonitorIcon,
  MoonIcon,
  SplineIcon,
  SunIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";

import {
  type ChartRenderer,
  useChartRenderer,
} from "@/components/chart-renderer-provider";
import { CommandMenu } from "@/components/command-menu";
import { BrandSlash, DevstoolMark, GitHubIcon } from "@/components/logo";
import { useAppSound } from "@/components/sound-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFeedback } from "@/hooks/use-feedback";
import { useMounted } from "@/hooks/use-mounted";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES, SITE } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: ROUTES.DOCS, label: "Docs" },
  { href: ROUTES.DOCS_COMPONENTS, label: "Components" },
  { href: ROUTES.CHARTS, label: "Charts" },
  { href: ROUTES.BLOCKS, label: "Blocks" },
  { href: ROUTES.DOCS_REGISTRY, label: "Registry" },
] as const;

const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: SunIcon },
  { id: "dark", label: "Dark", icon: MoonIcon },
  { id: "system", label: "System", icon: MonitorIcon },
] as const;

const RENDERER_OPTIONS = [
  {
    id: "svg",
    label: "SVG",
    description: "Crisp vectors",
    icon: SplineIcon,
  },
  {
    id: "canvas",
    label: "Canvas",
    description: "High-density bitmap",
    icon: Grid2x2Icon,
  },
] as const;

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const { renderer, setRenderer } = useChartRenderer();
  const activeRenderer: ChartRenderer = mounted ? renderer : "svg";
  const { enabled: soundEnabled, toggleEnabled } = useAppSound();
  const feedback = useFeedback("toggle");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-(--header-height) w-full border-b bg-background transition-colors",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <div className="container-wrapper flex h-full items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="lg:hidden">
            <Drawer
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              side="left"
            >
              <DrawerTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Open navigation"
                  >
                    <EqualIcon className="size-4" />
                  </Button>
                }
              />
              <DrawerBackdrop />
              <DrawerContent className="p-0">
                <div className="flex h-14 items-center justify-between px-4">
                  <DrawerTitle className="flex items-center gap-2 text-sm font-semibold tracking-tight">
                    <DevstoolMark className="size-3.5" />
                    <BrandSlash className="size-3.5" />
                    <span>{SITE.name}</span>
                  </DrawerTitle>
                  <DrawerClose
                    render={
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Close navigation"
                      >
                        <XIcon className="size-4" />
                      </Button>
                    }
                  />
                </div>
                <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto p-4 text-sm">
                  <div className="space-y-0.5">
                    <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
                      Navigation
                    </p>
                    {NAV_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "block rounded-md px-2 py-1.5 font-medium transition-colors",
                          pathname === item.href
                            ? "bg-foreground/[0.06] text-foreground"
                            : "text-foreground/75 hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <p className="px-2 text-xs font-medium text-muted-foreground">
                      2D Renderer
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 px-2">
                      {RENDERER_OPTIONS.map(({ id, label, icon: Icon }) => {
                        const active = activeRenderer === id;
                        return (
                          <Button
                            key={id}
                            type="button"
                            variant={active ? "secondary" : "outline"}
                            size="sm"
                            data-sound="custom"
                            aria-pressed={active}
                            onClick={() => {
                              if (active) {
                                return;
                              }
                              feedback("toggle");
                              setRenderer(id);
                            }}
                            className="justify-start gap-1.5 font-mono text-[11px]"
                          >
                            <Icon className="size-3.5" />
                            <span>{label}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
                      Getting started
                    </p>
                    {[
                      { href: ROUTES.DOCS, label: "Introduction" },
                      { href: ROUTES.DOCS_INSTALLATION, label: "Installation" },
                      { href: ROUTES.DOCS_THEMING, label: "Theming" },
                      { href: ROUTES.DOCS_REGISTRY, label: "Registry" },
                      { href: ROUTES.DOCS_SKILLS, label: "Skills" },
                    ].map((doc) => (
                      <Link
                        key={doc.href}
                        href={doc.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-md px-2 py-1.5 text-foreground/75 hover:text-foreground"
                      >
                        {doc.label}
                      </Link>
                    ))}
                  </div>
                  <div className="space-y-0.5">
                    <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
                      2D charts
                    </p>
                    {CHARTS_2D.map((chart) => (
                      <Link
                        key={chart.slug}
                        href={`${ROUTES.DOCS_COMPONENTS}/${chart.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-md px-2 py-1.5 text-foreground/75 hover:text-foreground"
                      >
                        {chart.title}
                      </Link>
                    ))}
                  </div>
                  <div className="space-y-0.5">
                    <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
                      3D & WebGL
                    </p>
                    {CHARTS_3D.map((chart) => (
                      <Link
                        key={chart.slug}
                        href={`${ROUTES.DOCS_COMPONENTS}/${chart.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-md px-2 py-1.5 text-foreground/75 hover:text-foreground"
                      >
                        {chart.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </DrawerContent>
            </Drawer>
          </div>

          <div className="flex items-center gap-2 select-none">
            <a
              href={SITE.orgUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="devs-tool"
              className="inline-flex items-center text-foreground transition-opacity hover:opacity-75"
            >
              <DevstoolMark className="size-4" />
            </a>
            <BrandSlash className="size-4" />
            <Link
              href={ROUTES.HOME}
              className="whitespace-nowrap text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
            >
              {SITE.name}
            </Link>
          </div>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-4 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === ROUTES.DOCS
                  ? pathname === ROUTES.DOCS ||
                    pathname === ROUTES.DOCS_INSTALLATION ||
                    pathname === ROUTES.DOCS_THEMING ||
                    pathname === ROUTES.DOCS_SKILLS
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "py-1 text-[13px] font-medium transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-foreground/75 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1">
          <div className="shrink-0 sm:pr-0.5">
            <CommandMenu />
          </div>

          <Tooltip>
            <TooltipTrigger
              render={
                <a
                  href={SITE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                  className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                >
                  <GitHubIcon className="size-4" />
                </a>
              }
            />
            <TooltipContent>GitHub</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-sound="custom"
                  onClick={() => {
                    toggleEnabled();
                  }}
                  aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"}
                  aria-pressed={soundEnabled}
                >
                  {soundEnabled ? (
                    <Volume2Icon className="size-4" />
                  ) : (
                    <VolumeXIcon className="size-4 text-muted-foreground" />
                  )}
                </Button>
              }
            />
            <TooltipContent>
              {soundEnabled ? "Sound on" : "Sound muted"}
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  data-sound="custom"
                  aria-label={`Chart renderer: ${activeRenderer === "svg" ? "SVG" : "Canvas"}`}
                  className="hidden gap-1 px-2 font-mono text-[11px] font-medium text-foreground/80 hover:text-foreground sm:inline-flex"
                >
                  <span>{activeRenderer === "svg" ? "SVG" : "Canvas"}</span>
                  <ChevronDownIcon className="size-3 text-muted-foreground" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>2D Renderer</DropdownMenuLabel>
                {RENDERER_OPTIONS.map(({ id, label, description, icon: Icon }) => {
                  const active = activeRenderer === id;
                  return (
                    <DropdownMenuItem
                      key={id}
                      data-sound="custom"
                      onClick={() => {
                        if (active) {
                          return;
                        }
                        feedback("toggle");
                        setRenderer(id);
                      }}
                    >
                      <Icon className="size-4" />
                      <div className="flex flex-1 flex-col">
                        <span className="leading-tight font-medium">{label}</span>
                        <span className="text-[11px] leading-tight text-muted-foreground">
                          {description}
                        </span>
                      </div>
                      {active ? <CheckIcon className="size-3.5" /> : null}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Toggle color theme"
                  className="relative"
                >
                  <SunIcon className="size-4 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
                  <MoonIcon className="absolute size-4 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-36">
              {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
                const active = mounted && (theme ?? "system") === id;
                return (
                  <DropdownMenuItem
                    key={id}
                    onClick={() => {
                      feedback("toggle");
                      setTheme(id);
                    }}
                  >
                    <Icon className="size-4" />
                    <span className="flex-1">{label}</span>
                    {active ? <CheckIcon className="size-3.5" /> : null}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
