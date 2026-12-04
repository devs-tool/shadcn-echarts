"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  ExternalLinkIcon,
  FileTextIcon,
} from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFeedback } from "@/hooks/use-feedback";
import { SITE } from "@/lib/site-config";

function buildPromptUrl(base: string, pageUrl: string, queryKey = "q"): string {
  const prompt = `I'm reading the ${SITE.name} documentation at ${pageUrl}. Help me use or debug it accurately based on that page.`;
  return `${base}?${queryKey}=${encodeURIComponent(prompt)}`;
}

export function DocsCopyPage({
  markdownUrl,
  pageUrl,
}: {
  markdownUrl: string;
  pageUrl: string;
}) {
  const feedback = useFeedback("copy");
  const { copied, copyToClipboard } = useCopyToClipboard({
    onCopy: () => feedback("copy"),
  });

  const copyMarkdown = React.useCallback(async () => {
    const res = await fetch(markdownUrl);
    if (!res.ok) {
      return "";
    }
    return res.text();
  }, [markdownUrl]);

  return (
    <div
      data-slot="docs-copy-page"
      className="inline-flex items-center gap-0.5 rounded-lg border border-input bg-transparent p-0.5"
    >
      <Button
        type="button"
        variant="ghost"
        size="xs"
        data-sound="custom"
        onClick={() => {
          void copyToClipboard(copyMarkdown);
        }}
        className="h-6 gap-1.5 rounded-md px-2 text-xs font-medium text-foreground hover:bg-foreground/[0.05]"
      >
        {copied ? (
          <CheckIcon className="size-3" />
        ) : (
          <CopyIcon className="size-3" />
        )}
        <span>{copied ? "Copied" : "Copy page"}</span>
      </Button>

      <Menu>
        <MenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Page actions"
              className="size-6 rounded-md hover:bg-foreground/[0.05]"
            >
              <ChevronDownIcon className="size-3" />
            </Button>
          }
        />
        <MenuContent align="end">
          <MenuItem
            render={
              <a href={markdownUrl} target="_blank" rel="noopener noreferrer">
                <FileTextIcon />
                <span>View as Markdown</span>
              </a>
            }
          />
          <MenuItem
            render={
              <a
                href={buildPromptUrl("https://claude.ai/new", pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLinkIcon />
                <span>Open in Claude</span>
              </a>
            }
          />
          <MenuItem
            render={
              <a
                href={buildPromptUrl("https://chatgpt.com", pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLinkIcon />
                <span>Open in ChatGPT</span>
              </a>
            }
          />
          <MenuItem
            render={
              <a
                href={buildPromptUrl("https://cursor.com/link/prompt", pageUrl, "text")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLinkIcon />
                <span>Open in Cursor</span>
              </a>
            }
          />
          <MenuItem
            render={
              <a
                href={buildPromptUrl("https://v0.dev", pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLinkIcon />
                <span>Open in v0</span>
              </a>
            }
          />
        </MenuContent>
      </Menu>
    </div>
  );
}
