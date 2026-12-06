/**
 * Map 3D Chart component
 */

'use client'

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
import type { ChartProps } from '@/components/charts/chart'
import { GLChart, createGLChartRegistrar, rethrowGLImportError } from '@/components/charts/gl-chart'
import type { Map3DChartOption } from '@/lib/shadcn-echarts/core/types'

let map3DPatched = false

const registrar = createGLChartRegistrar(async () => {
  const [{ Map3DChart }, { Geo3DComponent }, map3DViewModule] = await Promise.all([
    import('echarts-gl/charts').catch(rethrowGLImportError),
    import('echarts-gl/components').catch(rethrowGLImportError),
    import('echarts-gl/lib/chart/map3D/Map3DView').catch(rethrowGLImportError),
  ])

  const Map3DView = map3DViewModule.default
  if (!map3DPatched && Map3DView?.prototype) {
    map3DPatched = true
    const origDispose = Map3DView.prototype.dispose
    if (typeof origDispose === 'function') {
      Map3DView.prototype.dispose = function () {
        if (!this._control) {
          this.groupGL?.removeAll?.()
          this._geo3DBuilder?.dispose?.()
          return
        }
        return origDispose.call(this)
      }
    }
  }

  return [
    Map3DChart,
    Geo3DComponent,
    TitleComponent,
    TooltipComponent,
    GeoComponent,
    VisualMapComponent,
    LegendComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

export interface Map3DChartProps extends Omit<ChartProps, 'option'> {
  option: Map3DChartOption
}

export function Map3DChartComponent(props: Map3DChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { Map3DChartComponent as Map3DChart }
