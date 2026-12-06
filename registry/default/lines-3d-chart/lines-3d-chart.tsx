/**
 * Lines 3D Chart component
 */

'use client'

import { useEffect } from 'react'
import {
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
  LegendComponent,
  GeoComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import type { ChartProps } from '@/components/charts/chart'
import { GLChart, createGLChartRegistrar, rethrowGLImportError } from '@/components/charts/gl-chart'
import type { Lines3DChartOption } from '@/lib/shadcn-echarts/core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Lines3DChart }, { GlobeComponent, Geo3DComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    Lines3DChart,
    GlobeComponent,
    Geo3DComponent,
    TitleComponent,
    TooltipComponent,
    VisualMapComponent,
    LegendComponent,
    GeoComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

function hasCartesianLines3D(option: Lines3DChartOption): boolean {
  const record = option as Record<string, unknown>
  if (
    record.grid3D !== undefined ||
    record.xAxis3D !== undefined ||
    record.yAxis3D !== undefined ||
    record.zAxis3D !== undefined
  ) {
    return true
  }

  const rawSeries = record.series
  const seriesList = Array.isArray(rawSeries) ? rawSeries : rawSeries ? [rawSeries] : []
  return seriesList.some(
    (entry) =>
      typeof entry === 'object' &&
      entry !== null &&
      !Array.isArray(entry) &&
      (entry as Record<string, unknown>).coordinateSystem === 'cartesian3D',
  )
}

export interface Lines3DChartProps extends Omit<ChartProps, 'option'> {
  option: Lines3DChartOption
}

export function Lines3DChartComponent(props: Lines3DChartProps): React.JSX.Element {
  const unsupportedCartesian = hasCartesianLines3D(props.option)

  useEffect(() => {
    if (unsupportedCartesian) {
      console.error(
        '[shadcn/echarts] Lines3DChart does not support cartesian3D or grid3D options because echarts-gl 2.1.0 lacks Cartesian layout for lines3D. Use "globe" or "geo3D" coordinateSystem, or Line3DChart for 3D cartesian lines.',
      )
    }
  }, [unsupportedCartesian])

  if (unsupportedCartesian) {
    return (
      <div
        data-error="cartesian3d-unsupported"
        className={props.className}
        style={{
          width: props.width ?? '100%',
          height: props.height ?? '400px',
          ...props.style,
        }}
      />
    )
  }

  return <GLChart registrar={registrar} {...props} />
}

export { Lines3DChartComponent as Lines3DChart }
