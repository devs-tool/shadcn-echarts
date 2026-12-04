"use client";

import * as React from "react";

import { PredictivePrefetch } from "@/components/predictive-prefetch";
import { SoundProvider } from "@/components/sound-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SoundProvider>
        <PredictivePrefetch />
        <TooltipProvider>{children}</TooltipProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}
