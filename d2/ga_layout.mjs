// d2/ga_layout.mjs — greenland_africa_1: offline layout in the EQUAL EARTH projection (one scale for everything).
//   node d2/ga_layout.mjs  →  d2/ga_layout.js (window.GA_LAYOUT)
// 1) Greenland's TRUE shape = Lambert azimuthal equal-area around its centre, scaled to Equal Earth's area unit (same area as on the map).
// 2) 14 copies packed into Africa (simulated annealing on a raster: cover Africa, few overlaps, little sea) — approximate, as the task allows.
// 3) Greenland on Algeria: the position + rotation that keeps the most of Greenland inside Algeria (honest overlay, same scale).
import { readFileSync, writeFileSync } from 'node:fs';
global.window = {}; (0, eval)(readFileSync('d2/tz_geodata.js', 'utf8'));
const G = window.TZGEO, D = Math.PI / 180;
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
const EE = (lon, lat) => { const th = Math.asin(M * Math.sin(lat * D)), t2 = th * th, t6 = t2 * t2 * t2;
  return [2 * Math.sqrt(3) * lon * D * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]; };   // y = north
const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length]; s += a * d - b * c; } return s / 2; };
const AFR = '012 024 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 624 646 678 686 694 706 710 716 728 729 732 748 768 788 800 818 834 854 894 Somaliland'.split(' ');
// Greenland: biggest ring
const gl = G.countries['304'].r.slice().sort((a, b) => b.length - a.length)[0];
let c0 = [0, 0]; { let s = 0; for (const [lo, la] of gl) { c0[0] += lo; c0[1] += la; s++; } c0 = [c0[0] / s, c0[1] / s]; }
const L0 = c0[0] * D, P0 = c0[1] * D;
const laea = (lon, lat) => { const l = lon * D - L0, p = lat * D, k = Math.sqrt(2 / (1 + Math.sin(P0) * Math.sin(p) + Math.cos(P0) * Math.cos(p) * Math.cos(l)));
  return [k * Math.cos(p) * Math.sin(l), k * (Math.cos(P0) * Math.sin(p) - Math.sin(P0) * Math.cos(p) * Math.cos(l))]; };
const glE = gl.map(([lo, la]) => EE(lo, la)), glL = gl.map(([lo, la]) => laea(lo, la));
const kS = Math.sqrt(Math.abs(area(glE)) / Math.abs(area(glL)));   // LAEA → Equal Earth area unit
let cx = 0, cy = 0; glL.forEach(([x, y]) => { cx += x; cy += y; }); cx /= glL.length; cy /= glL.length;
const SHAPE = glL.map(([x, y]) => [(x - cx) * kS, (y - cy) * kS]);   // EE units, centred, north up
console.log('Greenland centre', c0.map(v => v.toFixed(2)), 'kS', kS.toFixed(4), 'area EE', Math.abs(area(glE)).toFixed(5), 'shape', Math.abs(area(SHAPE)).toFixed(5));
// rasters
const CELL = .009;
function raster(rings, box) { const W = Math.ceil((box[2] - box[0]) / CELL), H = Math.ceil((box[3] - box[1]) / CELL), g = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) { const y = box[1] + (j + .5) * CELL, xs = [];
    for (const r of rings) for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; if ((y1 > y) !== (y2 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); }
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - box[0]) / CELL - .5)), i1 = Math.min(W - 1, Math.floor((xs[k + 1] - box[0]) / CELL - .5)); for (let i = i0; i <= i1; i++) g[j * W + i] ^= 1; } }
  return { g, W, H, box }; }
const ringsOf = ids => ids.flatMap(id => (G.countries[id] || { r: [] }).r.map(r => r.map(([lo, la]) => EE(lo, la))));
const afr = ringsOf(AFR); let box = [1e9, 1e9, -1e9, -1e9]; for (const r of afr) for (const [x, y] of r) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
box = [box[0] - .15, box[1] - .15, box[2] + .15, box[3] + .15];
const AF = raster(afr, box); let afN = 0; for (const v of AF.g) afN += v;
const SH = raster([SHAPE], [-.4, -.4, .4, .4]), PTS = []; for (let j = 0; j < SH.H; j++) for (let i = 0; i < SH.W; i++) if (SH.g[j * SH.W + i]) PTS.push([-.4 + (i + .5) * CELL, -.4 + (j + .5) * CELL]);
console.log('Africa cells', afN, 'Greenland cells', PTS.length, 'ratio', (afN / PTS.length).toFixed(2));
// annealing
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const N = 14, occ = new Int16Array(AF.W * AF.H);
const cellsOf = ([x, y, a]) => { const c = Math.cos(a), s = Math.sin(a), out = []; for (const [px, py] of PTS) { const X = x + c * px - s * py, Y = y + s * px + c * py, i = Math.floor((X - box[0]) / CELL), j = Math.floor((Y - box[1]) / CELL); out.push(i < 0 || j < 0 || i >= AF.W || j >= AF.H ? -1 : j * AF.W + i); } return out; };
const st = []; let sea = 0, cover = 0, over = 0;
const add = (cells, k) => { for (const q of cells) { if (q < 0 || !AF.g[q]) { sea += k; continue; } if (k > 0) { if (occ[q] === 0) cover++; else over++; occ[q]++; } else { occ[q]--; if (occ[q] === 0) cover--; else over--; } } };
const score = () => cover - 1.1 * over - .55 * sea;
// start: random points inside Africa
for (let i = 0; i < N; i++) { let p; do { p = [box[0] + rnd() * (box[2] - box[0]), box[1] + rnd() * (box[3] - box[1])]; } while (!AF.g[Math.floor((p[1] - box[1]) / CELL) * AF.W + Math.floor((p[0] - box[0]) / CELL)]);
  const s = [p[0], p[1], rnd() * 6.283]; st.push({ s, cells: cellsOf(s) }); add(st[i].cells, 1); }
let sc = score(), best = sc, bestS = st.map(o => o.s.slice());
const IT = 160000;
for (let it = 0; it < IT; it++) {
  const T = 60 * Math.pow(.002, it / IT), i = Math.floor(rnd() * N), o = st[i], k = 1 - .85 * it / IT;
  const ns = [o.s[0] + (rnd() - .5) * .16 * k, o.s[1] + (rnd() - .5) * .16 * k, o.s[2] + (rnd() - .5) * 1.2 * k], nc = cellsOf(ns);
  add(o.cells, -1); add(nc, 1); const s2 = score();
  if (s2 >= sc || rnd() < Math.exp((s2 - sc) / T)) { o.s = ns; o.cells = nc; sc = s2; if (sc > best) { best = sc; bestS = st.map(q => q.s.slice()); } }
  else { add(nc, -1); add(o.cells, 1); }
}
st.forEach((o, i) => { add(o.cells, -1); o.s = bestS[i]; o.cells = cellsOf(o.s); add(o.cells, 1); });
console.log(`14 copies: Africa covered ${(100 * cover / afN).toFixed(1)} %, overlap ${(100 * over / afN).toFixed(1)} %, over the sea ${(100 * sea / (N * PTS.length)).toFixed(1)} % of the copies`);
// Algeria: best fit
const dz = ringsOf(['012']); let db = [1e9, 1e9, -1e9, -1e9]; for (const r of dz) for (const [x, y] of r) db = [Math.min(db[0], x), Math.min(db[1], y), Math.max(db[2], x), Math.max(db[3], y)];
const DZ = raster(dz, [db[0] - .3, db[1] - .3, db[2] + .3, db[3] + .3]); let dzN = 0; for (const v of DZ.g) dzN += v;
const inDZ = ([x, y, a]) => { const c = Math.cos(a), s = Math.sin(a); let n = 0; for (const [px, py] of PTS) { const X = x + c * px - s * py, Y = y + s * px + c * py, i = Math.floor((X - DZ.box[0]) / CELL), j = Math.floor((Y - DZ.box[1]) / CELL); if (i >= 0 && j >= 0 && i < DZ.W && j < DZ.H && DZ.g[j * DZ.W + i]) n++; } return n; };
let bz = null, bn = -1;
for (let a = 0; a < Math.PI * 2; a += Math.PI / 90) for (let x = db[0]; x <= db[2]; x += .008) for (let y = db[1]; y <= db[3]; y += .008) { const n = inDZ([x, y, a]); if (n > bn) { bn = n; bz = [x, y, a]; } }
console.log(`Algeria ${dzN} cells vs Greenland ${PTS.length} (${(dzN / PTS.length).toFixed(3)}×); best fit keeps ${(100 * bn / PTS.length).toFixed(1)} % of Greenland inside Algeria, rot ${(bz[2] / D).toFixed(0)}°`);
const r4 = v => +v.toFixed(4);
writeFileSync('d2/ga_layout.js', '// generated by d2/ga_layout.mjs — do not edit by hand\nwindow.GA_LAYOUT = ' + JSON.stringify({
  centre: c0, kS: r4(kS), shape: SHAPE.map(p => p.map(r4)), copies: bestS.map(s => s.map(r4)), algeria: bz.map(r4),
  stats: { cover: r4(cover / afN), overlap: r4(over / afN), sea: r4(sea / (N * PTS.length)), dzRatio: r4(dzN / PTS.length), inside: r4(bn / PTS.length) } }) + ';\n');
console.log('→ d2/ga_layout.js');
