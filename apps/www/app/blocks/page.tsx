import { ArrowRightIcon, BarChart3Icon } from "lucide-react";
import Link from "next/link";

import { BlocksBrowser } from "@/components/blocks-browser";
import { buttonVariants } from "@/components/ui/button";
import { getPreparedBlocks } from "@/lib/blocks-catalog";
import { ROUTES } from "@/lib/site-config";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata = createPageMetadata({
  title: "Blocks",
  description:
    "Production dashboards built with shadcn/ui and Apache ECharts.",
  path: ROUTES.BLOCKS,
});

export default async function BlocksPage() {
  const blocks = await getPreparedBlocks();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: ROUTES.HOME },
          { name: "Blocks", path: ROUTES.BLOCKS },
        ]}
      />

      <div className="container-wrapper py-10 lg:py-14">
        <div className="mb-8 flex max-w-2xl flex-col items-start gap-2.5">
          <h1 className="text-[34px] leading-[1.04] font-[450] tracking-[-0.045em] sm:text-[44px]">
            Blocks
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Production dashboards built with shadcn/ui and Apache ECharts. Copy
            into your app or install individual charts.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1.5">
            <Link
              href={ROUTES.DOCS_COMPONENTS}
              className={buttonVariants({ variant: "default" })}
            >
              <span>Browse components</span>
              <ArrowRightIcon />
            </Link>
            <Link
              href={ROUTES.CHARTS}
              className={buttonVariants({ variant: "outline" })}
            >
              <BarChart3Icon />
              <span>Chart gallery</span>
            </Link>
          </div>
        </div>

        <BlocksBrowser
          blocks={blocks.map((block) => ({
            ...block,
            rawCode: block.rawCode ?? "",
            highlightedCode: block.highlightedCode ?? "",
          }))}
        />
      </div>
    </>
  );
}
