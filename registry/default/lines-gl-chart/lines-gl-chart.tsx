/**
 * Lines GL Chart component (WebGL-based)
 */

'use client'

import {
  TitleComponent,
  TooltipComponent,
  GeoComponent,
  GridComponent,
  VisualMapComponent,
  LegendComponent,
  DatasetComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import type { ChartProps } from '@/components/charts/chart'
import { GLChart, createGLChartRegistrar } from '@/components/charts/gl-chart'
import type { LinesGLChartOption } from '@/lib/shadcn-echarts/core/types'

let linesGLPatched = false

const registrar = createGLChartRegistrar(async () => {
  const [{ LinesGLChart }, graphicGLModule, lines3DShaderModule, linesGLViewModule] =
    await Promise.all([
      import('echarts-gl/charts'),
      import('echarts-gl/lib/util/graphicGL'),
      import('echarts-gl/lib/util/shader/lines3D.glsl'),
      import('echarts-gl/lib/chart/linesGL/LinesGLView'),
    ])

  graphicGLModule.default?.Shader?.import(lines3DShaderModule.default)

  const LinesGLView = linesGLViewModule.default
  if (!linesGLPatched && LinesGLView?.prototype) {
    linesGLPatched = true
    const origCreateLinesMesh = LinesGLView.prototype._createLinesMesh
    const origUpdateLinesMesh = LinesGLView.prototype._updateLinesMesh

    if (typeof origCreateLinesMesh === 'function') {
      LinesGLView.prototype._createLinesMesh = function (seriesModel: unknown) {
        const mesh = origCreateLinesMesh.call(this, seriesModel)
        const model = seriesModel as { get?: (path: string) => unknown } | null
        const width = model?.get?.('lineStyle.width')
        if (mesh?.geometry) {
          // Upstream sets dynamic:false so claygl caches VAOs and skips color/attribute re-uploads on theme switch
          mesh.geometry.dynamic = true
          if (typeof width === 'number' && width > 1) {
            mesh.geometry.useNativeLine = false
          }
        }
        return mesh
      }
    }

    if (typeof origUpdateLinesMesh === 'function') {
      LinesGLView.prototype._updateLinesMesh = function (
        seriesModel: unknown,
        linesMesh: { geometry?: { dynamic?: boolean; useNativeLine?: boolean; dirty?: () => void } },
        start?: number,
        end?: number,
      ) {
        origUpdateLinesMesh.call(this, seriesModel, linesMesh, start, end)
        if (linesMesh?.geometry) {
          linesMesh.geometry.dynamic = true
          // echarts-gl omits geometry.dirty() when vertexCount is unchanged (e.g. theme/color updates)
          linesMesh.geometry.dirty?.()
        }
      }
    }
  }

  return [
    LinesGLChart,
    TitleComponent,
    TooltipComponent,
    GeoComponent,
    GridComponent,
    VisualMapComponent,
    LegendComponent,
    DatasetComponent,
    LabelLayout,
    UniversalTransition,
    CanvasRenderer,
  ]
})

export interface LinesGLChartProps extends Omit<ChartProps, 'option'> {
  option: LinesGLChartOption
}

export function LinesGLChartComponent(props: LinesGLChartProps): React.JSX.Element {
  return <GLChart registrar={registrar} {...props} />
}

export { LinesGLChartComponent as LinesGLChart }
