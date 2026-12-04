import { ComponentPreviewTabs } from "@/components/component-preview-tabs";
import { ComponentSource } from "@/components/component-source";

export async function ComponentPreview({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <ComponentPreviewTabs
      name={name}
      className={className}
      codeBlock={<ComponentSource name={name} />}
    />
  );
}
