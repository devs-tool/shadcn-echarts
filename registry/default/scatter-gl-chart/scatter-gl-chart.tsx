/**
 * Scatter GL Chart component (WebGL-based)
 */

'use client'

import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  PolarComponent,
  GeoComponent,
  SingleAxisComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import type { ChartProps } from '@/components/charts/chart'
import { GLChart, createGLChartRegistrar, rethrowGLImportError } from '@/components/charts/gl-chart'
import type { ScatterGLChartOption } from '@/lib/shadcn-echarts/core/types'

const registrar = createGLChartRegistrar(async () => {
  const { ScatterGLChart } = await import('echarts-gl/charts').catch(rethrowGLImportError)

  return [
    ScatterGLChart,
    TitleComponent,
    TooltipComponent,
    GridComponent,
    PolarComponent,
    GeoComponent,
    SingleAxisComponent,
    VisualMapComponent,
    LegendComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

export interface ScatterGLChartProps extends Omit<ChartProps, 'option'> {
  option: ScatterGLChartOption
}

export function ScatterGLChartComponent(props: ScatterGLChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { ScatterGLChartComponent as ScatterGLChart }
