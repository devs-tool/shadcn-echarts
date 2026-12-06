import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import {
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
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const builtRegistryDir = join(rootDir, 'apps', 'www', 'public', 'r')
const require = createRequire(import.meta.url)
const tscScript = require.resolve('typescript/bin/tsc')
const dirSymlinkType = process.platform === 'win32' ? 'junction' : 'dir'

const PLACEHOLDER_MAP = [
  ['@components/', 'src/components/'],
  ['@ui/', 'src/components/ui/'],
  ['@lib/', 'src/lib/'],
  ['@hooks/', 'src/hooks/'],
]

function resolveTarget(target) {
  for (const [placeholder, replacement] of PLACEHOLDER_MAP) {
    if (target.startsWith(placeholder)) {
      return replacement + target.slice(placeholder.length)
    }
  }
  return target
}

function toExportName(chartName) {
  return chartName
    .split('-')
    .map((word) => {
      if (word === '3d') return '3D'
      if (word === 'gl') return 'GL'
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join('')
}

test('all 37 built registry items are standalone (no @devstool/shadcn-echarts dependency) and type-check cleanly when installed', () => {
  const rootRegistry = JSON.parse(readFileSync(join(rootDir, 'registry.json'), 'utf8'))
  assert.equal(rootRegistry.items.length, 37, 'Expected 1 base chart item + 36 chart items')

  const workDir = mkdtempSync(join(tmpdir(), 'shadcn-echarts-registry-'))
  try {
    const nmDir = join(workDir, 'node_modules')
    mkdirSync(join(nmDir, '@types'), { recursive: true })

    // Link only third-party peer/runtime deps — intentionally NO @devstool/shadcn-echarts
    for (const dep of ['echarts', 'echarts-gl', 'culori', 'react', 'react-dom']) {
      symlinkSync(
        realpathSync(join(rootDir, 'node_modules', dep)),
        join(nmDir, dep),
        dirSymlinkType,
      )
    }
    symlinkSync(
      realpathSync(join(rootDir, 'node_modules', '@types', 'react')),
      join(nmDir, '@types', 'react'),
      dirSymlinkType,
    )

    // Minimal ambient culori types matching @types/culori so test runs 100% offline
    writeFileSync(
      join(workDir, 'culori.d.ts'),
      readFileSync(join(rootDir, 'src', 'types', 'culori.d.ts'), 'utf8'),
    )

    const pkgImportRe = /(?:from|import|require)\s*\(?\s*['"]@devstool\/shadcn-echarts(?:\/[^'"]*)?['"]/
    const chartItems = []
    const expected3DItems = new Set([
      'bar-3d-chart',
      'globe-3d-chart',
      'graph-gl-chart',
      'line-3d-chart',
      'lines-3d-chart',
      'lines-gl-chart',
      'map-3d-chart',
      'scatter-3d-chart',
      'scatter-gl-chart',
      'surface-3d-chart',
    ])

    for (const entry of rootRegistry.items) {
      const built = JSON.parse(readFileSync(join(builtRegistryDir, `${entry.name}.json`), 'utf8'))
      const deps = Array.isArray(built.dependencies) ? built.dependencies : []

      assert.ok(
        !deps.some((d) => d === '@devstool/shadcn-echarts' || d.startsWith('@devstool/shadcn-echarts@')),
        `${entry.name} must not depend on @devstool/shadcn-echarts`,
      )

      if (expected3DItems.has(entry.name)) {
        assert.ok(
          deps.some((d) => d === 'echarts-gl' || d.startsWith('echarts-gl@')),
          `${entry.name} must declare echarts-gl dependency`,
        )
      } else {
        assert.ok(
          !deps.some((d) => d === 'echarts-gl' || d.startsWith('echarts-gl@')),
          `${entry.name} must not declare echarts-gl dependency`,
        )
      }

      if (entry.name !== 'chart') {
        assert.deepEqual(
          built.registryDependencies,
          ['devs-tool/shadcn-echarts/chart'],
          `${entry.name} must depend on devs-tool/shadcn-echarts/chart`,
        )
        chartItems.push(entry.name)
      }

      for (const file of built.files) {
        assert.ok(file.target, `${entry.name}: ${file.path} must declare a target`)
        assert.ok(
          !pkgImportRe.test(file.content),
          `${entry.name}: ${file.path} must not import @devstool/shadcn-echarts`,
        )

        const destPath = join(workDir, resolveTarget(file.target))
        mkdirSync(dirname(destPath), { recursive: true })
        writeFileSync(destPath, file.content, 'utf8')
      }
    }

    // Generate a consumer entry importing Chart, ChartProvider, useEChartsTheme, and all 36 charts
    const imports = [
      'import type { EChartsType } from "echarts/core"',
      'import { Chart } from "@/components/charts/chart"',
      'import { ChartProvider } from "@/components/charts/chart-provider"',
      'import { useEChartsTheme } from "@/hooks/use-echarts-theme"',
      ...chartItems.map(
        (name) => `import { ${toExportName(name)} } from "@/components/charts/${name}"`,
      ),
    ]
    const refs = [
      'Chart',
      'ChartProvider',
      'useEChartsTheme',
      ...chartItems.map((name) => toExportName(name)),
    ]

    mkdirSync(join(workDir, 'src', 'app'), { recursive: true })
    writeFileSync(
      join(workDir, 'src', 'app', 'consumer.tsx'),
      [
        ...imports,
        '',
        `export const allComponents = [${refs.join(', ')}]`,
        '',
        'export function ThreeDPropsCheck({ texChart }: { texChart: EChartsType }) {',
        '  return (',
        '    <>',
        '      <Bar3DChart option={{ grid3D: { viewControl: { panSensitivity: [1, 0] } }, xAxis3D: { min: ({ min }) => min, max: ({ max }) => max }, yAxis3D: {}, zAxis3D: {}, series: [{ type: "bar3D", data: [[0, 0, 1]] }] }} />',
        '      <Globe3DChart option={{ globe: { baseTexture: texChart, heightTexture: texChart, viewControl: { panSensitivity: 1 } }, series: [{ type: "scatter3D", coordinateSystem: "globe", data: [] }] }} />',
        '      <GraphGLChart option={{ series: [{ type: "graphGL", nodes: [], edges: [] }] }} />',
        '      <Lines3DChart option={{ globe: {}, series: [{ type: "lines3D", coordinateSystem: "globe", data: [] }] }} />',
        '      <LinesGLChart option={{ geo: { map: "usa" }, series: [{ type: "linesGL", data: [] }] }} />',
        '      <ScatterGLChart option={{ xAxis: {}, yAxis: {}, series: [{ type: "scatterGL", data: [[0, 0]] }] }} />',
        '      <Surface3DChart option={{ grid3D: {}, xAxis3D: {}, yAxis3D: {}, zAxis3D: {}, series: [{ type: "surface", data: [] }] }} />',
        '    </>',
        '  )',
        '}',
      ].join('\n'),
      'utf8',
    )

    writeFileSync(
      join(workDir, 'tsconfig.json'),
      JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            lib: ['ES2022', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            paths: {
              '@/*': ['./src/*'],
            },
          },
          include: ['src/**/*', 'culori.d.ts'],
        },
        null,
        2,
      ),
      'utf8',
    )

    try {
      execFileSync(process.execPath, [tscScript, '-p', workDir], {
        encoding: 'utf8',
        stdio: 'pipe',
      })
    } catch (error) {
      const stdout = error?.stdout ? String(error.stdout) : ''
      const stderr = error?.stderr ? String(error.stderr) : ''
      assert.fail(`Installed standalone registry failed TypeScript check:\n${stdout}${stderr}`)
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
})
