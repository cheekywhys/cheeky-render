// d2/build.mjs — map data for distances_2 (Natural Earth 10m via npm world-atlas 2.0.2, public domain).
//   node d2/build.mjs        (from the project root; uses the packages installed in map_test/node_modules)
// Writes d2/data/:
//   land.json     — all land (10m), antimeridian-safe; ice.json — Greenland + Antarctica;
//   borders.json  — country borders as lines (split where they cross 180°, so no stripe across the map);
//   flags.json    — the flag pieces of every pair country, property pair = 1..4 and reveal = 0/1
//                   (reveal = shown only after the dive, e.g. the Antarctic sectors of pair 4).
// A flag is drawn in Web-Mercator space: stripes stretched over the box of the MAIN part of the country (the largest
// polygon + land near it), emblems (stars, leaf, crosses) keep their true shape, centred. Far pieces (Alaska, Svalbard,
// French Guiana, the small islands of the reveal) each get their own small flag, so the main flag is never stretched
// over overseas land.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire(new URL('../map_test/package.json', import.meta.url));
const topo = require('topojson-client'), pc = require('polygon-clipping');
const WA = p => JSON.parse(readFileSync(new URL(`../map_test/node_modules/world-atlas/${p}`, import.meta.url)));
const C10 = WA('countries-10m.json'), L10 = WA('land-10m.json');
const feats = topo.feature(C10, C10.objects.countries).features;
const mp = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];

// ---------- geometry helpers ----------
const mY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
const iY = y => (2 * Math.atan(Math.exp(y * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI;
const ringArea = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
function clean(polys) {   // drop Antarctica's degenerate polar ring, close it over the pole, unwrap rings across 180°
  return polys.map(p => p.filter(r => ringArea(r) > 1e-9).map(r => {
    let lo = 1e9, hi = -1e9, la = 1e9; for (const [x, y] of r) { lo = Math.min(lo, x); hi = Math.max(hi, x); la = Math.min(la, y); }
    let q = r.slice(0, -1);
    if (hi - lo > 350 && la < -75) q = [...q, [q[q.length - 1][0], -85], [q[0][0], -85]];
    else if (hi - lo > 270) q = q.map(([x, y]) => [x < -150 ? x + 360 : x, y]);   // Chukotka, Aleutians, Fiji
    q = q.map(([x, y]) => [x, Math.max(-85, Math.min(85, y))]);
    // tiny islands come as 10–20-point polygons (Diomedes, Saint-Pierre): round them (Chaikin ×2) so they read as
    // islands, not as cut gems, on the close-ups. Same rule for land and countries, so flags and coast stay matched.
    if (q.length < 40 && hi - lo < .6) for (let k = 0; k < 2; k++) q = q.flatMap((p, i) => { const n = q[(i + 1) % q.length]; return [[.75 * p[0] + .25 * n[0], .75 * p[1] + .25 * n[1]], [.25 * p[0] + .75 * n[0], .25 * p[1] + .75 * n[1]]]; });
    q.push(q[0]); return q;
  })).filter(p => p.length);
}
const bboxOf = polys => { const o = [1e9, 1e9, -1e9, -1e9]; for (const p of polys) for (const [x, y] of p[0]) { o[0] = Math.min(o[0], x); o[1] = Math.min(o[1], y); o[2] = Math.max(o[2], x); o[3] = Math.max(o[3], y); } return o; };
const mArea = p => { const b = bboxOf([p]); return ringArea(p[0].map(([x, y]) => [x, mY(y)])) || (b[2] - b[0]) * (b[3] - b[1]); };
const safe = (fn, fb) => { try { return fn(); } catch { return fb; } };
const feat = (polys, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'MultiPolygon', coordinates: polys } });

// ---------- flags in a unit box (u → right 0..1, v → down 0..1); a = true aspect W:H ----------
const R = (u0, v0, u1, v1) => ({ t: 'poly', pts: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] });
const starPts = (n, inner) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? inner : 1; return [Math.cos(a) * q, Math.sin(a) * q]; });
const S = (u, v, r, n = 5, inner = .382) => ({ t: 'emb', u, v, r, pts: starPts(n, inner) });   // r in flag heights
const BAND = (p, q, w) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), nx = -dy / d * w / 2, ny = dx / d * w / 2; return { t: 'poly', pts: [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]] }; };
const LEAF = [[0, -1], [.12, -.72], [.3, -.8], [.24, -.35], [.55, -.62], [.62, -.48], [.9, -.55], [.78, -.25], [.95, -.15], [.55, .18], [.62, .38], [.1, .3], [.06, .75], [-.06, .75], [-.1, .3], [-.62, .38], [-.55, .18], [-.95, -.15], [-.78, -.25], [-.9, -.55], [-.62, -.48], [-.55, -.62], [-.24, -.35], [-.3, -.8], [-.12, -.72]];
const WHITE = '#F6F3EC';
const FLAGS = {
  RU: { a: 1.5, els: [[R(0, 0, 1, 1 / 3), WHITE], [R(0, 1 / 3, 1, 2 / 3), '#1F4FD8'], [R(0, 2 / 3, 1, 1), '#E0262F']] },
  US: { a: 1.9, els: (() => {
    const e = []; for (let i = 0; i < 13; i++) e.push([R(0, i / 13, 1, (i + 1) / 13), i % 2 ? WHITE : '#D22234']);
    e.push([R(0, 0, .4, 7 / 13), '#2A3A8C']);
    for (let row = 0; row < 9; row++) for (let k = 0; k < (row % 2 ? 5 : 6); k++) e.push([S((row % 2 ? 2 : 1) * .0333 + k * .0667, (row + 1) * .0538, .0308), WHITE]);
    return e; })() },
  NL: { a: 1.5, els: [[R(0, 0, 1, 1 / 3), '#C8263A'], [R(0, 1 / 3, 1, 2 / 3), WHITE], [R(0, 2 / 3, 1, 1), '#2B4C9B']] },
  VE: { a: 1.5, els: [[R(0, 0, 1, 1 / 3), '#FFCC00'], [R(0, 1 / 3, 1, 2 / 3), '#00247D'], [R(0, 2 / 3, 1, 1), '#CF142B'],
    ...Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.12 + .76 * i / 7); return [S(.5 + Math.cos(a) * .16, .63 + Math.sin(a) * .22, .04), WHITE]; })] },
  FR: { a: 1.5, els: [[R(0, 0, 1 / 3, 1), '#1F4FC2'], [R(1 / 3, 0, 2 / 3, 1), WHITE], [R(2 / 3, 0, 1, 1), '#EF3E3A']] },
  CA: { a: 2, els: [[R(0, 0, .25, 1), '#E3262C'], [R(.25, 0, .75, 1), WHITE], [R(.75, 0, 1, 1), '#E3262C'], [{ t: 'emb', u: .5, v: .5, r: .38, pts: LEAF }, '#E3262C']] },
  NO: { a: 22 / 16, els: [[R(0, 0, 1, 1), '#BA0C2F'], [R(6 / 22, 0, 10 / 22, 1), WHITE], [R(0, 6 / 16, 1, 10 / 16), WHITE], [R(7 / 22, 0, 9 / 22, 1), '#00205B'], [R(0, 7 / 16, 1, 9 / 16), '#00205B']] },
  AU: { a: 2, els: (() => {
    const e = [[R(0, 0, 1, 1), '#012169']];
    // Union Jack in the canton (u 0..0.5, v 0..0.5): white saltire, red saltire, white cross, red cross
    const c = (u, v) => [u * .5, v * .5];
    e.push([BAND(c(0, 0), c(1, 1), .1), WHITE], [BAND(c(0, 1), c(1, 0), .1), WHITE]);
    e.push([BAND(c(0, 0), c(1, 1), .033), '#C8102E'], [BAND(c(0, 1), c(1, 0), .033), '#C8102E']);
    e.push([R(.2167, 0, .2833, .5), WHITE], [R(0, .1667, .5, .3333), WHITE], [R(.2333, 0, .2667, .5), '#C8102E'], [R(0, .1833, .5, .3167), '#C8102E']);
    e.push([S(.25, .75, .15, 7, .44), WHITE]);                                                       // Commonwealth star
    for (const [u, v, r] of [[.75, .8333, .075], [.6, .4583, .075], [.75, .1667, .075], [.8833, .3833, .075]]) e.push([S(u, v, r, 7, .44), WHITE]);
    e.push([S(.8167, .5625, .042, 5, .4), WHITE]);
    return e; })() },
};

// flag elements → lon/lat rings. The flag keeps its true aspect and is fitted WHOLE into the box, centred (owner:
// «вписан в основную часть страны целиком, по центру»). Elements that span the whole flag (field, stripes, cross arms)
// run on past the flag edges, so the land of the box outside the flag keeps the stripe colours; the rest (canton, stars)
// stay where they are on the flag.
function flagRings(id, [lo0, la0, lo1, la1]) {
  const f = FLAGS[id], bx0 = lo0, by0 = mY(la1), bw = lo1 - lo0, bh = by0 - mY(la0);
  const H = Math.min(bh, bw / f.a), fx0 = bx0 + (bw - H * f.a) / 2, fy0 = by0 - (bh - H) / 2;
  const Xu = u => fx0 + u * H * f.a, Yv = v => iY(Math.max(-170, Math.min(170, fy0 - v * H)));
  return f.els.map(([el, col]) => {
    let ring;
    if (el.t === 'poly') {
      const us = el.pts.map(p => p[0]), vs = el.pts.map(p => p[1]);
      const full = (Math.min(...us) === 0 && Math.max(...us) === 1) || (Math.min(...vs) === 0 && Math.max(...vs) === 1);
      const ext = t => !full ? t : t <= 0 ? -60 : t >= 1 ? 61 : t;
      ring = el.pts.map(([u, v]) => [Xu(ext(u)), Yv(ext(v))]);
    } else ring = el.pts.map(([px, py]) => [Xu(el.u) + px * el.r * H, iY(fy0 - el.v * H - py * el.r * H)]);
    ring.push(ring[0]); return { col, ring };
  });
}

// ---------- the pairs ----------
const NAME = { 'United States of America': 'US', 'Russia': 'RU', 'Netherlands': 'NL', 'Aruba': 'NL', 'Venezuela': 'VE', 'France': 'FR',
  'St. Pierre and Miquelon': 'FR', 'Canada': 'CA', 'Norway': 'NO', 'Australia': 'AU' };
const PAIRS = { 1: ['US', 'RU'], 2: ['NL', 'VE'], 3: ['FR', 'CA'], 4: ['NO', 'AU'] };
const ctry = {}; for (const f of feats) { const id = NAME[f.properties.name]; if (id) (ctry[id] ||= []).push(...clean(mp(f.geometry))); }
// Antarctic sectors (pair 4, revealed after the dive): Queen Maud Land 20°W–44°38′E (Norway); Australian Antarctic
// Territory 44°38′E–136°E and 142°02′E–160°E. Clipped from Natural Earth's Antarctica.
const ANT = clean(mp(feats.find(f => f.properties.name === 'Antarctica').geometry));
const sector = (a, b) => [[[a, -60], [b, -60], [b, -85], [a, -85], [a, -60]]];
const SECT = { NO: [sector(-20, 44 + 38 / 60)], AU: [sector(44 + 38 / 60, 136), sector(142 + 2 / 60, 160)] };

// reveal islands (lon/lat boxes that hold the island polygons)
const ISLES = { 1: { US: [[-169.0, 65.7, -168.85, 65.8]], RU: [[-169.15, 65.74, -169.0, 65.85]] }, 2: { NL: [[-70.1, 12.38, -69.8, 12.66]] },
  3: { FR: [[-56.45, 46.7, -56.1, 47.2]] } };
mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
const out = (n, o) => { const s = JSON.stringify(o); writeFileSync(new URL(`./data/${n}.json`, import.meta.url), s); console.log(`${n}.json ${(s.length / 1048576).toFixed(2)} MB`); };
const round = g => JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));

const t0 = Date.now();
const landF = topo.feature(L10, L10.objects.land), land = clean(mp(landF.geometry || landF.features[0].geometry));
out('land', round(feat(land)));
out('ice', round(feat(['Greenland', 'Antarctica'].flatMap(n => clean(mp(feats.find(f => f.properties.name === n).geometry))))));
// borders: interior lines only, split at jumps across the antimeridian
const mesh = topo.mesh(C10, C10.objects.countries, (a, b) => a !== b), lines = [];
for (const l of mesh.coordinates) { let cur = [l[0]]; for (let i = 1; i < l.length; i++) { if (Math.abs(l[i][0] - l[i - 1][0]) > 180) { if (cur.length > 1) lines.push(cur); cur = []; } cur.push(l[i]); } if (cur.length > 1) lines.push(cur); }
out('borders', round({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines } }));

const flags = [];
let key = 0;
const addFlag = (pair, id, group, box, reveal = 0) => {
  for (const { col, ring } of flagRings(id, box)) {
    const piece = group.flatMap(p => safe(() => pc.intersection([p], [ring]), []));
    if (piece.length) flags.push(feat(piece, { col, pair: +pair, id, reveal, k: key++ }));
  }
};
for (const [pair, ids] of Object.entries(PAIRS)) for (const id of ids) {
  const polys = ctry[id];
  const main = polys.reduce((m, p) => mArea(p) > mArea(m) ? p : m), mb = bboxOf([main]);
  const w = mb[2] - mb[0], h = mb[3] - mb[1];
  const near = p => { const b = bboxOf([p]), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return cx > mb[0] - .15 * w && cx < mb[2] + .15 * w && cy > mb[1] - .15 * h && cy < mb[3] + .15 * h; };
  const g = polys.filter(near);
  addFlag(pair, id, g, mb);
  // far pieces: one flag each; tiny neighbours are merged by proximity (an island group shares a flag)
  const far = polys.filter(p => !near(p)), used = new Set();
  for (const p of far) {
    if (used.has(p)) continue;
    const b = bboxOf([p]), d = Math.max(b[2] - b[0], b[3] - b[1], .3);
    const grp = far.filter(q => { if (used.has(q)) return false; const c = bboxOf([q]); return c[0] < b[2] + d && c[2] > b[0] - d && c[1] < b[3] + d && c[3] > b[1] - d; });
    grp.forEach(q => used.add(q)); const gb = bboxOf(grp);
    addFlag(pair, id, grp, gb);
  }
  // the reveal islands: each gets its own whole flag (drawn on top after the dive)
  for (const box of ISLES[pair]?.[id] || []) {
    const pieces = polys.filter(p => { const b = bboxOf([p]); return b[0] >= box[0] && b[2] <= box[2] && b[1] >= box[1] && b[3] <= box[3]; });
    if (pieces.length) addFlag(pair, id, pieces, bboxOf(pieces), 1); else console.log('no island', pair, id, box);
  }
  // Antarctic sectors: first the whole sector in the flag's field colour (an element whose clipping fails would
  // otherwise leave a bare white wedge), then the flag. Australia's flag is anchored at the 44°38′E line just inside
  // the coast (canton, Commonwealth star and part of the Southern Cross where the reveal camera looks), not centred
  // in the huge sector, so the sector reads as Australian at the border (owner, 05.12).
  if (+pair === 4) SECT[id].forEach((s, si) => {
    const pieces = ANT.flatMap(p => safe(() => pc.intersection([p], s), [])); if (!pieces.length) return;
    flags.push(feat(pieces, { col: FLAGS[id].els[0][1], pair: +pair, id, reveal: 1, k: key++ }));
    const b = bboxOf(pieces);
    if (id === 'AU' && si === 0) { const top = -68.2, x0 = 44 + 38 / 60, w = 2.08, bot = iY(mY(top) - w / 2); addFlag(pair, id, pieces, [x0, bot, x0 + w, top], 1); }
    else addFlag(pair, id, pieces, [b[0], Math.max(b[1], -80), b[2], b[3]], 1);
  });
}
out('flags', round({ type: 'FeatureCollection', features: flags }));
out('flagdefs', FLAGS);   // the same flag definitions for the page (header flags, balls)
console.log(`flag pieces ${flags.length}, ${Date.now() - t0} ms`);
