import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const distDir = join(rootDir, 'dist')
const require = createRequire(import.meta.url)
const tscScript = require.resolve('typescript/bin/tsc')
const dirSymlinkType = process.platform === 'win32' ? 'junction' : 'dir'

function collectDeclarationFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    if (statSync(fullPath).isDirectory()) {
      collectDeclarationFiles(fullPath, files)
    } else if (entry.endsWith('.d.ts') || entry.endsWith('.d.cts') || entry.endsWith('.d.mts')) {
      files.push(fullPath)
    }
  }
  return files
}

function withConsumerProject(fn) {
  const workDir = mkdtempSync(join(tmpdir(), 'shadcn-echarts-types-'))
  try {
    const nmDir = join(workDir, 'node_modules')
    mkdirSync(join(nmDir, '@devstool'), { recursive: true })
    mkdirSync(join(nmDir, '@types'), { recursive: true })

    symlinkSync(rootDir, join(nmDir, '@devstool', 'shadcn-echarts'), dirSymlinkType)
    symlinkSync(
      realpathSync(join(rootDir, 'node_modules', 'echarts')),
      join(nmDir, 'echarts'),
      dirSymlinkType,
    )
    symlinkSync(
      realpathSync(join(rootDir, 'node_modules', 'react')),
      join(nmDir, 'react'),
      dirSymlinkType,
    )
    symlinkSync(
      realpathSync(join(rootDir, 'node_modules', '@types', 'react')),
      join(nmDir, '@types', 'react'),
      dirSymlinkType,
    )

    writeFileSync(
      join(workDir, 'repro.mts'),
      [
        'import type { EChartsType } from "echarts/core";',
        'import { BarChart, Bar3DChart, Globe3DChart, GraphGLChart, Lines3DChart, LinesGLChart, Map3DChart, Scatter3DChart, ScatterGLChart, Surface3DChart, ChartProvider, renderToSVGString, type Bar3DChartOption, type Globe3DChartOption, type Lines3DChartOption } from "@devstool/shadcn-echarts";',
        'import { resolveOptionColorTokens } from "@devstool/shadcn-echarts/themes";',
        'import { useEChartsTheme } from "@devstool/shadcn-echarts/hooks";',
        '',
        'export const bar3dOption: Bar3DChartOption = {',
        '  xAxis3D: { min: ({ min }) => min - 1, max: ({ max }) => max + 1 },',
        '  grid3D: { viewControl: { panSensitivity: [1, 0] } },',
        '};',
        'export function makeGlobeOption(texChart: EChartsType): Globe3DChartOption {',
        '  return { globe: { baseTexture: texChart, heightTexture: texChart, viewControl: { panSensitivity: 1 } } };',
        '}',
        '// @ts-expect-error lines3D does not support grid3D/cartesian3D in echarts-gl 2.1.0',
        'export const invalidLines3DOption: Lines3DChartOption = { grid3D: {} };',
        'export const checks = [BarChart, Bar3DChart, Globe3DChart, GraphGLChart, Lines3DChart, LinesGLChart, Map3DChart, Scatter3DChart, ScatterGLChart, Surface3DChart, ChartProvider, renderToSVGString, resolveOptionColorTokens, useEChartsTheme, bar3dOption, makeGlobeOption, invalidLines3DOption];',
        '',
      ].join('\n'),
    )

    writeFileSync(
      join(workDir, 'repro.cts'),
      [
        'import { BarChart, Bar3DChart, Globe3DChart, GraphGLChart, Lines3DChart, LinesGLChart, Map3DChart, Scatter3DChart, ScatterGLChart, Surface3DChart, ChartProvider, initChart, renderToSVGString, type Bar3DChartOption, type Globe3DChartOption } from "@devstool/shadcn-echarts";',
        'import { resolveOptionColorTokens } from "@devstool/shadcn-echarts/themes";',
        'import { useEChartsTheme } from "@devstool/shadcn-echarts/hooks";',
        '',
        'type EChartsInstance = ReturnType<typeof initChart>;',
        'export const bar3dOption: Bar3DChartOption = {',
        '  xAxis3D: { min: ({ min }) => min, max: ({ max }) => max },',
        '  grid3D: { viewControl: { panSensitivity: [2, 1] } },',
        '};',
        'export function makeGlobeOption(texChart: EChartsInstance): Globe3DChartOption {',
        '  return { globe: { baseTexture: texChart, heightTexture: texChart } };',
        '}',
        'export const checks = [BarChart, Bar3DChart, Globe3DChart, GraphGLChart, Lines3DChart, LinesGLChart, Map3DChart, Scatter3DChart, ScatterGLChart, Surface3DChart, ChartProvider, renderToSVGString, resolveOptionColorTokens, useEChartsTheme, bar3dOption, makeGlobeOption];',
        '',
      ].join('\n'),
    )

    fn(workDir)
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

function runTsc(workDir, tsconfig) {
  writeFileSync(join(workDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2))
  try {
    execFileSync(process.execPath, [tscScript, '-p', workDir], { encoding: 'utf8', stdio: 'pipe' })
  } catch (error) {
    const stdout = error?.stdout ? String(error.stdout) : ''
    const stderr = error?.stderr ? String(error.stderr) : ''
    assert.fail(`tsc failed for ${tsconfig.compilerOptions.moduleResolution}:\n${stdout}${stderr}`)
  }
}

test('emitted declaration files use explicit extensions on all relative specifiers', () => {
  const declFiles = collectDeclarationFiles(distDir)
  assert.ok(declFiles.length > 0, 'Expected emitted .d.ts/.d.cts files in dist/')

  const specifierRe = /(?:from|import)\s*\(?\s*['"](\.\.?\/[^'"]+)['"]\s*\)?/g
  const badSpecifiers = []

  for (const filePath of declFiles) {
    const content = readFileSync(filePath, 'utf8')
    for (const match of content.matchAll(specifierRe)) {
      const specifier = match[1]
      if (!/\.(?:js|mjs|cjs|json)$/.test(specifier)) {
        badSpecifiers.push(`${filePath}: ${specifier}`)
      }
    }
  }

  assert.deepEqual(
    badSpecifiers,
    [],
    `Found extensionless relative specifiers in dist declarations:\n${badSpecifiers.join('\n')}`,
  )
})

test('resolves all package entrypoints under moduleResolution: nodenext (ESM + CJS, skipLibCheck: false)', () => {
  withConsumerProject((workDir) => {
    runTsc(workDir, {
      compilerOptions: {
        module: 'nodenext',
        moduleResolution: 'nodenext',
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        types: [],
      },
      files: ['repro.mts', 'repro.cts'],
    })
  })
})

test('resolves all package entrypoints under moduleResolution: node16 (ESM + CJS)', () => {
  withConsumerProject((workDir) => {
    runTsc(workDir, {
      compilerOptions: {
        module: 'node16',
        moduleResolution: 'node16',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: [],
      },
      files: ['repro.mts', 'repro.cts'],
    })
  })
})

test('resolves all package entrypoints under moduleResolution: bundler', () => {
  withConsumerProject((workDir) => {
    runTsc(workDir, {
      compilerOptions: {
        module: 'esnext',
        moduleResolution: 'bundler',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: [],
      },
      files: ['repro.mts'],
    })
  })
})
