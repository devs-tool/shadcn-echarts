"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface ChartFrameProps {
  height: number;
  label: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Reserves exact chart height (zero CLS) and mounts each chart as it enters
 * the viewport so ECharts plays its entrance animation while scrolling.
 */
export function ChartFrame({
  height,
  label,
  className,
  children,
}: ChartFrameProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldMount) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setShouldMount(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: "160px 0px 160px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount]);

  return (
    <div
      ref={containerRef}
      data-slot="chart-frame"
      aria-label={label}
      className={cn(
        "relative w-full overflow-hidden transition-opacity duration-200",
        shouldMount ? "opacity-100" : "opacity-0",
        className,
      )}
      style={{ height }}
    >
      {shouldMount ? children : null}
    </div>
  );
}
