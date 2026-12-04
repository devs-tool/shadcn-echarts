import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { DEMO_SOURCES } from "@/components/charts/demo-sources";

function getRegistryDir(): string {
  const cwd = process.cwd();
  if (existsSync(/*turbopackIgnore: true*/ join(cwd, "registry.json"))) {
    return join(/*turbopackIgnore: true*/ cwd, "registry", "default");
  }
  return join(/*turbopackIgnore: true*/ cwd, "..", "..", "registry", "default");
}

export async function getComponentCode(name: string): Promise<string | null> {
  if (name in DEMO_SOURCES) {
    return DEMO_SOURCES[name as keyof typeof DEMO_SOURCES];
  }

  const safeName = name.replace(/[^a-z0-9-]/gi, "");
  if (!safeName) {
    return null;
  }

  const registryFile = join(
    /*turbopackIgnore: true*/ getRegistryDir(),
    safeName,
    `${safeName}.tsx`,
  );

  if (existsSync(/*turbopackIgnore: true*/ registryFile)) {
    return readFile(/*turbopackIgnore: true*/ registryFile, "utf8");
  }

  return null;
}
