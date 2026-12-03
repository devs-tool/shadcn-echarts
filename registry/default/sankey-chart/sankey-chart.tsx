/**
 * Sankey Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { SankeyChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { SankeyChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      SankeyChart,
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

export interface SankeyChartProps extends Omit<ChartProps, 'option'> {
  option: SankeyChartOption
}

export function SankeyChartComponent(props: SankeyChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { SankeyChartComponent as SankeyChart }
