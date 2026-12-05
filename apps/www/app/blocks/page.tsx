import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { BlocksBrowser } from "@/components/blocks-browser";
import { buttonVariants } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { getPreparedBlocks } from "@/lib/blocks-catalog";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata = createPageMetadata({
  title: "Blocks",
  description:
    "Production multi-chart dashboard blocks for SaaS analytics, observability, financial trading, geospatial ops, and 3D WebGL telemetry.",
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
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Dashboard blocks
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Complete multi-chart application screens built with monochrome CSS
            tokens. Switch viewports, install only the charts used, and copy
            the source. Press <Kbd>D</Kbd> to toggle dark and light mode.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={ROUTES.DOCS_COMPONENTS}
              className={cn(buttonVariants({ variant: "default" }), "gap-1.5")}
            >
              <span>Browse 36 components</span>
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link
              href="/#charts"
              className={buttonVariants({ variant: "outline" })}
            >
              Live chart gallery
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
