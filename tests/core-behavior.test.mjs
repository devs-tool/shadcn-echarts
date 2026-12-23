import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as echarts from 'echarts/core'
import { BarChart as EChartsBarChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import {
  ChartProvider,
  Lines3DChart,
  applyMinimalPreset,
  buildEChartsTheme,
  createMountSeedOption,
  renderToSVGString,
  resolveColor,
  resolveOptionColorTokens,
  useChartDefaults,
} from '../dist/index.js'
import { createGLChartRegistrar } from '../dist/components/gl-chart.js'

const SHADCN_TOKENS = {
  chart1: 'oklch(0.62 0.22 264)',
  chart2: 'oklch(0.71 0.14 232)',
  chart3: 'oklch(0.73 0.18 152)',
  chart4: 'oklch(0.78 0.19 80)',
  chart5: 'oklch(0.67 0.24 12)',
  background: 'oklch(0.14 0.02 262)',
  foreground: 'oklch(0.96 0.01 262)',
  card: 'oklch(0.19 0.03 262)',
  cardForeground: 'oklch(0.96 0.01 262)',
  popover: 'oklch(0.17 0.02 262)',
  popoverForeground: 'oklch(0.96 0.01 262)',
  muted: 'oklch(0.24 0.02 262)',
  mutedForeground: 'oklch(0.72 0.02 262)',
  border: 'oklch(1 0 0 / 0.14)',
  input: 'oklch(1 0 0 / 0.14)',
  primary: 'oklch(0.62 0.22 264)',
  primaryForeground: 'oklch(0.98 0.01 262)',
}

test('theme includes sunburst/treemap/boxplot defaults', () => {
  const theme = buildEChartsTheme(SHADCN_TOKENS, 'dark')

  assert.ok(theme.sunburst?.itemStyle?.borderColor)
  assert.ok(theme.treemap?.itemStyle?.borderColor)
  assert.ok(theme.boxplot?.itemStyle?.color)
  assert.ok(theme.boxplot?.itemStyle?.borderColor)
})

test('minimal preset applies ECharts 6 outer bounds grid defaults', () => {
  const out = applyMinimalPreset(
    {
      xAxis: { type: 'category', data: ['Q1'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [120] }],
    },
    { mode: 'light' },
  )

  assert.equal(out.grid.containLabel, undefined)
  assert.equal(out.grid.outerBoundsMode, 'same')
  assert.equal(out.grid.outerBoundsContain, 'axisLabel')
})

test('minimal preset does not inject global formatter when series tooltip formatting exists', () => {
  const seriesValueFormatter = (value) => `${value} units`
  const out = applyMinimalPreset(
    {
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ['Q1'] },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: [120],
          tooltip: {
            valueFormatter: seriesValueFormatter,
          },
        },
      ],
    },
    { mode: 'light' },
  )

  assert.equal(out.tooltip.formatter, undefined)
  assert.equal(out.series[0].tooltip.valueFormatter, seriesValueFormatter)
})

test('minimal preset keeps top-level formatter and still injects fallback formatter when needed', () => {
  const customFormatter = () => 'hello'

  const withCustom = applyMinimalPreset(
    {
      tooltip: { formatter: customFormatter },
      xAxis: { type: 'category', data: ['Q1'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [120] }],
    },
    { mode: 'dark' },
  )

  const fallback = applyMinimalPreset(
    {
      xAxis: { type: 'category', data: ['Q1'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [120] }],
    },
    { mode: 'dark' },
  )

  assert.equal(withCustom.tooltip.formatter, customFormatter)
  assert.equal(typeof fallback.tooltip.formatter, 'function')
})

test('resolveOptionColorTokens resolves token-like option colors', () => {
  const out = resolveOptionColorTokens({
    title: {
      textStyle: { color: 'oklch(0.7 0.15 240)' },
    },
    series: [
      {
        type: 'line',
        data: [1, 2, 3],
        lineStyle: { color: 'oklch(0.61 0.21 260)' },
        itemStyle: { borderColor: 'oklch(0.55 0.14 145)' },
      },
    ],
  })

  assert.match(out.title.textStyle.color, /^rgb/)
  assert.match(out.series[0].lineStyle.color, /^rgb/)
  assert.match(out.series[0].itemStyle.borderColor, /^rgb/)

  const untouched = resolveOptionColorTokens({
    series: [{ type: 'line', data: [1], lineStyle: { color: '#ff0000' } }],
  })
  assert.equal(untouched.series[0].lineStyle.color, '#ff0000')
})

// ---------------------------------------------------------------------------
// Regression tests for P0 behaviors
// ---------------------------------------------------------------------------

test('createMountSeedOption preserves series names and empties data', () => {
  const option = {
    series: [
      { type: 'bar', name: 'Revenue', data: [10, 20, 30] },
      { type: 'line', name: 'Profit', data: [5, 15, 25] },
    ],
  }

  const seed = createMountSeedOption(option)

  // Series names must survive so ECharts legend does not emit warnings
  assert.equal(seed.series[0].name, 'Revenue')
  assert.equal(seed.series[1].name, 'Profit')

  // Series types must survive
  assert.equal(seed.series[0].type, 'bar')
  assert.equal(seed.series[1].type, 'line')

  // Data must be emptied
  assert.deepEqual(seed.series[0].data, [])
  assert.deepEqual(seed.series[1].data, [])

  // Animation disabled on seed
  assert.equal(seed.series[0].animation, false)
  assert.equal(seed.series[1].animation, false)
  assert.equal(seed.animation, false)
})

test('createMountSeedOption empties links/nodes for graph series', () => {
  const option = {
    series: [
      {
        type: 'graph',
        name: 'Network',
        data: [{ name: 'A' }, { name: 'B' }],
        links: [{ source: 'A', target: 'B' }],
        nodes: [{ name: 'A' }, { name: 'B' }],
      },
    ],
  }

  const seed = createMountSeedOption(option)

  assert.equal(seed.series[0].name, 'Network')
  assert.deepEqual(seed.series[0].data, [])
  assert.deepEqual(seed.series[0].links, [])
  assert.deepEqual(seed.series[0].nodes, [])
})

test('createMountSeedOption handles single series object (not array)', () => {
  const option = {
    series: { type: 'pie', name: 'Share', data: [{ value: 40 }, { value: 60 }] },
  }

  const seed = createMountSeedOption(option)

  // Single series stays as single object (not wrapped in array)
  assert.equal(Array.isArray(seed.series), false)
  assert.equal(seed.series.name, 'Share')
  assert.deepEqual(seed.series.data, [])
})

test('createMountSeedOption passes through non-series fields unchanged', () => {
  const option = {
    title: { text: 'Hello' },
    xAxis: { type: 'category', data: ['Q1', 'Q2'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [10, 20] }],
  }

  const seed = createMountSeedOption(option)

  assert.equal(seed.title.text, 'Hello')
  assert.deepEqual(seed.xAxis.data, ['Q1', 'Q2'])
  assert.equal(seed.yAxis.type, 'value')
})

test('treemap preset defaults use theme-derived border color (not static gray)', () => {
  const out = applyMinimalPreset(
    { series: [{ type: 'treemap', data: [{ name: 'A', value: 10 }] }] },
    { mode: 'dark' },
  )

  const treeSeries = out.series[0]

  // borderColor must be present and not a plain gray hex
  assert.ok(treeSeries.itemStyle.borderColor)
  assert.notEqual(treeSeries.itemStyle.borderColor, '#ccc')
  assert.notEqual(treeSeries.itemStyle.borderColor, 'gray')

  // levels must be set with border defaults
  assert.ok(Array.isArray(treeSeries.levels))
  assert.ok(treeSeries.levels.length >= 2)
  assert.ok(treeSeries.levels[0].itemStyle.borderColor)

  // emphasis borderColor should exist
  assert.ok(treeSeries.emphasis.itemStyle.borderColor)
})

test('treemap preset defaults apply consistently in light mode', () => {
  const out = applyMinimalPreset(
    { series: [{ type: 'treemap', data: [{ name: 'B', value: 20 }] }] },
    { mode: 'light' },
  )

  const treeSeries = out.series[0]
  assert.ok(treeSeries.itemStyle.borderColor)
  assert.ok(treeSeries.itemStyle.gapWidth >= 1)
  assert.ok(treeSeries.breadcrumb?.show === false)
})

test('default grid never uses deprecated containLabel', () => {
  // Cartesian chart (has xAxis/yAxis)
  const cartesian = applyMinimalPreset(
    {
      xAxis: { type: 'category', data: ['A'] },
      yAxis: { type: 'value' },
      series: [{ type: 'line', data: [1] }],
    },
    { mode: 'dark' },
  )

  assert.equal(cartesian.grid.containLabel, undefined)
  assert.equal(cartesian.grid.outerBoundsMode, 'same')
  assert.equal(cartesian.grid.outerBoundsContain, 'axisLabel')

  // Non-cartesian chart (no xAxis/yAxis) should not inject grid defaults
  const nonCartesian = applyMinimalPreset(
    { series: [{ type: 'pie', data: [{ value: 50 }] }] },
    { mode: 'light' },
  )
  assert.equal(nonCartesian.grid, undefined)
})

test('resolveColor converts oklch to rgb format', () => {
  const result = resolveColor('oklch(0.62 0.22 264)')
  assert.match(result, /^rgb/)
})

test('resolveColor returns fallback for empty input', () => {
  const result = resolveColor('', { fallback: 'rgb(255, 0, 0)' })
  assert.equal(result, 'rgb(255, 0, 0)')
})

test('resolveColor preserves alpha in oklch with alpha', () => {
  const result = resolveColor('oklch(1 0 0 / 0.14)')
  // Result should be rgba with the alpha preserved
  assert.match(result, /^rgba?\(/)
})

test('resolveOptionColorTokens handles nested gradient colorStops', () => {
  const out = resolveOptionColorTokens({
    series: [
      {
        type: 'bar',
        data: [1],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'oklch(0.7 0.15 240)' },
              { offset: 1, color: 'oklch(0.5 0.12 240)' },
            ],
          },
        },
      },
    ],
  })

  const stops = out.series[0].itemStyle.color.colorStops
  assert.match(stops[0].color, /^rgb/)
  assert.match(stops[1].color, /^rgb/)
})

test('resolveOptionColorTokens leaves non-token hex colors untouched', () => {
  const out = resolveOptionColorTokens({
    series: [
      {
        type: 'line',
        data: [1],
        lineStyle: { color: '#3b82f6' },
        itemStyle: { color: 'rgb(59, 130, 246)', borderColor: '#ef4444' },
      },
    ],
  })

  assert.equal(out.series[0].lineStyle.color, '#3b82f6')
  assert.equal(out.series[0].itemStyle.color, 'rgb(59, 130, 246)')
  assert.equal(out.series[0].itemStyle.borderColor, '#ef4444')
})

test('theme treemap borderColor uses alpha-preserving color in dark mode', () => {
  const theme = buildEChartsTheme(SHADCN_TOKENS, 'dark')

  // Treemap borders should have some alpha (not fully opaque) for subtle seams
  const borderColor = theme.treemap?.itemStyle?.borderColor
  assert.ok(borderColor)
  assert.match(borderColor, /^rgba?\(/)
})

test('theme axisPointer defaults are set', () => {
  const theme = buildEChartsTheme(SHADCN_TOKENS, 'dark')

  assert.ok(theme.axisPointer?.label?.backgroundColor)
  assert.ok(theme.axisPointer?.label?.color)
  assert.ok(theme.axisPointer?.lineStyle?.color)
})

test('createMountSeedOption preserves dataset-backed series without injecting empty data', () => {
  const option = {
    dataset: { source: [['Mon', 120], ['Tue', 200]] },
    series: [{ type: 'bar', name: 'Sales' }],
  }

  const seed = createMountSeedOption(option)
  assert.equal('data' in seed.series[0], false)
})

test('resolveOptionColorTokens preserves Date and TypedArray instances and resolves gradient class colorStops', () => {
  class MockLinearGradient {
    constructor(colorStops) {
      this.type = 'linear'
      this.colorStops = colorStops
    }
  }

  const timestamp = new Date('2026-01-01T00:00:00Z')
  const typed = new Float32Array([1, 2, 3])
  const gradient = new MockLinearGradient([
    { offset: 0, color: 'oklch(0.62 0.22 264)' },
    { offset: 1, color: 'oklch(0.62 0.22 264 / 0.1)' },
  ])
  const out = resolveOptionColorTokens({
    dataset: { source: typed },
    series: [
      {
        type: 'line',
        data: [[timestamp, 10]],
        itemStyle: { color: gradient },
        lineStyle: { color: 'oklch(0.62 0.22 264)' },
      },
    ],
  })

  assert.ok(out.series[0].data[0][0] instanceof Date)
  assert.equal(out.series[0].data[0][0].getTime(), timestamp.getTime())
  assert.ok(out.dataset.source instanceof Float32Array)
  assert.deepEqual(Array.from(out.dataset.source), [1, 2, 3])
  assert.ok(out.series[0].itemStyle.color instanceof MockLinearGradient)
  assert.match(out.series[0].itemStyle.color.colorStops[0].color, /^rgb/)
  assert.match(out.series[0].itemStyle.color.colorStops[1].color, /^rgba/)
})

test('minimal preset applies type-specific emphasis.focus, category yAxis splitLine, and single HTML escaping', () => {
  const out = applyMinimalPreset(
    {
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: ['A&B'] },
      series: [
        { type: 'graph', data: [] },
        { type: 'heatmap', data: [] },
        { type: 'tree', data: [] },
        { type: 'bar', data: [10] },
      ],
    },
    { mode: 'dark' },
  )

  assert.equal(out.series[0].emphasis.focus, 'adjacency')
  assert.equal(out.series[1].emphasis.focus, 'self')
  assert.equal(out.series[2].emphasis.focus, 'descendant')
  assert.equal(out.series[3].emphasis.focus, 'series')
  assert.equal(out.yAxis.splitLine.show, false)

  const html = out.tooltip.formatter([{ seriesName: 'S1', value: ['A&B', 'C'], color: '#fff' }])
  assert.ok(html.includes('A&amp;B, C'))
  assert.ok(!html.includes('A&amp;amp;B'))
})

test('renderToSVGString renders SVG and respects animation: false', () => {
  echarts.use([EChartsBarChart, GridComponent])
  const svg = renderToSVGString(
    {
      xAxis: { type: 'category', data: ['A', 'B'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [10, 20] }],
    },
    { width: 400, height: 300, animation: false },
  )

  assert.match(svg, /^<svg\b/)
  assert.ok(svg.includes('</svg>'))
})

test('theme includes complete 3D and WebGL sections across cartesian axes, coordinates, and series', () => {
  const theme = buildEChartsTheme(SHADCN_TOKENS, 'dark')

  assert.ok(theme.grid3D?.axisPointer?.lineStyle?.color)
  assert.ok(theme.categoryAxis3D?.axisLine?.lineStyle?.color)
  assert.ok(theme.valueAxis3D?.splitLine?.lineStyle?.color)
  assert.ok(theme.logAxis3D?.axisLabel?.color)
  assert.ok(theme.timeAxis3D?.axisLabel?.color)
  assert.ok(theme.geo3D?.itemStyle?.color)
  assert.ok(theme.map3D?.itemStyle?.borderColor)
  assert.ok(theme.globe?.atmosphere?.color)
  assert.ok(theme.bar3D?.label?.color)
  assert.ok(theme.scatter3D?.label?.color)
  assert.ok(theme.line3D?.label?.color)
  assert.ok(theme.lines3D?.label?.color)
  assert.ok(theme.surface?.wireframe?.lineStyle?.color)
  assert.ok(theme.scatterGL?.label?.color)
  assert.ok(theme.linesGL?.label?.color)
  assert.ok(theme.graphGL?.lineStyle?.color)
})

test('minimal preset applies 3D coordinate tokens and item tooltip trigger for GL scatter/lines series', () => {
  const glOut = applyMinimalPreset(
    {
      geo: { map: 'usa' },
      series: [
        { type: 'linesGL', data: [] },
        { type: 'scatterGL', data: [] },
      ],
    },
    { mode: 'light' },
  )

  assert.equal(glOut.tooltip.trigger, 'item')
  assert.equal(glOut.series[0].lineStyle.opacity, 0.65)

  const threeDOut = applyMinimalPreset(
    {
      grid3D: {},
      xAxis3D: { type: 'category' },
      yAxis3D: { type: 'value' },
      zAxis3D: { type: 'value' },
      series: [{ type: 'surface', data: [] }],
    },
    { mode: 'dark' },
  )

  assert.ok(threeDOut.grid3D.axisPointer.lineStyle.color)
  assert.equal(threeDOut.series[0].wireframe.show, true)
})

test('createMountSeedOption empties edges alongside data/links/nodes', () => {
  const seed = createMountSeedOption({
    series: [
      {
        type: 'graph',
        nodes: [{ name: 'A' }, { name: 'B' }],
        edges: [{ source: 'A', target: 'B' }],
      },
    ],
  })

  assert.deepEqual(seed.series[0].nodes, [])
  assert.deepEqual(seed.series[0].edges, [])
})

test('minimal preset normalizes scalar and array 3D options for grid3D, globe, and geo3D', () => {
  const scalarOut = applyMinimalPreset(
    {
      grid3D: { boxWidth: 120 },
      globe: { globeRadius: 90 },
      geo3D: { map: 'USA' },
      series: [],
    },
    { mode: 'dark' },
  )

  assert.equal(Array.isArray(scalarOut.grid3D), false)
  assert.equal(scalarOut.grid3D.boxWidth, 120)
  assert.ok(scalarOut.grid3D.axisPointer?.lineStyle?.color)
  assert.equal(Array.isArray(scalarOut.globe), false)
  assert.equal(scalarOut.globe.globeRadius, 90)
  assert.ok(scalarOut.globe.baseColor)
  assert.equal(Array.isArray(scalarOut.geo3D), false)
  assert.equal(scalarOut.geo3D.map, 'USA')
  assert.ok(scalarOut.geo3D.itemStyle?.borderColor)

  const arrayOut = applyMinimalPreset(
    {
      grid3D: [{ boxWidth: 80 }, { boxWidth: 140 }],
      globe: [{ globeRadius: 60 }, { baseColor: '#123456' }],
      geo3D: [{ map: 'USA' }, { map: 'world', itemStyle: { borderWidth: 2 } }],
      series: [],
    },
    { mode: 'light' },
  )

  assert.equal(Array.isArray(arrayOut.grid3D), true)
  assert.equal(arrayOut.grid3D.length, 2)
  assert.equal(arrayOut.grid3D[0].boxWidth, 80)
  assert.equal(arrayOut.grid3D[1].boxWidth, 140)
  assert.ok(arrayOut.grid3D[0].axisLabel?.color)
  assert.ok(arrayOut.grid3D[1].axisPointer?.lineStyle?.color)

  assert.equal(Array.isArray(arrayOut.globe), true)
  assert.equal(arrayOut.globe.length, 2)
  assert.equal(arrayOut.globe[0].globeRadius, 60)
  assert.ok(arrayOut.globe[0].baseColor)
  assert.equal(arrayOut.globe[1].baseColor, '#123456')
  assert.ok(arrayOut.globe[1].atmosphere?.color)

  assert.equal(Array.isArray(arrayOut.geo3D), true)
  assert.equal(arrayOut.geo3D.length, 2)
  assert.equal(arrayOut.geo3D[0].map, 'USA')
  assert.ok(arrayOut.geo3D[0].emphasis?.itemStyle?.color)
  assert.equal(arrayOut.geo3D[1].itemStyle.borderWidth, 2)
  assert.ok(arrayOut.geo3D[1].itemStyle.color)

  const emptyArrayOut = applyMinimalPreset(
    {
      grid3D: [],
      globe: [],
      geo3D: [],
      series: [],
    },
    { mode: 'dark' },
  )
  assert.deepEqual(emptyArrayOut.grid3D, [])
  assert.deepEqual(emptyArrayOut.globe, [])
  assert.deepEqual(emptyArrayOut.geo3D, [])
})

test('createGLChartRegistrar caches ready state and resets pending promise on failure', async () => {
  let calls = 0
  let shouldFail = true
  const registrar = createGLChartRegistrar(async () => {
    calls += 1
    if (shouldFail) {
      throw new Error('load failed')
    }
    return []
  })

  const prevWindow = globalThis.window
  globalThis.window = globalThis
  try {
    assert.equal(registrar.isReady(), false)
    await assert.rejects(() => registrar.ensureRegistered(), /load failed/)
    assert.equal(registrar.isReady(), false)
    assert.equal(calls, 1)

    shouldFail = false
    await registrar.ensureRegistered()
    assert.equal(registrar.isReady(), true)
    assert.equal(calls, 2)

    await registrar.ensureRegistered()
    assert.equal(calls, 2)
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window
    } else {
      globalThis.window = prevWindow
    }
  }
})

test('Lines3DChart omits Grid3DComponent and guards cartesian3D/grid3D options cleanly', () => {
  const lines3dDist = readFileSync(
    new URL('../dist/components/charts/3d/lines-3d-chart.js', import.meta.url),
    'utf8',
  )
  assert.ok(!lines3dDist.includes('Grid3DComponent'))
  assert.ok(lines3dDist.includes('GlobeComponent'))
  assert.ok(lines3dDist.includes('Geo3DComponent'))

  const cartesianHtml = renderToStaticMarkup(
    createElement(Lines3DChart, {
      option: {
        series: [{ type: 'lines3D', coordinateSystem: 'cartesian3D', data: [] }],
      },
    }),
  )
  assert.match(cartesianHtml, /data-error="cartesian3d-unsupported"/)

  const grid3dHtml = renderToStaticMarkup(
    createElement(Lines3DChart, {
      option: {
        grid3D: {},
        series: [{ type: 'lines3D', data: [] }],
      },
    }),
  )
  assert.match(grid3dHtml, /data-error="cartesian3d-unsupported"/)

  const globeHtml = renderToStaticMarkup(
    createElement(Lines3DChart, {
      option: {
        globe: {},
        series: [{ type: 'lines3D', coordinateSystem: 'globe', data: [] }],
      },
    }),
  )
  assert.doesNotMatch(globeHtml, /cartesian3d-unsupported/)
})

test('ChartProvider propagates renderer="svg" and memoizes its context value', () => {
  function DefaultsConsumer() {
    const defaults = useChartDefaults()
    return createElement('span', { 'data-renderer': defaults.renderer ?? '' })
  }

  const html = renderToStaticMarkup(
    createElement(ChartProvider, { renderer: 'svg' }, createElement(DefaultsConsumer)),
  )
  assert.match(html, /data-renderer="svg"/)

  const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
  const prevDispatcher = internals.H
  let cachedDeps = null
  let cachedValue = null
  internals.H = {
    useMemo(factory, deps) {
      if (
        cachedDeps &&
        deps &&
        cachedDeps.length === deps.length &&
        deps.every((dep, idx) => Object.is(dep, cachedDeps[idx]))
      ) {
        return cachedValue
      }
      cachedDeps = deps
      cachedValue = factory()
      return cachedValue
    },
  }

  try {
    const child = createElement('div')
    const first = ChartProvider({ renderer: 'svg', children: child })
    const second = ChartProvider({ renderer: 'svg', children: child })
    const third = ChartProvider({ renderer: 'canvas', children: child })

    assert.equal(first.props.value.renderer, 'svg')
    assert.strictEqual(first.props.value, second.props.value)
    assert.notStrictEqual(first.props.value, third.props.value)
    assert.equal(third.props.value.renderer, 'canvas')
  } finally {
    internals.H = prevDispatcher
  }
})



