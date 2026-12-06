declare module 'echarts-gl' {
  const echartsGL: unknown
  export default echartsGL
}

declare module 'echarts-gl/charts' {
  type EChartsExtension = Exclude<Parameters<typeof import('echarts/core').use>[0], unknown[]>

  export const Bar3DChart: EChartsExtension
  export const Line3DChart: EChartsExtension
  export const Scatter3DChart: EChartsExtension
  export const Lines3DChart: EChartsExtension
  export const Polygons3DChart: EChartsExtension
  export const SurfaceChart: EChartsExtension
  export const Map3DChart: EChartsExtension
  export const ScatterGLChart: EChartsExtension
  export const GraphGLChart: EChartsExtension
  export const FlowGLChart: EChartsExtension
  export const LinesGLChart: EChartsExtension
}

declare module 'echarts-gl/components' {
  type EChartsExtension = Exclude<Parameters<typeof import('echarts/core').use>[0], unknown[]>

  export const Grid3DComponent: EChartsExtension
  export const Geo3DComponent: EChartsExtension
  export const GlobeComponent: EChartsExtension
  export const Mapbox3DComponent: EChartsExtension
  export const Maptalks3DComponent: EChartsExtension
}

declare module 'echarts-gl/lib/util/graphicGL' {
  const graphicGL: {
    Shader?: {
      import: (shaderCode: string) => void
    }
  }
  export default graphicGL
}

declare module 'echarts-gl/lib/util/shader/lines3D.glsl' {
  const shaderCode: string
  export default shaderCode
}

declare module 'echarts-gl/lib/chart/linesGL/LinesGLView' {
  type LinesGLGeometry = {
    dynamic?: boolean
    useNativeLine?: boolean
    setVertexCount?: (count: number) => void
    dirty?: () => void
  }
  const LinesGLView: {
    prototype: {
      _createLinesMesh?: (seriesModel: unknown) => {
        geometry?: LinesGLGeometry
      }
      _updateLinesMesh?: (
        seriesModel: unknown,
        linesMesh: { geometry?: LinesGLGeometry },
        start?: number,
        end?: number,
      ) => void
    }
  }
  export default LinesGLView
}

declare module 'echarts-gl/lib/chart/map3D/Map3DView' {
  const Map3DView: {
    prototype: {
      _control?: { dispose?: () => void }
      groupGL?: { removeAll?: () => void }
      _geo3DBuilder?: { dispose?: () => void }
      dispose?: () => void
    }
  }
  export default Map3DView
}

declare module 'echarts-gl/lib/chart/graphGL/GraphGLView' {
  type ForceLayoutInstance = {
    dispose?: (renderer?: unknown) => void
    _worker?: { terminate?: () => void }
    _framebuffer?: unknown
  }
  const GraphGLView: {
    prototype: {
      viewGL?: {
        layer?: { renderer?: unknown }
        camera?: { left: number; right: number; top: number; bottom: number; near: number; far: number }
        setViewport?: (x: number, y: number, w: number, h: number, dpr: number) => void
      }
      groupGL?: { removeAll?: () => void }
      _pointsBuilder?: { dispose?: () => void }
      _control?: { dispose?: () => void }
      _layoutId?: number
      _layouting?: boolean
      _forceLayoutInstance?: ForceLayoutInstance | null
      _forceLayoutInstanceToDispose?: ForceLayoutInstance | null
      dispose?: () => void
      remove?: () => void
      _updateCamera?: (
        seriesModel: { getData?: () => { getLayout?: (name: string) => ArrayLike<number> | undefined } },
        api: { getWidth: () => number; getHeight: () => number; getDevicePixelRatio: () => number },
      ) => void
    }
  }
  export default GraphGLView
}
