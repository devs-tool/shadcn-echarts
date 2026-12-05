import * as React from "react";

import { ChartFrame } from "@/components/chart-frame";
import { cn } from "@/lib/utils";

export interface BlockKpiItem {
  label: string;
  value: string;
  delta: string;
}

export function BlockCanvas({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 bg-background p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-4">
        <div className="space-y-0.5">
          <h3 className="text-base font-medium tracking-tight text-foreground">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {badge ? (
          <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {badge}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function BlockKpiGrid({ items }: { items: readonly BlockKpiItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 @md/block:grid-cols-2 @3xl/block:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-lg border border-line bg-surface/35 px-3.5 py-3"
        >
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="mt-1 font-mono text-xl font-medium tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
            {item.delta}
          </p>
        </div>
      ))}
    </div>
  );
}

export function BlockChartPanel({
  title,
  description,
  height,
  className,
  children,
}: {
  title: string;
  description?: string;
  height: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex flex-col justify-between gap-3 rounded-lg border border-line bg-transparent p-4",
        className,
      )}
    >
      <div className="space-y-0.5">
        <h4 className="text-sm font-medium tracking-tight text-foreground">
          {title}
        </h4>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <ChartFrame height={height} label={title}>
        {children}
      </ChartFrame>
    </section>
  );
}
