# @devstool/shadcn-echarts

## 0.5.0

### Minor Changes

- 2788150: Make shadcn registry items fully copy-and-own with zero dependency on `@devstool/shadcn-echarts`. Added a standalone base `chart` registry item (`Chart`, `ChartProvider`, themes, presets, and `useEChartsTheme`), updated all 36 chart items to depend on `devs-tool/shadcn-echarts/chart` with full component source code, and enabled direct GitHub registry installs via `npx shadcn@latest add devs-tool/shadcn-echarts/<item>`.
- 08af558: Make `@devstool/shadcn-echarts` genuinely tree-shakeable:
  - Emit unbundled ESM and CJS modules (`unbundle: true`) so `"use client"` directives are preserved on client components and server utilities (`renderToSVGString`) stay server-safe.
  - Convert top-level `echarts.use(...)` calls in `src/core/chart.ts` and all 36 chart components into lazy init/render-time helpers so `"sideEffects": false` is accurate.
  - Trim specialized coordinate systems (`GeoComponent`, `CalendarComponent`, `ParallelComponent`, `MatrixComponent`, `RadarComponent`, etc.) out of the shared base core so importing a single chart (e.g. `BarChart`) no longer pulls in unused chart types or coordinate systems.
  - Note for SSR (`renderToSVGString` / `renderToSVGStringWithTheme`): because chart modules no longer run top-level side-effect registrations on import, register the ECharts series and components your server option uses via `echarts.use([...])` before calling the SSR helpers (`SVGRenderer` is still registered automatically).

### Patch Changes

- 80d7112: Fix ESM and CommonJS declaration resolution under `moduleResolution: "node16"` and `"nodenext"` by emitting explicit file extensions in `.d.ts`/`.d.cts` files and nesting conditional `types` entries under `import` and `require` in `package.json` `exports`.
- b5794da: Memoize `ChartProvider` context value to avoid unnecessary re-renders across nested chart consumers.

## 0.4.0

### Minor Changes

- 7cf29ec: Add `ChartProvider` and `useChartDefaults` for global chart configuration.

  Teams can now wrap their app in `<ChartProvider>` to set shared defaults for `preset`, `theme`, `renderer`, `autoResize`, `animateOnMount`, and `animateOnMountDelayMs` — no need to repeat props on every chart instance.

  Also adds axisPointer theme defaults for crosshair label styling and a comprehensive regression test suite covering mount animation, CSS variable resolution, treemap seam defaults, and ECharts 6 grid compatibility.

## 0.3.0

### Minor Changes

- 9253263: Ship first-load chart animation controls and improve default visual parity.

  This release adds `animateOnMount` and `animateOnMountDelayMs`, improves minimal preset behavior for tooltip precedence and ECharts 6 grid containment, expands sunburst/treemap/boxplot defaults for better light-dark contrast, and adds an opt-in `resolveOptionColorTokens()` utility for token-like custom option colors.

## 0.2.0

### Minor Changes

- 84e44ec: Improve shadcn theme resolution and runtime theme application stability, and polish minimal preset defaults across key chart types for cleaner surfaces, tooltip consistency, and better light/dark visual parity.

## 0.1.2

### Patch Changes

- 1885d6c: Update README and registry install examples to use the production domain `shadcn-echarts.devstool.dev` instead of the previous `vercel.app` URLs.

## 0.1.1

### Patch Changes

- c7a4cb5: Prepare the first public npm release under the `@devstool` scope with registry-driven installation, release automation, and docs-site distribution updates.
