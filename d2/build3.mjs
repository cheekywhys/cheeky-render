// d2/build3.mjs — the political «colour every country» layer (distances_2_map_test, 06.12): Natural Earth 50m countries
// (npm world-atlas), outer rings in lon/lat + a colour index from a greedy graph colouring of the land neighbours
// (Welsh–Powell order, the least-used free colour), so neighbours never share a colour. Greenland and Antarctica = −1 (ice).
//   node d2/build3.mjs   → d2/data/countries.json
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const topo = require('topojson-client');
const T = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const geoms = T.objects.countries.geometries, feats = topo.feature(T, T.objects.countries).features, nb = topo.neighbors(geoms);
const mp = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const ringArea = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
function clean(polys) {   // same antimeridian / pole handling as d2/build2.mjs
  return polys.map(p => p[0]).filter(r => ringArea(r) > 1e-6).map(r => {
    let lo = 1e9, hi = -1e9, la = 1e9; for (const [x, y] of r) { lo = Math.min(lo, x); hi = Math.max(hi, x); la = Math.min(la, y); }
    let q = r.slice(0, -1);
    if (hi - lo > 350 && la < -75) q = [...q, [q[q.length - 1][0], -85], [q[0][0], -85]];
    else if (hi - lo > 270) q = q.map(([x, y]) => [x < -150 ? x + 360 : x, y]);
    return q.map(([x, y]) => [Math.round(x * 1e3) / 1e3, Math.round(Math.max(-85, Math.min(85, y)) * 1e3) / 1e3]);
  });
}
const NC = 7, ICE = new Set(['Greenland', 'Antarctica']);
const col = new Array(feats.length).fill(-1), used = new Array(NC).fill(0);
const order = feats.map((f, i) => i).sort((a, b) => nb[b].length - nb[a].length);
let clash = 0;
for (const i of order) {
  if (ICE.has(feats[i].properties.name)) continue;
  const taken = new Set(nb[i].map(j => col[j]));
  let best = -1; for (let k = 0; k < NC; k++) if (!taken.has(k) && (best < 0 || used[k] < used[best])) best = k;
  if (best < 0) { best = 0; clash++; }
  col[i] = best; used[best]++;
}
const out = feats.map((f, i) => ({ n: f.properties.name, k: col[i], rings: clean(mp(f.geometry)) })).filter(f => f.rings.length);
writeFileSync(new URL('./data/countries.json', import.meta.url), JSON.stringify(out));
console.log('countries', out.length, 'colours used', used, 'clashes', clash);
