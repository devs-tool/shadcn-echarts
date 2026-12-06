import {
  ArrowRightIcon,
  BookOpenIcon,
  LayoutGridIcon,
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
        <div className="container-wrapper pt-20 pb-14 sm:pt-28 sm:pb-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h1 className="text-[42px] leading-[1.02] font-[450] tracking-[-0.055em] text-balance text-foreground sm:text-[60px] lg:text-[72px] lg:leading-[1]">
              Apache ECharts, styled for shadcn/ui.
            </h1>

            <p className="mt-6 max-w-[48ch] text-base leading-[1.6] text-pretty text-muted-foreground sm:text-[18px] sm:leading-[28px]">
              {totalCharts} charts for React on Canvas, SVG, and WebGL. Owned in
              your repo, synced to your CSS tokens.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

      <section
        aria-label="Core capabilities"
        className="container-wrapper py-14 sm:py-20"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <h2 className="text-[32px] leading-[1.06] font-[450] tracking-[-0.045em] text-balance text-foreground sm:text-[40px] lg:col-span-6 lg:text-[44px]">
            Built for real data, owned in your codebase.
          </h2>
          <p className="max-w-[46ch] text-base leading-[26px] text-pretty text-muted-foreground lg:col-span-6 lg:ml-auto">
            Every chart compiles from your design tokens, switches to WebGL when
            DOM nodes hit their ceiling, and ships with zero lock-in.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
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
        id="charts"
        aria-label="Live chart showcase"
        className="container-wrapper scroll-mt-16 py-12 lg:py-16"
      >
        <div className="mb-7 space-y-2">
          <h2 className="text-[28px] leading-[1.08] font-[450] tracking-[-0.04em] text-foreground sm:text-[36px]">
            Charts
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {totalCharts} interactive components. Filter by family or click any
            card to open its docs.
          </p>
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
