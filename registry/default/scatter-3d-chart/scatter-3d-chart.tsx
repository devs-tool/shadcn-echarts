/**
 * Scatter 3D Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { Scatter3DChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      TitleComponent,
      TooltipComponent,
      GridComponent,
      VisualMapComponent,
      LegendComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
    ])
    registered = true
  }
}

export interface Scatter3DChartProps extends Omit<ChartProps, 'option'> {
  option: Scatter3DChartOption
}

export function Scatter3DChartComponent(props: Scatter3DChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { Scatter3DChartComponent as Scatter3DChart }
