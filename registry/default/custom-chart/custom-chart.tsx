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
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer, SVGRenderer } from 'echarts/renderers'
import { Chart, type ChartProps } from '@/components/charts/chart'
import type { CustomChartOption } from '@/lib/shadcn-echarts/core/types'

// Register required components synchronously at module load
let registered = false
if (!registered) {
  echarts.use([
    CustomChart,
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

export interface CustomChartProps extends Omit<ChartProps, 'option'> {
  option: CustomChartOption
}

export function CustomChartComponent(props: CustomChartProps): React.JSX.Element {
  return <Chart {...props} />
}

export { CustomChartComponent as CustomChart }
