---
"@devstool/shadcn-echarts": minor
---

Make `@devstool/shadcn-echarts` genuinely tree-shakeable:
- Emit unbundled ESM and CJS modules (`unbundle: true`) so `"use client"` directives are preserved on client components and server utilities (`renderToSVGString`) stay server-safe.
- Convert top-level `echarts.use(...)` calls in `src/core/chart.ts` and all 36 chart components into lazy init/render-time helpers so `"sideEffects": false` is accurate.
- Trim specialized coordinate systems (`GeoComponent`, `CalendarComponent`, `ParallelComponent`, `MatrixComponent`, `RadarComponent`, etc.) out of the shared base core so importing a single chart (e.g. `BarChart`) no longer pulls in unused chart types or coordinate systems.
- Note for SSR (`renderToSVGString` / `renderToSVGStringWithTheme`): because chart modules no longer run top-level side-effect registrations on import, register the ECharts series and components your server option uses via `echarts.use([...])` before calling the SSR helpers (`SVGRenderer` is still registered automatically).
