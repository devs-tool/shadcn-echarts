/**
 * Scatter GL Chart component (WebGL-based)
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
import type { ScatterGLChartOption } from '@/lib/shadcn-echarts/core/types'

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

export interface ScatterGLChartProps extends Omit<ChartProps, 'option'> {
  option: ScatterGLChartOption
}

export function ScatterGLChartComponent(props: ScatterGLChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { ScatterGLChartComponent as ScatterGLChart }
