import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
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

function resolveEsbuildEntry() {
  // Resolve esbuild via tsdown -> tsx (root devDependency) or apps/www -> fumadocs-mdx
  try {
    const tsxPkg = tsdownRequire.resolve('tsx/package.json')
    return createRequire(tsxPkg).resolve('esbuild')
  } catch {
    // Fallback to workspace packages
  }

  const candidates = [
    join(rootDir, 'apps', 'www', 'package.json'),
    join(rootDir, 'package.json'),
  ]
  for (const pkgJsonPath of candidates) {
    try {
      const wsRequire = createRequire(pkgJsonPath)
      try {
        return wsRequire.resolve('esbuild')
      } catch {
        const fumadocsPkg = wsRequire.resolve('fumadocs-mdx/package.json')
        return createRequire(fumadocsPkg).resolve('esbuild')
      }
    } catch {
      // Try next workspace package
    }
  }
  throw new Error('Could not resolve esbuild from workspace dependencies')
}

const esbuild = await import(pathToFileURL(resolveEsbuildEntry()).href)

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

test('2D-only esbuild bundle succeeds when echarts-gl is absent and not externalized', async () => {
  const workDir = mkdtempSync(join(tmpdir(), 'shadcn-echarts-esbuild-'))
  try {
    const nmDir = join(workDir, 'node_modules')
    const pkgDir = join(nmDir, '@devstool', 'shadcn-echarts')
    mkdirSync(pkgDir, { recursive: true })
    cpSync(join(rootDir, 'dist'), join(pkgDir, 'dist'), { recursive: true })
    copyFileSync(join(rootDir, 'package.json'), join(pkgDir, 'package.json'))

    // Intentionally omit echarts-gl so it is absent/unresolvable
    for (const dep of ['echarts', 'react', 'react-dom', 'culori']) {
      symlinkSync(
        realpathSync(join(rootDir, 'node_modules', dep)),
        join(nmDir, dep),
        dirSymlinkType,
      )
    }

    const entryPath = join(workDir, 'entry.js')
    writeFileSync(entryPath, 'export { BarChart } from "@devstool/shadcn-echarts";\n', 'utf8')

    const esmResult = await esbuild.build({
      entryPoints: [entryPath],
      bundle: true,
      format: 'esm',
      write: false,
      outdir: join(workDir, 'out-esm'),
      // Deliberately do NOT externalize echarts-gl
      external: ['react', 'react/*', 'react-dom', 'react-dom/*', 'echarts', 'echarts/*', 'culori', 'culori/*'],
    })

    assert.deepEqual(esmResult.errors, [])
    assert.deepEqual(esmResult.warnings, [])
    const bundled = esmResult.outputFiles.map((file) => file.text).join('\n')
    assert.match(bundled, /BarChartComponent/)
    assert.ok(!bundled.includes('echarts-gl'), 'Expected echarts-gl to be absent from 2D esbuild bundle')
    assert.ok(!bundled.includes('Bar3DChartComponent'), 'Expected Bar3DChartComponent to be tree-shaken')

    // Also verify zero-externals bundling succeeds without echarts-gl
    const fullResult = await esbuild.build({
      entryPoints: [entryPath],
      bundle: true,
      format: 'esm',
      write: false,
      outdir: join(workDir, 'out-full'),
    })
    assert.deepEqual(fullResult.errors, [])
    assert.deepEqual(fullResult.warnings, [])
    const fullBundled = fullResult.outputFiles.map((file) => file.text).join('\n')
    assert.ok(!fullBundled.includes('echarts-gl'), 'Expected echarts-gl to be tree-shaken without externals')

    const cjsEntryPath = join(workDir, 'entry.cjs')
    writeFileSync(
      cjsEntryPath,
      'const { BarChart } = require("@devstool/shadcn-echarts"); module.exports = { BarChart };\n',
      'utf8',
    )
    const cjsResult = await esbuild.build({
      entryPoints: [cjsEntryPath],
      bundle: true,
      format: 'esm',
      write: false,
      outdir: join(workDir, 'out-cjs'),
      external: ['react', 'react/*', 'react-dom', 'react-dom/*', 'echarts', 'echarts/*', 'culori', 'culori/*'],
    })
    assert.deepEqual(cjsResult.errors, [])
    assert.deepEqual(cjsResult.warnings, [])
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
})
