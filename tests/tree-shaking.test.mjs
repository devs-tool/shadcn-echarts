import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const require = createRequire(import.meta.url)
const dirSymlinkType = process.platform === 'win32' ? 'junction' : 'dir'

// Resolve rolldown installed via tsdown (workspace devDependency)
const tsdownPkgPath = require.resolve('tsdown/package.json')
const tsdownRequire = createRequire(tsdownPkgPath)
const rolldownEntry = tsdownRequire.resolve('rolldown')
const { rolldown } = await import(pathToFileURL(rolldownEntry).href)

async function bundleConsumerEntry(code) {
  const workDir = mkdtempSync(join(tmpdir(), 'shadcn-echarts-treeshake-'))
  try {
    const nmDir = join(workDir, 'node_modules')
    mkdirSync(join(nmDir, '@devstool'), { recursive: true })
    symlinkSync(rootDir, join(nmDir, '@devstool', 'shadcn-echarts'), dirSymlinkType)

    const entryPath = join(workDir, 'entry.js')
    writeFileSync(entryPath, code, 'utf8')

    const build = await rolldown({
      input: entryPath,
      external: (id) =>
        id === 'react' ||
        id.startsWith('react/') ||
        id === 'react-dom' ||
        id.startsWith('react-dom/') ||
        id === 'echarts' ||
        id.startsWith('echarts/') ||
        id === 'echarts-gl' ||
        id.startsWith('echarts-gl/') ||
        id === 'culori' ||
        id.startsWith('culori/'),
    })

    const { output } = await build.generate({ format: 'esm' })
    await build.close()
    return output.map((chunk) => ('code' in chunk ? chunk.code : '')).join('\n')
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

test('unbundled dist preserves use client on client components and omits it on SSR utilities', () => {
  const barChart = readFileSync(join(rootDir, 'dist/components/charts/2d/bar-chart.js'), 'utf8')
  const baseChart = readFileSync(join(rootDir, 'dist/components/chart.js'), 'utf8')
  const glChart = readFileSync(join(rootDir, 'dist/components/gl-chart.js'), 'utf8')
  const bar3dChart = readFileSync(join(rootDir, 'dist/components/charts/3d/bar-3d-chart.js'), 'utf8')
  const linesGlChart = readFileSync(join(rootDir, 'dist/components/charts/3d/lines-gl-chart.js'), 'utf8')
  const provider = readFileSync(join(rootDir, 'dist/components/chart-provider.js'), 'utf8')
  const ssr = readFileSync(join(rootDir, 'dist/core/ssr.js'), 'utf8')
  const barrel = readFileSync(join(rootDir, 'dist/index.js'), 'utf8')

  assert.match(barChart, /^['"]use client['"];?/)
  assert.match(baseChart, /^['"]use client['"];?/)
  assert.match(glChart, /^['"]use client['"];?/)
  assert.match(bar3dChart, /^['"]use client['"];?/)
  assert.match(linesGlChart, /^['"]use client['"];?/)
  assert.match(provider, /^['"]use client['"];?/)
  assert.doesNotMatch(ssr, /['"]use client['"]/)
  assert.doesNotMatch(barrel, /echarts\.use/)
})

test('importing only BarChart from root barrel tree-shakes all unused charts and coordinate systems', async () => {
  const bundled = await bundleConsumerEntry(
    'export { BarChart } from "@devstool/shadcn-echarts";\n',
  )

  assert.match(bundled, /BarChart/)
  assert.match(bundled, /BarChartComponent/)

  const forbidden = [
    'PieChart',
    'RadarChart',
    'SankeyChart',
    'GraphChart',
    'TreemapChart',
    'CandlestickChart',
    'BoxplotChart',
    'SunburstChart',
    'GaugeChart',
    'FunnelChart',
    'ThemeRiverChart',
    'GeoComponent',
    'CalendarComponent',
    'ParallelComponent',
    'MatrixComponent',
    'GLChart',
    'createGLChartRegistrar',
    'echarts-gl',
    'Bar3DChartComponent',
    'Globe3DChartComponent',
    'GraphGLChartComponent',
    'LinesGLChartComponent',
    'Map3DChartComponent',
    'Surface3DChartComponent',
  ]

  for (const symbol of forbidden) {
    assert.ok(
      !bundled.includes(symbol),
      `Expected unused symbol "${symbol}" to be tree-shaken out of BarChart-only bundle`,
    )
  }
})

test('importing only renderToSVGString tree-shakes client Chart components and CanvasRenderer', async () => {
  const bundled = await bundleConsumerEntry(
    'export { renderToSVGString } from "@devstool/shadcn-echarts";\n',
  )

  assert.match(bundled, /renderToSVGString/)
  assert.match(bundled, /SVGRenderer/)

  for (const symbol of ['BarChartComponent', 'LineChartComponent', 'CanvasRenderer', 'ChartProvider', 'applyMinimalPreset']) {
    assert.ok(
      !bundled.includes(symbol),
      `Expected "${symbol}" to be tree-shaken out of SSR-only bundle`,
    )
  }
})

test('importing only resolveColor from /themes tree-shakes echarts/core and chart modules', async () => {
  const bundled = await bundleConsumerEntry(
    'export { resolveColor } from "@devstool/shadcn-echarts/themes";\n',
  )

  assert.match(bundled, /resolveColor/)
  assert.ok(!bundled.includes('echarts/core'), 'Expected echarts/core to be tree-shaken out of resolveColor-only bundle')
  assert.ok(!bundled.includes('BarChartComponent'), 'Expected chart components to be tree-shaken out')
})
