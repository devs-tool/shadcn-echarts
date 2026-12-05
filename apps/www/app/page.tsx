import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { ChartsGallery } from "@/components/charts-gallery";
import { HeroInstallBar } from "@/components/hero-install-bar";
import { HomePositioning } from "@/components/home-positioning";
import { buttonVariants } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BreadcrumbJsonLd } from "@/seo/json-ld";

export const dynamic = "force-static";
export const revalidate = false;

export default function HomePage() {
  const totalCharts = CHARTS_2D.length + CHARTS_3D.length;

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", path: ROUTES.HOME }]} />

      <section className="relative">
        <div className="container-wrapper pt-14 pb-10 sm:pt-20 sm:pb-14 lg:pt-24 lg:pb-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Apache ECharts, styled for shadcn/ui.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-balance text-muted-foreground sm:text-lg">
              When DOM SVG wrappers cap out, step up to Canvas, WebGL, and
              server-side SVG. {totalCharts} charts ({CHARTS_2D.length} 2D +{" "}
              {CHARTS_3D.length} 3D WebGL) with live OKLCH token sync and
              copy-and-own registry installs.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={ROUTES.DOCS}
                className={cn(buttonVariants({ size: "lg" }), "gap-2")}
              >
                <span>Get started</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href={ROUTES.BLOCKS}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Browse blocks
              </Link>
            </div>

            <HeroInstallBar className="mt-9 max-w-2xl text-left" />
          </div>
        </div>
      </section>

      <HomePositioning />

      <section
        id="charts"
        aria-label="Live chart showcase"
        className="container-wrapper scroll-mt-16 py-8 lg:py-12"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
              Live chart showcase
            </h2>
            <p className="text-sm text-muted-foreground">
              Explore all {totalCharts} monochrome 2D & WebGL charts by
              category. Press <Kbd>D</Kbd> to flip dark and light mode.
            </p>
          </div>

          <Link
            href={ROUTES.BLOCKS}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View dashboard blocks
          </Link>
        </div>

        <ChartsGallery />
      </section>

      <section
        aria-label="Explore components"
        className="container-wrapper pt-2 pb-16 sm:pt-4 sm:pb-20"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ROUTES.DOCS_COMPONENTS}
            className={cn(buttonVariants({ variant: "default" }), "gap-1.5")}
          >
            <span>All {totalCharts} components</span>
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link
            href={ROUTES.BLOCKS}
            className={buttonVariants({ variant: "outline" })}
          >
            Explore blocks
          </Link>
        </div>
      </section>
    </>
  );
}
