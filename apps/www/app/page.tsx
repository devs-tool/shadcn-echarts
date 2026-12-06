import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  BookOpenIcon,
  CpuIcon,
  LayoutGridIcon,
  PaletteIcon,
} from "lucide-react";
import Link from "next/link";

import { ChartsGallery } from "@/components/charts-gallery";
import { HeroInstallBar } from "@/components/hero-install-bar";
import { buttonVariants } from "@/components/ui/button";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { BreadcrumbJsonLd } from "@/seo/json-ld";

export const dynamic = "force-static";
export const revalidate = false;

const CORE_CAPABILITIES = [
  {
    icon: CpuIcon,
    title: "Canvas, SVG, and WebGL",
    description:
      "Render 100k+ points on WebGL, sharp 2D charts on Canvas, or zero-JS SVG on the server.",
  },
  {
    icon: BarChart3Icon,
    title: "36 charts, one API",
    description:
      "26 2D and 10 3D components. Area, candlestick, heatmap, sankey, geo maps, and globes.",
  },
  {
    icon: PaletteIcon,
    title: "Synced to your tokens",
    description:
      "Resolves your OKLCH theme variables live across light and dark mode. Zero theme config.",
  },
] as const;

export default function HomePage() {
  const totalCharts = CHARTS_2D.length + CHARTS_3D.length;

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", path: ROUTES.HOME }]} />

      <section className="relative">
        <div className="container-wrapper pt-16 pb-12 sm:pt-24 sm:pb-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
              Apache ECharts, styled for shadcn/ui.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-balance text-muted-foreground sm:text-lg">
              {totalCharts} charts for React on Canvas, SVG, and WebGL. Owned in
              your repo, synced to your CSS tokens.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={ROUTES.DOCS}
                className={buttonVariants({ variant: "default", size: "lg" })}
              >
                <span>Get started</span>
                <ArrowRightIcon />
              </Link>
              <Link
                href={ROUTES.BLOCKS}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <LayoutGridIcon />
                <span>Explore blocks</span>
              </Link>
            </div>

            <HeroInstallBar className="mt-10 max-w-2xl text-left" />
          </div>
        </div>
      </section>

      <section aria-label="Core capabilities" className="container-wrapper py-8 sm:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
          {CORE_CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="space-y-2">
              <div className="flex items-center gap-2 text-foreground">
                <Icon className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-medium tracking-tight">{title}</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="charts"
        aria-label="Live chart showcase"
        className="container-wrapper scroll-mt-16 py-10 lg:py-14"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
              Charts
            </h2>
            <p className="text-sm text-muted-foreground">
              {totalCharts} interactive components. Filter by family or jump
              into docs.
            </p>
          </div>

          <Link
            href={ROUTES.DOCS_COMPONENTS}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>Component docs</span>
            <ArrowUpRightIcon className="size-3.5" />
          </Link>
        </div>

        <ChartsGallery />
      </section>

      <section
        aria-label="Explore dashboard blocks"
        className="container-wrapper pt-6 pb-20 sm:pb-24"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ROUTES.BLOCKS}
            className={buttonVariants({ variant: "default" })}
          >
            <LayoutGridIcon />
            <span>Explore dashboard blocks</span>
            <ArrowRightIcon />
          </Link>
          <Link
            href={ROUTES.DOCS}
            className={buttonVariants({ variant: "outline" })}
          >
            <BookOpenIcon />
            <span>Read docs</span>
          </Link>
        </div>
      </section>
    </>
  );
}
