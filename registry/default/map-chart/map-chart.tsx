/**
 * Map Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { MapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GeoComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { MapChartOption } from '@/lib/shadcn-echarts/core/types'

// Lazily register required ECharts components on first render (side-effect-free module)
let registered = false
function registerChart(): void {
  if (!registered) {
    echarts.use([
      MapChart,
      TitleComponent,
      TooltipComponent,
      LegendComponent,
      GeoComponent,
      DatasetComponent,
      LabelLayout,
      UniversalTransition,
      CanvasRenderer,
      SVGRenderer,
    ])
    registered = true
  }
}

export interface MapChartProps extends Omit<ChartProps, 'option'> {
  option: MapChartOption
}

export function MapChartComponent(props: MapChartProps): React.JSX.Element {
  registerChart()
  return <Chart {...props} />
}

export { MapChartComponent as MapChart }
