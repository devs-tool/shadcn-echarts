/**
 * Bar 3D Chart component
 */

'use client'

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
import type { Bar3DChartOption } from '@/lib/shadcn-echarts/core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Bar3DChart }, { Grid3DComponent, Geo3DComponent, GlobeComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    Bar3DChart,
    Grid3DComponent,
    Geo3DComponent,
    GlobeComponent,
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

export interface Bar3DChartProps extends Omit<ChartProps, 'option'> {
  option: Bar3DChartOption
}

export function Bar3DChartComponent(props: Bar3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { Bar3DChartComponent as Bar3DChart }
