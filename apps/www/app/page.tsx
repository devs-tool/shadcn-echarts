import {
  ArrowRightIcon,
  BarChart3Icon,
  BookOpenIcon,
  LayoutGridIcon,
} from "lucide-react";
import Link from "next/link";

import { FeaturedChartsGrid } from "@/components/charts-gallery";
import { HeroInstallBar } from "@/components/hero-install-bar";
import { buttonVariants } from "@/components/ui/button";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { BreadcrumbJsonLd } from "@/seo/json-ld";

export const dynamic = "force-static";
export const revalidate = false;

const FEATURED_CHART_SLUGS = [
  "area-chart",
  "bar-chart",
  "candlestick-chart",
  "globe-3d-chart",
] as const;

const CORE_CAPABILITIES = [
  {
    title: "Canvas, SVG, and WebGL",
    description:
      "Render 100k+ points on WebGL, sharp 2D charts on Canvas, or zero-JS SVG on the server.",
  },
  {
    title: "36 charts, one API",
    description:
      "26 2D and 10 3D primitives covering area, candlestick, heatmap, sankey, geo corridors, and globes.",
  },
  {
    title: "Synced to your tokens",
    description:
      "Resolves your OKLCH CSS variables live across light and dark mode with zero theme config.",
  },
  {
    title: "Copy-and-own registry",
    description:
      "Install individual components straight into your repository with shadcn add, or import from npm.",
  },
  {
    title: "Server SVG rendering",
    description:
      "Generate static chart markup with renderToSVGString for SSR routes, PDFs, emails, and OG images.",
  },
  {
    title: "Full ECharts surface",
    description:
      "Typed React wrappers over native Apache ECharts options—every formatter, markLine, and zoom stays open.",
  },
] as const;

export default function HomePage() {
  const totalCharts = CHARTS_2D.length + CHARTS_3D.length;

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", path: ROUTES.HOME }]} />

      <section className="relative">
        <div className="container-wrapper pt-14 pb-10 sm:pt-20 sm:pb-12">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h1 className="text-[42px] leading-[1.02] font-[450] tracking-[-0.055em] text-balance text-foreground sm:text-[60px] lg:text-[72px] lg:leading-[1]">
              Apache ECharts, styled for shadcn/ui.
            </h1>

            <p className="mt-5 max-w-[48ch] text-base leading-[1.6] text-pretty text-muted-foreground sm:text-[18px] sm:leading-[28px]">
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
                href={ROUTES.CHARTS}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <BarChart3Icon />
                <span>Browse {totalCharts} charts</span>
              </Link>
            </div>

            <HeroInstallBar className="mt-8 max-w-2xl text-left" />
          </div>
        </div>
      </section>

      <section
        id="charts"
        aria-label="Featured charts"
        className="container-wrapper pt-2 pb-14 sm:pb-20"
      >
        <FeaturedChartsGrid slugs={FEATURED_CHART_SLUGS} />

        <div className="mt-8 flex justify-center">
          <Link
            href={ROUTES.CHARTS}
            className={buttonVariants({ variant: "outline" })}
          >
            <span>View all {totalCharts} charts</span>
            <ArrowRightIcon />
          </Link>
        </div>
      </section>

      <section
        aria-label="Core capabilities"
        className="container-wrapper py-10 sm:py-16"
      >
        <div className="max-w-2xl space-y-3">
          <h2 className="text-[32px] leading-[1.06] font-[450] tracking-[-0.045em] text-balance text-foreground sm:text-[40px] lg:text-[44px]">
            Built for real data, owned in your codebase.
          </h2>
          <p className="max-w-[52ch] text-base leading-[26px] text-pretty text-muted-foreground">
            Every chart compiles from your design tokens, switches to WebGL when
            DOM nodes hit their ceiling, and ships with zero lock-in.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {CORE_CAPABILITIES.map(({ title, description }, index) => {
            const isMiddleOrRightLg = index % 3 !== 0;
            const isRightSm = index % 2 === 1;
            return (
              <div
                key={title}
                className={[
                  "py-6 sm:py-7 lg:py-8",
                  isRightSm ? "sm:pl-8" : "sm:pr-8",
                  isMiddleOrRightLg
                    ? "lg:border-l lg:border-line lg:pl-9"
                    : "lg:border-l-0 lg:pl-0",
                  index % 3 !== 2 ? "lg:pr-9" : "lg:pr-0",
                ].join(" ")}
              >
                <h3 className="text-base leading-6 font-[450] tracking-[-0.02em] text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-[22px] text-muted-foreground">
                  {description}
                </p>
              </div>
            );
          })}
        </div>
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
