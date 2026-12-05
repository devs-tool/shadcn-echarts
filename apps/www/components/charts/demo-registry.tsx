"use client";

import type * as React from "react";

import {
  BoxplotLatencyDemo,
  ChordFlowDemo,
  CustomRangeDemo,
  GeoRegionsDemo,
  GraphNetworkDemo,
  LinesRoutesDemo,
  MapChoroplethDemo,
  MatrixCorrelationDemo,
  ParallelMetricsDemo,
  PictorialEqualizerDemo,
  SankeyTrafficDemo,
  SunburstTaxonomyDemo,
  ThemeRiverTrendsDemo,
  TreeHierarchyDemo,
} from "@/components/charts/extended-demos";
import {
  AreaTelemetryDemo,
  BarContributionDemo,
  CalendarActivityDemo,
  CandlestickDemo,
  FunnelPipelineDemo,
  GaugeUtilizationDemo,
  HeatmapActivityDemo,
  LinePercentilesDemo,
  PieDistributionDemo,
  RadarCapabilityDemo,
  ScatterCorrelationDemo,
  TreemapBundleDemo,
} from "@/components/charts/showcase-demos";

export const SHOWCASE_DEMO_MAP: Record<
  string,
  React.ComponentType<{ height?: number }>
> = {
  "area-chart": AreaTelemetryDemo,
  "bar-chart": BarContributionDemo,
  "boxplot-chart": BoxplotLatencyDemo,
  "calendar-chart": CalendarActivityDemo,
  "candlestick-chart": CandlestickDemo,
  "chord-chart": ChordFlowDemo,
  "custom-chart": CustomRangeDemo,
  "funnel-chart": FunnelPipelineDemo,
  "gauge-chart": GaugeUtilizationDemo,
  "geo-chart": GeoRegionsDemo,
  "graph-chart": GraphNetworkDemo,
  "heatmap-chart": HeatmapActivityDemo,
  "line-chart": LinePercentilesDemo,
  "lines-chart": LinesRoutesDemo,
  "map-chart": MapChoroplethDemo,
  "matrix-chart": MatrixCorrelationDemo,
  "parallel-chart": ParallelMetricsDemo,
  "pictorial-bar-chart": PictorialEqualizerDemo,
  "pie-chart": PieDistributionDemo,
  "radar-chart": RadarCapabilityDemo,
  "sankey-chart": SankeyTrafficDemo,
  "scatter-chart": ScatterCorrelationDemo,
  "sunburst-chart": SunburstTaxonomyDemo,
  "theme-river-chart": ThemeRiverTrendsDemo,
  "tree-chart": TreeHierarchyDemo,
  "treemap-chart": TreemapBundleDemo,
};
