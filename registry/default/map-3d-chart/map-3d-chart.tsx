/**
 * Map 3D Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import {
  TitleComponent,
  TooltipComponent,
  GeoComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { Map3DChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      TitleComponent,
      TooltipComponent,
      GeoComponent,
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

export interface Map3DChartProps extends Omit<ChartProps, 'option'> {
  option: Map3DChartOption
}

export function Map3DChartComponent(props: Map3DChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { Map3DChartComponent as Map3DChart }
