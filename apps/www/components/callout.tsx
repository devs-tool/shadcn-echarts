import { InfoIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function Callout({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="callout"
      className={cn(
        "my-6 flex gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 text-sm text-foreground",
        className,
      )}
    >
      <InfoIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 space-y-1">
        {title ? (
          <p className="text-[13px] font-semibold text-foreground">{title}</p>
        ) : null}
        <div className="text-[13.5px] leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}
