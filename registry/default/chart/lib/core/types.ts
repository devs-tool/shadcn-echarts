/**
 * Core TypeScript types for @devstool/shadcn-echarts
 * 
 * Leverages ECharts' ComposeOption pattern for strict type safety.
 */

import type { ComposeOption } from 'echarts/core'
import type { CSSProperties } from 'react'
import type {
  // Series option types
  BarSeriesOption,
  LineSeriesOption,
  PieSeriesOption,
  ScatterSeriesOption,
  RadarSeriesOption,
  MapSeriesOption,
  TreeSeriesOption,
  TreemapSeriesOption,
  GraphSeriesOption,
  GaugeSeriesOption,
  FunnelSeriesOption,
  ParallelSeriesOption,
  SankeySeriesOption,
  BoxplotSeriesOption,
  CandlestickSeriesOption,
  HeatmapSeriesOption,
  LinesSeriesOption,
  PictorialBarSeriesOption,
  ThemeRiverSeriesOption,
  SunburstSeriesOption,
  CustomSeriesOption,
  ChordSeriesOption,
} from 'echarts/charts'
import type {
  // Component option types
  TitleComponentOption,
  TooltipComponentOption,
  LegendComponentOption,
  GridComponentOption,
  RadarComponentOption,
  GeoComponentOption,
  ParallelComponentOption,
  CalendarComponentOption,
  DatasetComponentOption,
} from 'echarts/components'

/**
 * Common component options used across all charts
 */
type CommonComponentOptions =
  | TitleComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | GridComponentOption
  | DatasetComponentOption

/**
 * Chart type specific option types
 * These will be used for individual chart components
 */
export type BarChartOption = ComposeOption<
  | BarSeriesOption
  | CommonComponentOptions
>

export type LineChartOption = ComposeOption<
  | LineSeriesOption
  | CommonComponentOptions
>

export type PieChartOption = ComposeOption<
  | PieSeriesOption
  | CommonComponentOptions
>

export type ScatterChartOption = ComposeOption<
  | ScatterSeriesOption
  | CommonComponentOptions
>

export type AreaChartOption = ComposeOption<
  | LineSeriesOption
  | CommonComponentOptions
>

export type RadarChartOption = ComposeOption<
  | RadarSeriesOption
  | RadarComponentOption
  | CommonComponentOptions
>

export type MapChartOption = ComposeOption<
  | MapSeriesOption
  | GeoComponentOption
  | CommonComponentOptions
>

export type TreeChartOption = ComposeOption<
  | TreeSeriesOption
  | CommonComponentOptions
>

export type TreemapChartOption = ComposeOption<
  | TreemapSeriesOption
  | CommonComponentOptions
>

export type GraphChartOption = ComposeOption<
  | GraphSeriesOption
  | CommonComponentOptions
>

export type GaugeChartOption = ComposeOption<
  | GaugeSeriesOption
  | CommonComponentOptions
>

export type FunnelChartOption = ComposeOption<
  | FunnelSeriesOption
  | CommonComponentOptions
>

export type ParallelChartOption = ComposeOption<
  | ParallelSeriesOption
  | ParallelComponentOption
  | CommonComponentOptions
>

export type SankeyChartOption = ComposeOption<
  | SankeySeriesOption
  | CommonComponentOptions
>

export type BoxplotChartOption = ComposeOption<
  | BoxplotSeriesOption
  | CommonComponentOptions
>

export type CandlestickChartOption = ComposeOption<
  | CandlestickSeriesOption
  | CommonComponentOptions
>

export type HeatmapChartOption = ComposeOption<
  | HeatmapSeriesOption
  | CommonComponentOptions
>

export type LinesChartOption = ComposeOption<
  | LinesSeriesOption
  | CommonComponentOptions
>

export type PictorialBarChartOption = ComposeOption<
  | PictorialBarSeriesOption
  | CommonComponentOptions
>

export type ThemeRiverChartOption = ComposeOption<
  | ThemeRiverSeriesOption
  | CommonComponentOptions
>

export type SunburstChartOption = ComposeOption<
  | SunburstSeriesOption
  | CommonComponentOptions
>

export type CustomChartOption = ComposeOption<
  | CustomSeriesOption
  | CommonComponentOptions
>

export type CalendarChartOption = ComposeOption<
  | CalendarComponentOption
  | CommonComponentOptions
>

export type ChordChartOption = ComposeOption<
  | ChordSeriesOption
  | CommonComponentOptions
>

/**
 * Matrix Chart Option
 * 
 * Matrix charts use heatmap series with calendar component for time-based visualization
 */
export type MatrixChartOption = ComposeOption<
  | HeatmapSeriesOption
  | CalendarComponentOption
  | CommonComponentOptions
>

/**
 * Geo Chart Option
 * 
 * Geo charts are an alias for Map charts with GeoComponent support
 */
export type GeoChartOption = MapChartOption

/**
 * 3D/WebGL Chart Option Types
 * 
 * Extends EChartsCoreOption with 3D/WebGL coordinate systems and series helpers
 * for echarts-gl while remaining compatible with all native ECharts options.
 */
import type { EChartsCoreOption, EChartsType } from 'echarts/core'

export type Axis3DBound =
  | number
  | string
  | ((extent: { min: number; max: number }) => number | string | null | undefined)

export interface Axis3DOption {
  show?: boolean
  type?: 'value' | 'category' | 'time' | 'log'
  name?: string
  data?: unknown[]
  min?: Axis3DBound
  max?: Axis3DBound
  splitNumber?: number
  axisLine?: Record<string, unknown>
  axisTick?: Record<string, unknown>
  axisLabel?: Record<string, unknown>
  splitLine?: Record<string, unknown>
  [key: string]: unknown
}

export interface ViewControl3DOption {
  projection?: 'perspective' | 'orthographic'
  autoRotate?: boolean
  autoRotateSpeed?: number
  distance?: number
  minDistance?: number
  maxDistance?: number
  alpha?: number
  beta?: number
  rotateSensitivity?: number | [number, number]
  zoomSensitivity?: number
  panSensitivity?: number | [number, number]
  [key: string]: unknown
}

export interface Grid3DOption {
  show?: boolean
  boxWidth?: number
  boxHeight?: number
  boxDepth?: number
  environment?: string | Record<string, unknown>
  light?: Record<string, unknown>
  postEffect?: Record<string, unknown>
  viewControl?: ViewControl3DOption
  axisLine?: Record<string, unknown>
  axisTick?: Record<string, unknown>
  axisLabel?: Record<string, unknown>
  splitLine?: Record<string, unknown>
  axisPointer?: Record<string, unknown>
  [key: string]: unknown
}

export interface Globe3DOption {
  show?: boolean
  baseColor?: string
  baseTexture?: string | HTMLCanvasElement | HTMLImageElement | EChartsType
  heightTexture?: string | HTMLCanvasElement | HTMLImageElement | EChartsType
  displacementTexture?: string | HTMLCanvasElement | HTMLImageElement
  displacementScale?: number
  globeRadius?: number
  globeOuterRadius?: number
  environment?: string | Record<string, unknown>
  shading?: 'color' | 'lambert' | 'realistic'
  light?: Record<string, unknown>
  atmosphere?: Record<string, unknown>
  viewControl?: ViewControl3DOption
  layers?: Record<string, unknown>[]
  [key: string]: unknown
}

export interface Geo3DOption {
  show?: boolean
  map?: string
  boxWidth?: number
  boxHeight?: number
  boxDepth?: number
  regionHeight?: number
  environment?: string | Record<string, unknown>
  shading?: 'color' | 'lambert' | 'realistic'
  light?: Record<string, unknown>
  itemStyle?: Record<string, unknown>
  emphasis?: Record<string, unknown>
  label?: Record<string, unknown>
  viewControl?: ViewControl3DOption
  regions?: Record<string, unknown>[]
  [key: string]: unknown
}

export interface Cartesian3DOptionExtension {
  xAxis3D?: Axis3DOption | Axis3DOption[]
  yAxis3D?: Axis3DOption | Axis3DOption[]
  zAxis3D?: Axis3DOption | Axis3DOption[]
  grid3D?: Grid3DOption | Grid3DOption[]
}

export type Globe3DChartOption = EChartsCoreOption & {
  globe?: Globe3DOption | Globe3DOption[]
}
export type Bar3DChartOption = EChartsCoreOption & Cartesian3DOptionExtension & {
  globe?: Globe3DOption | Globe3DOption[]
  geo3D?: Geo3DOption | Geo3DOption[]
}
export type Scatter3DChartOption = EChartsCoreOption & Cartesian3DOptionExtension & {
  globe?: Globe3DOption | Globe3DOption[]
  geo3D?: Geo3DOption | Geo3DOption[]
}
export type Surface3DChartOption = EChartsCoreOption & Cartesian3DOptionExtension
export type Map3DChartOption = EChartsCoreOption & {
  geo3D?: Geo3DOption | Geo3DOption[]
}
export type Lines3DChartOption = EChartsCoreOption & {
  globe?: Globe3DOption | Globe3DOption[]
  geo3D?: Geo3DOption | Geo3DOption[]
  grid3D?: never
  xAxis3D?: never
  yAxis3D?: never
  zAxis3D?: never
}
export type Line3DChartOption = EChartsCoreOption & Cartesian3DOptionExtension
export type ScatterGLChartOption = EChartsCoreOption
export type LinesGLChartOption = EChartsCoreOption
export type GraphGLChartOption = EChartsCoreOption

/**
 * ECharts loading options
 */
export interface LoadingOption {
  text?: string
  color?: string
  textColor?: string
  maskColor?: string
  zlevel?: number
  fontSize?: number
  showSpinner?: boolean
  spinnerRadius?: number
  lineWidth?: number
  fontWeight?: string | number
  fontStyle?: string
  fontFamily?: string
}

/**
 * ECharts event handler type
 */
export type EChartsEventHandler = (params: unknown) => void

/**
 * Chart component props base interface
 */
export interface BaseChartProps {
  /** Chart width */
  width?: number | string
  /** Chart height */
  height?: number | string
  /** Theme name ('light', 'dark', or custom) */
  theme?: string
  /**
   * Apply the built-in shadcn-style minimal defaults preset.
   *
   * Defaults to `true`. Set to `false` to opt out and use raw ECharts defaults.
   */
  preset?: boolean
  /** Whether to enable SSR mode */
  ssr?: boolean
  /** Renderer type ('canvas' or 'svg') */
  renderer?: 'canvas' | 'svg'
  /** Loading state */
  loading?: boolean
  /** Loading options */
  loadingOption?: LoadingOption
  /** Chart option (for advanced usage) */
  option?: EChartsCoreOption
  /** Event handlers */
  onEvents?: Record<string, EChartsEventHandler>
  /** Chart style */
  style?: CSSProperties
  /** Chart className */
  className?: string
  /** Auto-resize */
  autoResize?: boolean
  /**
   * Run an initial mount animation sequence for charts with series data.
   *
   * When enabled, the chart briefly applies an inert option frame and then
   * applies the real option to ensure a visible first-load entrance animation.
   *
   * Defaults to `true`.
   */
  animateOnMount?: boolean
  /**
   * Delay (ms) before applying the real option in the mount animation sequence.
   *
   * Defaults to `16` (roughly one frame at 60Hz).
   */
  animateOnMountDelayMs?: number
}

/**
 * SSR rendering options
 */
export interface SSRRenderOptions {
  /** Chart width (required for SSR) */
  width: number
  /** Chart height (required for SSR) */
  height: number
  /** Renderer type (SVG string rendering requires the 'svg' renderer) */
  renderer?: 'svg'
  /** Whether to include animations */
  animation?: boolean
}

/**
 * Union type of all 2D chart options
 */
export type ChartOption2D =
  | BarChartOption
  | LineChartOption
  | PieChartOption
  | ScatterChartOption
  | AreaChartOption
  | RadarChartOption
  | MapChartOption
  | GeoChartOption
  | TreeChartOption
  | TreemapChartOption
  | GraphChartOption
  | GaugeChartOption
  | FunnelChartOption
  | ParallelChartOption
  | SankeyChartOption
  | BoxplotChartOption
  | CandlestickChartOption
  | HeatmapChartOption
  | MatrixChartOption
  | LinesChartOption
  | PictorialBarChartOption
  | ThemeRiverChartOption
  | SunburstChartOption
  | CustomChartOption
  | CalendarChartOption
  | ChordChartOption

/**
 * Union type of all 3D/WebGL chart options
 */
export type ChartOption3D =
  | Globe3DChartOption
  | Bar3DChartOption
  | Scatter3DChartOption
  | Surface3DChartOption
  | Map3DChartOption
  | Lines3DChartOption
  | Line3DChartOption
  | ScatterGLChartOption
  | LinesGLChartOption
  | GraphGLChartOption

/**
 * Union type of all chart options (2D and 3D/WebGL)
 */
export type ChartOption = ChartOption2D | ChartOption3D | EChartsCoreOption
