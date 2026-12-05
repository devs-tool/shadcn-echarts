import { ScatterChart } from "echarts/charts";
import { GeoComponent, VisualMapComponent } from "echarts/components";
import * as echarts from "echarts/core";

import usaGeoJson from "./usa.geo.json";

export const USA_MAP_NAME = "USA";

export const USA_CHOROPLETH_DATA = [
  { name: "Alabama", value: 48 },
  { name: "Alaska", value: 22 },
  { name: "Arizona", value: 66 },
  { name: "Arkansas", value: 34 },
  { name: "California", value: 98 },
  { name: "Colorado", value: 74 },
  { name: "Connecticut", value: 62 },
  { name: "Delaware", value: 44 },
  { name: "District of Columbia", value: 86 },
  { name: "Florida", value: 88 },
  { name: "Georgia", value: 78 },
  { name: "Hawaii", value: 41 },
  { name: "Idaho", value: 36 },
  { name: "Illinois", value: 84 },
  { name: "Indiana", value: 58 },
  { name: "Iowa", value: 46 },
  { name: "Kansas", value: 42 },
  { name: "Kentucky", value: 49 },
  { name: "Louisiana", value: 52 },
  { name: "Maine", value: 28 },
  { name: "Maryland", value: 72 },
  { name: "Massachusetts", value: 82 },
  { name: "Michigan", value: 70 },
  { name: "Minnesota", value: 64 },
  { name: "Mississippi", value: 32 },
  { name: "Missouri", value: 56 },
  { name: "Montana", value: 24 },
  { name: "Nebraska", value: 38 },
  { name: "Nevada", value: 59 },
  { name: "New Hampshire", value: 45 },
  { name: "New Jersey", value: 80 },
  { name: "New Mexico", value: 39 },
  { name: "New York", value: 95 },
  { name: "North Carolina", value: 76 },
  { name: "North Dakota", value: 19 },
  { name: "Ohio", value: 73 },
  { name: "Oklahoma", value: 47 },
  { name: "Oregon", value: 68 },
  { name: "Pennsylvania", value: 79 },
  { name: "Rhode Island", value: 54 },
  { name: "South Carolina", value: 57 },
  { name: "South Dakota", value: 21 },
  { name: "Tennessee", value: 65 },
  { name: "Texas", value: 92 },
  { name: "Utah", value: 61 },
  { name: "Vermont", value: 26 },
  { name: "Virginia", value: 85 },
  { name: "Washington", value: 89 },
  { name: "West Virginia", value: 29 },
  { name: "Wisconsin", value: 60 },
  { name: "Wyoming", value: 16 },
  { name: "Puerto Rico", value: 37 },
];

let mapRegistered = false;

/**
 * Registers the static USA GeoJSON basemap once per client runtime for
 * MapChart, GeoChart, and LinesChart with zero external network fetches.
 */
export function ensureRegionsMapRegistered(): void {
  if (!mapRegistered) {
    echarts.use([GeoComponent, ScatterChart, VisualMapComponent]);
    echarts.registerMap(USA_MAP_NAME, usaGeoJson as never, {
      Alaska: { left: -131, top: 25, width: 15 },
      Hawaii: { left: -110, top: 28, width: 5 },
      "Puerto Rico": { left: -76, top: 26, width: 2 },
    });
    mapRegistered = true;
  }
}
