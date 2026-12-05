import { CopyButton } from "@/components/copy-button";
import { highlightCode } from "@/lib/highlight-code";
import { getComponentCode } from "@/lib/registry";
import { cn } from "@/lib/utils";

export async function ComponentSource({
  name,
  title,
  language,
  className,
}: {
  name?: string;
  title?: string;
  language?: string;
  className?: string;
}) {
  const code = name ? await getComponentCode(name) : null;

  if (!code) {
    return null;
  }

  const lang = language ?? title?.split(".").pop() ?? "tsx";
  const highlighted = await highlightCode(code, lang);

  return (
    <div
      data-slot="component-source"
      className={cn(
        "shiki-code group relative overflow-hidden rounded-xl bg-code",
        className,
      )}
    >
      {title ? (
        <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs text-muted-foreground">
          <span className="font-mono">{title}</span>
          <CopyButton value={code} size="icon-sm" />
        </div>
      ) : (
        <CopyButton
          value={code}
          size="icon-sm"
          className="absolute top-2.5 right-2.5 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        />
      )}
      <div
        className="max-h-[420px] overflow-auto"
        // Safe: output is generated build-time/server-side by Shiki from local source strings.
        dangerouslySetInnerHTML={{ __html: highlighted }}
      />
    </div>
  );
}
