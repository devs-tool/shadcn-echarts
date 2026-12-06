"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const ChartVisibilityContext = React.createContext<boolean>(true);

export function useChartVisibility(): boolean {
  return React.useContext(ChartVisibilityContext);
}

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
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const [isPageVisible, setIsPageVisible] = React.useState(true);

  React.useEffect(() => {
    const syncVisibility = () => {
      setIsPageVisible(!document.hidden);
    };

    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => {
        setShouldMount(true);
        setIsIntersecting(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsIntersecting(visible);
        if (visible) {
          setShouldMount(true);
        }
      },
      { threshold: 0.02, rootMargin: "160px 0px 160px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <ChartVisibilityContext.Provider value={isIntersecting && isPageVisible}>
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
    </ChartVisibilityContext.Provider>
  );
}
