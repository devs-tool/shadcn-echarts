/**
 * Gauge Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { GaugeChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { GaugeChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      GaugeChart,
      TitleComponent,
      TooltipComponent,
      LegendComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
      SVGRenderer,
    ])
    registered = true
  }
}

export interface GaugeChartProps extends Omit<ChartProps, 'option'> {
  option: GaugeChartOption
}

export function GaugeChartComponent(props: GaugeChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { GaugeChartComponent as GaugeChart }
