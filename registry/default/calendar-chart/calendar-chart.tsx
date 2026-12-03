/**
 * Calendar Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  CalendarComponent,
  VisualMapComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { CalendarChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      HeatmapChart,
      TitleComponent,
      TooltipComponent,
      CalendarComponent,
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

export interface CalendarChartProps extends Omit<ChartProps, 'option'> {
  option: CalendarChartOption
}

export function CalendarChartComponent(props: CalendarChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { CalendarChartComponent as CalendarChart }
