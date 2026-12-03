/**
 * Custom Chart component (renderItem-based)
 */

'use client'

import * as echarts from 'echarts/core'
import { CustomChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  PolarComponent,
  GeoComponent,
  CalendarComponent,
  SingleAxisComponent,
  MatrixComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { CustomChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      CustomChart,
      TitleComponent,
      TooltipComponent,
      GridComponent,
      PolarComponent,
      GeoComponent,
      CalendarComponent,
      SingleAxisComponent,
      MatrixComponent,
      VisualMapComponent,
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

export interface CustomChartProps extends Omit<ChartProps, 'option'> {
  option: CustomChartOption
}

export function CustomChartComponent(props: CustomChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { CustomChartComponent as CustomChart }
