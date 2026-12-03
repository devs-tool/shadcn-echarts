/**
 * Line 3D Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { Line3DChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      TitleComponent,
      TooltipComponent,
      GridComponent,
      LegendComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
    ])
    registered = true
  }
}

export interface Line3DChartProps extends Omit<ChartProps, 'option'> {
  option: Line3DChartOption
}

export function Line3DChartComponent(props: Line3DChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { Line3DChartComponent as Line3DChart }
