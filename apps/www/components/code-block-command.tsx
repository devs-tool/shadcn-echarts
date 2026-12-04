"use client";

import * as React from "react";

import { CopyButton } from "@/components/copy-button";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { useFeedback } from "@/hooks/use-feedback";
import {
  type PackageManager,
  usePackageManager,
} from "@/hooks/use-package-manager";
import { cn } from "@/lib/utils";

interface CodeBlockCommandProps {
  __npm__?: string;
  __yarn__?: string;
  __pnpm__?: string;
  __bun__?: string;
  className?: string;
}

const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "pnpm",
  "npm",
  "yarn",
  "bun",
];

export function CodeBlockCommand({
  __npm__,
  __yarn__,
  __pnpm__,
  __bun__,
  className,
}: CodeBlockCommandProps) {
  const [pm, setPm] = usePackageManager();
  const feedback = useFeedback("tick");

  const commands = React.useMemo(
    () => ({
      pnpm: __pnpm__,
      npm: __npm__,
      yarn: __yarn__,
      bun: __bun__,
    }),
    [__pnpm__, __npm__, __yarn__, __bun__],
  );

  const available = React.useMemo(
    () => PACKAGE_MANAGERS.filter((key) => Boolean(commands[key])),
    [commands],
  );

  const activePm = commands[pm] ? pm : (available[0] ?? "pnpm");
  const activeCommand = commands[activePm] ?? "";

  return (
    <div
      data-slot="code-block"
      className={cn(
        "relative overflow-hidden rounded-xl bg-code text-code-foreground",
        className,
      )}
    >
      <Tabs
        value={activePm}
        onValueChange={(value) => {
          if (value) {
            feedback("tick");
            setPm(value as PackageManager);
          }
        }}
        className="gap-0"
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-1">
          <TabsList aria-label="Package manager" className="-ml-2.5">
            <TabsIndicator />
            {available.map((key) => (
              <TabsTab key={key} value={key} data-sound="custom">
                {key}
              </TabsTab>
            ))}
          </TabsList>
          <CopyButton value={activeCommand} size="icon-sm" />
        </div>

        <div className="no-scrollbar overflow-x-auto px-4 pt-1 pb-3.5">
          {available.map((key) => (
            <TabsPanel key={key} value={key}>
              <pre data-command-pre="" className="m-0 bg-transparent p-0">
                <code
                  data-command-code=""
                  className="inline-block font-mono text-[13px] leading-none whitespace-nowrap text-foreground"
                >
                  <span className="mr-2 text-muted-foreground select-none">
                    $
                  </span>
                  {commands[key]}
                </code>
              </pre>
            </TabsPanel>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
