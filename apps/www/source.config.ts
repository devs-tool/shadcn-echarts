import {
  defineConfig,
  defineDocs,
  frontmatterSchema,
  metaSchema,
} from "fumadocs-mdx/config";
import { rehypePrettyCode } from "rehype-pretty-code";

import { mdxCodeTransformers } from "./lib/highlight-code";
import {
  shikiMonochromeDark,
  shikiMonochromeLight,
} from "./lib/shiki-monochrome-theme";

export default defineConfig({
  mdxOptions: {
    rehypePlugins: (plugins) => {
      // Replace default fumadocs shiki plugin with rehype-pretty-code so npm/npx
      // commands get transformed into package-manager tabs and dual-theme CSS vars.
      plugins.shift();
      plugins.push([
        rehypePrettyCode,
        {
          defaultLang: "tsx",
          keepBackground: false,
          theme: {
            dark: shikiMonochromeDark,
            light: shikiMonochromeLight,
          },
          transformers: mdxCodeTransformers,
        },
      ]);

      return plugins;
    },
  },
});

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    postprocess: {
      includeProcessedMarkdown: true,
    },
    schema: frontmatterSchema,
  },
  meta: {
    schema: metaSchema,
  },
});
