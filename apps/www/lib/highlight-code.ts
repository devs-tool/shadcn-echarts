import { createHash } from "node:crypto";

import type { ShikiTransformer } from "shiki";
import { codeToHtml } from "shiki";

import {
  shikiMonochromeDark,
  shikiMonochromeLight,
} from "@/lib/shiki-monochrome-theme";

const highlightCache = new Map<string, string>();

export const mdxCodeTransformers: ShikiTransformer[] = [
  {
    code(node) {
      if (node.tagName === "code") {
        const raw = this.source;
        node.properties.__raw__ = raw;

        if (raw.startsWith("npm install")) {
          node.properties.__npm__ = raw;
          node.properties.__yarn__ = raw.replace("npm install", "yarn add");
          node.properties.__pnpm__ = raw.replace("npm install", "pnpm add");
          node.properties.__bun__ = raw.replace("npm install", "bun add");
        } else if (raw.startsWith("npx create-")) {
          node.properties.__npm__ = raw;
          node.properties.__yarn__ = raw.replace("npx create-", "yarn create ");
          node.properties.__pnpm__ = raw.replace("npx create-", "pnpm create ");
          node.properties.__bun__ = raw.replace("npx", "bunx --bun");
        } else if (raw.startsWith("npm create")) {
          node.properties.__npm__ = raw;
          node.properties.__yarn__ = raw.replace("npm create", "yarn create");
          node.properties.__pnpm__ = raw.replace("npm create", "pnpm create");
          node.properties.__bun__ = raw.replace("npm create", "bun create");
        } else if (raw.startsWith("npx")) {
          node.properties.__npm__ = raw;
          node.properties.__yarn__ = raw.replace("npx", "yarn dlx");
          node.properties.__pnpm__ = raw.replace("npx", "pnpm dlx");
          node.properties.__bun__ = raw.replace("npx", "bunx --bun");
        } else if (raw.startsWith("npm run")) {
          node.properties.__npm__ = raw;
          node.properties.__yarn__ = raw.replace("npm run", "yarn");
          node.properties.__pnpm__ = raw.replace("npm run", "pnpm");
          node.properties.__bun__ = raw.replace("npm run", "bun");
        }
      }
    },
  },
];

export async function highlightCode(code: string, language = "tsx"): Promise<string> {
  const trimmed = code.trimEnd();
  const cacheKey = createHash("sha256")
    .update(`${language}:${trimmed}`)
    .digest("hex");

  const cached = highlightCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const html = await codeToHtml(trimmed, {
    lang: language,
    themes: {
      dark: shikiMonochromeDark,
      light: shikiMonochromeLight,
    },
    defaultColor: false,
    transformers: [
      {
        code(node) {
          node.properties["data-line-numbers"] = "";
        },
        line(node) {
          node.properties["data-line"] = "";
        },
        pre(node) {
          node.properties.class =
            "no-scrollbar min-w-0 overflow-x-auto px-4 py-4 text-[13px] leading-relaxed outline-none !bg-transparent";
        },
      },
    ],
  });

  if (highlightCache.size >= 500) {
    highlightCache.clear();
  }
  highlightCache.set(cacheKey, html);

  return html;
}
