---
"@devstool/shadcn-echarts": patch
---

Fix ESM and CommonJS declaration resolution under `moduleResolution: "node16"` and `"nodenext"` by emitting explicit file extensions in `.d.ts`/`.d.cts` files and nesting conditional `types` entries under `import` and `require` in `package.json` `exports`.
