"use client";

import * as React from "react";

import { CopyButton } from "@/components/copy-button";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import {
  type PackageManager,
  usePackageManager,
} from "@/hooks/use-package-manager";
import { GITHUB_REGISTRY_PREFIX, PACKAGE_NAME } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type InstallMode = "registry" | "npm";

const REGISTRY_RUNNERS: Record<PackageManager, string> = {
  pnpm: `pnpm dlx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/bar-chart`,
  npm: `npx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/bar-chart`,
  bun: `bunx --bun shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/bar-chart`,
  yarn: `yarn dlx shadcn@latest add ${GITHUB_REGISTRY_PREFIX}/bar-chart`,
};

const NPM_INSTALLERS: Record<PackageManager, string> = {
  pnpm: `pnpm add ${PACKAGE_NAME} echarts react`,
  npm: `npm install ${PACKAGE_NAME} echarts react`,
  bun: `bun add ${PACKAGE_NAME} echarts react`,
  yarn: `yarn add ${PACKAGE_NAME} echarts react`,
};

const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "pnpm",
  "npm",
  "bun",
  "yarn",
];

export function HeroInstallBar({ className }: { className?: string }) {
  const [mode, setMode] = React.useState<InstallMode>("registry");
  const [pm, setPm] = usePackageManager();
  const feedback = useFeedback("tick");

  const activeMap = mode === "registry" ? REGISTRY_RUNNERS : NPM_INSTALLERS;
  const activeCommand = activeMap[pm];

  return (
    <div
      data-slot="hero-install-bar"
      className={cn(
        "w-full overflow-hidden rounded-xl bg-code text-code-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-1">
        <Tabs
          value={mode}
          onValueChange={(value) => {
            if (value) {
              feedback("tick");
              setMode(value as InstallMode);
            }
          }}
        >
          <TabsList variant="line" aria-label="Install method">
            <TabsIndicator />
            <TabsTab value="registry" data-sound="custom">
              shadcn add
            </TabsTab>
            <TabsTab value="npm" data-sound="custom">
              npm
            </TabsTab>
          </TabsList>
        </Tabs>

        <Tabs
          value={pm}
          onValueChange={(value) => {
            if (value) {
              feedback("tick");
              setPm(value as PackageManager);
            }
          }}
        >
          <TabsList variant="segmented" aria-label="Package manager">
            <TabsIndicator />
            {PACKAGE_MANAGERS.map((key) => (
              <TabsTab key={key} value={key} data-sound="custom">
                {key}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 pt-1 pb-3.5">
        <div className="no-scrollbar min-w-0 flex-1 overflow-x-auto">
          <code className="block font-mono text-[13px] whitespace-nowrap text-foreground">
            <span className="mr-2 text-muted-foreground select-none">$</span>
            {activeCommand}
          </code>
        </div>
        <CopyButton
          value={activeCommand}
          size="icon-sm"
          className="shrink-0"
        />
      </div>
    </div>
  );
}
