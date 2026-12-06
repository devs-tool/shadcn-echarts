# CLI & Standalone Registry Architecture

## Option A — Copy-and-own GitHub Registry (No `@devstool/shadcn-echarts` Dependency)

Install individual charts directly via shadcn CLI:

```bash
# Install directly from GitHub
npx shadcn@latest add devs-tool/shadcn-echarts/area-chart
npx shadcn@latest add devs-tool/shadcn-echarts/bar-chart devs-tool/shadcn-echarts/heatmap-chart

# Preview without writing files
npx shadcn@latest add devs-tool/shadcn-echarts/candlestick-chart --dry-run

# List all 37 items (1 base + 26 2D + 10 3D)
npx shadcn@latest list devs-tool/shadcn-echarts
```

### Hosted `@devstool` Namespace in `components.json`

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "@devstool": "https://shadcn-echarts.devstool.dev/r/{name}.json"
  }
}
```

Then install shorthand names cleanly: `npx shadcn@latest add @devstool/sankey-chart`.

### Exact Generated File Targets

Every registry chart installs its standalone dependency `devs-tool/shadcn-echarts/chart` plus the component file:

| Destination Path | Contents |
| --- | --- |
| `@components/charts/chart.tsx` | Base `Chart` component, `ResizeObserver`, mount animation seeding, minimal preset, theme sync |
| `@components/charts/chart-provider.tsx` | Context defaults (`preset`, `theme`, `renderer`, `autoResize`, `animateOnMount`, `animateOnMountDelayMs`) |
| `@components/charts/gl-chart.tsx` | Client-only async registrar wrapper locking 3D/GL charts to Canvas WebGL |
| `@components/charts/<name>-chart.tsx` | Tree-shaken component importing only its exact `echarts/charts` & `echarts/components` |
| `@hooks/use-echarts-theme.ts` | Reactive `{ theme, mode }` hook tracking dark/light DOM changes |
| `@lib/shadcn-echarts/*` | Core lifecycle (`echarts-core.ts`, `ssr.ts`, `types.ts`), `presets/minimal.ts`, `themes/*`, `types/echarts-gl.d.ts` |

Dependencies installed in consumer `package.json`: `echarts@^6.0.0` and `culori@^4.0.2` for 2D charts (plus `echarts-gl@^2.1.0` only for 3D/GL items). Recharts' `@/components/ui/chart` is never touched.

## Option B — Tree-Shakeable npm Package

```bash
pnpm add @devstool/shadcn-echarts echarts react
```

Unbundled ESM/CJS exports (`"sideEffects": false`) with preserved `"use client"` directives and TypeScript `node16` / `nodenext` / `bundler` module resolution:

- `@devstool/shadcn-echarts` — all 36 chart components (`BarChart`, `AreaChart`, ...), `Chart`, `ChartProvider`, `useChartDefaults`, `applyMinimalPreset`, `renderToSVGString`, `renderToSVGStringWithTheme`, `isSSR`, `initChart`, `disposeChart`, `resizeChart`, `setChartOption`, `getChartOption`, plus all `/themes` and `/hooks` exports
- `@devstool/shadcn-echarts/themes` — `buildEChartsTheme`, `extractShadcnColors`, `getCSSVariable`, `oklchToHex`, `registerShadcnTheme`, `registerShadcnThemes`, `registerThemeFromColors`, `registerTheme`, `getRegisteredTheme`, `switchChartTheme`, `watchThemeChanges`, `getThemeMode`, `getThemeName`, `resolveColor`, `resolveOptionColorTokens`
- `@devstool/shadcn-echarts/hooks` — `useEChartsTheme`
