/**
 * Candlestick Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { CandlestickChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { CandlestickChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      CandlestickChart,
      TitleComponent,
      TooltipComponent,
      GridComponent,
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

export interface CandlestickChartProps extends Omit<ChartProps, 'option'> {
  option: CandlestickChartOption
}

export function CandlestickChartComponent(props: CandlestickChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { CandlestickChartComponent as CandlestickChart }
