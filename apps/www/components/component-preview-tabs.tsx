"use client";

import * as React from "react";

import { SHOWCASE_DEMO_MAP } from "@/components/charts/demo-registry";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import { cn } from "@/lib/utils";

export function ComponentPreviewTabs({
  name,
  codeBlock,
  className,
}: {
  name: string;
  codeBlock: React.ReactNode;
  className?: string;
}) {
  const feedback = useFeedback("tick");
  const DemoComponent = SHOWCASE_DEMO_MAP[name];

  if (!DemoComponent) {
    return (
      <div data-slot="component-preview" className={cn("my-6", className)}>
        {codeBlock}
      </div>
    );
  }

  return (
    <div data-slot="component-preview" className={cn("my-6", className)}>
      <Tabs
        defaultValue="preview"
        onValueChange={() => feedback("tick")}
        className="gap-3"
      >
        <TabsList>
          <TabsIndicator />
          <TabsTab value="preview" data-sound="custom">
            Preview
          </TabsTab>
          <TabsTab value="code" data-sound="custom">
            Code
          </TabsTab>
        </TabsList>

        <TabsPanel
          value="preview"
          keepMounted
          className="rounded-xl border border-line bg-transparent p-4 sm:p-6"
        >
          <DemoComponent height={300} />
        </TabsPanel>

        <TabsPanel value="code" keepMounted>
          {codeBlock}
        </TabsPanel>
      </Tabs>
    </div>
  );
}
