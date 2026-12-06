import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { ChartsGallery } from "@/components/charts-gallery";
import { buttonVariants } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { CHARTS_2D, CHARTS_3D, CHARTS_CATALOG } from "@/lib/charts-catalog";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata = createPageMetadata({
  title: "Charts",
  description:
    "36 live 2D and 3D WebGL Apache ECharts components styled with neutral CSS tokens, ready to copy into any shadcn/ui app.",
  path: ROUTES.CHARTS,
});

export default function ChartsPage() {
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
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Charts
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {CHARTS_2D.length} live 2D charts and {CHARTS_3D.length} WebGL 3D
            charts styled with monochrome CSS tokens. Press <Kbd>D</Kbd> to
            switch between dark and light mode.
          </p>

          <div className="pt-2">
            <Link
              href={ROUTES.DOCS_COMPONENTS}
              className={cn(buttonVariants({ variant: "default" }), "gap-1.5")}
            >
              <span>All {CHARTS_CATALOG.length} components</span>
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>

        <ChartsGallery />
      </div>
    </>
  );
}
