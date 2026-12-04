import Link from "next/link";
import * as React from "react";

import { Callout } from "@/components/callout";
import { CodeBlockCommand } from "@/components/code-block-command";
import { ComponentPreview } from "@/components/component-preview";
import { ComponentSource } from "@/components/component-source";
import { ComponentsList } from "@/components/components-list";
import { CopyButton } from "@/components/copy-button";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface CodeElementProps extends React.ComponentProps<"code"> {
  __raw__?: string;
  __npm__?: string;
  __yarn__?: string;
  __pnpm__?: string;
  __bun__?: string;
}

export const mdxComponents = {
  Callout,
  CodeBlockCommand,
  ComponentPreview,
  ComponentSource,
  ComponentsList,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
  Link: ({ className, ...props }: React.ComponentProps<typeof Link>) => (
    <Link
      className={cn(
        "font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground",
        className,
      )}
      {...props}
    />
  ),
  Step: ({ className, children, ...props }: React.ComponentProps<"h3">) => (
    <h3
      className={cn(
        "mt-6 font-heading text-base font-semibold tracking-tight",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  ),
  Steps: ({ className, ...props }: React.ComponentProps<"div">) => (
    <div
      data-slot="steps"
      className={cn(
        "my-6 space-y-4 border-l border-border pl-5",
        className,
      )}
      {...props}
    />
  ),
  figure: ({
    className,
    children,
    ...props
  }: React.ComponentProps<"figure">) => {
    const isCodeFigure = "data-rehype-pretty-code-figure" in props;
    if (isCodeFigure) {
      return (
        <figure
          data-slot="code-figure"
          className={cn("my-5", className)}
          {...props}
        >
          {children}
        </figure>
      );
    }
    return (
      <figure className={className} {...props}>
        {children}
      </figure>
    );
  },
  figcaption: ({
    className,
    ...props
  }: React.ComponentProps<"figcaption">) => (
    <figcaption
      className={cn(
        "bg-code px-4 pt-3 pb-1 text-left font-mono text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, children, ...props }: React.ComponentProps<"pre">) => {
    const child = React.isValidElement<CodeElementProps>(children)
      ? children
      : null;

    if (
      child?.props.__npm__ &&
      child.props.__pnpm__ &&
      child.props.__yarn__ &&
      child.props.__bun__
    ) {
      return (
        <CodeBlockCommand
          __npm__={child.props.__npm__}
          __pnpm__={child.props.__pnpm__}
          __yarn__={child.props.__yarn__}
          __bun__={child.props.__bun__}
          className="rounded-xl"
        />
      );
    }

    const raw = child?.props.__raw__;

    return (
      <div className="group relative">
        {raw ? (
          <CopyButton
            value={raw}
            size="icon-sm"
            className="absolute top-2.5 right-2.5 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          />
        ) : null}
        <pre className={cn(className)} {...props}>
          {children}
        </pre>
      </div>
    );
  },
  table: ({ className, ...props }: React.ComponentProps<"table">) => (
    <div className="typeset-scroll">
      <table className={cn("w-full", className)} {...props} />
    </div>
  ),
};
