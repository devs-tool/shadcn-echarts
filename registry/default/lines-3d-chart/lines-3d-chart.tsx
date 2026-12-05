/**
 * Lines 3D Chart component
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
import { GLChart, createGLChartRegistrar } from '@/components/charts/gl-chart'
import type { Lines3DChartOption } from '@/lib/shadcn-echarts/core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Lines3DChart }, { GlobeComponent, Geo3DComponent, Grid3DComponent }] = await Promise.all([
    import('echarts-gl/charts'),
    import('echarts-gl/components'),
  ])

  return [
    Lines3DChart,
    GlobeComponent,
    Geo3DComponent,
    Grid3DComponent,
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

export interface Lines3DChartProps extends Omit<ChartProps, 'option'> {
  option: Lines3DChartOption
}

export function Lines3DChartComponent(props: Lines3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { Lines3DChartComponent as Lines3DChart }
