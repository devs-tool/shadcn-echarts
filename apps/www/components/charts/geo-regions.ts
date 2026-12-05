import { ScatterChart } from "echarts/charts";
import { GeoComponent, VisualMapComponent } from "echarts/components";
import * as echarts from "echarts/core";

import usaGeoJson from "./usa.geo.json";

export const USA_MAP_NAME = "USA";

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
