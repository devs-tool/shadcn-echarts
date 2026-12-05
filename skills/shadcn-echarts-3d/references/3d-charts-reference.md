# All 10 3D & WebGL Charts Reference

## Cartesian 3D Series (`grid3D` + `xAxis3D` + `yAxis3D` + `zAxis3D`)

All Cartesian 3D charts require `grid3D`, `xAxis3D`, `yAxis3D`, and `zAxis3D` alongside `series`.

### 1. `bar-3d-chart` (`Bar3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/bar-3d-chart`
- **Data:** `[x, y, z]` triples + optional `visualMap: { show: false, min, max, inRange: { color: [...] } }`.
- **Series:** `{ type: "bar3D", shading: "lambert" as const, data }`

### 2. `line-3d-chart` (`Line3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/line-3d-chart`
- **Data:** Continuous parametric `[x, y, z]` points along `value` axes.
- **Series:** `{ type: "line3D", lineStyle: { width: 3, color: "var(--chart-1)" }, data }`

### 3. `scatter-3d-chart` (`Scatter3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/scatter-3d-chart`
- **Works in both `grid3D` and `globe` (`coordinateSystem: "globe"`).**
- **Series:** `{ type: "scatter3D", symbolSize: 8, itemStyle: { opacity: 0.85 }, data }`

### 4. `surface-3d-chart` (`Surface3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/surface-3d-chart`
- **Data:** Parametric equation `{ equation: { x, y, z } }` or gridded point matrix.
- **Series:** `{ type: "surface", wireframe: { show: true }, equation: { u: ..., v: ..., x, y, z } }`

## Spatial & Trajectory 3D (`globe` / `geo3D` / `map3D`)

### 5. `globe-3d-chart` (`Globe3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/globe-3d-chart`
- **Coordinates:** Top-level `globe: { globeRadius: 100, globeOuterRadius: 104, baseTexture, viewControl: { autoRotate: true, distance: 185 } }`
- **Series:** Overlay `scatter3D` markers (`[lon, lat, val]`) or `lines3D` flights (`coordinateSystem: "globe"`).

### 6. `lines-3d-chart` (`Lines3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/lines-3d-chart`
- **Coordinates:** `globe` or `geo3D`.
- **Series:** `{ type: "lines3D", coordinateSystem: "globe" as const, effect: { show: true, trailWidth: 2 }, data: [[[lon1, lat1], [lon2, lat2]]] }`

### 7. `map-3d-chart` (`Map3DChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/map-3d-chart`
- **Requirement:** Register GeoJSON via `echarts.registerMap("USA", usaGeoJson as never, ...)` on client first.
- **Series:** `{ type: "map3D", map: "USA", viewControl: { distance: 110, alpha: 48 }, data: [{ name: "California", value: 98 }] }`

## High-Density 2D WebGL (`scatterGL`, `linesGL`, `graphGL`)

### 8. `scatter-gl-chart` (`ScatterGLChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/scatter-gl-chart`
- **Use for:** 10k–1M+ 2D points without DOM/Canvas frame drops.
- **Series:** `{ type: "scatterGL", symbolSize: 3, itemStyle: { color: "var(--chart-1)", opacity: 0.55 }, data }`

### 9. `lines-gl-chart` (`LinesGLChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/lines-gl-chart`
- **Coordinates:** `geo` (`registerMap` first) or Cartesian `grid`.
- **Series:** `{ type: "linesGL", coordinateSystem: "geo" as const, lineStyle: { width: 1, opacity: 0.85, curveness: 0.22 }, data: [{ coords }] }`

### 10. `graph-gl-chart` (`GraphGLChart`)
- **Registry:** `npx shadcn@latest add devs-tool/shadcn-echarts/graph-gl-chart`
- **Use for:** Force-directed large service meshes & relationship topologies (`forceAtlas2` GPU layout).
- **Important:** Keep `forceAtlas2.jitterTolerence` restrained (`0.1`–`0.4`, never huge values like `10` which cause `calcGlobalSpeed` to square the value and scatter nodes out of camera bounds).
- **Series:** `{ type: "graphGL", zoom: 0.9, layout: "forceAtlas2" as const, forceAtlas2: { steps: 1, jitterTolerence: 0.4, gravity: 2.5, scaling: 0.5 }, nodes, edges }`
