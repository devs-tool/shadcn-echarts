import { ArrowRightIcon, BookOpenIcon, LayoutGridIcon } from "lucide-react";
import Link from "next/link";

import { ChartsGallery } from "@/components/charts-gallery";
import { buttonVariants } from "@/components/ui/button";
import { CHARTS_2D, CHARTS_3D } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata = createPageMetadata({
  title: "Charts",
  description:
    "All 36 interactive 2D Canvas, SVG, and 3D WebGL charts styled for shadcn/ui.",
  path: ROUTES.CHARTS,
});

export default function ChartsPage() {
  const totalCharts = CHARTS_2D.length + CHARTS_3D.length;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: ROUTES.HOME },
          { name: "Charts", path: ROUTES.CHARTS },
        ]}
      />

      <div className="container-wrapper py-10 lg:py-14">
        <div className="mb-8 flex max-w-2xl flex-col items-start gap-2.5">
          <h1 className="text-[34px] leading-[1.04] font-[450] tracking-[-0.045em] sm:text-[44px]">
            Charts
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {totalCharts} interactive components across Canvas, SVG, and WebGL.
            Filter by family or click any card to open its docs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1.5">
            <Link
              href={ROUTES.BLOCKS}
              className={buttonVariants({ variant: "default" })}
            >
              <LayoutGridIcon />
              <span>Explore blocks</span>
              <ArrowRightIcon />
            </Link>
            <Link
              href={ROUTES.DOCS_COMPONENTS}
              className={buttonVariants({ variant: "outline" })}
            >
              <BookOpenIcon />
              <span>Component docs</span>
            </Link>
          </div>
        </div>

        <ChartsGallery />
      </div>
    </>
  );
}
