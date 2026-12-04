"use client";

import * as React from "react";

export function useCopyToClipboard(options?: {
  timeout?: number;
  onCopy?: () => void;
}) {
  const { timeout = 1800, onCopy } = options ?? {};
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), timeout);
    return () => window.clearTimeout(timer);
  }, [copied, timeout]);

  const copyToClipboard = React.useCallback(
    async (value: string | (() => string | Promise<string>)) => {
      try {
        const text = typeof value === "function" ? await value() : value;
        if (!text) {
          return false;
        }
        await navigator.clipboard.writeText(text);
        setCopied(true);
        onCopy?.();
        return true;
      } catch {
        return false;
      }
    },
    [onCopy],
  );

  return { copied, copyToClipboard };
}
