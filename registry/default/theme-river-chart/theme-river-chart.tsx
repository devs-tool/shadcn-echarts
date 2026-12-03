/**
 * Theme River Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { ThemeRiverChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  SingleAxisComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { ThemeRiverChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      ThemeRiverChart,
      TitleComponent,
      TooltipComponent,
      LegendComponent,
      SingleAxisComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
      SVGRenderer,
    ])
    registered = true
  }
}

export interface ThemeRiverChartProps extends Omit<ChartProps, 'option'> {
  option: ThemeRiverChartOption
}

export function ThemeRiverChartComponent(props: ThemeRiverChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { ThemeRiverChartComponent as ThemeRiverChart }
