// d2/build2.mjs — extra map data for the NEW 2D style (05.12): country outlines of the pair countries (for the thick
// dashed outline on the cartoon map) and the coast rings around the four reaction places (the live scenes are drawn on
// the real coast). Natural Earth 10m via npm world-atlas (map_test/node_modules), same cleaning as d2/build.mjs.
//   node d2/build2.mjs   → d2/data/outlines.json, d2/data/places.json
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../map_test/package.json', import.meta.url));
const topo = require('topojson-client'), pc = require('polygon-clipping');
const WA = p => JSON.parse(readFileSync(new URL(`../map_test/node_modules/world-atlas/${p}`, import.meta.url)));
const C10 = WA('countries-10m.json');
const feats = topo.feature(C10, C10.objects.countries).features;
const mp = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const ringArea = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
function clean(polys) {
  return polys.map(p => p.filter(r => ringArea(r) > 1e-9).map(r => {
    let lo = 1e9, hi = -1e9, la = 1e9; for (const [x, y] of r) { lo = Math.min(lo, x); hi = Math.max(hi, x); la = Math.min(la, y); }
    let q = r.slice(0, -1);
    if (hi - lo > 350 && la < -75) q = [...q, [q[q.length - 1][0], -85], [q[0][0], -85]];
    else if (hi - lo > 270) q = q.map(([x, y]) => [x < -150 ? x + 360 : x, y]);
    q = q.map(([x, y]) => [x, Math.max(-85, Math.min(85, y))]);
    q.push(q[0]); return q;
  })).filter(p => p.length);
}
const NAME = { 'United States of America': 'US', 'Russia': 'RU', 'Netherlands': 'NL', 'Aruba': 'NL', 'Venezuela': 'VE', 'France': 'FR',
  'St. Pierre and Miquelon': 'FR', 'Canada': 'CA', 'Norway': 'NO', 'Australia': 'AU' };
const ctry = {}; for (const f of feats) { const id = NAME[f.properties.name]; if (id) (ctry[id] ||= []).push(...clean(mp(f.geometry))); }
const ANT = clean(mp(feats.find(f => f.properties.name === 'Antarctica').geometry));
const sector = (a, b) => [[[a, -60], [b, -60], [b, -85], [a, -85], [a, -60]]];
const SECT = { NO: [sector(-20, 44 + 38 / 60)], AU: [sector(44 + 38 / 60, 136), sector(142 + 2 / 60, 160)] };
const round = g => JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));
const outl = {};
for (const id of Object.keys(ctry)) outl[id] = ctry[id].map(p => p[0]);   // outer rings only
for (const id of ['NO', 'AU']) outl[id + '_ant'] = SECT[id].flatMap(s => ANT.flatMap(p => { try { return pc.intersection([p], s); } catch { return []; } })).map(p => p[0]);
writeFileSync(new URL('./data/outlines.json', import.meta.url), JSON.stringify(round(outl)));
// coast rings near the places (all land, any country), lon/lat
const land = JSON.parse(readFileSync(new URL('./data/land.json', import.meta.url))).geometry.coordinates;
const BOX = { diomede: [-169.4, 65.55, -168.5, 66.0], stpierre: [-56.6, 46.6, -55.6, 47.2], antarctica: [40, -71, 50, -66.5], aruba: [-70.3, 12.3, -69.7, 12.7] };
const places = {};
for (const [k, [x0, y0, x1, y1]] of Object.entries(BOX)) {
  places[k] = [];
  for (const poly of land) { const r = poly[0]; let hit = false; for (const [x, y] of r) if (x > x0 && x < x1 && y > y0 && y < y1) { hit = true; break; }
    if (!hit) continue;
    // keep only the part of a huge ring inside an enlarged box (Antarctica): clip with the box
    if (r.length > 2000) { const bb = [[[x0 - 3, y0 - 2], [x1 + 3, y0 - 2], [x1 + 3, y1 + 2], [x0 - 3, y1 + 2], [x0 - 3, y0 - 2]]]; for (const q of pc.intersection([r], bb)) places[k].push(q[0]); }
    else places[k].push(r); }
  console.log(k, places[k].length, 'rings', places[k].map(r => r.length).join(','));
}
writeFileSync(new URL('./data/places.json', import.meta.url), JSON.stringify(places));
console.log('outlines', Object.keys(outl).map(k => k + ':' + outl[k].length).join(' '));
