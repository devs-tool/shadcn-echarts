"use client";

import { ChartProvider } from "@devstool/shadcn-echarts";
import * as React from "react";

export type ChartRenderer = "svg" | "canvas";

export const DEFAULT_CHART_RENDERER: ChartRenderer = "svg";

const STORAGE_KEY = "shadcn-echarts:chart-renderer";
const RENDERER_STORE_EVENT = "shadcn-echarts:chart-renderer-change";

let memoryRenderer: ChartRenderer = DEFAULT_CHART_RENDERER;
let preferMemoryRenderer = false;

function subscribeRendererPreference(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (preferMemoryRenderer) {
      return;
    }
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(RENDERER_STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(RENDERER_STORE_EVENT, callback);
  };
}

function getRendererSnapshot(): ChartRenderer {
  if (preferMemoryRenderer) {
    return memoryRenderer;
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "canvas" || stored === "svg") {
      memoryRenderer = stored;
      return stored;
    }
    return memoryRenderer;
  } catch {
    return memoryRenderer;
  }
}

function getServerRendererSnapshot(): ChartRenderer {
  return DEFAULT_CHART_RENDERER;
}

interface ChartRendererContextValue {
  renderer: ChartRenderer;
  setRenderer: (renderer: ChartRenderer) => void;
  toggleRenderer: () => void;
}

const ChartRendererContext =
  React.createContext<ChartRendererContextValue | null>(null);

export function ChartRendererProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const renderer = React.useSyncExternalStore(
    subscribeRendererPreference,
    getRendererSnapshot,
    getServerRendererSnapshot,
  );

  const setRenderer = React.useCallback((next: ChartRenderer) => {
    memoryRenderer = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      preferMemoryRenderer = false;
    } catch {
      // Keep the in-memory selection when storage writes fail.
      preferMemoryRenderer = true;
    }
    window.dispatchEvent(new Event(RENDERER_STORE_EVENT));
  }, []);

  const toggleRenderer = React.useCallback(() => {
    setRenderer(renderer === "svg" ? "canvas" : "svg");
  }, [renderer, setRenderer]);

  const value = React.useMemo(
    () => ({ renderer, setRenderer, toggleRenderer }),
    [renderer, setRenderer, toggleRenderer],
  );

  return (
    <ChartRendererContext.Provider value={value}>
      <ChartProvider renderer={renderer}>{children}</ChartProvider>
    </ChartRendererContext.Provider>
  );
}

export function useChartRenderer(): ChartRendererContextValue {
  const context = React.useContext(ChartRendererContext);
  if (!context) {
    throw new Error(
      "useChartRenderer must be used within a ChartRendererProvider",
    );
  }
  return context;
}
