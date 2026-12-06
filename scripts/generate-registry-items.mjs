#!/usr/bin/env node

/**
 * Generate standalone, copy-and-own shadcn registry items from `src/`
 * and write the root `registry.json` index.
 *
 * Keeps `src/` as the single source of truth so registry items never drift
 * and never require installing `@devstool/shadcn-echarts` as an npm dependency.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const srcDir = join(rootDir, 'src')
const registryBase = 'registry/default'
const registryBaseAbs = join(rootDir, registryBase)

const BASE_CHART_DEPENDENCY = 'devs-tool/shadcn-echarts/chart'

const CHARTS_2D = [
  { name: 'area-chart', title: 'Area Chart' },
  { name: 'bar-chart', title: 'Bar Chart' },
  { name: 'boxplot-chart', title: 'Boxplot Chart' },
  { name: 'calendar-chart', title: 'Calendar Chart' },
  { name: 'candlestick-chart', title: 'Candlestick Chart' },
  { name: 'chord-chart', title: 'Chord Chart' },
  { name: 'custom-chart', title: 'Custom Chart' },
  { name: 'funnel-chart', title: 'Funnel Chart' },
  { name: 'gauge-chart', title: 'Gauge Chart' },
  { name: 'geo-chart', title: 'Geo Chart' },
  { name: 'graph-chart', title: 'Graph Chart' },
  { name: 'heatmap-chart', title: 'Heatmap Chart' },
  { name: 'line-chart', title: 'Line Chart' },
  { name: 'lines-chart', title: 'Lines Chart' },
  { name: 'map-chart', title: 'Map Chart' },
  { name: 'matrix-chart', title: 'Matrix Chart' },
  { name: 'parallel-chart', title: 'Parallel Chart' },
  { name: 'pictorial-bar-chart', title: 'Pictorial Bar Chart' },
  { name: 'pie-chart', title: 'Pie Chart' },
  { name: 'radar-chart', title: 'Radar Chart' },
  { name: 'sankey-chart', title: 'Sankey Chart' },
  { name: 'scatter-chart', title: 'Scatter Chart' },
  { name: 'sunburst-chart', title: 'Sunburst Chart' },
  { name: 'theme-river-chart', title: 'Theme River Chart' },
  { name: 'tree-chart', title: 'Tree Chart' },
  { name: 'treemap-chart', title: 'Treemap Chart' },
]

const CHARTS_3D = [
  { name: 'bar-3d-chart', title: 'Bar 3D Chart' },
  { name: 'globe-3d-chart', title: 'Globe 3D Chart' },
  { name: 'graph-gl-chart', title: 'Graph GL Chart' },
  { name: 'line-3d-chart', title: 'Line 3D Chart' },
  { name: 'lines-3d-chart', title: 'Lines 3D Chart' },
  { name: 'lines-gl-chart', title: 'Lines GL Chart' },
  { name: 'map-3d-chart', title: 'Map 3D Chart' },
  { name: 'scatter-3d-chart', title: 'Scatter 3D Chart' },
  { name: 'scatter-gl-chart', title: 'Scatter GL Chart' },
  { name: 'surface-3d-chart', title: 'Surface 3D Chart' },
]

const BASE_FILES = [
  {
    src: 'components/chart.tsx',
    reg: 'chart/chart.tsx',
    type: 'registry:component',
    target: '@components/charts/chart.tsx',
    transform: (content) =>
      content
        .replaceAll("from '../core/chart'", "from '@/lib/shadcn-echarts/core/echarts-core'")
        .replaceAll("from '../core/types'", "from '@/lib/shadcn-echarts/core/types'")
        .replaceAll("from '../themes/types'", "from '@/lib/shadcn-echarts/themes/types'")
        .replaceAll("from '../themes/registry'", "from '@/lib/shadcn-echarts/themes/registry'")
        .replaceAll("from '../presets/minimal'", "from '@/lib/shadcn-echarts/presets/minimal'"),
  },
  {
    src: 'components/chart-provider.tsx',
    reg: 'chart/chart-provider.tsx',
    type: 'registry:component',
    target: '@components/charts/chart-provider.tsx',
  },
  {
    src: 'components/gl-chart.tsx',
    reg: 'chart/gl-chart.tsx',
    type: 'registry:component',
    target: '@components/charts/gl-chart.tsx',
    transform: (content) =>
      content.replaceAll("from './chart'", "from '@/components/charts/chart'"),
  },
  {
    src: 'types/echarts-gl.d.ts',
    reg: 'chart/lib/types/echarts-gl.d.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/types/echarts-gl.d.ts',
  },
  {
    src: 'core/chart.ts',
    reg: 'chart/lib/core/echarts-core.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/core/echarts-core.ts',
  },
  {
    src: 'core/types.ts',
    reg: 'chart/lib/core/types.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/core/types.ts',
  },
  {
    src: 'core/ssr.ts',
    reg: 'chart/lib/core/ssr.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/core/ssr.ts',
  },
  {
    src: 'themes/types.ts',
    reg: 'chart/lib/themes/types.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/types.ts',
  },
  {
    src: 'themes/resolveColor.ts',
    reg: 'chart/lib/themes/resolveColor.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/resolveColor.ts',
  },
  {
    src: 'themes/resolveOptionColorTokens.ts',
    reg: 'chart/lib/themes/resolveOptionColorTokens.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/resolveOptionColorTokens.ts',
  },
  {
    src: 'themes/builder.ts',
    reg: 'chart/lib/themes/builder.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/builder.ts',
  },
  {
    src: 'themes/registry.ts',
    reg: 'chart/lib/themes/registry.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/registry.ts',
  },
  {
    src: 'themes/index.ts',
    reg: 'chart/lib/themes/index.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/themes/index.ts',
  },
  {
    src: 'presets/minimal.ts',
    reg: 'chart/lib/presets/minimal.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/presets/minimal.ts',
  },
  {
    src: 'presets/index.ts',
    reg: 'chart/lib/presets/index.ts',
    type: 'registry:lib',
    target: '@lib/shadcn-echarts/presets/index.ts',
  },
  {
    src: 'hooks/use-echarts-theme.ts',
    reg: 'chart/hooks/use-echarts-theme.ts',
    type: 'registry:hook',
    target: '@hooks/use-echarts-theme.ts',
    transform: (content) =>
      content
        .replaceAll("from '../themes/registry'", "from '@/lib/shadcn-echarts/themes/registry'")
        .replaceAll("from '../themes/types'", "from '@/lib/shadcn-echarts/themes/types'"),
  },
]

function writeFileEnsureDir(filePath, content) {
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, content, 'utf8')
}

function toExportNames(chartName) {
  const baseName = chartName
    .split('-')
    .map((word) => {
      if (word === '3d') return '3D'
      if (word === 'gl') return 'GL'
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join('')

  return {
    exportName: baseName,
    componentName: `${baseName}Component`,
  }
}

function generateGeoChartSource() {
  return `/**
 * Geo Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { MapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GeoComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { GeoChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      MapChart,
      TitleComponent,
      TooltipComponent,
      LegendComponent,
      GeoComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
      SVGRenderer,
    ])
    registered = true
  }
}

export interface GeoChartProps extends Omit<ChartProps, 'option'> {
  option: GeoChartOption
}

export function GeoChartComponent(props: GeoChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { GeoChartComponent as GeoChart }
`
}

function transformChartComponentSource(chartName, rawSource) {
  const { exportName, componentName } = toExportNames(chartName)
  const transformed = rawSource
    .replaceAll("from '../../chart'", "from '@/components/charts/chart'")
    .replaceAll("from '../../gl-chart'", "from '@/components/charts/gl-chart'")
    .replaceAll("from '../../../core/types'", "from '@/lib/shadcn-echarts/core/types'")
    .trimEnd()

  return `${transformed}\n\nexport { ${componentName} as ${exportName} }\n`
}

// Start from a clean registry/default directory to avoid stale files
rmSync(registryBaseAbs, { recursive: true, force: true })
mkdirSync(registryBaseAbs, { recursive: true })

const registryItems = []

// 1. Base `chart` foundation item
const baseChartFiles = []
for (const entry of BASE_FILES) {
  const raw = readFileSync(join(srcDir, entry.src), 'utf8')
  const content = entry.transform ? entry.transform(raw) : raw
  writeFileEnsureDir(join(registryBaseAbs, entry.reg), content)
  baseChartFiles.push({
    path: `${registryBase}/${entry.reg}`,
    type: entry.type,
    target: entry.target,
  })
}

const baseChartItem = {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name: 'chart',
  type: 'registry:block',
  title: 'Chart',
  description:
    'Base Apache ECharts Chart component, ChartProvider, shadcn/ui theme sync, minimal preset, and useEChartsTheme hook.',
  dependencies: ['echarts@^6.0.0', 'culori@^4.0.2'],
  devDependencies: ['@types/culori@^4.0.1'],
  files: baseChartFiles,
}

writeFileEnsureDir(
  join(registryBaseAbs, 'chart', 'chart.json'),
  `${JSON.stringify(baseChartItem, null, 2)}\n`,
)

const { $schema: _baseSchema, ...baseChartIndexItem } = baseChartItem
registryItems.push(baseChartIndexItem)

// 2. All 36 chart components (26 2D + 10 3D/WebGL)
const allChartSpecs = [
  ...CHARTS_2D.map((chart) => ({ ...chart, category: '2d' })),
  ...CHARTS_3D.map((chart) => ({ ...chart, category: '3d' })),
].sort((a, b) => a.name.localeCompare(b.name))

for (const chart of allChartSpecs) {
  const tsxContent =
    chart.name === 'geo-chart'
      ? generateGeoChartSource()
      : transformChartComponentSource(
          chart.name,
          readFileSync(join(srcDir, 'components', 'charts', chart.category, `${chart.name}.tsx`), 'utf8'),
        )

  const tsxRelPath = `${registryBase}/${chart.name}/${chart.name}.tsx`
  writeFileEnsureDir(join(rootDir, tsxRelPath), tsxContent)

  const dependencies =
    chart.category === '3d' ? ['echarts@^6.0.0', 'echarts-gl@^2.1.0'] : ['echarts@^6.0.0']

  const description =
    chart.category === '3d'
      ? `${chart.title} component built with Apache ECharts and echarts-gl, styled to match shadcn/ui's design language with automatic dark/light mode support.`
      : `${chart.title} component built with Apache ECharts, styled to match shadcn/ui's design language with automatic dark/light mode support.`

  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: chart.name,
    type: 'registry:component',
    title: chart.title,
    description,
    dependencies,
    registryDependencies: [BASE_CHART_DEPENDENCY],
    files: [
      {
        path: tsxRelPath,
        type: 'registry:component',
        target: `@components/charts/${chart.name}.tsx`,
      },
    ],
  }

  writeFileEnsureDir(
    join(registryBaseAbs, chart.name, `${chart.name}.json`),
    `${JSON.stringify(item, null, 2)}\n`,
  )

  const { $schema: _itemSchema, ...indexItem } = item
  registryItems.push(indexItem)
}

// 3. Root registry.json (works directly as a GitHub registry and for `shadcn build`)
const rootRegistry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'shadcn-echarts',
  homepage: 'https://github.com/devs-tool/shadcn-echarts',
  items: registryItems,
}

writeFileSync(join(rootDir, 'registry.json'), `${JSON.stringify(rootRegistry, null, 2)}\n`, 'utf8')

console.log(`✅ Generated ${registryItems.length} standalone registry items (1 base + ${allChartSpecs.length} charts) and updated registry.json`)
