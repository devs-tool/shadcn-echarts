/**
 * Scatter 3D Chart component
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
import type { Scatter3DChartOption } from '@/lib/shadcn-echarts/core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Scatter3DChart }, { Grid3DComponent, Geo3DComponent, GlobeComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    Scatter3DChart,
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

export interface Scatter3DChartProps extends Omit<ChartProps, 'option'> {
  option: Scatter3DChartOption
}

export function Scatter3DChartComponent(props: Scatter3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { Scatter3DChartComponent as Scatter3DChart }
