/**
 * Lines Chart component (Flow/Path charts)
 */

'use client'

import * as echarts from 'echarts/core'
import { LinesChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GeoComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { LinesChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      LinesChart,
      TitleComponent,
      TooltipComponent,
      GeoComponent,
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

export interface LinesChartProps extends Omit<ChartProps, 'option'> {
  option: LinesChartOption
}

export function LinesChartComponent(props: LinesChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { LinesChartComponent as LinesChart }
