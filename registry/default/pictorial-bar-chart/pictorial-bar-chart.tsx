/**
 * Pictorial Bar Chart component
 */

'use client'

import * as echarts from 'echarts/core'
import { PictorialBarChart } from 'echarts/charts'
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
import type { PictorialBarChartOption } from '@/lib/shadcn-echarts/core/types'

// Register required components synchronously at module load
let registered = false
if (!registered) {
  echarts.use([
    PictorialBarChart,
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

export interface PictorialBarChartProps extends Omit<ChartProps, 'option'> {
  option: PictorialBarChartOption
}

export function PictorialBarChartComponent(props: PictorialBarChartProps): React.JSX.Element {
  return <Chart {...props} />
}

export { PictorialBarChartComponent as PictorialBarChart }
