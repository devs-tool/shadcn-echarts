/**
 * Matrix Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  CalendarComponent,
  MatrixComponent,
  VisualMapComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { MatrixChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      HeatmapChart,
      TitleComponent,
      TooltipComponent,
      GridComponent,
      CalendarComponent,
      MatrixComponent,
      VisualMapComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
      SVGRenderer,
    ])
    registered = true
  }
}

export interface MatrixChartProps extends Omit<ChartProps, 'option'> {
  option: MatrixChartOption
}

export function MatrixChartComponent(props: MatrixChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { MatrixChartComponent as MatrixChart }
