---
name: shadcn-echarts-3d
description: Build and troubleshoot 3D WebGL and GPU-accelerated charts with shadcn-echarts and echarts-gl (Bar3DChart, Line3DChart, Lines3DChart, Scatter3DChart, Surface3DChart, Map3DChart, Globe3DChart, ScatterGLChart, LinesGLChart, GraphGLChart). Use whenever setting up echarts-gl, tuning grid3D/viewControl/lighting/textures, debugging dark/light theme sync or SSR crashes in WebGL charts, or rendering high-density GPU point clouds and networks.
license: MIT
metadata:
  author: devs-tool
  version: "0.4.0"
---

# shadcn-echarts 3D & WebGL

`shadcn-echarts` supports all 10 `echarts-gl` 3D and high-density WebGL charts via optional peer `echarts-gl@^2.1.0`.

## Critical Rules (Verified Against ECharts 6 + `echarts-gl@2.1.0`)

1. **Install `echarts-gl` alongside the chart:**
   - Via registry: `npx shadcn@latest add devs-tool/shadcn-echarts/bar-3d-chart` automatically adds `"echarts-gl": "^2.1.0"` to `package.json`.
   - Via npm: `pnpm add @devstool/shadcn-echarts echarts echarts-gl react`.
2. **NEVER statically import `echarts-gl` at module top level:**
   - `echarts-gl@2.1.0` uses extensionless ESM paths and accesses browser globals (`self`), which crashes Node ESM tests and Next.js SSR.
   - Each 3D/GL component (`Bar3DChart`, `Globe3DChart`, `LinesGLChart`, etc.) handles lazy client-only async registration internally via `createGLChartRegistrar` + `GLChart`. Just mark your wrapper component `'use client'` and render the chart component directly.
3. **Never wrap 3D/GL charts with `<ChartProvider renderer="svg">` expectations:**
   - `GLChart` forces `renderer="canvas"` internally because WebGL layers only attach to HTML5 Canvas contexts.
4. **Mount animations work differently for WebGL (`createMountSeedOption` skips GL series):**
   - `echarts-gl` skips vertex interpolation when `vertexCount` changes, so `Chart` intentionally skips initial zero-data seeding whenever `grid3D`, `globe`, `geo3D`, or any `3D`/`GL` series type is present. Use explicit `option` arrays or GPU layout controls directly.
5. **`Globe3DChart` textures must use URLs or PNG `dataURL` strings:**
   - Never pass a raw `HTMLCanvasElement` into `globe.baseTexture` — `graphicGL.loadTexture` invokes its synchronous callback before `material.set(...)` runs. Always convert procedural canvases via `canvas.toDataURL("image/png")`.
6. **Budget active WebGL contexts:**
   - Browsers cap simultaneous WebGL contexts (~8–16 per tab). One-shot `IntersectionObserver` gating only defers initial mount and does not release contexts once scrolled into view; unmount off-screen 3D/GL cards on viewport exit or cap simultaneously mounted WebGL charts per page (e.g., via tabs or pagination).

## Deep References

- **`echarts-gl` registration, SSR safety, textures, camera framing, lighting, and context budgets:** [references/webgl-setup-and-performance.md](references/webgl-setup-and-performance.md)
- **Complete option templates & axis rules for all 10 3D/GL components:** [references/3d-charts-reference.md](references/3d-charts-reference.md)
