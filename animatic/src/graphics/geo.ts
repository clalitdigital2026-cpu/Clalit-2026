import { feature, mesh } from "topojson-client";
import type { FeatureCollection, Geometry, MultiLineString } from "geojson";
import world from "world-atlas/countries-50m.json";
import type { Topology, GeometryCollection } from "topojson-specification";

const topo = world as unknown as Topology<{ countries: GeometryCollection }>;

export const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<
  Geometry,
  { name: string }
>;

export const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b) as MultiLineString;

export const ISO = {
  israel: "376",
  iran: "364",
  lebanon: "422",
  syria: "760",
  usa: "840",
  palestine: "275",
} as const;

export const PLACES = {
  jerusalem: [35.2137, 31.7683] as [number, number],
  newYork: [-73.9855, 40.758] as [number, number],
  tehran: [51.389, 35.6892] as [number, number],
  beirut: [35.5018, 33.8938] as [number, number],
};
