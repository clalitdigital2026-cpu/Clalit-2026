import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-110m.json";
import type { Topology, GeometryCollection } from "topojson-specification";

const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
export const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
export const ISO = { israel: "376", iran: "364", lebanon: "422", usa: "840" } as const;
