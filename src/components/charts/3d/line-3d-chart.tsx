/**
 * Line 3D Chart component
 */

'use client'

import {
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import type { ChartProps } from '../../chart'
import { GLChart, createGLChartRegistrar, rethrowGLImportError } from '../../gl-chart'
import type { Line3DChartOption } from '../../../core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ Line3DChart }, { Grid3DComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    Line3DChart,
    Grid3DComponent,
    TitleComponent,
    TooltipComponent,
    VisualMapComponent,
    LegendComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

export interface Line3DChartProps extends Omit<ChartProps, 'option'> {
  option: Line3DChartOption
}

export function Line3DChartComponent(props: Line3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}
