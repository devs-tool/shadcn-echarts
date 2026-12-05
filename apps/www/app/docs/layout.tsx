import type { ReactNode } from "react";

import { DocsSidebar } from "@/components/docs-sidebar";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-wrapper flex flex-1 items-start gap-8 lg:gap-10">
      <DocsSidebar />
      <div className="min-w-0 flex-1 py-8 lg:py-10">{children}</div>
    </div>
  );
}
