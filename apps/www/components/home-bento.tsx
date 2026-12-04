import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";

import {
  AreaTelemetryDemo,
  BarContributionDemo,
  CalendarActivityDemo,
  HeatmapActivityDemo,
  LinePercentilesDemo,
  PieDistributionDemo,
  RadarCapabilityDemo,
} from "@/components/charts/showcase-demos";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function BentoCard({
  title,
  href,
  className,
  children,
}: {
  title: string;
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-xl border border-line bg-transparent p-5 transition-colors hover:border-foreground/25 ${className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium tracking-tight text-foreground">
          {title}
        </h2>
        <Link
          href={href}
          aria-label={`Open ${title} documentation`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "shrink-0",
          )}
        >
          <ArrowUpRightIcon className="size-3.5" />
        </Link>
      </div>

      <div>{children}</div>
    </article>
  );
}

export function HomeBento() {
  return (
    <section
      aria-label="Live chart examples"
      className="container-wrapper py-8 lg:py-12"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-lg font-medium tracking-tight text-foreground sm:text-xl">
          Built for your CSS tokens
        </h2>

        <Link
          href={ROUTES.CHARTS}
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "gap-1 px-0",
          )}
        >
          <span>Browse all 26 charts</span>
          <ArrowUpRightIcon className="size-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <BentoCard
          title="Area Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/area-chart`}
          className="lg:col-span-7"
        >
          <AreaTelemetryDemo height={252} />
        </BentoCard>

        <BentoCard
          title="Bar Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/bar-chart`}
          className="lg:col-span-5"
        >
          <BarContributionDemo height={252} />
        </BentoCard>

        <BentoCard
          title="Pie Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/pie-chart`}
          className="lg:col-span-4"
        >
          <PieDistributionDemo height={240} />
        </BentoCard>

        <BentoCard
          title="Line Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/line-chart`}
          className="lg:col-span-4"
        >
          <LinePercentilesDemo height={240} />
        </BentoCard>

        <BentoCard
          title="Heatmap Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/heatmap-chart`}
          className="lg:col-span-4"
        >
          <HeatmapActivityDemo height={240} />
        </BentoCard>

        <BentoCard
          title="Calendar Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/calendar-chart`}
          className="lg:col-span-7"
        >
          <CalendarActivityDemo height={220} />
        </BentoCard>

        <BentoCard
          title="Radar Chart"
          href={`${ROUTES.DOCS_COMPONENTS}/radar-chart`}
          className="lg:col-span-5"
        >
          <RadarCapabilityDemo height={220} />
        </BentoCard>
      </div>
    </section>
  );
}
