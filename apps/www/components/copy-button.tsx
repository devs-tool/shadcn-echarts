"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFeedback } from "@/hooks/use-feedback";
import { cn } from "@/lib/utils";

export function CopyButton({
  value,
  className,
  variant = "ghost",
  size = "icon-sm",
  showTooltip = true,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "value" | "onClick"> & {
  value: string | (() => string | Promise<string>);
  showTooltip?: boolean;
}) {
  const feedback = useFeedback("copy");
  const { copied, copyToClipboard } = useCopyToClipboard({
    onCopy: () => feedback("copy"),
  });

  const button = (
    <Button
      type="button"
      variant={variant}
      size={children ? "sm" : size}
      data-sound="custom"
      aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
      className={cn(className)}
      onClick={() => {
        void copyToClipboard(value);
      }}
      {...props}
    >
      {copied ? (
        <CheckIcon className="size-3.5" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
      {children}
    </Button>
  );

  if (!showTooltip) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{copied ? "Copied" : "Copy"}</TooltipContent>
    </Tooltip>
  );
}
