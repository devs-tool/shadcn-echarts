/**
 * Graph GL Chart component (WebGL-based)
 */

'use client'

import {
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import type { ChartProps } from '@/components/charts/chart'
import { GLChart, createGLChartRegistrar } from '@/components/charts/gl-chart'
import type { GraphGLChartOption } from '@/lib/shadcn-echarts/core/types'

let graphGLPatched = false

const registrar = createGLChartRegistrar(async () => {
  const [{ GraphGLChart }, graphGLViewModule] = await Promise.all([
    import('echarts-gl/charts'),
    import('echarts-gl/lib/chart/graphGL/GraphGLView'),
  ])

  const GraphGLView = graphGLViewModule.default
  if (!graphGLPatched && GraphGLView?.prototype) {
    graphGLPatched = true
    const origDispose = GraphGLView.prototype.dispose
    const origRemove = GraphGLView.prototype.remove
    const origUpdateCamera = GraphGLView.prototype._updateCamera

    if (typeof origDispose === 'function') {
      GraphGLView.prototype.dispose = function () {
        if (!this.viewGL?.layer?.renderer) {
          return
        }
        return origDispose.call(this)
      }
    }

    if (typeof origRemove === 'function') {
      GraphGLView.prototype.remove = function () {
        if (!this._control) {
          return
        }
        return origRemove.call(this)
      }
    }

    if (typeof origUpdateCamera === 'function') {
      GraphGLView.prototype._updateCamera = function (seriesModel, api) {
        const width = api.getWidth()
        const height = Math.max(api.getHeight(), 1)
        this.viewGL?.setViewport?.(0, 0, width, height, api.getDevicePixelRatio())
        const camera = this.viewGL?.camera
        const points = seriesModel?.getData?.()?.getLayout?.('points')
        if (!camera || !points || points.length < 2) {
          return origUpdateCamera.call(this, seriesModel, api)
        }

        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity
        for (let i = 0; i < points.length; i += 2) {
          const x = points[i]!
          const y = points[i + 1]!
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }

        const cx = (minX + maxX) / 2
        const cy = (minY + maxY) / 2
        if (cx > camera.left && cx < camera.right && cy < camera.bottom && cy > camera.top) {
          return
        }

        const aspect = width / height
        const dataWidth = Math.max(maxX - minX, 10)
        const dataHeight = Math.max(maxY - minY, 10)
        const spanW = Math.max(dataWidth, dataHeight * aspect) * 1.4
        const spanH = spanW / aspect

        camera.left = cx - spanW / 2
        camera.right = cx + spanW / 2
        camera.top = cy - spanH / 2
        camera.bottom = cy + spanH / 2
        camera.near = 0
        camera.far = 100
      }
    }
  }

  return [
    GraphGLChart,
    TitleComponent,
    TooltipComponent,
    VisualMapComponent,
    LegendComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

export interface GraphGLChartProps extends Omit<ChartProps, 'option'> {
  option: GraphGLChartOption
}

export function GraphGLChartComponent(props: GraphGLChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { GraphGLChartComponent as GraphGLChart }
