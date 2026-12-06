/**
 * Shared client-side loader and wrapper for echarts-gl 3D and WebGL charts.
 *
 * Defers importing `echarts-gl` until client mount so Node/SSR evaluation and
 * 2D-only tree-shaken bundles never execute WebGL setup code.
 */

'use client'

import { forwardRef, useEffect, useState } from 'react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import * as echarts from 'echarts/core'
import { Chart, type ChartProps, type ChartRef } from '@/components/charts/chart'

export type EChartsUseExtension = Exclude<Parameters<typeof echarts.use>[0], unknown[]>

export interface GLChartRegistrar {
  isReady: () => boolean
  ensureRegistered: () => Promise<void>
}

/**
 * Create a lazily initialized, cached registrar for a 3D/WebGL chart component.
 */
export function createGLChartRegistrar(
  loadExtensions: () => Promise<EChartsUseExtension[]>,
): GLChartRegistrar {
  let registered = false
  let pending: Promise<void> | null = null

  return {
    isReady: () => registered,
    ensureRegistered: () => {
      if (registered) {
        return Promise.resolve()
      }
      if (typeof window === 'undefined') {
        return Promise.resolve()
      }
      if (!pending) {
        pending = loadExtensions()
          .then((extensions) => {
            echarts.use(extensions)
            registered = true
          })
          .catch((error) => {
            pending = null
            throw error
          })
      }
      return pending
    },
  }
}

/**
 * Re-throw a dynamic `echarts-gl` import failure so bundlers like esbuild treat
 * the optional peer import as runtime-handled without failing 2D-only builds.
 */
export function rethrowGLImportError(error: unknown): never {
  throw error
}

export interface GLChartProps extends ChartProps {
  registrar: GLChartRegistrar
}

/**
 * Client-only wrapper that registers required `echarts-gl` modules before
 * mounting `<Chart>` and always uses the canvas WebGL-compatible renderer.
 */
export const GLChart: ForwardRefExoticComponent<GLChartProps & RefAttributes<ChartRef>> = forwardRef<
  ChartRef,
  GLChartProps
>(function GLChart({ registrar, ...chartProps }, ref) {
  const [readyRegistrar, setReadyRegistrar] = useState<GLChartRegistrar | null>(() =>
    registrar.isReady() ? registrar : null,
  )
  const ready = registrar.isReady() || readyRegistrar === registrar

  useEffect(() => {
    if (chartProps.ssr || typeof window === 'undefined' || ready) {
      return
    }

    let cancelled = false
    registrar.ensureRegistered().then(
      () => {
        if (!cancelled) {
          setReadyRegistrar(registrar)
        }
      },
      (error) => {
        if (!cancelled) {
          console.error(
            '[shadcn/echarts] Failed to load echarts-gl. Make sure "echarts-gl" is installed for 3D/WebGL charts.',
            error,
          )
        }
      },
    )

    return () => {
      cancelled = true
    }
  }, [chartProps.ssr, ready, registrar])

  if (chartProps.ssr || !ready) {
    return (
      <div
        className={chartProps.className}
        style={{
          width: chartProps.width ?? '100%',
          height: chartProps.height ?? '400px',
          ...chartProps.style,
        }}
      />
    )
  }

  return <Chart ref={ref} {...chartProps} renderer="canvas" />
})

GLChart.displayName = 'GLChart'
