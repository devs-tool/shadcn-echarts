import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { HeroInstallBar } from "@/components/hero-install-bar";
import { HomeBento } from "@/components/home-bento";
import { buttonVariants } from "@/components/ui/button";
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
        <div className="container-wrapper pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Apache ECharts, styled for shadcn/ui.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-balance text-muted-foreground sm:text-lg">
              {totalCharts} composable charts with live theme sync, quiet
              defaults, and copy-and-own registry installs.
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
                href={ROUTES.CHARTS}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Browse charts
              </Link>
            </div>

            <HeroInstallBar className="mt-9 max-w-2xl text-left" />
          </div>
        </div>
      </section>

      <HomeBento />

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
            href={ROUTES.DOCS}
            className={buttonVariants({ variant: "outline" })}
          >
            Read the docs
          </Link>
        </div>
      </section>
    </>
  );
}
