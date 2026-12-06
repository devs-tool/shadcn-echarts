"use client";

import * as React from "react";

export type BlockViewport = "desktop" | "tablet" | "mobile";

const BlockViewportContext = React.createContext<BlockViewport>("desktop");

export function BlockViewportProvider({
  value,
  children,
}: {
  value: BlockViewport;
  children: React.ReactNode;
}) {
  return (
    <BlockViewportContext.Provider value={value}>
      {children}
    </BlockViewportContext.Provider>
  );
}

export function useBlockViewport(): BlockViewport {
  return React.useContext(BlockViewportContext);
}

export function useBlockSidebarOpen(): [
  boolean,
  React.Dispatch<React.SetStateAction<boolean>>,
] {
  const viewport = useBlockViewport();
  const [overrides, setOverrides] = React.useState<
    Partial<Record<BlockViewport, boolean>>
  >({});

  const open = overrides[viewport] ?? viewport === "desktop";

  const setOpen = React.useCallback<
    React.Dispatch<React.SetStateAction<boolean>>
  >(
    (value) => {
      setOverrides((prev) => {
        const current = prev[viewport] ?? viewport === "desktop";
        const next = typeof value === "function" ? value(current) : value;
        return { ...prev, [viewport]: next };
      });
    },
    [viewport],
  );

  return [open, setOpen];
}
