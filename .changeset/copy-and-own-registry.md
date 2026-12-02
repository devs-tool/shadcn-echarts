---
"@devstool/shadcn-echarts": minor
---

Make shadcn registry items fully copy-and-own with zero dependency on `@devstool/shadcn-echarts`. Added a standalone base `chart` registry item (`Chart`, `ChartProvider`, themes, presets, and `useEChartsTheme`), updated all 36 chart items to depend on `devs-tool/shadcn-echarts/chart` with full component source code, and enabled direct GitHub registry installs via `npx shadcn@latest add devs-tool/shadcn-echarts/<item>`.
