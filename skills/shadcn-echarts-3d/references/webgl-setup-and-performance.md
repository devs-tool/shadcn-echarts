# WebGL Setup, Lifecycle & Performance

## How Async Client Registration Works (`GLChart`)

Unlike 2D charts (which import statically from `echarts/charts`), every 3D and GL component uses `createGLChartRegistrar(loader)` and `<GLChart>` cleanly:

- Only imports `'echarts-gl/charts'` and `'echarts-gl/components'` on the client (`typeof window !== 'undefined'`), guaranteeing SSR safety in Next.js App Router and zero `echarts-gl` weight in 2D-only bundles.
- Applies upstream `echarts-gl@2.1.0` reliability patches automatically:
  - **`LinesGLChart`:** Imports missing `'echarts-gl/lib/util/shader/lines3D.glsl'`, enables thick mesh lines when `lineStyle.width > 1`, and marks `geometry.dynamic = true` + `geometry.dirty()` so dark ↔ light CSS theme toggles re-upload vertex colors immediately.
  - **`Map3DChart` & `GraphGLChart`:** Guards `dispose()` and `remove()` against React 19 `StrictMode` unmount calls before first render, and centers `GraphGLView._updateCamera` proportionally to container aspect ratio.

## Lighting, Materials & 3D Camera Framing

- **Prevent `X` / `Y` / `Z` label overlap in `grid3D`:** ECharts 3D defaults `xAxis3D.name` = `'X'`, `yAxis3D.name` = `'Y'`, `zAxis3D.name` = `'Z'`, which often overlaps middle category ticks. Set `name: ""` when axis ticks are self-explanatory, or adjust `nameGap`.
- **Keep 3D isometric scenes comfortably framed:** Start with `grid3D: { boxWidth: 185, boxDepth: 95, boxHeight: 58, viewControl: { distance: 225, alpha: 24, beta: 38 } }` for wide `600x300` containers so front-corner labels (`Mon..Sun`) do not clip at the bottom edge.
- **Lambert shading in dark & light themes:** Combine directional main light (`main: { intensity: 1.15, shadow: true }`) with balanced ambient fill (`ambient: { intensity: 0.45 }`) so monochrome faces show clear 3D facet separation in both black and white themes.

## Procedural Textures on `Globe3DChart`

```tsx
function createMonochromeGlobeDataUrl(mode: "light" | "dark"): string | undefined {
  if (typeof document === "undefined") return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;

  ctx.fillStyle = mode === "dark" ? "#171717" : "#f4f4f4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Draw graticule / continents on ctx...
  return canvas.toDataURL("image/png"); // ALWAYS pass data URL (never raw canvas)
}
```

Wait for `useEChartsTheme().mode` in `React.useMemo`, regenerate the data URL when `mode` switches, and pair with `globeOuterRadius: 104` when rendering `scatter3D` pins on `coordinateSystem: "globe"`.

## Theme Reactivity Notes

- `buildEChartsTheme` populates full 3D/GL theme keys: `categoryAxis3D`, `valueAxis3D`, `logAxis3D`, `timeAxis3D`, `grid3D`, `geo3D`, `map3D`, `globe`, `bar3D`, `scatter3D`, `line3D`, `lines3D`, `surface`, `scatterGL`, `linesGL`, and `graphGL`.
- `applyMinimalPreset` sets `tooltip.trigger = "item"` automatically when options contain only `scatterGL`, `linesGL`, or `graphGL` series.
