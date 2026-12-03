/**
 * SSR (Server-Side Rendering) utilities
 * 
 * Provides server-side rendering support for ECharts charts
 */

import * as echarts from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import type { SSRRenderOptions } from './types'

let ssrRendererRegistered = false
function ensureSSRRenderer(): void {
  if (!ssrRendererRegistered) {
    echarts.use([SVGRenderer])
    ssrRendererRegistered = true
  }
}

/**
 * Render chart to SVG string (SSR)
 *
 * Registers `SVGRenderer` automatically. Because the package is tree-shakeable
 * and does not run global chart registrations on import, callers should
 * register the ECharts series and components used in `option` via
 * `echarts.use([...])` before calling this helper on the server.
 *
 * @param option - ECharts option
 * @param opts - SSR render options
 * @returns SVG string
 */
export function renderToSVGString(
  option: EChartsCoreOption,
  opts: SSRRenderOptions
): string {
  ensureSSRRenderer()
  const chart = echarts.init(null, null, {
    renderer: 'svg',
    ssr: true,
    width: opts.width,
    height: opts.height,
  })

  try {
    const finalOption = opts.animation === false
      ? { ...option, animation: false }
      : option
    chart.setOption(finalOption, { notMerge: true })
    const svgStr = chart.renderToSVGString()
    return svgStr
  } finally {
    chart.dispose()
  }
}

/**
 * Render chart to SVG string with theme (SSR)
 *
 * Registers `SVGRenderer` automatically. Callers should register the ECharts
 * series and components used in `option` via `echarts.use([...])` before
 * calling this helper on the server.
 *
 * @param option - ECharts option
 * @param opts - SSR render options
 * @param theme - Theme name or theme object
 * @returns SVG string
 */
export function renderToSVGStringWithTheme(
  option: EChartsCoreOption,
  opts: SSRRenderOptions,
  theme?: string | object
): string {
  ensureSSRRenderer()
  const chart = echarts.init(null, theme || null, {
    renderer: 'svg',
    ssr: true,
    width: opts.width,
    height: opts.height,
  })

  try {
    const finalOption = opts.animation === false
      ? { ...option, animation: false }
      : option
    chart.setOption(finalOption, { notMerge: true })
    const svgStr = chart.renderToSVGString()
    return svgStr
  } finally {
    chart.dispose()
  }
}

/**
 * Check if running in SSR environment
 * 
 * @returns true if SSR environment
 */
export function isSSR(): boolean {
  return typeof window === 'undefined'
}
