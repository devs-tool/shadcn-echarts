"use client";

import type { TOCItemType } from "fumadocs-core/toc";
import { ArrowUpRightIcon, ListTreeIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useFeedback } from "@/hooks/use-feedback";
import { ROUTES, SITE } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function useActiveHeading(ids: readonly string[]) {
  const [activeId, setActiveId] = React.useState<string>(ids[0] ?? "");

  React.useEffect(() => {
    if (ids.length === 0) {
      return;
    }

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const computeActive = () => {
      const offset = 132;
      let current = elements[0]?.id ?? "";

      for (const el of elements) {
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = el.id;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24
      ) {
        const last = elements.at(-1);
        if (last) {
          current = last.id;
        }
      }

      setActiveId(current);
    };

    computeActive();
    window.addEventListener("scroll", computeActive, { passive: true });
    window.addEventListener("resize", computeActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", computeActive);
      window.removeEventListener("resize", computeActive);
    };
  }, [ids]);

  return activeId;
}

export function DocsTableOfContents({
  toc,
  pagePath,
  variant = "list",
  className,
}: {
  toc: readonly TOCItemType[];
  pagePath?: string;
  variant?: "list" | "dropdown";
  className?: string;
}) {
  const feedback = useFeedback("tick");
  const ids = React.useMemo(
    () => toc.map((item) => item.url.replace(/^#/, "")),
    [toc],
  );
  const activeId = useActiveHeading(ids);
  const instanceId = React.useId();

  if (toc.length === 0) {
    return null;
  }

  if (variant === "dropdown") {
    return (
      <Menu>
        <MenuTrigger
          render={
            <Button variant="outline" size="sm" className={cn("h-7", className)}>
              <ListTreeIcon className="size-3.5" />
              On this page
            </Button>
          }
        />
        <MenuContent align="start" className="max-h-72 w-60 overflow-y-auto">
          {toc.map((item) => (
            <MenuItem
              key={item.url}
              render={
                <a
                  href={item.url}
                  onClick={() => feedback("tick")}
                  className={cn(
                    item.depth >= 3 && "pl-5 text-muted-foreground",
                    item.depth >= 4 && "pl-7",
                  )}
                >
                  {item.title}
                </a>
              }
            />
          ))}
        </MenuContent>
      </Menu>
    );
  }

  const editUrl = pagePath
    ? `${SITE.githubUrl}/blob/main/apps/www/content/docs/${pagePath}`
    : SITE.githubUrl;

  return (
    <aside
      aria-label="On this page"
      className={cn(
        "sticky top-[calc(var(--header-height)+1.5rem)] hidden h-fit w-52 shrink-0 flex-col gap-6 xl:flex",
        className,
      )}
    >
      <div>
        <p className="mb-2.5 text-xs font-medium text-foreground">
          On this page
        </p>
        <ul className="relative space-y-0.5">
          {toc.map((item) => {
            const id = item.url.replace(/^#/, "");
            const isActive = activeId === id;

            return (
              <li key={item.url} className="relative">
                {isActive ? (
                  <motion.span
                    layoutId={`docs-toc-${instanceId}`}
                    transition={{ type: "spring", stiffness: 520, damping: 40 }}
                    aria-hidden="true"
                    className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-foreground"
                  />
                ) : null}
                <a
                  href={item.url}
                  data-sound="custom"
                  onClick={() => feedback("tick")}
                  className={cn(
                    "block py-1 text-[12.5px] leading-snug transition-colors",
                    item.depth <= 2 ? "pl-3" : item.depth === 3 ? "pl-5" : "pl-7",
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.title}
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-1.5 text-xs text-foreground/80">
        <a
          href={editUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 transition-colors hover:text-foreground"
        >
          <span>Edit this page</span>
          <ArrowUpRightIcon className="size-3" />
        </a>
        <Link
          href={ROUTES.BLOCKS}
          className="flex items-center gap-1 transition-colors hover:text-foreground"
        >
          <span>Browse blocks</span>
          <ArrowUpRightIcon className="size-3" />
        </Link>
        <a
          href={ROUTES.LLMS}
          className="flex items-center gap-1 font-mono text-[11px] transition-colors hover:text-foreground"
        >
          <span>llms.txt</span>
          <ArrowUpRightIcon className="size-3" />
        </a>
      </div>
    </aside>
  );
}
