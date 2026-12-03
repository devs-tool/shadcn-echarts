/**
 * Heatmap Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  VisualMapComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { HeatmapChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      HeatmapChart,
      TitleComponent,
      TooltipComponent,
      GridComponent,
      LegendComponent,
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

export interface HeatmapChartProps extends Omit<ChartProps, 'option'> {
  option: HeatmapChartOption
}

export function HeatmapChartComponent(props: HeatmapChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { HeatmapChartComponent as HeatmapChart }
