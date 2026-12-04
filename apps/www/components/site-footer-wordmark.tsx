"use client";

import * as React from "react";

import { SITE } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteFooterWordmark() {
  const [atBottom, setAtBottom] = React.useState(false);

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

  return (
    <div className="overflow-hidden pt-4 pb-10 select-none sm:pt-6 sm:pb-14">
      <p
        aria-hidden="true"
        className={cn(
          "cursor-default text-center text-[clamp(2.5rem,11vw,7.2rem)] leading-[0.88] font-semibold tracking-[-0.055em] transition-[color,-webkit-text-stroke-color] duration-500 ease-out",
          atBottom
            ? "text-foreground [-webkit-text-stroke:1.15px_var(--foreground)]"
            : "text-transparent [-webkit-text-stroke:1.15px_color-mix(in_oklab,var(--foreground)_18%,transparent)] hover:text-foreground hover:[-webkit-text-stroke:1.15px_var(--foreground)]",
        )}
      >
        {SITE.name}
      </p>
    </div>
  );
}
