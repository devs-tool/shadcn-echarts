/**
 * Surface 3D Chart component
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
import type { Surface3DChartOption } from '@/lib/shadcn-echarts/core/types'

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

export interface Surface3DChartProps extends Omit<ChartProps, 'option'> {
  option: Surface3DChartOption
}

export function Surface3DChartComponent(props: Surface3DChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { Surface3DChartComponent as Surface3DChart }
