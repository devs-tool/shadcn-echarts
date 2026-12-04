"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

import { unlockAudioContext } from "@/lib/sound-engine";

const LOOKAHEAD_MS = 160;
const MIN_SPEED_PX_MS = 0.18;
const MIN_DT_MS = 8;
const MAX_DT_MS = 160;

interface NavigatorConnection {
  saveData?: boolean;
}

/**
 * Tracks mouse pointer velocity and projects trajectory 160ms ahead to
 * prefetch internal Next.js routes and pre-unlock audio before the cursor lands.
 */
export function PredictivePrefetch() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const prefetchedRef = React.useRef<Set<string>>(new Set());
  const audioWarmedRef = React.useRef(false);

  React.useEffect(() => {
    const conn = (navigator as Navigator & { connection?: NavigatorConnection })
      .connection;
    if (conn?.saveData) {
      return;
    }

    let lastSample: { x: number; y: number; t: number } | null = null;
    let rafPending = false;
    let latestEvent: { x: number; y: number; t: number } | null = null;

    const prefetchIfInternal = (anchor: HTMLAnchorElement | null) => {
      if (!anchor) {
        return;
      }
      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) {
        return;
      }

      const routePath = `${url.pathname}${url.search}`;
      if (url.pathname === pathname || prefetchedRef.current.has(routePath)) {
        return;
      }

      prefetchedRef.current.add(routePath);
      router.prefetch(routePath);
    };

    const evaluate = () => {
      rafPending = false;
      const sample = latestEvent;
      if (!sample) {
        return;
      }

      if (lastSample) {
        const dt = sample.t - lastSample.t;
        if (dt >= MIN_DT_MS && dt <= MAX_DT_MS) {
          const vx = (sample.x - lastSample.x) / dt;
          const vy = (sample.y - lastSample.y) / dt;
          const speed = Math.hypot(vx, vy);

          if (speed >= MIN_SPEED_PX_MS) {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const predictedX = Math.min(
              vw - 1,
              Math.max(0, sample.x + vx * LOOKAHEAD_MS),
            );
            const predictedY = Math.min(
              vh - 1,
              Math.max(0, sample.y + vy * LOOKAHEAD_MS),
            );

            const hits = document.elementsFromPoint(predictedX, predictedY);
            for (const el of hits) {
              const anchor = el.closest("a[href]");
              if (anchor instanceof HTMLAnchorElement) {
                prefetchIfInternal(anchor);
                break;
              }

              if (
                !audioWarmedRef.current &&
                el.closest(
                  '[data-command-trigger], [data-slot="tabs-trigger"]',
                )
              ) {
                audioWarmedRef.current = true;
                unlockAudioContext();
              }
            }
          }
        }
      }

      lastSample = sample;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      latestEvent = {
        x: event.clientX,
        y: event.clientY,
        t: performance.now(),
      };
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(evaluate);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [pathname, router]);

  return null;
}
