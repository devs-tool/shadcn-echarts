# shadcn-echarts

36 charts for React. They look like shadcn/ui. They run on Apache ECharts.

See them live first: https://shadcn-echarts.vercel.app/

If you use shadcn/ui and you need more charts, this is for you.
If you use ECharts and you want ready React parts, this is also for you.

- 36 charts: bar, line, area, pie, map, and more
- Light mode and dark mode work on their own
- The charts use your own colors
- You copy the code into your project. You own it.
- It can draw on Canvas, SVG, or WebGL for big data

Try one chart:

pnpm dlx shadcn@latest add devs-tool/shadcn-echarts/bar-chart

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/grid.svg?title=shadcn-echarts&subtitle=Apache+ECharts+components+for+shadcn%2Fui&font=geist&align=center&border=true&mode=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/header/grid.svg?title=shadcn-echarts&subtitle=Apache+ECharts+components+for+shadcn%2Fui&font=geist&align=center&border=true&mode=light" />
    <img alt="shadcn-echarts — Apache ECharts components for shadcn/ui" src="https://shieldcn.dev/header/grid.svg?title=shadcn-echarts&subtitle=Apache+ECharts+components+for+shadcn%2Fui&font=geist&align=center&border=true&mode=dark" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@devstool/shadcn-echarts">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/npm/@devstool/shadcn-echarts.svg?variant=outline&font=geist&logo=npm&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/npm/@devstool/shadcn-echarts.svg?variant=outline&font=geist&logo=npm&mode=light" />
      <img alt="npm version" src="https://shieldcn.dev/npm/@devstool/shadcn-echarts.svg?variant=outline&font=geist&logo=npm&mode=dark" />
    </picture>
  </a>
  <a href="https://github.com/devs-tool/shadcn-echarts/actions/workflows/ci.yml">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="CI status" src="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
  <a href="./registry.json">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/registry-37%20items.svg?variant=outline&font=geist&logo=shadcnui&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/badge/registry-37%20items.svg?variant=outline&font=geist&logo=shadcnui&mode=light" />
      <img alt="shadcn registry items" src="https://shieldcn.dev/badge/registry-37%20items.svg?variant=outline&font=geist&logo=shadcnui&mode=dark" />
    </picture>
  </a>
  <a href="https://echarts.apache.org/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/echarts-v6.svg?variant=outline&font=geist&logo=apacheecharts&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/badge/echarts-v6.svg?variant=outline&font=geist&logo=apacheecharts&mode=light" />
      <img alt="Apache ECharts v6" src="https://shieldcn.dev/badge/echarts-v6.svg?variant=outline&font=geist&logo=apacheecharts&mode=dark" />
    </picture>
  </a>
  <a href="https://github.com/devs-tool/shadcn-echarts/stargazers">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/stars/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/stars/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="GitHub stars" src="https://shieldcn.dev/github/stars/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
  <a href="./LICENSE">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="MIT License" src="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
</p>

Apache ECharts components styled for shadcn/ui — automatic light/dark mode sync, minimal defaults-only presets, and 36 chart types across 2D and 3D/WebGL. Install standalone copy-and-own source via the **shadcn GitHub registry** (zero library dependency) or as a **tree-shakeable npm package**.

Maintained under **[@devs-tool](https://github.com/devs-tool)** by **[@noobships](https://github.com/noobships)**.

## Features

- **Copy-and-own shadcn registry:** Install directly from GitHub with zero `@devstool/shadcn-echarts` dependency. Files install to `@components/charts/*`, `@lib/shadcn-echarts/*`, and `@hooks/use-echarts-theme.ts` so they never collide with shadcn's Recharts `ui/chart.tsx`.
- **Automatic dark/light theme sync:** Reads shadcn CSS tokens (`--chart-1`..`--chart-5`, `--background`, `--foreground`, `--border`, `--popover`, etc., including `oklch` alpha) and tracks `.dark`/`.light`, `data-theme`, `data-mode`, `data-color-scheme`, and `prefers-color-scheme`.
- **Defaults-only minimal preset:** Polished axes, grid spacing, series defaults, and HTML popover tooltips that never overwrite explicit user options (opt out anytime with `preset={false}`).
- **Tree-shakeable npm package:** Unbundled ESM/CJS modules with lazy ECharts registration (`"sideEffects": false`), preserved `"use client"` directives, and full `node16`/`nodenext`/`bundler` TypeScript support.
- **36 chart components:** 26 2D charts out of the box plus 10 3D/WebGL charts with optional `echarts-gl`.

## Installation

### Option 1: shadcn GitHub Registry (copy-and-own, no package lock-in)

Install any chart directly from this repository using the shadcn CLI:

```bash
npx shadcn@latest add devs-tool/shadcn-echarts/bar-chart
```

This automatically pulls the standalone base `chart` block (`Chart`, `ChartProvider`, theme/preset utilities, `useEChartsTheme`) and only installs `echarts` and `culori` (plus `echarts-gl` for 3D/GL charts) — **no dependency on `@devstool/shadcn-echarts`**.

Browse or inspect items before installing:

```bash
# List all 37 registry items (1 base + 36 charts)
npx shadcn@latest list devs-tool/shadcn-echarts

# Preview a registry item without writing files
npx shadcn@latest add devs-tool/shadcn-echarts/bar-chart --dry-run
```

### Option 2: npm package (tree-shakeable library)

If you prefer managing updates via npm:

```bash
pnpm add @devstool/shadcn-echarts echarts react
```

## Quick Usage

```tsx
// If installed via shadcn GitHub registry:
import { BarChart } from "@/components/charts/bar-chart";
// Or if installed via npm:
// import { BarChart } from "@devstool/shadcn-echarts";

export function RevenueChart() {
  return (
    <BarChart
      option={{
        xAxis: { type: "category", data: ["Mon", "Tue", "Wed"] },
        yAxis: { type: "value" },
        series: [{ type: "bar", name: "Revenue", data: [150, 230, 224] }],
      }}
      height={320}
    />
  );
}
```

### Global defaults with `ChartProvider`

Wrap your app or dashboard layout in `ChartProvider` to configure defaults for all nested charts (instance props always win):

```tsx
import { ChartProvider } from "@devstool/shadcn-echarts"; // or "@/components/charts/chart-provider"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ChartProvider renderer="svg" animateOnMount={false} preset>
      {children}
    </ChartProvider>
  );
}
```

Supported defaults: `preset`, `theme`, `renderer`, `autoResize`, `animateOnMount`, and `animateOnMountDelayMs`.

### First-load animation

Charts with explicit series data animate on initial mount by default:

- `animateOnMount` (default `true`)
- `animateOnMountDelayMs` (default `16`)

```tsx
<BarChart option={option} animateOnMount={false} />
```

### Resolving CSS color tokens in custom options

If you pass deeply customized options containing `var(...)`, `oklch(...)`, or `color-mix(...)` color strings, pre-resolve them with `resolveOptionColorTokens`:

```ts
import { resolveOptionColorTokens } from "@devstool/shadcn-echarts/themes";

const safeOption = resolveOptionColorTokens(option);
```

### Server-side SVG rendering (SSR)

`renderToSVGString` and `renderToSVGStringWithTheme` register `SVGRenderer` automatically. Because the package is tree-shakeable and runs no global chart registrations on import, register the ECharts series and components your server option uses first:

```ts
import * as echarts from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent } from "echarts/components";
import { renderToSVGString } from "@devstool/shadcn-echarts";

echarts.use([BarChart, GridComponent]);

const svg = renderToSVGString(
  {
    xAxis: { type: "category", data: ["Mon", "Tue", "Wed"] },
    yAxis: { type: "value" },
    series: [{ type: "bar", data: [150, 230, 224] }],
  },
  { width: 640, height: 320, animation: false },
);
```

## Charts Included (36)

| Category | Count | Registry / Component Names |
| --- | :---: | --- |
| **Base** | 1 | `chart` (`Chart`, `ChartProvider`, themes, presets, `useEChartsTheme`) |
| **2D Charts** | 26 | `area-chart`, `bar-chart`, `boxplot-chart`, `calendar-chart`, `candlestick-chart`, `chord-chart`, `custom-chart`, `funnel-chart`, `gauge-chart`, `geo-chart`, `graph-chart`, `heatmap-chart`, `line-chart`, `lines-chart`, `map-chart`, `matrix-chart`, `parallel-chart`, `pictorial-bar-chart`, `pie-chart`, `radar-chart`, `sankey-chart`, `scatter-chart`, `sunburst-chart`, `theme-river-chart`, `tree-chart`, `treemap-chart` |
| **3D / WebGL** | 10 | `bar-3d-chart`, `globe-3d-chart`, `graph-gl-chart`, `line-3d-chart`, `lines-3d-chart`, `lines-gl-chart`, `map-3d-chart`, `scatter-3d-chart`, `scatter-gl-chart`, `surface-3d-chart` |

### 3D / WebGL setup

2D charts work out of the box with `echarts`. 3D/WebGL charts use `echarts-gl` as an optional peer dependency and lazily register their modules, shaders, and canvas-locked WebGL renderer on the client automatically (no manual `import "echarts-gl"` required, and safe with Next.js SSR):

```bash
pnpm add echarts-gl
```

Or install any 3D chart directly from the registry (`npx shadcn@latest add devs-tool/shadcn-echarts/globe-3d-chart`), which pulls `echarts-gl@^2.1.0` automatically.

## Agent Skills

Install official `skills.sh` skills so AI coding agents know the standalone registry targets, OKLCH CSS token syncing, 26 2D recipes, SSR SVG output, and 10 `echarts-gl` WebGL components:

```bash
npx skills add devs-tool/shadcn-echarts
```

Available skills in [`skills/`](./skills):

- **`shadcn-echarts`** — CLI/registry installation, CSS token theming, all 26 2D charts, `renderToSVGString` SSR rendering, and dashboard block composition.
- **`shadcn-echarts-3d`** — `echarts-gl` WebGL setup, camera & lighting framing, procedural textures, and all 10 3D/GL charts.

See [the `/docs/skills` guide](./apps/www/content/docs/%28root%29/skills.mdx) for details.

## Local Development

### Requirements

- **Node.js:** `22.18+` or `24.11+` (Node 24 LTS recommended for local builds; published package supports Node `20+`)
- **pnpm:** `10+`

### Common Commands

```bash
# Install workspace dependencies
pnpm install

# Build and type-check library
pnpm build
pnpm type-check
pnpm lint

# Run test suites (core behavior, node16/nodenext types, tree-shaking, standalone registry)
pnpm test:core
pnpm test:types
pnpm test:treeshake
pnpm test:registry

# Regenerate, build, and validate shadcn registry assets from src/
pnpm registry:generate
pnpm registry:build
pnpm registry:verify

# Run local docs, showcase, and blocks site
pnpm www:dev
```

## Repository Layout

```txt
src/                 # Single source of truth: components, hooks, themes, presets, SSR
registry/            # Generated copy-and-own shadcn registry items (synced from src/)
registry.json        # Root shadcn GitHub registry index (37 items)
skills/              # Official skills.sh agent skills with progressive references/
skills.sh.json       # skills.sh grouping manifest
tests/               # Core behavior, node16/nodenext types, tree-shaking, registry tests
scripts/             # Registry generation, build, and verification scripts
apps/www/            # Docs, chart showcase, dashboard blocks, and registry web app
docs/                # Design specs (style, presets, theming) and release docs
```

## Links

- **Repository:** [github.com/devs-tool/shadcn-echarts](https://github.com/devs-tool/shadcn-echarts)
- **npm Package:** [@devstool/shadcn-echarts](https://www.npmjs.com/package/@devstool/shadcn-echarts)
- **Demo Repository:** [github.com/devs-tool/shadcn-echarts-demo](https://github.com/devs-tool/shadcn-echarts-demo)
- **Issues & Feature Requests:** [github.com/devs-tool/shadcn-echarts/issues](https://github.com/devs-tool/shadcn-echarts/issues)

## Contributing

Contributions are welcome — see [`CONTRIBUTING.md`](./CONTRIBUTING.md) for the full fork-and-PR workflow, architecture rules, and verification checklist.

## License

MIT License — see [`LICENSE`](./LICENSE).
