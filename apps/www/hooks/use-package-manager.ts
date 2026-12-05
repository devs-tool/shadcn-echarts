"use client";

import * as React from "react";

export type PackageManager = "pnpm" | "npm" | "bun" | "yarn";

const STORAGE_KEY = "shadcn-echarts:package-manager";
const CHANGE_EVENT = "shadcn-echarts:package-manager-change";

function isPackageManager(value: string | null): value is PackageManager {
  return (
    value === "pnpm" ||
    value === "npm" ||
    value === "bun" ||
    value === "yarn"
  );
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot(): PackageManager {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isPackageManager(raw) ? raw : "pnpm";
  } catch {
    return "pnpm";
  }
}

function getServerSnapshot(): PackageManager {
  return "pnpm";
}

export function usePackageManager(): [
  PackageManager,
  (next: PackageManager) => void,
] {
  const pm = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setPackageManager = React.useCallback((next: PackageManager) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted environments.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return [pm, setPackageManager];
}
