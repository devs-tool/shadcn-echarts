"use client";

import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/react/tabs";
import * as React from "react";

import { cn } from "@/lib/utils";

export type TabsVariant = "default" | "line" | "segmented";

const TabsVariantContext = React.createContext<TabsVariant>("default");

export function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive>) {
  return (
    <TabsPrimitive
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

export function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsListPrimitive> & {
  variant?: TabsVariant;
}) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsListPrimitive
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          "relative inline-flex w-fit items-center text-muted-foreground",
          variant === "default" && "gap-1 bg-transparent p-0",
          variant === "line" && "gap-5 bg-transparent p-0",
          variant === "segmented" && "gap-0.5 rounded-lg bg-muted p-0.5",
          className,
        )}
        {...props}
      />
    </TabsVariantContext.Provider>
  );
}

export function TabsTab({
  className,
  ...props
}: React.ComponentProps<typeof TabsTabPrimitive>) {
  const variant = React.useContext(TabsVariantContext);

  return (
    <TabsTabPrimitive
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex items-center justify-center font-medium whitespace-nowrap text-muted-foreground transition-colors duration-100 outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-50",
        variant === "default" &&
          "h-7 rounded-md border border-transparent px-[9px] text-xs aria-selected:border-foreground/35 aria-selected:text-foreground data-selected:border-foreground/35 data-selected:text-foreground",
        variant === "line" &&
          "h-8 rounded-none border-b-[1.5px] border-transparent px-0.5 text-[13px] aria-selected:border-foreground aria-selected:text-foreground data-selected:border-foreground data-selected:text-foreground",
        variant === "segmented" &&
          "h-7 rounded-md px-2.5 text-xs aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-2xs data-selected:bg-background data-selected:text-foreground data-selected:shadow-2xs",
        className,
      )}
      {...props}
    />
  );
}

export function TabsIndicator() {
  return null;
}

export function TabsPanel({
  className,
  ...props
}: React.ComponentProps<typeof TabsPanelPrimitive>) {
  return (
    <TabsPanelPrimitive
      data-slot="tabs-content"
      className={cn("outline-none", className)}
      {...props}
    />
  );
}
