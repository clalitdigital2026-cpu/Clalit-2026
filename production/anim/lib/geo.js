// Geographic data (Natural Earth via world-atlas) for maps drawn on canvases and in 3D.
import * as topo from 'topojson-client';
let _data;
export async function loadGeo() {
  if (_data) return _data;
  const t = await (await fetch('./node_modules/world-atlas/countries-50m.json')).json();
  const byName = {};
  for (const g of t.objects.countries.geometries) byName[g.properties.name] = g;
  const ringsOf = names => {
    const out = [];
    for (const n of names) { const g = byName[n]; if (!g) continue;
      const f = topo.feature(t, g); const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      for (const p of polys) out.push(p[0]); }
    return out;
  };
  // the land of Israel as one geographic shape: Israel + Judea & Samaria (and Gaza strip coastline), merged outline
  const landIL = topo.merge(t, ['Israel', 'Palestine'].map(n => byName[n]).filter(Boolean));
  const ilRings = landIL.coordinates.map(p => p[0]);
  const europe = ringsOf(['France', 'Germany', 'Netherlands', 'Belgium', 'Luxembourg', 'Switzerland', 'Austria', 'Italy', 'Spain', 'Portugal', 'Poland', 'Czechia', 'Slovakia', 'Hungary', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Albania', 'Macedonia', 'North Macedonia', 'Greece', 'Bulgaria', 'Romania', 'Denmark', 'United Kingdom', 'Ireland', 'Moldova', 'Ukraine', 'Belarus', 'Lithuania', 'Latvia', 'Estonia', 'Norway', 'Sweden', 'Finland', 'Turkey', 'Cyprus', 'N. Cyprus', 'Kosovo']);
  const neighbors = ringsOf(['Lebanon', 'Syria', 'Jordan', 'Egypt', 'Saudi Arabia', 'Iraq', 'Libya', 'Tunisia', 'Algeria', 'Morocco']);
  _data = { ilRings, europe, neighbors };
  return _data;
}
// project lon/lat into a canvas box
export function projector(lon0, lon1, lat0, lat1, x, y, w, h) {
  const k = Math.cos((lat0 + lat1) / 2 * Math.PI / 180);
  const sx = w / ((lon1 - lon0) * k), sy = h / (lat1 - lat0); const s = Math.min(sx, sy);
  const ox = x + (w - (lon1 - lon0) * k * s) / 2, oy = y + (h - (lat1 - lat0) * s) / 2;
  return ([lon, lat]) => [ox + (lon - lon0) * k * s, oy + (lat1 - lat) * s];
}
export function drawRings(ctx, rings, proj) {
  ctx.beginPath();
  for (const r of rings) r.forEach((p, i) => { const [x, y] = proj(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
}
