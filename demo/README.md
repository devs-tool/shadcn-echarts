# shadcn-echarts Demo Workbench

Local Vite + React + Tailwind v4 workbench used to preview all 2D ECharts examples rendered through `@devstool/shadcn-echarts` and run Playwright visual regression checks in light and dark mode.

## Commands

Run from the repository root:

```bash
# Start local dev server
pnpm -C demo dev

# Type-check and build production bundle
pnpm -C demo build

# Verify 1:1 parity with docs/echarts/examples
pnpm verify:demo-parity

# Run Playwright visual tests (requires Playwright Chromium installed)
pnpm -C demo test:visual
pnpm -C demo test:visual:update
```
