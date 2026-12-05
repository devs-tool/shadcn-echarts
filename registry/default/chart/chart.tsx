/**
 * Base Chart component
 * 
 * Core React wrapper for ECharts with lifecycle management,
 * responsive resizing, and theme integration
 */

'use client'

import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import { initChart, disposeChart, resizeChart, setChartOption } from '@/lib/shadcn-echarts/core/echarts-core'
import type { EChartsType, EChartsCoreOption } from 'echarts/core'
import type { BaseChartProps } from '@/lib/shadcn-echarts/core/types'
import type { ThemeMode } from '@/lib/shadcn-echarts/themes/types'
import { getThemeMode, registerShadcnTheme } from '@/lib/shadcn-echarts/themes/registry'
import { applyMinimalPreset } from '@/lib/shadcn-echarts/presets/minimal'
import { useChartDefaults } from './chart-provider'

type AnyRecord = Record<string, unknown>

function shadcnThemeName(mode: ThemeMode): string {
  return mode === 'dark' ? 'shadcn-dark' : 'shadcn-light'
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) {
    return []
  }
  return Array.isArray(value) ? value : [value]
}

function restoreArrayOrSingle<T>(original: T | T[] | undefined, next: T[]): T | T[] | undefined {
  if (original === undefined) {
    return undefined
  }
  return Array.isArray(original) ? next : next[0]
}

const NON_SEEDABLE_SERIES_TYPES = new Set([
  'bar3D',
  'line3D',
  'lines3D',
  'scatter3D',
  'surface',
  'map3D',
  'polygons3D',
  'scatterGL',
  'linesGL',
  'graphGL',
  'flowGL',
])

function hasSeedableSeriesData(option: EChartsCoreOption): boolean {
  const optionRecord = option as AnyRecord
  if (
    optionRecord.grid3D !== undefined ||
    optionRecord.globe !== undefined ||
    optionRecord.geo3D !== undefined
  ) {
    return false
  }
  const series = asArray(optionRecord.series as AnyRecord | AnyRecord[] | undefined)
  if (
    series.some(
      (entry) =>
        typeof entry === 'object' &&
        entry !== null &&
        !Array.isArray(entry) &&
        typeof entry.type === 'string' &&
        NON_SEEDABLE_SERIES_TYPES.has(entry.type),
    )
  ) {
    return false
  }
  return series.some(
    (entry) =>
      typeof entry === 'object' &&
      entry !== null &&
      !Array.isArray(entry) &&
      ('data' in entry || 'links' in entry || 'nodes' in entry),
  )
}

/**
 * Build an inert "seed" option for the mount animation first frame.
 *
 * Preserves series structure (type, name) but empties explicit data/links/nodes
 * so the second-frame merge triggers a visible entrance animation without
 * breaking dataset-backed series that omit `data`.
 *
 * Exported for testing — not intended as a public API.
 */
export function createMountSeedOption(option: EChartsCoreOption): EChartsCoreOption {
  const optionRecord = option as AnyRecord
  const seriesInput = optionRecord.series as AnyRecord | AnyRecord[] | undefined
  const seriesList = asArray(seriesInput)

  const seededSeries = seriesList.map((series) => {
    if (typeof series !== 'object' || series === null || Array.isArray(series)) {
      return series
    }

    const seeded: AnyRecord = { ...series, animation: false }
    if ('data' in seeded) {
      seeded.data = []
    }
    if ('links' in seeded) {
      seeded.links = []
    }
    if ('nodes' in seeded) {
      seeded.nodes = []
    }
    if ('edges' in seeded) {
      seeded.edges = []
    }
    return seeded
  })

  const seededOption: AnyRecord = {
    ...optionRecord,
    animation: false,
  }

  if (seriesInput !== undefined) {
    seededOption.series = restoreArrayOrSingle(
      seriesInput as AnyRecord | AnyRecord[] | undefined,
      seededSeries as AnyRecord[],
    )
  }

  return seededOption as EChartsCoreOption
}

/**
 * Restore effective animation flags on the final option merged after a mount seed,
 * since the seed sets `animation: false` at top level and per-series.
 */
function restoreMountAnimationOption(option: EChartsCoreOption): EChartsCoreOption {
  const optionRecord = option as AnyRecord
  const seriesInput = optionRecord.series as AnyRecord | AnyRecord[] | undefined
  const restored: AnyRecord = {
    ...optionRecord,
    animation: optionRecord.animation ?? true,
  }

  if (seriesInput !== undefined) {
    const seriesList = asArray(seriesInput).map((series) => {
      if (typeof series !== 'object' || series === null || Array.isArray(series)) {
        return series
      }
      return {
        ...series,
        animation: series.animation ?? optionRecord.animation ?? true,
      }
    })
    restored.series = restoreArrayOrSingle(seriesInput, seriesList as AnyRecord[])
  }

  return restored as EChartsCoreOption
}

function normalizeTheme(
  themeProp: string | undefined,
  autoMode: ThemeMode
): { themeName: string; mode: ThemeMode | null; isShadcn: boolean } {
  if (themeProp === undefined) {
    return { themeName: shadcnThemeName(autoMode), mode: autoMode, isShadcn: true }
  }

  const t = themeProp.trim()
  if (t === 'dark' || t === 'light') {
    return { themeName: shadcnThemeName(t), mode: t, isShadcn: true }
  }

  if (t === 'shadcn-dark') {
    return { themeName: t, mode: 'dark', isShadcn: true }
  }

  if (t === 'shadcn-light') {
    return { themeName: t, mode: 'light', isShadcn: true }
  }

  return { themeName: t, mode: null, isShadcn: false }
}

export interface ChartRef {
  getEchartsInstance: () => EChartsType | null
  resize: (opts?: { width?: number; height?: number }) => void
}

/**
 * Base Chart component props
 */
export interface ChartProps extends BaseChartProps {
  /** ECharts option */
  option: EChartsCoreOption
  /** Whether to not merge option (default: false) */
  notMerge?: boolean
  /** Whether to lazy update (default: false) */
  lazyUpdate?: boolean
}

/**
 * Base Chart component
 * 
 * Handles ECharts instance lifecycle, responsive resizing, and theme integration.
 * 
 * @example
 * ```tsx
 * <Chart
 *   option={{
 *     xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
 *     yAxis: { type: 'value' },
 *     series: [{ type: 'line', data: [150, 230, 224] }]
 *   }}
 *   style={{ width: '100%', height: '400px' }}
 * />
 * ```
 */
export const Chart: ForwardRefExoticComponent<ChartProps & RefAttributes<ChartRef>> = forwardRef<ChartRef, ChartProps>(function Chart(
  props,
  ref
) {
  const defaults = useChartDefaults()
  const {
    option,
    width,
    height,
    theme = defaults.theme,
    preset = defaults.preset ?? true,
    ssr = false,
    renderer = defaults.renderer ?? 'canvas',
    loading = false,
    loadingOption,
    onEvents,
    style,
    className,
    autoResize = defaults.autoResize ?? true,
    notMerge = false,
    lazyUpdate = false,
    animateOnMount = defaults.animateOnMount ?? true,
    animateOnMountDelayMs = defaults.animateOnMountDelayMs ?? 16,
  } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<EChartsType | null>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const lastOptionRef = useRef<EChartsCoreOption | null>(null)
  const lastNotMergeRef = useRef<boolean>(notMerge)
  const lastAppliedThemeRef = useRef<string | null>(null)
  const mountAnimationDoneRef = useRef<boolean>(false)
  const mountAnimationActiveRef = useRef<boolean>(false)
  const mountAnimationTimerRef = useRef<number | null>(null)

  const [autoMode, setAutoMode] = useState<ThemeMode>(() => getThemeMode())
  const [instanceVersion, setInstanceVersion] = useState(0)
  const resolvedTheme = useMemo(() => normalizeTheme(theme, autoMode), [theme, autoMode])

  // Watch for mode changes only when theme isn't explicitly provided
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return
    }

    if (theme !== undefined) {
      return
    }

    const update = () => {
      setAutoMode(getThemeMode())
    }

    // Sync once on mount (covers cases where theme class is applied late)
    update()

    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'data-mode', 'data-color-scheme'],
    })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleMediaChange = () => update()

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange)
    } else {
      mediaQuery.addListener(handleMediaChange)
    }

    return () => {
      observer.disconnect()
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange)
      } else {
        mediaQuery.removeListener(handleMediaChange)
      }
    }
  }, [theme])

  // Initialize chart (do not re-init on theme changes; use setTheme instead)
  useEffect(() => {
    if (ssr || typeof window === 'undefined') {
      return
    }

    const container = containerRef.current
    if (!container) {
      return
    }

    // Ensure shadcn themes are registered before init when using them
    if (resolvedTheme.isShadcn && resolvedTheme.mode) {
      registerShadcnTheme(resolvedTheme.mode)
    }

    // Initialize chart
    chartRef.current = initChart(container, resolvedTheme.themeName, {
      renderer,
      ssr: false,
      width: typeof width === 'number' ? width : undefined,
      height: typeof height === 'number' ? height : undefined,
    })
    lastAppliedThemeRef.current = resolvedTheme.themeName
    mountAnimationDoneRef.current = false
    mountAnimationActiveRef.current = false
    setInstanceVersion((v) => v + 1)

    // Cleanup function
    return () => {
      if (mountAnimationTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(mountAnimationTimerRef.current)
        mountAnimationTimerRef.current = null
      }
      mountAnimationActiveRef.current = false
      mountAnimationDoneRef.current = false
      if (chartRef.current) {
        disposeChart(chartRef.current)
        chartRef.current = null
      }
      lastAppliedThemeRef.current = null
    }
  }, [ssr, renderer]) // Only re-initialize if these change

  // Update option when it changes
  useEffect(() => {
    const chart = chartRef.current
    if (chart && option) {
      const effectiveOption = preset ? applyMinimalPreset(option, { mode: resolvedTheme.mode ?? autoMode }) : option
      lastOptionRef.current = effectiveOption
      lastNotMergeRef.current = notMerge

      const hasSeedableData = hasSeedableSeriesData(effectiveOption)
      const canAnimateOnMount =
        typeof window !== 'undefined' &&
        animateOnMount &&
        hasSeedableData &&
        !mountAnimationDoneRef.current &&
        !mountAnimationActiveRef.current

      if (canAnimateOnMount) {
        mountAnimationActiveRef.current = true
        const seedSourceOption = effectiveOption
        const seedOption = createMountSeedOption(effectiveOption)
        setChartOption(chart, seedOption, { notMerge: true, lazyUpdate: false })

        const delayMs = Number.isFinite(animateOnMountDelayMs)
          ? Math.max(0, Math.round(animateOnMountDelayMs))
          : 16

        mountAnimationTimerRef.current = window.setTimeout(() => {
          mountAnimationTimerRef.current = null
          mountAnimationActiveRef.current = false

          const currentChart = chartRef.current
          const currentOption = lastOptionRef.current
          if (!currentChart || currentChart.isDisposed() || !currentOption) {
            return
          }

          const shouldReplace = currentOption !== seedSourceOption && lastNotMergeRef.current
          setChartOption(
            currentChart,
            shouldReplace ? currentOption : restoreMountAnimationOption(currentOption),
            {
              notMerge: shouldReplace,
              lazyUpdate: false,
            },
          )
          mountAnimationDoneRef.current = true
        }, delayMs)
        return
      }

      if (mountAnimationActiveRef.current) {
        return
      }

      if (hasSeedableData) {
        mountAnimationDoneRef.current = true
      }
      setChartOption(chart, effectiveOption, { notMerge, lazyUpdate })
    }
  }, [
    instanceVersion,
    option,
    preset,
    notMerge,
    lazyUpdate,
    autoMode,
    resolvedTheme.mode,
    animateOnMount,
    animateOnMountDelayMs,
  ])

  // Attach event handlers (and keep them updated)
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || chart.isDisposed()) {
      return
    }

    if (!onEvents) {
      return
    }

    Object.entries(onEvents).forEach(([eventName, handler]) => {
      chart.on(eventName, handler)
    })

    return () => {
      Object.keys(onEvents).forEach((eventName) => {
        chart.off(eventName)
      })
    }
  }, [instanceVersion, onEvents])

  // Update theme (auto or explicit) and re-apply option to pick up theme defaults
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || chart.isDisposed()) {
      return
    }

    const nextThemeName = resolvedTheme.themeName
    if (lastAppliedThemeRef.current === nextThemeName) {
      return
    }

    if (resolvedTheme.isShadcn && resolvedTheme.mode) {
      registerShadcnTheme(resolvedTheme.mode)
    }

    if (typeof (chart as any).setTheme === 'function') {
      ;(chart as any).setTheme(nextThemeName)
    }

    const currentOption = lastOptionRef.current
    if (currentOption) {
      setChartOption(chart, currentOption, { notMerge: true, lazyUpdate: true })
    }
    lastAppliedThemeRef.current = nextThemeName
  }, [instanceVersion, resolvedTheme.themeName, resolvedTheme.isShadcn, resolvedTheme.mode])

  // Handle loading state
  useEffect(() => {
    if (!chartRef.current) {
      return
    }

    if (loading) {
      chartRef.current.showLoading(loadingOption)
    } else {
      chartRef.current.hideLoading()
    }
  }, [instanceVersion, loading, loadingOption])

  // Handle responsive resizing
  useEffect(() => {
    if (!autoResize || ssr || typeof window === 'undefined') {
      return
    }

    const chart = chartRef.current
    if (!chart) {
      return
    }

    const container = containerRef.current
    if (!container) {
      return
    }

    // Use ResizeObserver for better container size tracking
    const resizeObserver = new ResizeObserver(() => {
      if (chart && !chart.isDisposed()) {
        resizeChart(chart, {
          width: typeof width === 'number' ? width : undefined,
          height: typeof height === 'number' ? height : undefined,
        })
      }
    })

    resizeObserver.observe(container)
    resizeObserverRef.current = resizeObserver

    // Also listen to window resize as fallback
    const handleResize = () => {
      if (chart && !chart.isDisposed()) {
        resizeChart(chart, {
          width: typeof width === 'number' ? width : undefined,
          height: typeof height === 'number' ? height : undefined,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', handleResize)
      resizeObserverRef.current = null
    }
  }, [instanceVersion, autoResize, ssr, width, height])

  // Expose chart instance via ref
  useImperativeHandle(
    ref,
    () => ({
      getEchartsInstance: () => chartRef.current,
      resize: (opts?: { width?: number; height?: number }) => {
        resizeChart(chartRef.current, opts)
      },
    }),
    []
  )

  // Calculate container styles
  const containerStyle: React.CSSProperties = {
    width: width ?? '100%',
    height: height ?? '400px',
    ...(style as React.CSSProperties),
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={containerStyle}
    />
  )
})

Chart.displayName = 'Chart'
