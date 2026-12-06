/**
 * Globe 3D Chart component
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
import type { ChartProps } from '../../chart'
import { GLChart, createGLChartRegistrar, rethrowGLImportError } from '../../gl-chart'
import type { Globe3DChartOption } from '../../../core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Bar3DChart, Scatter3DChart, Lines3DChart }, { GlobeComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    GlobeComponent,
    Bar3DChart,
    Scatter3DChart,
    Lines3DChart,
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

export interface Globe3DChartProps extends Omit<ChartProps, 'option'> {
  option: Globe3DChartOption
}

export function Globe3DChartComponent(props: Globe3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}
