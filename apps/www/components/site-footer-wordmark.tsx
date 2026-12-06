"use client";

import * as React from "react";

import { SITE } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteFooterWordmark() {
  const [atBottom, setAtBottom] = React.useState(false);
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const textRef = React.useRef<SVGTextElement | null>(null);

  React.useEffect(() => {
    let rafId: number | null = null;

    const checkBottom = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const reachedBottom =
        scrollable > 80 && window.scrollY >= scrollable - 24;
      setAtBottom((prev) => (prev === reachedBottom ? prev : reachedBottom));
    };

    const onScroll = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        checkBottom();
      });
    };

    checkBottom();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const fitViewBox = () => {
      if (cancelled) {
        return;
      }
      const svg = svgRef.current;
      const text = textRef.current;
      if (!svg || !text) {
        return;
      }
      const box = text.getBBox();
      if (box.width <= 0 || box.height <= 0) {
        return;
      }
      const padX = 1.5;
      const padY = 2;
      svg.setAttribute(
        "viewBox",
        `${(box.x - padX).toFixed(2)} ${(box.y - padY).toFixed(2)} ${(box.width + padX * 2).toFixed(2)} ${(box.height + padY * 2).toFixed(2)}`,
      );
    };

    fitViewBox();
    void document.fonts?.ready.then(fitViewBox);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pt-2 pb-10 select-none sm:pt-4 sm:pb-14">
      <svg
        ref={svgRef}
        viewBox="0 0 680 96"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="group block w-full overflow-visible"
      >
        <text
          ref={textRef}
          x="0"
          y="80"
          fontSize="100"
          fontWeight="600"
          letterSpacing="-0.055em"
          vectorEffect="non-scaling-stroke"
          strokeWidth="1.2"
          style={{ fontFamily: "var(--font-sans), sans-serif" }}
          className={cn(
            "cursor-default transition-[fill,stroke] duration-500 ease-out",
            atBottom
              ? "fill-foreground stroke-foreground"
              : "fill-transparent stroke-[color-mix(in_oklab,var(--foreground)_18%,transparent)] group-hover:fill-foreground group-hover:stroke-foreground",
          )}
        >
          {SITE.name}
        </text>
      </svg>
    </div>
  );
}
