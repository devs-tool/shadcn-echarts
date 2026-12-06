/**
 * Surface 3D Chart component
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
import type { Surface3DChartOption } from '../../../core/types'

const registrar = createGLChartRegistrar(async () => {
  const [{ SurfaceChart }, { Grid3DComponent }] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
  ])

  return [
    SurfaceChart,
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

export interface Surface3DChartProps extends Omit<ChartProps, 'option'> {
  option: Surface3DChartOption
}

export function Surface3DChartComponent(props: Surface3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}
