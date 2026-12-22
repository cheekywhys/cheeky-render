// tools/arena/jungle_island.js — JISL: the ISLAND of long_jungle_1 «LAST BALL STANDING» (probe 16.12). The whole map, once, for the whole video.
// World units (top-down, y down; objects with height are drawn shifted UP by their height = a top-down view at an angle). 1 unit = 1 px at z = 1.
// Island ≈ 10 000 × 5 600 in a 10 800 × 6 400 world: a 1920×1080 frame at the fight camera (z = 1) sees ≈ 1/30 of it.
// 7 zones (STORYBOARD_long_jungle_1): 1 temple (centre), 2 waterfall + river, 3 mountains + ravine (NW), 4 caves + crystals (NE), 5 swamp + fog (SW),
// 6 bamboo + light shafts (S), 7 beach + palms + shipwreck (SE); the rest = jungle (layered crowns). Light from the upper left, soft shadows to the lower right.
// Drawing: the ground is baked into tiles (pixel shader over a 20-unit field grid: zone colours, hillshade, grain) + static decor; trees, palms, bamboo,
// temple, waterfall, caves, ship = live objects (sway), y-sorted; z < .46 → the baked overview canvas (trees baked in). Water glints, foam, river flow,
// spray, fog, butterflies and birds = live.   JISL.draw(c, cam, t, k) · JISL.minimap(c, x, y, w, h, t) · JISL.ground(x, y) → { land, zone, water }.
window.JISL = (() => {
const V2 = () => !!window.JUNGLE_V2 && !!window.JST;   // 19.12 the rework's objects (tools/arena/jungle2_art.js), only where the page sets JUNGLE_V2
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, INK = '#1A1428';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const WW = 10800, WH = 6400, G = 20, GW = WW / G + 1, GH = WH / G + 1;
  // ---------------- noise
  const hsh = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = hsh(xi, yi, s), b = hsh(xi + 1, yi, s), c = hsh(xi, yi + 1, s), d = hsh(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, s, o = 4) => { let a = 0, f = 1, w = .5, n = 0; for (let i = 0; i < o; i++) { a += w * vn(x * f, y * f, s + i * 17); n += w; f *= 2.03; w *= .5; } return a / n; };
  const rnd = (i, k = 0) => hsh(i, k, 991);
  // ---------------- layout
  const CX = 5400, CY = 3200, RX = 4800, RY = 2800;
  const ZONES = [   // [key, name, cx, cy, rx, ry]
    ['temple', 'TEMPLE', 5400, 3150, 640, 540], ['mountains', 'MOUNTAINS', 2700, 1550, 1750, 1050], ['caves', 'CAVES', 8100, 1350, 1500, 850],
    ['swamp', 'SWAMP', 2400, 4450, 1600, 1050], ['bamboo', 'BAMBOO', 5150, 4850, 1150, 750], ['beach', 'BEACH', 8750, 4550, 1950, 1150]];
  const ZI = Object.fromEntries(ZONES.map((z, i) => [z[0], i]));
  const RIVER = [[4430, 1660], [5000, 1860], [5700, 1960], [6400, 2160], [7100, 2560], [7800, 2860], [8600, 3110], [9400, 3260], [10500, 3320]];
  const RAVINE = [[2050, 1420], [2500, 1640], [3100, 1800], [3650, 2250]];
  const FALL = { x: 4300, y: 1560, top: 430, w: 190 }, POOL = { x: 4460, y: 1690, r: 250 };
  const TEMPLE = { x: 5400, y: 3080 }, SHIP = { x: 9820, y: 4990 };
  // glades where the fights happen: no tall trees inside, but DRESSED (bushes on the rim, mossy rocks, flowers, ferns, roots, vines, a log, a trail) — 17.12
  const CLEAR = [[6380, 3720, 330], [3700, 2420, 300], [4100, 2330, 200], [3480, 3890, 280], [7800, 3780, 480], [9150, 4500, 260],   // + the crate landing spot
  // long_jungle_1 (16.12): the final circle at the waterfall, crate 2, the swamp snare, the bamboo jaguar, the quicksand, the cave dead end, DE's fall, split 2
  [4320, 2020, 430], [5870, 2585, 280], [3050, 4120, 300], [5150, 4750, 300], [2650, 4350, 260], [6692, 1543, 240], [2170, 2020, 240], [6900, 3400, 260]];
  const FIGHT = [[6380, 3720, 330], [3700, 2420, 300], [3480, 3890, 280], [7800, 3780, 480], [7300, 3300, 300], [6900, 3400, 260]];
  // the pedestals: a ring of 24 low stone drums on the temple plaza
  const PED = Array.from({ length: 24 }, (_, j) => { const a = Math.PI / 2 + (j - 11.5) / 24 * TAU; return { x: TEMPLE.x + cos(a) * 640, y: TEMPLE.y + 60 + sin(a) * 470, j }; });
  const segD = (x, y, P) => { let best = 1e9, bu = 0, bi = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, u = cl(((x - ax) * dx + (y - ay) * dy) / L), d = hyp(x - ax - u * dx, y - ay - u * dy);
      if (d < best) { best = d; bu = u; bi = i; } } return { d: best, s: (bi + bu) / (P.length - 1) }; };
  // ---------------- the field grid
  const GE = new Float32Array(GW * GH), GHt = new Float32Array(GW * GH), GRv = new Float32Array(GW * GH), GSw = new Float32Array(GW * GH), GN = new Float32Array(GW * GH);
  const GZ = ZONES.map(() => new Float32Array(GW * GH));
  function landE(x, y) { return hyp((x - CX) / RX, (y - CY) / RY) + (fbm(x / 1500, y / 1500, 1) - .5) * .46 + (fbm(x / 420, y / 420, 2) - .5) * .09; }
  (function build() {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * G, y = j * G, n = i + j * GW, e = landE(x, y); GE[n] = e; GN[n] = fbm(x / 260, y / 260, 5, 3);
      ZONES.forEach((z, k) => { const d = hyp((x - z[2]) / z[4], (y - z[3]) / z[5]); GZ[k][n] = 1 - d + (fbm(x / 600, y / 600, 10 + k) - .5) * (k === 0 ? .25 : .7); });
      const rv = segD(x, y, RIVER), w = lerp(80, 140, rv.s) + 25 * (fbm(x / 300, y / 300, 7) - .5), pool = hyp(x - POOL.x, y - POOL.y) - POOL.r;
      GRv[n] = Math.min((rv.d - w) / 60, pool / 60);   // < 0 = water
      const sw = GZ[ZI.swamp][n]; GSw[n] = sw > 0 ? (fbm(x / 230, y / 230, 9) - .52) * 4 + sw * .6 - .2 : -1;   // > 0 = swamp water
      // height
      const land = sm((1 - e) / .08); let h = 30 + 90 * fbm(x / 700, y / 700, 3);
      const mz = GZ[ZI.mountains][n]; if (mz > 0) { const rid = 1 - abs(2 * fbm(x / 520, y / 520, 4, 5) - 1); h += 1000 * sm(mz * 1.6) * (.35 + .65 * rid * rid); const rav = segD(x, y, RAVINE).d; if (rav < 150) h *= .25 + .75 * sm(rav / 150); }
      const cz = GZ[ZI.caves][n]; if (cz > 0) h += 420 * sm(cz * 1.8) * (.45 + .55 * fbm(x / 300, y / 300, 6));
      const tz = GZ[ZI.temple][n]; if (tz > 0) h = lerp(h, 40, sm(tz * 3));
      if (sw > 0) h = lerp(h, 12, sm(sw * 3)); const bz = GZ[ZI.beach][n]; if (bz > 0) h = lerp(h, 14, sm(bz * 2.5));
      GHt[n] = h * land * sm(GRv[n] + .5); }
  })();
  const samp = (A, x, y) => { const fx = cl(x / G, 0, GW - 1.001), fy = cl(y / G, 0, GH - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, n = i + j * GW;
    return A[n] * (1 - u) * (1 - v) + A[n + 1] * u * (1 - v) + A[n + GW] * (1 - u) * v + A[n + GW + 1] * u * v; };
  function ground(x, y) { const e = samp(GE, x, y); if (e >= 1) return { land: false, water: 'sea', zone: 'sea' }; if (samp(GRv, x, y) < 0) return { land: false, water: 'river', zone: 'river' };
    let best = -1, bz = 'jungle'; ZONES.forEach((z, k) => { const m = samp(GZ[k], x, y); if (m > best && m > 0) { best = m; bz = z[0]; } }); return { land: true, water: samp(GSw, x, y) > 0 ? 'swamp' : null, zone: bz }; }
  // ---------------- ground colours (the pixel shader)
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const C = { jA: hex('#3F7A27'), jB: hex('#5C9636'), temple: hex('#CDB78C'), templeB: hex('#B9A070'), rock: hex('#86807A'), rockHi: hex('#A8A29A'), rockGrass: hex('#6E8644'),
    cave: hex('#5A4C5E'), caveB: hex('#3E3446'), swampL: hex('#6A7A30'), swampW: hex('#1E3E3A'), swampW2: hex('#3E5A2A'), bamboo: hex('#A3C65A'), bambooB: hex('#8DB64A'),
    sand: hex('#F4E6C0'), wet: hex('#D6BE8A'), shal: hex('#62DED2'), mid: hex('#2BA6D2'), deep: hex('#1A5AA2'), river: hex('#3CA8DA'), riverC: hex('#72CCEC'), bank: hex('#5E6A3A'), path: hex('#B89A64') };
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const PATHS = [[[5400, 3600], [5300, 4100], [5150, 4500]], [[5000, 3200], [4200, 3500], [3300, 4000], [2600, 4300]], [[5050, 2850], [4700, 2300], [4500, 1950]],
    [[5800, 2900], [6600, 2500], [7400, 2000], [7900, 1600]], [[5850, 3350], [6900, 3800], [7900, 4300], [8600, 4600]], [[4950, 2950], [3900, 2600], [3300, 2300]],
    // trails through the fight glades
    [[6060, 3940], [6380, 3760], [6760, 3560]], [[3260, 4080], [3480, 3930], [3760, 3700]], [[3440, 2640], [3700, 2470], [4060, 2250]], [[7440, 4080], [7800, 3820], [8200, 3480]], [[7000, 3500], [7300, 3300], [7650, 3150]]];
  function px(x, y) {
    const e = samp(GE, x, y), gn = samp(GN, x, y);
    if (e >= .985) { const d = cl((e - 1) / .3); let col = d < .25 ? mix(C.shal, C.mid, d / .25) : mix(C.mid, C.deep, (d - .25) / .75); if (e < 1.012) col = mix(col, [250, 252, 245], sm(1 - abs(e - .998) / .014) * .85);
      const rip = .5 + .5 * sin(x * .012 + y * .006 + gn * 9); return mix(col, [255, 255, 255], .05 * rip * (1 - d)); }
    const rv = samp(GRv, x, y);
    if (rv < 0) { const u = cl(-rv / 1.4); return mix(mix(C.bank, C.river, sm(u * 3)), C.riverC, sm((u - .5) * 2) * .7); }
    let col = mix(C.jA, C.jB, sm((gn - .35) * 3));
    const w = k => sm((samp(GZ[k], x, y) + .05) / .12);
    const wB = w(ZI.beach), coast = sm((e - .9) / .07); col = mix(col, C.sand, Math.max(wB, coast)); if (e > .955 || (wB > .5 && e > .9)) col = mix(col, C.wet, sm((e - .955) / .03) * .8);
    const wS = w(ZI.swamp); if (wS > 0) { const sw = samp(GSw, x, y); let s = mix(C.swampL, C.swampW2, sm((gn - .4) * 2)); if (sw > 0) { s = mix(C.swampW2, C.swampW, sm(sw * 2)); s = mix(s, [120, 170, 150], .22 * sm(sw * 3) * (.5 + .5 * sin(x * .02 - y * .013))); } col = mix(col, s, wS); }
    const wBa = w(ZI.bamboo); if (wBa > 0) { let b = mix(C.bamboo, C.bambooB, gn);   // light and shadow in diagonal bands (the canopy gaps), not a flat field
      const band = sm(.5 + .9 * sin((x * .55 + y) * .0105 + fbm(x / 400, y / 400, 31) * 5)); b = mix([b[0] * .62, b[1] * .7, b[2] * .55], [b[0] * 1.12, b[1] * 1.1, b[2] * .95], band); col = mix(col, b, wBa); }
    const wC = w(ZI.caves); if (wC > 0) col = mix(col, mix(C.cave, C.caveB, sm((gn - .3) * 2)), wC);
    const wM = w(ZI.mountains); if (wM > 0) { const h = samp(GHt, x, y); let m = mix(C.rock, C.rockHi, sm((h - 400) / 700)); m = mix(m, C.rockGrass, sm((.55 - gn) * 4) * sm((500 - h) / 400) * .9); col = mix(col, m, wM); }
    const wT = w(ZI.temple); if (wT > 0) col = mix(col, mix(C.temple, C.templeB, gn), wT);
    if (rv < .9) col = mix(col, C.bank, sm(1 - rv / .9) * .55);
    // hillshade (light from the upper left)
    const hA = samp(GHt, x - 28, y - 28), hB = samp(GHt, x + 28, y + 28), sh = cl(1 + (hA - hB) * (.0026 + .0022 * wM), .5 + .12 * (1 - wM), 1.32 + .14 * wM); col = [col[0] * sh, col[1] * sh, col[2] * sh];
    return col; }
  // the colour grid (px at every grid node, once) → tiles sample it bilinearly + a fine texture: fast baking
  const GCR = new Float32Array(GW * GH), GCG = new Float32Array(GW * GH), GCB = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const n = i + j * GW, col = px(i * G, j * G); GCR[n] = col[0]; GCG[n] = col[1]; GCB[n] = col[2]; }
  // static decor (baked into tiles): paths, paving, rocks, tufts, flowers, reeds' bases, swamp tussocks
  // 17.12: dense — the ground at the fight camera is never bare: tufts, pebbles, litter, flowers, ferns, mushrooms; beach: shells, seaweed, driftwood, starfish, tracks;
  // swamp: lily pads on the water, big tussocks; mountains: scree. The small kinds are skipped in the overview bakes (SMALL).
  const DECOR = [], SMALL = new Set(['grass', 'pebble', 'leafLitter', 'mush', 'shell', 'star', 'print', 'lily', 'scree']);
  (function decor() { const P = (k, x, y, s, i, o = {}) => DECOR.push({ k, x, y, s, i, ...o });
    for (let i = 0; i < 9000; i++) { const x = rnd(i, 1) * WW, y = rnd(i, 2) * WH, g = ground(x, y); if (!g.land) continue; const r = rnd(i, 3);
      if (g.zone === 'mountains' && r < .7) P('rock', x, y, 30 + 70 * rnd(i, 4), i);
      else if (g.zone === 'caves' && r < .55) P('rockD', x, y, 25 + 55 * rnd(i, 4), i);
      else if (g.zone === 'swamp' && g.water !== 'swamp' && r < .8) P('tussock', x, y, 34 + 30 * rnd(i, 4), i);
      else if (g.zone === 'jungle' && r < .35) P(rnd(i, 5) < .5 ? 'flowers' : 'fern', x, y, 20 + 26 * rnd(i, 4), i);
      else if (g.zone === 'beach' && r < .12) P('shell', x, y, 8 + 6 * rnd(i, 4), i);
      else if (g.zone === 'bamboo' && r < .4) P('leafLitter', x, y, 30, i); }
    // the dense floor
    for (let i = 0; i < 150000; i++) { const x = rnd(i, 201) * WW, y = rnd(i, 202) * WH, e = samp(GE, x, y); if (e >= 1) continue; const g = ground(x, y); if (!g.land) continue; const r = rnd(i, 203), q = rnd(i, 204), n = 20000 + i;
      if (g.zone === 'jungle') { if (r < .42) P('grass', x, y, 10 + 10 * q, n); else if (r < .5) P('pebble', x, y, 5 + 6 * q, n); else if (r < .62) P('leafLitter', x, y, 22, n); else if (r < .68) P('flowers', x, y, 16 + 14 * q, n); else if (r < .75) P('fern', x, y, 18 + 16 * q, n); else if (r < .77) P('mush', x, y, 8 + 6 * q, n); }
      else if (g.zone === 'temple') { if (r < .16) P('grass', x, y, 8 + 6 * q, n); else if (r < .24) P('pebble', x, y, 4 + 4 * q, n); }
      else if (g.zone === 'beach' || e > .93) { if (e > .945 && r < .3) P('seaweed', x, y, 18 + 16 * q, n); else if (r < .07) P('shell', x, y, 7 + 6 * q, n); else if (r < .085) P('star', x, y, 9 + 5 * q, n); else if (r < .1) P('pebble', x, y, 4 + 4 * q, n); else if (r < .1015) P('drift', x, y, 40 + 40 * q, n); else if (e < .86 && r < .25) P('grass', x, y, 12 + 8 * q, n, { dune: 1 }); }
      else if (g.zone === 'swamp') { if (g.water === 'swamp') { if (r < .3) P('lily', x, y, 12 + 10 * q, n); } else if (r < .3) P('grass', x, y, 12 + 10 * q, n, { sw: 1 }); else if (r < .36) P('tussock', x, y, 30 + 24 * q, n); }
      else if (g.zone === 'bamboo') { if (r < .3) P('leafLitter', x, y, 26, n); else if (r < .38) P('grass', x, y, 10 + 8 * q, n); else if (r < .42) P('pebble', x, y, 5, n); }
      else if (g.zone === 'mountains') { if (r < .25) P('scree', x, y, 14 + 18 * q, n); else if (r < .32) P('grass', x, y, 9 + 6 * q, n, { dry: 1 }); }
      else if (g.zone === 'caves') { if (r < .25) P('pebble', x, y, 5 + 6 * q, n, { dark: 1 }); } }
    // the fight glades: a rim of bushes is in OBJ; here mossy rocks, flower beds, ferns, mushrooms, vines on the ground, a fallen log
    FIGHT.forEach(([cx, cy, R], f) => { for (let j = 0; j < 90; j++) { const n = 90000 + f * 200 + j, a = rnd(n, 1) * TAU, d = R * (.15 + 1.05 * Math.sqrt(rnd(n, 2))), x = cx + cos(a) * d, y = cy + sin(a) * d * .8, r = rnd(n, 3), q = rnd(n, 4);
      if (!ground(x, y).land) continue; if (r < .12) P('rock', x, y, 22 + 26 * q, n, { moss: 1 }); else if (r < .34) P('flowers', x, y, 22 + 16 * q, n); else if (r < .52) P('fern', x, y, 24 + 18 * q, n); else if (r < .6) P('mush', x, y, 9 + 6 * q, n); else if (r < .74) P('vine', x, y, 60 + 60 * q, n); else P('grass', x, y, 14 + 8 * q, n); }
      P('log', cx + R * .55 * cos(f * 2.3), cy + R * .5 * sin(f * 2.3), 120 + 30 * rnd(f, 9), 95000 + f, { a: f * 1.7 }); });
    // tracks on the beach (round dimples in a wandering line) toward the water
    for (let k = 0; k < 40; k++) { let x = 8200 + rnd(k, 301) * 1600, y = 3900 + rnd(k, 302) * 1500; if (ground(x, y).zone !== 'beach') continue; let a = rnd(k, 303) * TAU;
      for (let j = 0; j < 26; j++) { a += (rnd(k * 40 + j, 304) - .5) * .5; x += cos(a) * 26; y += sin(a) * 18; if (samp(GE, x, y) > .985) break; P('print', x + (j % 2 ? 6 : -6) * sin(a), y - (j % 2 ? 6 : -6) * cos(a), 6, 97000 + k * 40 + j); } }
  })();
  const DB = 512, DBUCK = new Map(); for (const d of DECOR) { const key = Math.floor(d.x / DB) + ',' + Math.floor(d.y / DB); if (!DBUCK.has(key)) DBUCK.set(key, []); DBUCK.get(key).push(d); }
  function decorIn(x0, y0, x1, y1) { const R = []; for (let by = Math.floor((y0 - 150) / DB); by <= Math.floor((y1 + 150) / DB); by++) for (let bx = Math.floor((x0 - 150) / DB); bx <= Math.floor((x1 + 150) / DB); bx++) { const L = DBUCK.get(bx + ',' + by); if (L) R.push(...L); } return R; }
  function drawDecor(c, d) { const s = d.s, h = j => rnd(d.i, j);
    if (d.k === 'grass') { const col = d.dune ? ['#9AA84A', '#C8C870'] : d.sw ? ['#4E6A26', '#8AA444'] : d.dry ? ['#7A8A4A', '#A8B070'] : ['#2E7424', '#6CBA3E']; c.lineCap = 'round'; c.lineWidth = Math.max(1.2, s * .13);
      for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .32 + (h(j) - .5) * .3, L = s * (.7 + .5 * h(j + 5)); c.strokeStyle = col[j % 2]; c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + cos(a) * L * .4, d.y + sin(a) * L * .6, d.x + cos(a) * L * .9, d.y + sin(a) * L); c.stroke(); } return; }
    if (d.k === 'pebble' || d.k === 'scree') { const n = d.k === 'scree' ? 7 : 1; for (let j = 0; j < n; j++) { const x = d.x + (n > 1 ? (h(j) - .5) * s * 1.6 : 0), y = d.y + (n > 1 ? h(j + 9) * s * .8 : 0), r = n > 1 ? 3 + 5 * h(j + 20) : s;
        c.fillStyle = 'rgba(30,24,20,.3)'; c.beginPath(); c.ellipse(x + r * .3, y + r * .3, r, r * .65, 0, 0, TAU); c.fill(); c.fillStyle = d.dark ? '#4A3E54' : n > 1 ? ['#A8A49C', '#8A8680', '#C4C0B6'][j % 3] : '#9A968C'; c.beginPath(); c.ellipse(x, y, r, r * .65, h(j + 30), 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - r * .3, y - r * .25, r * .4, r * .22, 0, 0, TAU); c.fill(); } return; }
    if (d.k === 'mush') { c.fillStyle = '#F4EEDC'; c.fillRect(d.x - s * .15, d.y - s * .7, s * .3, s * .7); c.fillStyle = h(1) < .7 ? '#E2402A' : '#E8A030'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.ellipse(d.x, d.y - s * .7, s * .6, s * .4, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF'; for (const q of [-.3, .1, .32]) { c.beginPath(); c.arc(d.x + q * s, d.y - s * .82 + abs(q) * s * .2, s * .08, 0, TAU); c.fill(); } return; }
    if (d.k === 'seaweed') { c.lineCap = 'round'; for (let j = 0; j < 4; j++) { const x = d.x + (h(j) - .5) * s, y = d.y + (h(j + 4) - .5) * s * .4; c.strokeStyle = j % 2 ? '#4A5A1E' : '#2E4A22'; c.lineWidth = 3 + 2 * h(j + 8); c.beginPath(); c.moveTo(x - s * .5, y);
        for (let q = 1; q <= 4; q++) c.lineTo(x - s * .5 + q * s * .25, y + (q % 2 ? -1 : 1) * s * .12); c.stroke(); } c.fillStyle = 'rgba(60,80,30,.5)'; c.beginPath(); c.arc(d.x, d.y, 3, 0, TAU); c.fill(); return; }
    if (d.k === 'star') { c.save(); c.translate(d.x, d.y); c.rotate(h(1) * TAU); c.fillStyle = h(2) < .5 ? '#F07A3A' : '#E85A6A'; c.strokeStyle = 'rgba(90,40,30,.8)'; c.lineWidth = 1.2; c.beginPath();
      for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, r = j % 2 ? s * .38 : s; j ? c.lineTo(cos(a) * r, sin(a) * r * .75) : c.moveTo(cos(a) * r, sin(a) * r * .75); } c.closePath(); c.fill(); c.stroke(); c.restore(); return; }
    if (d.k === 'print') { c.fillStyle = 'rgba(150,120,70,.45)'; c.beginPath(); c.ellipse(d.x, d.y, s, s * .6, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,230,.4)'; c.beginPath(); c.ellipse(d.x - 1.5, d.y - 1.5, s * .7, s * .35, 0, 0, TAU); c.fill(); return; }
    if (d.k === 'drift' || d.k === 'log') { const L = s, a = d.a ?? h(1) * TAU, w = d.k === 'log' ? 26 : 12; c.save(); c.translate(d.x, d.y); c.rotate(a); c.scale(1, .8);
      c.fillStyle = 'rgba(30,24,16,.3)'; c.beginPath(); c.roundRect(-L / 2 + 8, -w / 2 + 8, L, w, w / 2); c.fill();
      c.fillStyle = d.k === 'log' ? '#7A5230' : '#B0A08A'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-L / 2, -w / 2, L, w, w / 2); c.fill(); c.stroke();
      c.strokeStyle = d.k === 'log' ? 'rgba(60,36,16,.7)' : 'rgba(110,96,80,.8)'; c.lineWidth = 1.5; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-L * .4, -w * .3 + j * w * .3); c.lineTo(L * .35, -w * .25 + j * w * .3); c.stroke(); }
      if (d.k === 'log') { c.fillStyle = '#C89A64'; c.beginPath(); c.ellipse(L / 2, 0, w * .32, w / 2, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(120,80,40,.8)'; c.beginPath(); c.ellipse(L / 2, 0, w * .16, w * .25, 0, 0, TAU); c.stroke();
        c.fillStyle = 'rgba(90,150,50,.85)'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(-L * .3 + j * L * .18, -w * .38, 12, 6, 0, 0, TAU); c.fill(); } }
      else { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(L * .2, 0); c.lineTo(L * .42, -L * .25); c.moveTo(-L * .25, 0); c.lineTo(-L * .4, L * .2); c.stroke(); c.strokeStyle = '#B0A08A'; c.lineWidth = 3; c.stroke(); }
      c.restore(); return; }
    if (d.k === 'vine') { c.lineCap = 'round'; c.strokeStyle = '#2E5A1E'; c.lineWidth = 4; c.beginPath(); let x = d.x, y = d.y, a = h(1) * TAU; c.moveTo(x, y); const pts = [];
      for (let j = 0; j < 8; j++) { a += (h(j + 2) - .5) * 1.2; x += cos(a) * s / 8; y += sin(a) * s / 8 * .7; c.lineTo(x, y); pts.push([x, y, a]); } c.stroke();
      for (const [px0, py0, pa] of pts) for (const sd of [-1, 1]) { c.fillStyle = sd < 0 ? '#3E8A2E' : '#5EAA3A'; c.beginPath(); c.ellipse(px0 + cos(pa + sd * 1.4) * 7, py0 + sin(pa + sd * 1.4) * 5, 7, 3.6, pa + sd, 0, TAU); c.fill(); } return; }
    if (d.k === 'lily') { c.fillStyle = 'rgba(10,30,20,.35)'; c.beginPath(); c.ellipse(d.x + 3, d.y + 3, s, s * .6, 0, 0, TAU); c.fill(); const a0 = h(1) * TAU; c.fillStyle = h(2) < .5 ? '#4E9A34' : '#62AE3E'; c.strokeStyle = 'rgba(20,50,20,.8)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(d.x, d.y); c.ellipse(d.x, d.y, s, s * .6, 0, a0 + .35, a0 + TAU - .05); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(200,240,160,.45)'; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + cos(a0 + 2) * s * .8, d.y + sin(a0 + 2) * s * .5); c.stroke();
      if (h(3) < .2) { c.fillStyle = '#FF9ACB'; for (let p = 0; p < 6; p++) { const a = p / 6 * TAU; c.beginPath(); c.ellipse(d.x + cos(a) * s * .25, d.y - 3 + sin(a) * s * .18, s * .22, s * .1, a, 0, TAU); c.fill(); } c.fillStyle = '#FFE680'; c.beginPath(); c.arc(d.x, d.y - 3, s * .1, 0, TAU); c.fill(); } return; }
    if (d.k === 'rock' || d.k === 'rockD') { const n = 6, P = []; for (let j = 0; j < n; j++) { const a = j / n * TAU + h(6), rr = s * (.7 + .3 * h(7 + j)); P.push([d.x + cos(a) * rr, d.y + sin(a) * rr * .7]); }
      c.fillStyle = 'rgba(30,20,30,.35)'; c.beginPath(); P.forEach(([x, y], j) => j ? c.lineTo(x + s * .25, y + s * .2) : c.moveTo(x + s * .25, y + s * .2)); c.fill();
      const base = d.k === 'rock' ? ['#9AA0A6', '#6E747C', '#D4D8DC'] : ['#6A5A72', '#463A50', '#9A88A8'];
      c.fillStyle = base[1]; c.beginPath(); P.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.lineWidth = Math.max(1.2, s * .05); c.strokeStyle = 'rgba(26,20,40,.65)'; c.stroke();
      c.fillStyle = base[0]; c.beginPath(); c.moveTo(P[3][0], P[3][1]); for (let j = 4; j <= 6; j++) c.lineTo(P[j % n][0], P[j % n][1]); c.lineTo(d.x - s * .1, d.y - s * .1); c.closePath(); c.fill();
      c.fillStyle = base[2]; c.beginPath(); c.moveTo(P[4][0], P[4][1]); c.lineTo(P[5][0], P[5][1]); c.lineTo(d.x - s * .15, d.y - s * .15); c.closePath(); c.globalAlpha = .7; c.fill(); c.globalAlpha = 1;
      if (d.moss) { c.fillStyle = 'rgba(80,150,50,.9)'; c.beginPath(); c.ellipse(d.x - s * .15, d.y - s * .3, s * .5, s * .22, -.2, 0, TAU); c.fill(); c.fillStyle = 'rgba(150,210,90,.8)'; c.beginPath(); c.ellipse(d.x - s * .25, d.y - s * .36, s * .25, s * .1, -.2, 0, TAU); c.fill(); } return; }
    if (d.k === 'tussock') {   // a mound with a crown of grass, standing out of the swamp: shaded, a dark wet ring at its foot
      c.fillStyle = 'rgba(10,30,20,.4)'; c.beginPath(); c.ellipse(d.x + s * .15, d.y + s * .12, s * .75, s * .35, 0, 0, TAU); c.fill();
      c.fillStyle = BART.lin(c, d.x - s * .6, d.y - s * .5, d.x + s * .6, d.y + s * .2, [[0, '#7A8A3A'], [1, '#3E4A1E']]); c.beginPath(); c.ellipse(d.x, d.y - s * .12, s * .62, s * .34, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(26,20,30,.6)'; c.lineWidth = 1.5; c.stroke();
      c.lineCap = 'round'; for (let j = 0; j < 14; j++) { const a = -Math.PI / 2 + (j - 6.5) * .2 + (h(j) - .5) * .25, L = s * (.7 + .6 * h(j + 14)), bx = d.x + (j - 6.5) * s * .06; c.strokeStyle = ['#3E5A22', '#7E9A3A', '#A8B858'][j % 3]; c.lineWidth = Math.max(1.5, s * .07);
        c.beginPath(); c.moveTo(bx, d.y - s * .2); c.quadraticCurveTo(bx + cos(a) * L * .5, d.y - s * .2 + sin(a) * L * .7, bx + cos(a) * L * .9 + (j % 2 ? 4 : -4), d.y - s * .2 + sin(a) * L * .85); c.stroke(); } return; }
    if (d.k === 'fern') { const col = ['#2E6A24', '#6FB044']; c.lineCap = 'round';
      for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * .3 + (h(j) - .5) * .3, L = s * (.6 + .5 * h(j + 9)); c.strokeStyle = j % 2 ? col[0] : col[1]; c.lineWidth = Math.max(1.5, s * .09);
        c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + cos(a) * L * .6, d.y + sin(a) * L * .6 - s * .1, d.x + cos(a) * L, d.y + sin(a) * L * .7); c.stroke(); } return; }
    if (d.k === 'flowers') { const cols = ['#FF5A8A', '#FFD23A', '#FF8A2A', '#E85AFF', '#FFFFFF']; for (let j = 0; j < 5; j++) { const x = d.x + (h(j) - .5) * s, y = d.y + (h(j + 5) - .5) * s * .6;
        c.fillStyle = '#2E6A24'; c.beginPath(); c.ellipse(x, y + 2, 5, 2.5, h(j) * 3, 0, TAU); c.fill(); c.fillStyle = cols[Math.floor(h(j + 11) * 5)]; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; c.beginPath(); c.ellipse(x + cos(a) * 3.2, y + sin(a) * 3.2, 2.6, 1.8, a, 0, TAU); c.fill(); }
        c.fillStyle = '#FFE680'; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); } return; }
    if (d.k === 'shell') { c.fillStyle = h(1) < .5 ? '#FFD8C8' : '#F4F0E8'; c.beginPath(); c.moveTo(d.x - s * .5, d.y); c.quadraticCurveTo(d.x, d.y - s * .9, d.x + s * .5, d.y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,90,70,.5)'; c.lineWidth = 1; c.stroke(); return; }
    if (d.k === 'leafLitter') { c.fillStyle = 'rgba(200,190,90,.35)'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(d.x + (h(j) - .5) * s, d.y + (h(j + 4) - .5) * s * .5, s * .22, s * .05, h(j + 8) * 3, 0, TAU); c.fill(); } } }
  function drawPaths(c) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [pi, P] of PATHS.entries()) { const tw = pi >= 6 ? .55 : 1; for (const [w, col] of [[64, 'rgba(110,80,40,.35)'], [48, '#B89A64'], [20, 'rgba(230,210,160,.4)']]) { c.lineWidth = w * tw; c.strokeStyle = col; c.beginPath();
        P.forEach(([x, y], i) => { if (!i) { c.moveTo(x, y); return; } const [px0, py0] = P[i - 1]; c.quadraticCurveTo(px0 + (x - px0) * .5 + 80 * sin(i * 2.1), py0 + (y - py0) * .5 + 80 * cos(i * 1.7), x, y); }); c.stroke(); } } }
  function drawPaving(c) { const T = TEMPLE; c.save(); c.beginPath(); c.ellipse(T.x, T.y + 60, 700, 560, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(120,96,60,.45)'; c.lineWidth = 2.5;
    for (let r = 120; r < 760; r += 64) { c.beginPath(); c.ellipse(T.x, T.y + 60, r, r * .8, 0, 0, TAU); c.stroke(); } for (let a = 0; a < 48; a++) { const an = a / 48 * TAU; c.beginPath(); c.moveTo(T.x + cos(an) * 120, T.y + 60 + sin(an) * 96); c.lineTo(T.x + cos(an) * 760, T.y + 60 + sin(an) * 608); c.stroke(); }
    c.fillStyle = 'rgba(70,110,40,.35)'; for (let i = 0; i < 260; i++) { const an = rnd(i, 30) * TAU, r = 200 + 520 * rnd(i, 31); c.beginPath(); c.ellipse(T.x + cos(an) * r, T.y + 60 + sin(an) * r * .8, 10 + 14 * rnd(i, 32), 4 + 4 * rnd(i, 33), an, 0, TAU); c.fill(); } c.restore(); }
  function drawRavine(c) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[300, 'rgba(70,60,50,.35)'], [200, 'rgba(60,54,48,.6)'], [130, '#4A433C'], [80, '#2E2924'], [34, '#3A6A8A']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); RAVINE.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    c.lineWidth = 8; c.strokeStyle = 'rgba(230,232,236,.55)'; c.beginPath(); RAVINE.forEach(([x, y], i) => i ? c.lineTo(x - 70, y - 60) : c.moveTo(x - 70, y - 60)); c.stroke(); }
  // ---------------- objects (live: sway; drawn y-sorted). Kinds: tree, palm, bamboo, deadtree, pine, temple, pedestal, pile, fall, cave, crystal, ship, reeds
  const OBJ = []; (function objects() {
    let id = 0; const add = o => { o.i = id++; OBJ.push(o); };
    // jungle trees: jittered grid, skipping water, paths' cores and other zones
    const nearPath = (x, y) => PATHS.some(P => segD(x, y, P).d < 55) || CLEAR.some(([cx, cy, r]) => hyp(x - cx, y - cy) < r) || hyp((x - TEMPLE.x) / 900, (y - TEMPLE.y - 80) / 700) < 1;
    for (let gy = 0; gy < WH; gy += 120) for (let gx = 0; gx < WW; gx += 120) { const n = Math.floor(gx / 120) * 977 + Math.floor(gy / 120), x = gx + rnd(n, 1) * 110, y = gy + rnd(n, 2) * 110, g = ground(x, y); if (!g.land) continue;
      if (samp(GRv, x, y) < 1.2 || nearPath(x, y)) continue; const e = samp(GE, x, y);
      if (g.zone === 'jungle') { if (e > .93) continue; if (rnd(n, 3) < .12) { add({ k: 'bush', x, y, r: 40 + 30 * rnd(n, 4), h: 16, sp: Math.floor(rnd(n, 6) * 5) }); continue; } add({ k: 'tree', x, y, r: 70 + 70 * rnd(n, 4), h: 80 + 90 * rnd(n, 5), sp: Math.floor(rnd(n, 6) * 5), vine: rnd(n, 8) < .35 }); }
      else if (g.zone === 'swamp') { if (g.water) { const q = rnd(n, 3); if (q < .25) add({ k: 'reeds', x, y, r: 40 }); else if (q < .33) add({ k: 'snag', x, y, r: 70 + 40 * rnd(n, 4), a: rnd(n, 5) * TAU }); continue; } if (rnd(n, 3) < .78) continue; add({ k: rnd(n, 7) < .5 ? 'deadtree' : 'tree', x, y, r: 60 + 40 * rnd(n, 4), h: 70 + 60 * rnd(n, 5), sp: 5, vine: true }); }
      else if (g.zone === 'mountains') { if (rnd(n, 3) < .86 || samp(GHt, x, y) > 900) continue; add({ k: 'pine', x, y, r: 40 + 20 * rnd(n, 4), h: 90 + 50 * rnd(n, 5) }); }
      else if (g.zone === 'caves') { if (rnd(n, 3) < .9) continue; add({ k: 'tree', x, y, r: 55 + 30 * rnd(n, 4), h: 70, sp: 6 }); }
      else if (g.zone === 'bamboo') { const cf = fbm(x / 450, y / 450, 33); if (cf < .4 || rnd(n, 3) < .15) continue;   // clearings + clumps of very different size and height
        add({ k: 'bamboo', x, y, r: 30 + 50 * rnd(n, 4), h: 180 + 300 * rnd(n, 5) * sm((cf - .4) / .25), n: 3 + Math.floor(rnd(n, 6) * 10) }); }
      else if (g.zone === 'beach') { if (rnd(n, 3) < .82 || e > .985) continue; add({ k: 'palm', x, y, r: 110 + 40 * rnd(n, 4), h: 160 + 80 * rnd(n, 5), lean: (rnd(n, 7) - .5) * 1.2 }); } }
    // palms along every coast too (thin ring)
    for (let i = 0; i < 2600; i++) { const x = rnd(i, 40) * WW, y = rnd(i, 41) * WH, e = samp(GE, x, y); if (e < .925 || e > .975 || samp(GRv, x, y) < 1.2) continue; const g = ground(x, y); if (g.zone === 'mountains' || g.zone === 'caves' || g.zone === 'swamp') continue;
      if (rnd(i, 42) < .55) add({ k: 'palm', x, y, r: 100 + 40 * rnd(i, 43), h: 150 + 70 * rnd(i, 44), lean: (x - CX) / RX * .9 }); }
    // the rim of each fight glade: bushes (low, round, some in flower), so the fight sits IN the jungle
    FIGHT.forEach(([cx, cy, R], f) => { for (let j = 0; j < 22; j++) { const n = 70000 + f * 50 + j, a = j / 22 * TAU + rnd(n, 1) * .3, d = R * (.82 + .3 * rnd(n, 2)), x = cx + cos(a) * d, y = cy + sin(a) * d * .8;
      if (!ground(x, y).land || PATHS.some(P => segD(x, y, P).d < 45)) continue; add({ k: 'bush', x, y, r: 36 + 34 * rnd(n, 3), h: 14, sp: Math.floor(rnd(n, 4) * 5), fl: rnd(n, 5) < .35 }); } });
    add({ k: 'temple', x: TEMPLE.x, y: TEMPLE.y, r: 420 });
    PED.forEach((p, j) => add({ k: 'pedestal', x: p.x, y: p.y, r: 46, j }));
    add({ k: 'pile', x: TEMPLE.x + 330, y: TEMPLE.y + 330, r: 120 });
    add({ k: 'fall', x: FALL.x, y: FALL.y, r: 260 });
    for (let i = 0; i < 900 && OBJ.filter(o => o.k === 'peak').length < 40; i++) { const x = 1100 + rnd(i, 60) * 3400, y = 600 + rnd(i, 61) * 2000, h = samp(GHt, x, y); if (h < 520 || ground(x, y).zone !== 'mountains' || hyp(x - FALL.x, y - FALL.y) < 450 || segD(x, y, RAVINE).d < 260) continue;
      if (OBJ.some(o => o.k === 'peak' && hyp(o.x - x, o.y - y) < 330)) continue; add({ k: 'peak', x, y, r: 240 + 140 * rnd(i, 62), h: 260 + h * .35 }); }
    [[7350, 1150], [7900, 900], [8550, 1250], [8950, 1650], [7650, 1700]].forEach(([x, y], j) => add({ k: 'cave', x, y, r: 230, j }));
    for (let i = 0; i < 70; i++) { const a = rnd(i, 50) * TAU, rr = Math.sqrt(rnd(i, 51)), x = 8100 + cos(a) * 1350 * rr, y = 1350 + sin(a) * 760 * rr; if (ground(x, y).zone !== 'caves') continue; add({ k: 'crystal', x, y, r: 26 + 26 * rnd(i, 52), hue: rnd(i, 53) < .55 ? 0 : 1 }); }
    add({ k: 'ship', x: SHIP.x, y: SHIP.y, r: 520 });
    OBJ.sort((a, b) => a.y - b.y);
  })();
  // ---------------- buckets
  const BK = 600, BUCK = new Map(); for (const o of OBJ) { const key = Math.floor(o.x / BK) + ',' + Math.floor(o.y / BK); if (!BUCK.has(key)) BUCK.set(key, []); BUCK.get(key).push(o); }
  function inRect(x0, y0, x1, y1) { const R = []; for (let by = Math.floor(y0 / BK) - 1; by <= Math.floor(y1 / BK) + 1; by++) for (let bx = Math.floor(x0 / BK) - 1; bx <= Math.floor(x1 / BK) + 1; bx++) { const L = BUCK.get(bx + ',' + by); if (L) for (const o of L) if (o.x + o.r > x0 && o.x - o.r < x1 && o.y + o.r > y0 && o.y - o.r - (o.h || 0) - 500 < y1) R.push(o); }
    return R.sort((a, b) => a.y - b.y || a.i - b.i); }
  // ---------------- object drawing
  const SPC = [['#1E5A1E', '#2F8A2C', '#6CC244', '#9BE06A'], ['#235E2A', '#3A9440', '#7ACB55', '#B5E880'], ['#1C5230', '#2E7E48', '#5DB86A', '#8FDC90'], ['#3A5A1A', '#5E8E26', '#9CC83E', '#D0EE6A'],
    ['#1E4E26', '#2C7834', '#58A84A', '#86CC6A'], ['#3A4A22', '#55682E', '#7E9446', '#A8BC66'], ['#2A4A36', '#3E6A4C', '#6A9A6E', '#94C094']];
  function shadowBlob(c, x, y, rx, ry, a = .32) { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(20,30,10,${a})`); g.addColorStop(.7, `rgba(20,30,10,${a * .6})`); g.addColorStop(1, 'rgba(20,30,10,0)');
    c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, TAU); c.fill(); c.restore(); }
  function crown(c, o, t, still) { const P = SPC[o.sp] || SPC[0], r = o.r, sw = still ? 0 : 3 * sin(t * 1.3 + o.i * .7), cx = o.x + sw, cy = o.y - o.h, n = 7;
    // trunk peeking
    c.fillStyle = '#5A3A20'; c.beginPath(); c.roundRect(o.x - r * .1, cy + r * .2, r * .2, o.h - r * .2, r * .05); c.fill();
    const lobes = (rr, off, col, k, s) => { c.fillStyle = col; c.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * TAU + o.i, d = rr * .62, lr = rr * (.48 + .1 * rnd(o.i, j + k)); c.moveTo(cx + off[0] + cos(a) * d + lr, cy + off[1] + sin(a) * d * .85); c.arc(cx + off[0] + cos(a) * d, cy + off[1] + sin(a) * d * .85, lr, 0, TAU); }
      c.moveTo(cx + off[0] + rr * .7, cy + off[1]); c.arc(cx + off[0], cy + off[1], rr * .7, 0, TAU); c.fill(); };
    c.save(); lobes(r * 1.04, [r * .05, r * .08], INK, 0); lobes(r, [r * .04, r * .06], P[0], 1); lobes(r * .86, [-r * .02, -r * .02], P[1], 2); lobes(r * .58, [-r * .16 + sw * .3, -r * .2], P[2], 3);
    c.fillStyle = P[3]; for (let j = 0; j < 6; j++) { const a = rnd(o.i, 20 + j) * TAU, d = r * .45 * rnd(o.i, 30 + j); c.beginPath(); c.ellipse(cx - r * .22 + cos(a) * d * .6 + sw * .4, cy - r * .3 + sin(a) * d * .5, r * .12, r * .08, a, 0, TAU); c.fill(); }
    if (o.sp === 3 || o.i % 7 === 0) { c.fillStyle = o.i % 2 ? '#FF6A9A' : '#FFB030'; for (let j = 0; j < 7; j++) { const a = rnd(o.i, 40 + j) * TAU, d = r * .7 * rnd(o.i, 50 + j); c.beginPath(); c.arc(cx + cos(a) * d, cy + sin(a) * d * .8, r * .045, 0, TAU); c.fill(); } }
    // lianas hanging from the crown's lower edge (the view is from above at an angle: they hang toward the viewer)
    if (o.vine) { c.lineCap = 'round'; for (let j = 0; j < 3; j++) { const vx = cx + (j - 1) * r * .5 + r * .1 * rnd(o.i, 60 + j), vy = cy + r * .45, L = o.h * (.5 + .4 * rnd(o.i, 63 + j)), vs = still ? 0 : 3 * sin(t * 1.2 + j + o.i);
      c.strokeStyle = '#2A4A1A'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(vx + 14 + vs, vy + L * .5, vx + vs * 2, vy + L); c.stroke();
      for (let q = 1; q <= 4; q++) { const u = q / 4.5, lx = vx + (14 + vs) * 2 * u * (1 - u) + vs * 2 * u * u, ly = vy + L * u; c.fillStyle = q % 2 ? '#4E9A34' : '#6CB83E'; c.beginPath(); c.ellipse(lx + (q % 2 ? 6 : -6), ly, 7, 3.5, q % 2 ? .5 : -.5, 0, TAU); c.fill(); } } }
    c.restore(); }
  function bush(c, o, t, still) { const P = SPC[o.sp] || SPC[0], r = o.r, sw = still ? 0 : 1.5 * sin(t * 1.6 + o.i), cx = o.x + sw, cy = o.y - o.h;
    const blob = (rr, ox, oy, col) => { c.fillStyle = col; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + o.i, d = rr * .5, lr = rr * (.5 + .1 * rnd(o.i, j)); c.moveTo(cx + ox + cos(a) * d + lr, cy + oy + sin(a) * d * .7); c.arc(cx + ox + cos(a) * d, cy + oy + sin(a) * d * .7, lr, 0, TAU); } c.fill(); };
    blob(r * 1.05, r * .04, r * .06, INK); blob(r, r * .03, r * .05, P[0]); blob(r * .8, -r * .05, -r * .05, P[1]); blob(r * .45, -r * .2, -r * .18, P[2]);
    c.fillStyle = P[3]; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(cx - r * .3 + j * r * .12, cy - r * .3 + (j % 2) * r * .1, r * .1, r * .06, 0, 0, TAU); c.fill(); }
    if (o.fl) { c.fillStyle = o.i % 2 ? '#FF5A8A' : '#FFD23A'; for (let j = 0; j < 6; j++) { const a = rnd(o.i, 70 + j) * TAU, d = r * .6 * rnd(o.i, 80 + j); c.beginPath(); c.arc(cx + cos(a) * d, cy + sin(a) * d * .7, r * .07, 0, TAU); c.fill(); } } }
  function snag(c, o, t) { const r = o.r; c.save(); c.translate(o.x, o.y + 2 * sin(t * .9 + o.i)); c.rotate(o.a); c.scale(1, .75);
    c.strokeStyle = 'rgba(200,230,210,.35)'; c.lineWidth = 2; for (let k = 0; k < 2; k++) { const u = (t * .3 + k * .5 + o.i * .1) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(0, 0, r * (.6 + .4 * u), r * (.25 + .2 * u), 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    c.lineCap = 'round'; for (const [w, col] of [[18, INK], [13, '#5A4A36']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-r * .6, 0); c.lineTo(r * .6, 0); c.moveTo(r * .1, 0); c.lineTo(r * .35, -r * .3); c.moveTo(-r * .2, 0); c.lineTo(-r * .4, r * .25); c.stroke(); }
    c.fillStyle = 'rgba(100,150,60,.85)'; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(-r * .4 + j * r * .35, -5, 10, 5, 0, 0, TAU); c.fill(); } c.restore(); }
  function palm(c, o, t, still, part) { const r = o.r, sw = still ? 0 : 4 * sin(t * 1.1 + o.i), tx = o.x + o.lean * o.h * .35 + sw, ty = o.y - o.h;
    if (part !== 'crown') { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = r * .16; c.beginPath(); c.moveTo(o.x, o.y); c.quadraticCurveTo(o.x + o.lean * o.h * .05, o.y - o.h * .55, tx, ty); c.stroke();
    c.strokeStyle = '#9A7448'; c.lineWidth = r * .11; c.stroke(); c.strokeStyle = 'rgba(80,50,20,.6)'; c.lineWidth = r * .11; c.setLineDash([r * .04, r * .07]); c.stroke(); c.setLineDash([]); if (part === 'trunk') return; }
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + o.i + .2 * sin(t * 1.4 + j + o.i) * (still ? 0 : 1), L = r * (.85 + .2 * rnd(o.i, j)), ex = tx + cos(a) * L, ey = ty + sin(a) * L * .75 + L * .18;
      c.fillStyle = j % 2 ? '#2E8A34' : '#46A83A'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(a - .35) * L * .6, ty + sin(a - .35) * L * .45 - L * .12, ex, ey); c.quadraticCurveTo(tx + cos(a + .35) * L * .6, ty + sin(a + .35) * L * .45 - L * .05, tx, ty); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(200,240,140,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(a) * L * .55, ty + sin(a) * L * .42 - L * .08, ex, ey); c.stroke(); }
    c.fillStyle = '#6A4A1E'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(tx + (j - 1) * r * .09, ty + r * .08, r * .07, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); } }
  function pine(c, o, t) { const r = o.r, sw = 2 * sin(t * 1.2 + o.i), tx = o.x + sw, ty = o.y - o.h; c.fillStyle = '#4A3020'; c.fillRect(o.x - r * .08, ty + r * .3, r * .16, o.h - r * .3);
    for (let j = 0; j < 4; j++) { const y = ty + r * .9 - j * r * .5, w = r * (1.1 - j * .22); c.fillStyle = j % 2 ? '#2A5A3A' : '#336A44'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx + (j * .3) - w, y); c.lineTo(tx + j * .3, y - r * .85); c.lineTo(tx + j * .3 + w, y); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(160,210,150,.35)'; c.beginPath(); c.moveTo(tx - w * .9, y - 2); c.lineTo(tx, y - r * .8); c.lineTo(tx - w * .2, y - 2); c.closePath(); c.fill(); } }
  function deadtree(c, o, t) { const r = o.r, tx = o.x, ty = o.y - o.h; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = r * .2; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = '#5A4A36'; c.lineWidth = r * .13; c.stroke();
    for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .6, L = r * (.6 + .3 * rnd(o.i, j)), bx = tx + cos(a) * L, by = ty + sin(a) * L * .7 + r * .2 * (j % 2); c.strokeStyle = INK; c.lineWidth = r * .1; c.beginPath(); c.moveTo(tx, ty + r * .15); c.lineTo(bx, by); c.stroke(); c.strokeStyle = '#5A4A36'; c.lineWidth = r * .06; c.stroke();
      c.strokeStyle = 'rgba(120,150,90,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 4 * sin(t + j), by + r * .25, bx + 6 * sin(t * 1.3 + j), by + r * .45); c.stroke(); } }
  // bamboo (17.12): stems of very different height and thickness, back stems darker (depth), each stem lit on the left / shaded on the right, nodes, leaf sprays on top and on the side
  function bamboo(c, o, t, still) { const n = o.n, S = [];
    for (let j = 0; j < n; j++) { const a = rnd(o.i, j) * TAU, d = o.r * .6 * Math.sqrt(rnd(o.i, j + 10)); S.push({ j, x: o.x + cos(a) * d, y: o.y + sin(a) * d * .6, h: o.h * (.4 + .9 * rnd(o.i, j + 20)), w: 7 + 6 * rnd(o.i, j + 30) }); }
    S.sort((a, b) => a.y - b.y); const y0 = o.y - o.r * .6, y1 = o.y + o.r * .6;
    for (const st of S) { const { j, x, y, h, w } = st, sw = still ? 0 : 6 * sin(t * 1.5 + o.i + j * .5) * h / 300, dk = .62 + .38 * cl((y - y0) / (y1 - y0 + 1)), C0 = [156, 203, 74], col = `rgb(${C0[0] * dk | 0},${C0[1] * dk | 0},${C0[2] * dk | 0})`;
      c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = w + 3.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .5, x + sw, y - h); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
      c.strokeStyle = `rgba(230,250,170,${.55 * dk})`; c.lineWidth = w * .25; c.beginPath(); c.moveTo(x - w * .25, y); c.quadraticCurveTo(x - w * .25, y - h * .5, x + sw - w * .25, y - h); c.stroke();
      c.strokeStyle = 'rgba(40,60,10,.45)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(x + w * .3, y); c.quadraticCurveTo(x + w * .3, y - h * .5, x + sw + w * .3, y - h); c.stroke();
      c.strokeStyle = 'rgba(50,70,15,.9)'; c.lineWidth = 2.2; const nn = Math.max(3, Math.round(h / 55)); for (let s = 1; s < nn; s++) { const u = s / nn, nx = x + sw * u * u, ny = y - h * u; c.beginPath(); c.moveTo(nx - w * .6, ny); c.lineTo(nx + w * .6, ny); c.stroke(); }
      const lc = [`rgb(${70 * dk | 0},${150 * dk | 0},${50 * dk | 0})`, `rgb(${110 * dk | 0},${185 * dk | 0},${70 * dk | 0})`];
      for (let s = 0; s < 6; s++) { const la = -Math.PI / 2 + (s - 2.5) * .55 + (still ? 0 : .15 * sin(t * 2 + s + j)), lx = x + sw, ly = y - h + s * 8, L = 20 + 10 * rnd(o.i, j * 7 + s); c.fillStyle = lc[s % 2]; c.beginPath(); c.ellipse(lx + cos(la) * L, ly + sin(la) * L * .5, L, 5, la, 0, TAU); c.fill(); }
      if (h > 200) for (const sd of [-1, 1]) { const ly = y - h * (.45 + .2 * rnd(o.i, j + 40)); c.fillStyle = lc[sd > 0 ? 0 : 1]; c.beginPath(); c.ellipse(x + sw * .3 + sd * 20, ly + 6, 20, 4.5, sd * .5, 0, TAU); c.fill(); } } }
  function reeds(c, o, t) { for (let j = 0; j < 6; j++) { const x = o.x + (rnd(o.i, j) - .5) * 60, y = o.y + (rnd(o.i, j + 6) - .5) * 30, h = 50 + 30 * rnd(o.i, j + 12), sw = 4 * sin(t * 1.6 + j + o.i);
      c.strokeStyle = '#5E7A2A'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .5, x + sw, y - h); c.stroke(); if (j % 2) { c.fillStyle = '#6A4A2A'; c.beginPath(); c.ellipse(x + sw, y - h + 6, 4, 10, 0, 0, TAU); c.fill(); } } }
  // the temple: a stepped pyramid (5 tiers), stairs on the south face, vines, a shrine with a dark doorway + glowing glyphs, braziers
  function temple(c, o, t) { const T = TEMPLE, L = 5;
    shadowBlob(c, T.x + 160, T.y + 120, 560, 340, .35);
    for (let i = 0; i < L; i++) { const w = 760 - i * 125, d = 560 - i * 92, hb = i * 78, ht = hb + 78, x0 = T.x - w / 2, y0 = T.y - d / 2;
      // front (south) face
      c.fillStyle = BART.lin(c, 0, y0 + d - ht, 0, y0 + d - hb, [[0, '#B8A272'], [1, '#8A7448']]); c.beginPath(); c.rect(x0, y0 + d - ht, w, 78); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 1.5; for (let s = 1; s < 3; s++) { c.beginPath(); c.moveTo(x0, y0 + d - ht + s * 26); c.lineTo(x0 + w, y0 + d - ht + s * 26); c.stroke(); } for (let s = 0; s < w; s += 44) { c.beginPath(); c.moveTo(x0 + s + (i % 2) * 22, y0 + d - ht); c.lineTo(x0 + s + (i % 2) * 22, y0 + d - hb); c.stroke(); }
      // side faces (east darker) — a thin sliver for volume
      c.fillStyle = '#6E5A38'; c.beginPath(); c.moveTo(x0 + w, y0 - ht); c.lineTo(x0 + w + 18, y0 - ht + 30); c.lineTo(x0 + w + 18, y0 + d - hb); c.lineTo(x0 + w, y0 + d - hb); c.closePath(); c.fill(); c.stroke();
      // top face
      c.fillStyle = BART.lin(c, x0, y0 - ht, x0 + w, y0 + d - ht, [[0, '#E4D4A8'], [1, '#C4AE7E']]); c.beginPath(); c.rect(x0, y0 - ht, w, d); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(120,96,60,.35)'; c.lineWidth = 1.4; for (let s = 30; s < d; s += 34) { c.beginPath(); c.moveTo(x0, y0 - ht + s); c.lineTo(x0 + w, y0 - ht + s); c.stroke(); }
      // moss + vines over the edge
      c.fillStyle = 'rgba(70,130,40,.55)'; for (let s = 0; s < 9; s++) { const vx = x0 + 20 + rnd(i * 31 + s, 60) * (w - 40); c.beginPath(); c.ellipse(vx, y0 + d - ht + 2, 24 + 20 * rnd(i + s, 61), 9, 0, 0, TAU); c.fill(); }
      c.lineCap = 'round'; for (let s = 0; s < 7; s++) { const vx = x0 + 30 + rnd(i * 17 + s, 62) * (w - 60), L = 30 + 46 * rnd(i * 17 + s, 63), sw = 3 * sin(t * 1.4 + s + i); c.strokeStyle = '#2E6A24'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(vx, y0 + d - ht); c.quadraticCurveTo(vx + sw, y0 + d - ht + L * .5, vx + sw * 1.6, y0 + d - ht + L); c.stroke();
        c.fillStyle = '#5EA83A'; for (let q = 1; q <= 3; q++) { c.beginPath(); c.ellipse(vx + sw * q / 2.5 + (q % 2 ? 5 : -5), y0 + d - ht + L * q / 3.2, 6, 3.5, q % 2 ? .6 : -.6, 0, TAU); c.fill(); } } }
    // stairs up the south face
    const sw0 = 150, sTop = T.y - 560 / 2 + 92 * 4 + (560 - 4 * 92) - 4 * 78 - 78; c.fillStyle = '#D8C696'; c.strokeStyle = INK; c.lineWidth = 3;
    const sx = T.x - sw0 / 2, syB = T.y + 280, syT = T.y + 280 - 4 * 92 - 5 * 78 + 92 * 4; c.beginPath(); c.moveTo(sx, syB); c.lineTo(sx + sw0, syB); c.lineTo(sx + sw0 - 30, T.y - 140); c.lineTo(sx + 30, T.y - 140); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(100,80,50,.6)'; c.lineWidth = 2; for (let s = 0; s < 22; s++) { const u = s / 22, y = lerp(syB, T.y - 140, u), hw = lerp(sw0 / 2, sw0 / 2 - 30, u); c.beginPath(); c.moveTo(T.x - hw, y); c.lineTo(T.x + hw, y); c.stroke(); }
    // the shrine on top
    const hy = T.y - 560 / 2 + 4 * 46 - 5 * 78 + 40; c.fillStyle = '#A8925E'; c.fillRect(T.x - 90, hy - 110, 180, 110); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(T.x - 90, hy - 110, 180, 110);
    c.fillStyle = '#C8B482'; c.beginPath(); c.moveTo(T.x - 110, hy - 110); c.lineTo(T.x, hy - 170); c.lineTo(T.x + 110, hy - 110); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1A1014'; c.beginPath(); c.moveTo(T.x - 32, hy); c.lineTo(T.x - 32, hy - 64); c.quadraticCurveTo(T.x, hy - 92, T.x + 32, hy - 64); c.lineTo(T.x + 32, hy); c.closePath(); c.fill();
    const gl = .5 + .5 * sin(t * 2); c.fillStyle = `rgba(90,255,200,${.5 + .4 * gl})`; for (const s of [-1, 1]) { c.beginPath(); c.arc(T.x + s * 62, hy - 60, 9, 0, TAU); c.fill(); } BART.glow(c, T.x, hy - 40, 90, '#5AFFC8', .25 + .2 * gl);
    // braziers at the foot
    for (const s of [-1, 1]) { const bx = T.x + s * 130, by = T.y + 300; c.fillStyle = '#5A4A3A'; c.beginPath(); c.roundRect(bx - 18, by - 46, 36, 46, 6); c.fill(); c.stroke(); for (let f = 0; f < 3; f++) { const fh = 34 + 10 * sin(t * 9 + f + s); c.fillStyle = ['#FF5A1A', '#FFA62A', '#FFE680'][f]; c.beginPath(); c.moveTo(bx - 14 + f * 5, by - 46); c.quadraticCurveTo(bx, by - 46 - fh * (1 - f * .25), bx + 14 - f * 5, by - 46); c.closePath(); c.fill(); }
      BART.glow(c, bx, by - 62, 70, '#FFB040', .5); } }
  function pedestal(c, o) { const x = o.x, y = o.y, r = 58, h = 34; shadowBlob(c, x + 22, y + 14, 70, 30, .3);
    c.fillStyle = '#9A8660'; c.beginPath(); c.ellipse(x, y, r, r * .45, 0, 0, Math.PI); c.lineTo(x - r, y - h); c.ellipse(x, y - h, r, r * .45, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#E2D2A6'; c.beginPath(); c.ellipse(x, y - h, r, r * .45, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(140,110,60,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - h, r * .7, r * .3, 0, 0, TAU); c.stroke(); }
  function pile(c, o, t) { const x = o.x, y = o.y; shadowBlob(c, x + 50, y + 20, 170, 60, .3);
    const crate = (cx, cy, s) => { c.fillStyle = '#8A5A2A'; c.fillRect(cx - s / 2, cy - s, s, s); c.fillStyle = '#B07A3A'; c.fillRect(cx - s / 2, cy - s * 1.3, s, s * .3); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(cx - s / 2, cy - s, s, s); c.strokeRect(cx - s / 2, cy - s * 1.3, s, s * .3);
      c.beginPath(); c.moveTo(cx - s / 2, cy - s); c.lineTo(cx + s / 2, cy); c.moveTo(cx + s / 2, cy - s); c.lineTo(cx - s / 2, cy); c.lineWidth = 2; c.stroke(); };
    const barrel = (cx, cy, s) => { c.fillStyle = '#7A4A22'; c.beginPath(); c.ellipse(cx, cy, s * .45, s * .18, 0, 0, Math.PI); c.lineTo(cx - s * .45, cy - s); c.ellipse(cx, cy - s, s * .45, s * .18, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = '#5A5A66'; c.lineWidth = 4; for (const u of [.25, .75]) { c.beginPath(); c.ellipse(cx, cy - s * u, s * .45, s * .18, 0, 0, Math.PI); c.stroke(); } c.fillStyle = '#A0703A'; c.beginPath(); c.ellipse(cx, cy - s, s * .45, s * .18, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); };
    const sack = (cx, cy, s) => { c.fillStyle = '#D8C49A'; c.beginPath(); c.ellipse(cx, cy - s * .4, s * .5, s * .42, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(cx - s * .12, cy - s * .8); c.lineTo(cx + s * .12, cy - s * .8); c.stroke(); };
    barrel(x - 110, y - 10, 70); crate(x - 30, y + 10, 80); crate(x + 60, y - 10, 70); sack(x + 130, y + 14, 60); crate(x + 10, y - 70, 64); sack(x - 70, y + 34, 52); barrel(x + 110, y - 60, 58);
    const g = .5 + .5 * sin(t * 3); BART.sparkle(c, x + 10, y - 150, 10 + 4 * g, .9); BART.sparkle(c, x - 90, y - 90, 7, .6 + .4 * g); }
  // the waterfall: a tall rock cliff (the mountains' east edge) with the falling sheet, spray, mist, a rainbow
  function fall(c, o, t) { const F = FALL, x0 = F.x - 210, x1 = F.x + 210, yb = F.y + 40, top = F.top;
    // cliff face
    c.fillStyle = BART.lin(c, 0, yb - top - 40, 0, yb, [[0, '#9AA0A8'], [.5, '#70767E'], [1, '#4A4E56']]); c.beginPath(); c.moveTo(x0 - 60, yb + 10); c.lineTo(x0 - 40, yb - top + 30); c.lineTo(x0 + 70, yb - top - 30); c.lineTo(x1 - 40, yb - top - 10); c.lineTo(x1 + 50, yb - top + 50); c.lineTo(x1 + 70, yb + 10); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.strokeStyle = 'rgba(40,44,52,.55)'; c.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const xx = x0 + i * 52, y = yb - top * (.2 + .6 * rnd(i, 70)); c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + 20, y + 60 + 40 * rnd(i, 71)); c.lineTo(xx - 6, y + 120); c.stroke(); }
    c.fillStyle = 'rgba(90,140,60,.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(x0 + 20 + i * 60, yb - top - 10 + 20 * rnd(i, 72), 36, 14, 0, 0, TAU); c.fill(); }
    // the sheet
    const w = F.w, fx0 = F.x - w / 2; c.fillStyle = BART.lin(c, fx0, 0, fx0 + w, 0, [[0, '#7FC8EA'], [.35, '#D8F2FF'], [.6, '#9AD8F4'], [1, '#6AB8E0']]); c.fillRect(fx0, yb - top - 10, w, top + 20);
    c.save(); c.beginPath(); c.rect(fx0, yb - top - 10, w, top + 20); c.clip(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const xx = fx0 + 6 + rnd(i, 80) * (w - 12), sp = 520 + 300 * rnd(i, 81), L = 40 + 60 * rnd(i, 82), y = yb - top + ((t * sp + rnd(i, 83) * 600) % (top + 100)) - 60; c.lineWidth = 2 + 3 * rnd(i, 84); c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + L); c.stroke(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(fx0, yb - top - 10, w, top + 20);
    // spray + mist at the foot, a rainbow in the spray
    for (let i = 0; i < 22; i++) { const ph = (t * .7 + rnd(i, 90)) % 1, a = rnd(i, 91) * Math.PI, rr = 40 + 160 * ph, x = F.x + cos(a) * rr * (rnd(i, 92) < .5 ? -1 : 1), y = yb + 20 - sin(a) * rr * .5 - 40 * ph;
      c.fillStyle = `rgba(255,255,255,${.5 * (1 - ph)})`; c.beginPath(); c.arc(x, y, 18 + 30 * ph, 0, TAU); c.fill(); }
    c.save(); c.globalAlpha = .38 + .1 * sin(t * .8); c.lineWidth = 9; ['#FF4A4A', '#FF9A2A', '#FFE23A', '#4ACB4A', '#3A8AFF', '#8A4AE0'].forEach((col, j) => { c.strokeStyle = col; c.beginPath(); c.arc(F.x + 40, yb + 90, 250 - j * 9, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }); c.restore(); }
  // a cave: a rock mound with a dark arched mouth on its south face, crystals glow inside
  // a mountain massif (17.12): several summits, each with a lit west face and a shaded east face split by a ridge, gullies, rock ledges, scree fans at the foot,
  // snow on the high summits (lit / blue-shaded), grass and pines at the foot. Cached per object (static) — drawn as an image.
  const PKC = new Map();
  function peakGeo(o) { const r = o.r, h = o.h, ns = 2 + Math.floor(rnd(o.i, 1) * 3), S = [];
    for (let k = 0; k < ns; k++) { const u = ns === 1 ? .5 : k / (ns - 1), main = k === Math.floor(ns / 2); S.push({ x: (-.55 + 1.1 * u) * r * .8 + (rnd(o.i, 10 + k) - .5) * r * .15, y: -h * (main ? 1 : .5 + .35 * rnd(o.i, 20 + k)) }); }
    const sil = [[-r, 0]]; S.forEach((s, k) => { sil.push([s.x, s.y]); if (k < S.length - 1) { const nx = S[k + 1]; sil.push([(s.x + nx.x) / 2 + (rnd(o.i, 30 + k) - .5) * r * .1, Math.max(s.y, nx.y) * .55 + 0]); } }); sil.push([r, 0]); return { S, sil }; }
  function peakPaint(c, o) { const r = o.r, h = o.h, { S, sil } = peakGeo(o), q = j => rnd(o.i, j);
    const path = P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    // scree fans + grass at the foot
    for (let j = 0; j < 7; j++) { const fx = -r * .8 + j * r * .27, fw = r * (.12 + .08 * q(40 + j)); c.fillStyle = j % 2 ? '#B4AEA4' : '#9C968C'; c.beginPath(); c.moveTo(fx - fw, 8); c.lineTo(fx, -h * .18); c.lineTo(fx + fw, 8); c.closePath(); c.fill();
      c.fillStyle = 'rgba(70,60,50,.5)'; for (let p = 0; p < 6; p++) { c.beginPath(); c.arc(fx + (q(50 + j * 6 + p) - .5) * fw * 1.6, -q(90 + j * 6 + p) * h * .14 + 4, 2.5 + 2 * q(130 + p), 0, TAU); c.fill(); } }
    // the whole massif in shadow
    c.lineJoin = 'round'; c.fillStyle = BART.lin(c, 0, -h, 0, 0, [[0, '#5E5A56'], [1, '#3E3B38']]); path(sil); c.fill();
    // lit west faces: from each summit, the ridge falls to the foot; the part west of it is lit
    S.forEach((s, k) => { const i = sil.findIndex(p => p[0] === s.x && p[1] === s.y), left = sil[i - 1], foot = [s.x + r * .12 + (q(60 + k) - .5) * r * .1, 0], footL = [left[0] + (k ? r * .05 : 0), 0];
      c.fillStyle = BART.lin(c, s.x - r * .4, s.y, s.x, 0, [[0, '#D8D2C6'], [.55, '#B0A898'], [1, '#86806F']]); path([[s.x, s.y], left, footL, foot]); c.fill();
      // the ridge line, light edge
      c.strokeStyle = 'rgba(255,250,235,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(foot[0], foot[1]); c.stroke();
      // gullies on both faces
      c.strokeStyle = 'rgba(40,36,34,.45)'; c.lineWidth = 2.5; for (let g = 0; g < 4; g++) { const u = .25 + .6 * q(70 + k * 9 + g), sd = g % 2 ? 1 : -1, gx = s.x + sd * r * .12 * (1 + g), gy = s.y * (1 - u); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + sd * r * .04, gy * .55); c.lineTo(gx + sd * r * .02, gy * .2); c.stroke(); } });
    // rock ledges: short dark strata with a lit lip
    for (let j = 0; j < 16; j++) { const lx = (q(150 + j) - .5) * r * 1.5, ly = -h * (.12 + .5 * q(170 + j)), lw = r * (.08 + .1 * q(190 + j)); c.save(); path(sil); c.clip();
      c.strokeStyle = 'rgba(30,26,24,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(lx - lw, ly); c.lineTo(lx + lw, ly + lw * .2); c.stroke(); c.strokeStyle = 'rgba(240,232,215,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx - lw, ly - 3); c.lineTo(lx + lw * .7, ly - 3 + lw * .14); c.stroke(); c.restore(); }
    // snow: on the summits above 60 % height, a jagged lower edge; the east half blue-shaded
    c.save(); path(sil); c.clip();
    S.forEach((s, k) => { if (-s.y < h * .62) return; const sd = -s.y * (.24 + .08 * q(210 + k)), P = [[s.x, s.y - 6], [s.x + r * .45, s.y + sd * 1.5]];
      for (let j = 0; j <= 8; j++) P.push([s.x + r * .45 - j * r * .9 / 8, s.y + sd * (1 + (j % 2 ? -.3 : .12) + .15 * q(220 + j))]); P.push([s.x - r * .45, s.y + sd * 1.5]);
      c.fillStyle = '#FFFFFF'; path(P); c.fill(); c.save(); path(P); c.clip(); const foot = s.x + r * .12; c.fillStyle = 'rgba(150,175,220,.8)'; c.beginPath(); c.moveTo(s.x, s.y - 6); c.lineTo(foot, 0); c.lineTo(s.x + r, 0); c.lineTo(s.x + r, s.y - 10); c.closePath(); c.fill(); c.restore();
      c.strokeStyle = 'rgba(26,20,40,.55)'; c.lineWidth = 2; c.beginPath(); P.slice(2, -1).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); sil.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    // grass tufts + little pines at the foot
    c.fillStyle = 'rgba(90,130,60,.9)'; for (let j = 0; j < 6; j++) { c.beginPath(); c.ellipse(-r * .85 + j * r * .34, -4, r * .1, r * .04, 0, 0, TAU); c.fill(); }
    for (let j = 0; j < 4; j++) { const px0 = -r * .9 + q(230 + j) * r * 1.8, s0 = 14 + 8 * q(240 + j); c.fillStyle = '#2E5A3A'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px0 - s0 * .6, 2); c.lineTo(px0, -s0 * 1.6); c.lineTo(px0 + s0 * .6, 2); c.closePath(); c.fill(); c.stroke(); } }
  // 16.12 (long_jungle_1 п.2): the massif by HEIGHTS, not a cone — a wide body with 2–3 ROUNDED summits (smooth height profile), slopes
  // lit to the west / shaded to the east along a curved ridge from each summit, 3 ledge bands (уступы) following the shape with a lit lip,
  // gullies down the faces, grass on the low slopes, bare rock higher, a pale top; scree + pines at the foot.
  function massifPaint(c, o) { const r = o.r, H = o.h * .62, q = j => rnd(o.i, j), ns = 2 + Math.floor(q(1) * 2);
    const SU = Array.from({ length: ns }, (_, k) => ({ x: (-.5 + (ns === 1 ? .5 : k / (ns - 1))) * r * .9 + (q(10 + k) - .5) * r * .18, h: H * (k === Math.floor(ns / 2) ? 1 : .55 + .3 * q(20 + k)), w: r * (.55 + .25 * q(30 + k)) }));
    const f = x => { let m = 0; for (const s of SU) { const u = (x - s.x) / s.w; if (abs(u) < 1) m = Math.max(m, s.h * Math.pow(1 - u * u, .75)); } const v = x / r; return m * Math.max(0, 1 - Math.pow(abs(v), 6)) * (1 + .07 * sin(v * 9 + q(3) * 6) + .04 * sin(v * 23 + q(4) * 6) + .025 * sin(v * 51)); };
    const N = 60, X = i => -r + 2 * r * i / N, prof = Array.from({ length: N + 1 }, (_, i) => [X(i), -f(X(i))]);
    const sil = () => { c.beginPath(); c.moveTo(-r, 0); prof.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(r, 0); for (let i = 12; i >= 0; i--) { const x = -r + 2 * r * i / 12; c.lineTo(x, r * .05 * sin(PIh * i / 12 * 2) + (q(260 + i) - .5) * r * .05 + r * .06 * Math.sin(Math.PI * i / 12)); } c.closePath(); }, PIh = Math.PI / 2;
    // scree fans at the foot
    for (let j = 0; j < 9; j++) { const fx = -r * .9 + j * r * .225, fw = r * (.1 + .06 * q(40 + j)); c.fillStyle = j % 2 ? 'rgba(176,168,156,.9)' : 'rgba(150,142,130,.9)'; c.beginPath(); c.ellipse(fx, r * .04, fw, fw * .32, 0, 0, TAU); c.fill(); }
    // body: height tint (grass → rock → pale top)
    sil(); c.fillStyle = BART.lin(c, 0, -H, 0, 0, [[0, '#E2DCCD'], [.3, '#B8AF9C'], [.62, '#9A917E'], [.8, '#7E9A56'], [1, '#5E7E3E']]); c.fill();
    c.save(); sil(); c.clip();
    // the shaded east side of every summit (right of its ridge), the lit west side
    const SX = [...SU].sort((a, b) => a.x - b.x); for (const s of [...SU].sort((a, b) => a.h - b.h)) { const iS = SX.indexOf(s), nR = SX[iS + 1], nL = SX[iS - 1], xR = nR ? (s.x + nR.x) / 2 + (nR.h > s.h ? 0 : nR.w * .3) : r * 2, xL = nL ? (s.x + nL.x) / 2 : -r * 2;   // the ridge: from the summit curving down-right; the face ends at the valley
      c.beginPath(); c.moveTo(s.x, -s.h - 4); for (let k = 0; k <= 10; k++) { const u = k / 10; c.lineTo(s.x + s.w * .5 * Math.pow(u, .8), -s.h * (1 - u)); } c.lineTo(xR, 0); c.lineTo(xR, -s.h - 4); c.closePath(); c.fillStyle = 'rgba(24,18,14,.34)'; c.fill();
      c.beginPath(); c.moveTo(s.x, -s.h - 4); for (let k = 0; k <= 10; k++) { const u = k / 10; c.lineTo(s.x + s.w * .5 * Math.pow(u, .8), -s.h * (1 - u)); } c.lineTo(xL, 0); c.lineTo(xL, -s.h - 4); c.closePath(); c.fillStyle = 'rgba(255,248,230,.14)'; c.fill();
      c.beginPath(); for (let k = 0; k <= 10; k++) { const u = k / 10, x = s.x + s.w * .5 * Math.pow(u, .8), y = -s.h * (1 - u); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = 3; c.strokeStyle = 'rgba(255,250,235,.5)'; c.stroke(); }
    // ledge bands (уступы): the profile scaled down; a dark step line, a lit lip above, a soft shadow below
    for (const [kk, j] of [[.28, 0], [.5, 1], [.72, 2]]) { const pts = prof.map(([x, y]) => [x, y * kk + (q(60 + j) - .5) * 6]).filter(([, y]) => y < -6);
      if (pts.length < 3) continue; const line = (dy) => { c.beginPath(); let on = false; pts.forEach(([x, y], i) => { const keep = q(800 + j * 70 + Math.floor(i / 4)) < .62; if (!keep) { on = false; return; } on ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy); on = true; }); };
      line(6); c.lineWidth = 10; c.strokeStyle = 'rgba(30,24,18,.18)'; c.stroke(); line(0); c.lineWidth = 3.5; c.strokeStyle = 'rgba(40,32,26,.7)'; c.stroke(); line(-3); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,248,230,.55)'; c.stroke(); }
    // gullies down the faces
    // rock outcrops: dark irregular slabs with a lit top edge
    for (let k = 0; k < 9; k++) { const x0 = (q(300 + k) - .5) * r * 1.6, top = -f(x0); if (top > -30) continue; const y0 = top * (.25 + .5 * q(320 + k)), w = r * (.06 + .08 * q(340 + k)), hh = w * (.5 + .4 * q(360 + k));
      c.beginPath(); c.moveTo(x0 - w, y0 + hh * .3); c.lineTo(x0 - w * .6, y0 - hh * .6); c.lineTo(x0 + w * .3, y0 - hh * .8); c.lineTo(x0 + w, y0 - hh * .1); c.lineTo(x0 + w * .7, y0 + hh * .6); c.lineTo(x0 - w * .5, y0 + hh * .7); c.closePath(); c.fillStyle = 'rgba(96,88,76,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(30,24,20,.7)'; c.stroke();
      c.beginPath(); c.moveTo(x0 - w * .9, y0 + hh * .2); c.lineTo(x0 - w * .55, y0 - hh * .5); c.lineTo(x0 + w * .3, y0 - hh * .7); c.lineWidth = 3; c.strokeStyle = 'rgba(255,248,230,.6)'; c.stroke(); }
    c.strokeStyle = 'rgba(40,32,26,.45)'; c.lineWidth = 2.5; for (let g = 0; g < 7; g++) { const x0 = (q(80 + g) - .5) * r * 1.7, y0 = -f(x0) * (.82 + .12 * q(100 + g)); if (y0 > -20) continue; const dx = (q(120 + g) - .5) * r * .12;
      c.beginPath(); c.moveTo(x0, y0); for (let k = 1; k <= 6; k++) { const u = k / 6; c.lineTo(x0 + dx * u * 1.6 + (q(900 + g * 9 + k) - .5) * 10, y0 * (1 - u * .9)); } c.stroke(); }
    // grass tufts on the low slopes
    c.fillStyle = 'rgba(80,120,50,.8)'; for (let j = 0; j < 14; j++) { const x0 = (q(140 + j) - .5) * r * 1.8, y0 = -f(x0) * (.05 + .15 * q(160 + j)); c.beginPath(); c.ellipse(x0, y0, 10 + 8 * q(180 + j), 4 + 2 * q(190 + j), 0, 0, TAU); c.fill(); }
    c.restore();
    sil(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    // pines at the foot
    for (let j = 0; j < 5; j++) { const px0 = -r * .9 + q(230 + j) * r * 1.8, s0 = 14 + 8 * q(240 + j), py0 = r * .05 * q(250 + j); c.fillStyle = '#2E5A3A'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px0 - s0 * .6, py0 + 2); c.lineTo(px0, py0 - s0 * 1.6); c.lineTo(px0 + s0 * .6, py0 + 2); c.closePath(); c.fill(); c.stroke(); } }
  function peak(c, o) { const x = o.x, y = o.y, r = o.r, h = o.h; shadowBlob(c, x + r * .8, y + 14, r * 1.3, r * .42, .34);
    let P = PKC.get(o.i); if (!P) { const pad = 30, top = h + r * .45 + pad, bot = r * .62 + pad, cv = document.createElement('canvas'); cv.width = Math.ceil(2 * (2 * r * 1.15 + 2 * pad)); cv.height = Math.ceil(2 * (top + bot)); const g = cv.getContext('2d'); g.scale(2, 2); g.translate(r * 1.15 + pad, top); massifPaint(g, o); P = { cv, ox: r * 1.15 + pad, oy: top }; PKC.set(o.i, P); }
    c.drawImage(P.cv, x - P.ox, y - P.oy, P.cv.width / 2, P.cv.height / 2); }
  function cave(c, o, t) { const x = o.x, y = o.y, r = o.r; shadowBlob(c, x + 60, y + 20, r * 1.1, r * .4, .35);
    c.fillStyle = BART.lin(c, 0, y - r * 1.1, 0, y, [[0, '#8A7A92'], [.6, '#5E5066'], [1, '#3E3446']]); c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * 1.05, y - r * .7, x - r * .4, y - r * 1.05); c.quadraticCurveTo(x + r * .2, y - r * 1.25, x + r * .8, y - r * .8); c.quadraticCurveTo(x + r * 1.1, y - r * .3, x + r, y); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.strokeStyle = 'rgba(30,20,40,.45)'; c.lineWidth = 2.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - r * .7 + i * r * .35, y - r * (.5 + .4 * rnd(o.i * 9 + i, 100))); c.lineTo(x - r * .6 + i * r * .35, y - r * .2); c.stroke(); }
    c.fillStyle = '#0C0810'; c.beginPath(); c.moveTo(x - r * .34, y); c.lineTo(x - r * .34, y - r * .36); c.quadraticCurveTo(x, y - r * .75, x + r * .34, y - r * .36); c.lineTo(x + r * .34, y); c.closePath(); c.fill(); c.stroke();
    const g = .5 + .5 * sin(t * 2.4 + o.j); c.fillStyle = `rgba(120,240,255,${.35 + .35 * g})`; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - r * .15 + i * r * .14, y - 6); c.lineTo(x - r * .1 + i * r * .14, y - r * (.2 + .1 * i)); c.lineTo(x - r * .05 + i * r * .14, y - 6); c.closePath(); c.fill(); }
    BART.glow(c, x, y - r * .2, r * .5, '#6AE8FF', .22 + .2 * g); }
  function crystal(c, o, t) { const x = o.x, y = o.y, s = o.r, cols = o.hue ? ['#E86AFF', '#B23AE0', '#FFC8FF'] : ['#6AE8FF', '#2A9AD0', '#D8FCFF'], g = .5 + .5 * sin(t * 2.2 + o.i);
    BART.glow(c, x, y - s * .6, s * 2.4, cols[0], .22 + .2 * g);
    for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j - 1.5) * .45, L = s * (1 + .6 * rnd(o.i, j)), bx = x + (j - 1.5) * s * .3; c.fillStyle = cols[j % 2]; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx - s * .18, y); c.lineTo(bx + cos(a) * L - s * .12, y + sin(a) * L); c.lineTo(bx + cos(a) * L * 1.08, y + sin(a) * L * 1.08); c.lineTo(bx + s * .18, y); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = cols[2]; c.globalAlpha = .7; c.beginPath(); c.moveTo(bx - s * .1, y - 2); c.lineTo(bx + cos(a) * L * .9 - s * .1, y + sin(a) * L * .9); c.lineTo(bx, y - 2); c.closePath(); c.fill(); c.globalAlpha = 1; }
    if (g > .8) BART.sparkle(c, x + s * .3, y - s * 1.2, s * .3, (g - .8) * 5); }
  // the shipwreck on the reef (17.12, detailed): plank strakes with nails and a weed line, deck boards, rails, a smashed hole with splinters, a cabin aft,
  // the mast with a broken yard, rigging, a torn sail with holes and a tattered edge flapping, waves rolling in and splashing against the side, debris bobbing
  function ship(c, o, t) { const x = SHIP.x, y = SHIP.y, bob = 2 * sin(t * 1.2);
    c.save(); c.translate(x, y + bob); c.rotate(-.28); c.lineJoin = 'round'; c.lineCap = 'round';
    const hull = () => { c.beginPath(); c.moveTo(-370, 0); c.quadraticCurveTo(-300, -135, 150, -125); c.quadraticCurveTo(385, -75, 400, 0); c.quadraticCurveTo(375, 88, 125, 125); c.lineTo(-50, 120); c.lineTo(-112, 50); c.lineTo(-188, 112); c.quadraticCurveTo(-325, 88, -370, 0); c.closePath(); };
    const deck = () => { c.beginPath(); c.moveTo(-310, 0); c.quadraticCurveTo(-250, -88, 138, -80); c.quadraticCurveTo(325, -50, 338, 0); c.quadraticCurveTo(312, 58, 112, 78); c.lineTo(-38, 75); c.lineTo(-100, 25); c.lineTo(-175, 70); c.quadraticCurveTo(-288, 55, -310, 0); c.closePath(); };
    // the dark water around + a foam ring that breathes
    c.fillStyle = 'rgba(8,30,60,.35)'; c.beginPath(); c.ellipse(40, 50, 440, 170, 0, 0, TAU); c.fill();
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, ph = (t * .6 + i * .37) % 1; c.fillStyle = `rgba(255,255,255,${.65 * (1 - ph)})`; c.beginPath(); c.ellipse(cos(a) * (390 + 40 * ph) + 15, sin(a) * (135 + 18 * ph), 26 + 22 * ph, 9 + 4 * ph, a, 0, TAU); c.fill(); }
    // waves rolling in from the open sea (−y side) and breaking on the hull
    for (let k = 0; k < 3; k++) { const ph = (t * .42 + k / 3) % 1, wy = -330 + 200 * ph, a = sin(ph * Math.PI);
      c.strokeStyle = `rgba(255,255,255,${.8 * a})`; c.lineWidth = 7; c.beginPath(); c.moveTo(-340, wy + 30); c.quadraticCurveTo(0, wy - 25, 360, wy + 25); c.stroke();
      c.strokeStyle = `rgba(160,225,255,${.5 * a})`; c.lineWidth = 14; c.beginPath(); c.moveTo(-320, wy + 44); c.quadraticCurveTo(0, wy - 10, 340, wy + 40); c.stroke();
      if (ph > .78) { const u = (ph - .78) / .22; for (let i = 0; i < 16; i++) { const sx = -260 + i * 36 + 10 * sin(i * 3), sy = -128 + 10 * abs(sin(i)) - 90 * u * (.5 + .5 * rnd(i, 400 + k)); c.fillStyle = `rgba(255,255,255,${.85 * (1 - u)})`; c.beginPath(); c.arc(sx + 20 * u * (rnd(i, 410) - .5), sy, 7 + 10 * u * rnd(i, 420), 0, TAU); c.fill(); } } }
    // the hull with plank strakes
    c.fillStyle = BART.lin(c, 0, -135, 0, 125, [[0, '#9A6634'], [.6, '#6A4220'], [1, '#3E2410']]); hull(); c.fill(); c.save(); hull(); c.clip();
    for (let s = 0; s < 9; s++) { const off = -120 + s * 30; c.strokeStyle = 'rgba(40,22,8,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-380, off * .4); c.quadraticCurveTo(0, off * 1.15, 400, off * .45); c.stroke();
      c.strokeStyle = 'rgba(210,160,100,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-380, off * .4 + 4); c.quadraticCurveTo(0, off * 1.15 + 4, 400, off * .45 + 4); c.stroke();
      c.strokeStyle = 'rgba(40,22,8,.6)'; c.lineWidth = 2; for (let b = 0; b < 4; b++) { const bx = -300 + ((s * 97 + b * 190) % 640); c.beginPath(); c.moveTo(bx, off * (.4 + .75 * (1 - abs(bx) / 400)) - 2); c.lineTo(bx, off * (.4 + .75 * (1 - abs(bx) / 400)) + 26); c.stroke(); } }
    c.fillStyle = 'rgba(70,110,50,.75)'; for (let i = 0; i < 34; i++) { const bx = -360 + i * 22; c.beginPath(); c.ellipse(bx, 96 + 14 * sin(i * 1.7) - abs(bx) * .08, 14, 6, 0, 0, TAU); c.fill(); }   // weed at the waterline
    c.fillStyle = 'rgba(230,230,210,.6)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-340 + rnd(i, 430) * 700, 60 + rnd(i, 431) * 50 - abs(-340 + rnd(i, 430) * 700) * .07, 3, 0, TAU); c.fill(); }   // barnacles
    c.restore(); c.strokeStyle = INK; c.lineWidth = 6; hull(); c.stroke();
    // the deck: boards along the length with staggered seams, a rail
    c.fillStyle = '#B88850'; deck(); c.fill(); c.save(); deck(); c.clip();
    for (let i = -9; i <= 9; i++) { c.strokeStyle = 'rgba(90,56,24,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-330, i * 9); c.lineTo(345, i * 8.4); c.stroke(); for (let b = 0; b < 5; b++) { const bx = -300 + ((i + 9) * 53 + b * 150) % 640; c.beginPath(); c.moveTo(bx, i * 8.7 - 4); c.lineTo(bx, i * 8.7 + 4); c.stroke(); } }
    c.fillStyle = 'rgba(255,230,170,.18)'; c.beginPath(); c.ellipse(-40, -40, 260, 40, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#5A3818'; c.lineWidth = 9; deck(); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; deck(); c.stroke();
    c.strokeStyle = '#4A2C12'; c.lineWidth = 4; for (let i = 0; i < 22; i++) { const u = i / 22, px0 = lerp(-300, 330, u), py0 = -80 * sin(Math.PI * cl(u * 1.05)) * .95; c.beginPath(); c.moveTo(px0, py0); c.lineTo(px0, py0 - 12); c.stroke(); }
    // the smashed hole: jagged, splinters, water inside
    const hole = [[-120, 8], [-96, -14], [-70, 2], [-46, -16], [-22, 10], [-30, 40], [-58, 54], [-84, 40], [-110, 50]];
    c.fillStyle = '#10243A'; c.beginPath(); hole.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = `rgba(110,210,250,${.55 + .1 * sin(t * 2)})`; c.beginPath(); c.ellipse(-70, 30, 36, 12, 0, 0, TAU); c.fill();
    c.strokeStyle = '#C89A64'; c.lineWidth = 6; for (const [a, b, d0] of [[-96, -14, -1], [-46, -16, 1], [-30, 40, 1], [-110, 50, -1]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + d0 * 22, b - 18); c.stroke(); }
    // the cabin aft
    c.fillStyle = '#7A4E26'; c.fillRect(-270, -52, 96, 64); c.strokeStyle = INK; c.lineWidth = 3.5; c.strokeRect(-270, -52, 96, 64); c.fillStyle = '#9A6838'; c.fillRect(-276, -70, 108, 22); c.strokeRect(-276, -70, 108, 22);
    c.fillStyle = '#2A1A0E'; c.fillRect(-236, -28, 28, 40); c.fillStyle = '#6AB8E0'; c.fillRect(-262, -40, 18, 14); c.strokeRect(-262, -40, 18, 14);
    // rigging (behind the mast and the sail)
    c.strokeStyle = 'rgba(40,30,20,.85)'; c.lineWidth = 2.5; for (const [ax, ay] of [[-190, -70], [-150, 64], [250, -46], [220, 52]]) { c.beginPath(); c.moveTo(40, -318); c.quadraticCurveTo((40 + ax) / 2, (-318 + ay) / 2 + 40, ax, ay); c.stroke(); }
    // the mast + crow's nest + the broken yard
    c.strokeStyle = INK; c.lineWidth = 20; c.beginPath(); c.moveTo(40, -6); c.lineTo(40, -330); c.stroke(); c.strokeStyle = '#7A5028'; c.lineWidth = 14; c.stroke(); c.strokeStyle = 'rgba(255,220,160,.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(36, -10); c.lineTo(36, -326); c.stroke();
    c.fillStyle = '#6A4424'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(40, -318, 30, 12, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(-80, -268); c.lineTo(110, -282); c.lineTo(168, -210); c.stroke(); c.strokeStyle = '#7A5028'; c.lineWidth = 8; c.stroke();
    // the torn sail: hangs from the yard, a ragged hem that flaps, two holes, creases
    const fl = 10 * sin(t * 2.4), fl2 = 7 * sin(t * 3.1 + 1), sail = [[-74, -262], [104, -276], [112 + fl, -200], [100 + fl, -168], [86 + fl2, -150], [70 + fl, -172], [52 + fl2, -128], [30 + fl, -150], [10 + fl2, -118], [-14 + fl, -146], [-34 + fl2, -126], [-52 + fl, -160], [-70 + fl2, -150]];
    c.fillStyle = BART.lin(c, -70, -270, 100, -130, [[0, '#F4ECD6'], [1, '#C8B890']]); c.beginPath(); sail.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(120,100,70,.5)'; c.lineWidth = 2; for (const q of [-40, 0, 40, 76]) { c.beginPath(); c.moveTo(q, -266); c.quadraticCurveTo(q + fl * .4 + 6, -210, q + fl * .8, -150); c.stroke(); }
    for (const [hx, hy, hr] of [[-20, -214, 16], [58, -196, 11]]) { c.fillStyle = '#3A4A5A'; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, rr = hr * (j % 2 ? .65 : 1.1); j ? c.lineTo(hx + fl * .5 + cos(a) * rr, hy + sin(a) * rr) : c.moveTo(hx + fl * .5 + cos(a) * rr, hy + sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(40, -334); c.lineTo(80 + fl, -346); c.lineTo(64 + fl2, -352); c.lineTo(78 + fl, -362); c.lineTo(40, -360); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.restore();
    // debris bobbing: planks, barrels, a crate
    for (let i = 0; i < 6; i++) { const px0 = x - 460 + i * 170, py0 = y + 190 + 50 * sin(i * 2), b = 3 * sin(t * 1.5 + i); c.save(); c.translate(px0, py0 + b); c.rotate(i * .7 + .05 * sin(t + i));
      if (i === 2 || i === 4) { c.fillStyle = '#7A4A22'; c.beginPath(); c.ellipse(0, 0, 26, 18, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = '#5A5A66'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 18, 18, 0, -1.2, 1.2); c.stroke(); }
      else { c.fillStyle = '#8A5A2E'; c.fillRect(-52, -9, 104, 18); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-52, -9, 104, 18); c.strokeStyle = 'rgba(60,36,16,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-48, 0); c.lineTo(48, 0); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 6, 60, 14, 0, .2, Math.PI - .2); c.stroke(); c.restore(); } }
  // ---------------- live layers: sea glints, coast foam, river flow, swamp fog, bamboo light shafts, butterflies, birds
  const COAST = []; for (let j = 1; j < GH - 1; j += 2) for (let i = 1; i < GW - 1; i += 2) { const n = i + j * GW; if (GE[n] < 1 && (GE[n + 1] >= 1 || GE[n - 1] >= 1 || GE[n + GW] >= 1 || GE[n - GW] >= 1)) COAST.push([i * G, j * G, n]); }
  function liveWater(c, x0, y0, x1, y1, t, z) {
    // glints on the sea and the river
    const step = z < .4 ? 160 : 80; c.fillStyle = '#FFFFFF';
    for (let gy = Math.floor(y0 / step) * step; gy < y1; gy += step) for (let gx = Math.floor(x0 / step) * step; gx < x1; gx += step) { const n = gx * 7 + gy * 13, x = gx + hsh(gx, gy, 3) * step, y = gy + hsh(gx, gy, 4) * step, ph = (t * (.5 + hsh(gx, gy, 5)) + hsh(gx, gy, 6)) % 1;
      if (ph > .35) continue; const e = samp(GE, x, y), riv = samp(GRv, x, y) < -.3; if (e < 1.01 && !riv) continue; const a = sin(ph / .35 * Math.PI); c.globalAlpha = .85 * a; const s = (z < .4 ? 10 : 6) * (.6 + a);
      c.beginPath(); c.moveTo(x - s, y); c.lineTo(x, y - s * .28); c.lineTo(x + s, y); c.lineTo(x, y + s * .28); c.closePath(); c.fill(); } c.globalAlpha = 1;
    // foam lapping on the coast
    if (z >= .3) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; for (const [x, y, n] of COAST) { if (x < x0 - 50 || x > x1 + 50 || y < y0 - 50 || y > y1 + 50) continue; const gx = GE[n + 1] - GE[n - 1], gy = GE[n + GW] - GE[n - GW], L = hyp(gx, gy) || 1, ph = (t * .35 + hsh(x, y, 8)) % 1, d = 10 + 40 * ph;
        c.globalAlpha = .7 * sin(ph * Math.PI); c.lineWidth = 4; c.beginPath(); c.arc(x + gx / L * d, y + gy / L * d, 22, Math.atan2(gy, gx) - .9, Math.atan2(gy, gx) + .9); c.stroke(); } c.globalAlpha = 1; }
    // the river flows (dashes moving downstream)
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.lineCap = 'round'; for (let s = 0; s < RIVER.length - 1; s++) { const [ax, ay] = RIVER[s], [bx, by] = RIVER[s + 1], L = hyp(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
      for (let d = 0; d < L; d += 70) for (const o of [-45, 0, 45]) { const u = (d + ((t * 120 + o * 3) % 70)), x = ax + dx * u - dy * o, y = ay + dy * u + dx * o; if (x < x0 || x > x1 || y < y0 || y > y1) continue; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * 22, y + dy * 22); c.stroke(); } } }
  function liveAir(c, x0, y0, x1, y1, t, z) {
    // swamp fog
    const S = ZONES[ZI.swamp]; if (x1 > S[2] - S[4] - 300 && x0 < S[2] + S[4] + 300 && y1 > S[3] - S[5] - 300 && y0 < S[3] + S[5] + 300) {
      // bubbles rising in the swamp water: a dome, then a ring that spreads
      if (z >= .7) for (let gy = Math.floor(y0 / 90) * 90; gy < y1; gy += 90) for (let gx = Math.floor(x0 / 90) * 90; gx < x1; gx += 90) { const bx = gx + hsh(gx, gy, 21) * 90, by = gy + hsh(gx, gy, 22) * 90; if (hsh(gx, gy, 23) > .35 || samp(GSw, bx, by) <= .05) continue;
        const ph = (t * (.4 + .4 * hsh(gx, gy, 24)) + hsh(gx, gy, 25)) % 1; if (ph < .35) { const r = 3 + 9 * ph / .35; c.fillStyle = 'rgba(150,190,140,.7)'; c.beginPath(); c.arc(bx, by - r * .4, r, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - r * .35, by - r * .8, r * .25, 0, TAU); c.fill(); }
        else { const u = (ph - .35) / .65; c.strokeStyle = `rgba(200,230,190,${.6 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(bx, by, 6 + 30 * u, 3 + 14 * u, 0, 0, TAU); c.stroke(); } }
      // fog in three layers: low dense wisps drifting slowly, middle, high thin — each its own speed
      for (const [L, n, a, sp, ry] of [[0, 34, .2, 14, 46], [1, 26, .14, 26, 70], [2, 18, .09, 40, 110]]) for (let i = 0; i < n; i++) {
        const k = L * 100 + i, rx = 320 + 260 * rnd(k, 112), x = S[2] - S[4] * 1.1 + ((rnd(k, 110) * S[4] * 2.2 + t * sp) % (S[4] * 2.2)), y = S[3] + (rnd(k, 111) - .5) * S[5] * 1.9 - L * 30 + 20 * sin(t * .2 + i);
        if (x + rx < x0 || x - rx > x1 || y + ry * 2 < y0 || y - ry * 2 > y1 || ground(x, y).zone !== 'swamp') continue;
        const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(225,240,215,${a})`); g.addColorStop(.6, `rgba(215,235,205,${a * .6})`); g.addColorStop(1, 'rgba(215,235,205,0)'); c.fillStyle = g;
        c.save(); c.translate(x, y); c.scale(1, ry / rx); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); } }
    // bamboo light shafts
    const B = ZONES[ZI.bamboo]; if (x1 > B[2] - B[4] - 400 && x0 < B[2] + B[4] + 400 && y1 > B[3] - B[5] - 600 && y0 < B[3] + B[5] + 200) { c.save(); c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 9; i++) { const x = B[2] - B[4] + i * B[4] * .25 + 60 * sin(t * .2 + i), y = B[3] - B[5] * .6 + (rnd(i, 120) - .5) * B[5], a = .1 + .06 * sin(t * .7 + i * 1.7); c.fillStyle = `rgba(255,248,200,${a})`;
        c.beginPath(); c.moveTo(x - 30, y - 700); c.lineTo(x + 40, y - 700); c.lineTo(x + 260, y + 300); c.lineTo(x + 120, y + 300); c.closePath(); c.fill(); } c.restore(); }
    // butterflies (coloured flapping specks) over land, birds (small dark V) flocks
    if (z >= .3) for (let i = 0; i < 260; i++) { const bx = rnd(i, 130) * WW + 140 * sin(t * .5 + i), by = rnd(i, 131) * WH + 90 * cos(t * .4 + i * 2); if (bx < x0 || bx > x1 || by < y0 || by > y1) continue; if (!ground(bx, by).land) continue;
      const f = abs(sin(t * 14 + i)), col = ['#FFD23A', '#FF6AA8', '#6AC8FF', '#FFFFFF', '#FF8A2A'][i % 5], s = 7; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1;
      for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(bx + sd * s * .6 * f, by - 30, s * .6 * f + 1, s * .55, 0, 0, TAU); c.fill(); c.stroke(); } }
    for (let fl = 0; fl < 6; fl++) { const P = (t * 160 + rnd(fl, 140) * 14000) % 14000 - 1600, bx = P, by = rnd(fl, 141) * WH; if (bx < x0 - 200 || bx > x1 + 200 || by < y0 - 200 || by > y1 + 200) continue;
      for (let b = 0; b < 5; b++) { const x = bx - b * 46 - (b % 2) * 20, y = by + (b - 2) * 30 * (b % 2 ? 1 : -1), w = 14 + 6 * sin(t * 9 + b); c.strokeStyle = 'rgba(30,24,40,.85)'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w, y - w * .4 * sin(t * 9 + b)); c.quadraticCurveTo(x - w * .4, y - 6, x, y); c.quadraticCurveTo(x + w * .4, y - 6, x + w, y - w * .4 * sin(t * 9 + b)); c.stroke(); } } }
  // ---------------- baking: tiles (ground + decor + static shadows) and the overview canvas (everything, trees included)
  const TILE = 1024, TCACHE = new Map(); let TORD = 0;
  function bakeInto(g, x0, y0, s, W, H, withObjects) {
    const img = g.createImageData(W, H), D = img.data; let p = 0;
    for (let j = 0; j < H; j++) { const y = y0 + (j + .5) / s; for (let i = 0; i < W; i++, p += 4) { const x = x0 + (i + .5) / s, gr = 1 + (hsh(Math.floor(x * 1.3), Math.floor(y * 1.3), 7) - .5) * .07 + (vn(x / 9, y / 9, 77) - .5) * .12;
        D[p] = cl(samp(GCR, x, y) * gr, 0, 255); D[p + 1] = cl(samp(GCG, x, y) * gr, 0, 255); D[p + 2] = cl(samp(GCB, x, y) * gr, 0, 255); D[p + 3] = 255; } }
    g.putImageData(img, 0, 0); g.save(); g.scale(s, s); g.translate(-x0, -y0);
    drawPaths(g); if (!V2()) drawPaving(g); drawRavine(g);
    for (const d of decorIn(x0, y0, x0 + W / s, y0 + H / s)) if ((s >= .9 || !SMALL.has(d.k)) && d.x > x0 - 150 && d.x < x0 + W / s + 150 && d.y > y0 - 150 && d.y < y0 + H / s + 150) drawDecor(g, d);
    // static object shadows (light from the upper left → the lower right)
    for (const o of OBJ) { if (o.x < x0 - 700 || o.x > x0 + W / s + 700 || o.y < y0 - 700 || o.y > y0 + H / s + 700) continue;
      if (o.k === 'tree' || o.k === 'deadtree') shadowBlob(g, o.x + o.h * .55, o.y + o.h * .2, o.r * 1.05, o.r * .7, .34);
      else if (o.k === 'palm') shadowBlob(g, o.x + o.h * .5, o.y + o.h * .15, o.r * .8, o.r * .45, .28);
      else if (o.k === 'pine') shadowBlob(g, o.x + o.h * .45, o.y + o.h * .15, o.r * .9, o.r * .4, .3);
      else if (o.k === 'bamboo') shadowBlob(g, o.x + o.h * .4, o.y + o.h * .12, o.r * 1.4, o.r * .5, .22);
      else if (o.k === 'bush') shadowBlob(g, o.x + o.r * .5, o.y + o.r * .25, o.r * 1.1, o.r * .55, .3);
      if (o.k === 'tree' && s >= .9) { g.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a = Math.PI * (.05 + .9 * rnd(o.i, 90 + j)), L = o.r * (.45 + .35 * rnd(o.i, 95 + j)); g.strokeStyle = 'rgba(60,40,20,.85)'; g.lineWidth = 7 - j * .6;   // roots on the ground at the trunk
        g.beginPath(); g.moveTo(o.x, o.y - 4); g.quadraticCurveTo(o.x + cos(a) * L * .5, o.y + sin(a) * L * .2 + 6, o.x + cos(a) * L, o.y + sin(a) * L * .45); g.stroke(); g.strokeStyle = 'rgba(160,120,70,.5)'; g.lineWidth = 2; g.stroke(); } } }
    if (withObjects) for (const o of OBJ) if (o.x > x0 - 700 && o.x < x0 + W / s + 700 && o.y > y0 - 300 && o.y < y0 + H / s + 900) drawObj(g, o, 0, true);
    g.restore(); }
  function tileAt(tx, ty, s) { const key = s + ':' + tx + ',' + ty; let T = TCACHE.get(key); if (T) { T.u = ++TORD; return T.cv; }
    const cv = document.createElement('canvas'); cv.width = cv.height = TILE; bakeInto(cv.getContext('2d'), tx * TILE / s, ty * TILE / s, s, TILE, TILE, false); TCACHE.set(key, { cv, u: ++TORD });
    if (TCACHE.size > 48) { const old = [...TCACHE.entries()].sort((a, b) => a[1].u - b[1].u).slice(0, TCACHE.size - 48); for (const [k] of old) TCACHE.delete(k); } return cv; }
  let OV = null; const OVS = .2;   // the overview: the whole world at 0.2 px / unit (2160 × 1280)
  function overview() { if (OV) return OV; OV = document.createElement('canvas'); OV.width = Math.round(WW * OVS); OV.height = Math.round(WH * OVS); bakeInto(OV.getContext('2d'), 0, 0, OVS, OV.width, OV.height, true); return OV; }
  let OVH = null; const OVHS = .45;   // a sharper overview for the middle zoom steps (4860 × 2880)
  function overviewHi() { if (OVH) return OVH; OVH = document.createElement('canvas'); OVH.width = Math.round(WW * OVHS); OVH.height = Math.round(WH * OVHS); bakeInto(OVH.getContext('2d'), 0, 0, OVHS, OVH.width, OVH.height, true); return OVH; }
  function drawObj(c, o, t, still) { switch (o.k) { case 'tree': return V2() ? JST.crown(c, o, t, still, SPC[o.sp] || SPC[0], shadowBlob, rnd, PART) : crown(c, o, t, still); case 'palm': return palm(c, o, t, still, PART); case 'pine': return V2() ? JST.pine(c, o, t, shadowBlob) : pine(c, o, t); case 'deadtree': return V2() ? JST.deadtree(c, o, t, shadowBlob) : deadtree(c, o, t);
    case 'bamboo': return bamboo(c, o, t, still); case 'reeds': return reeds(c, o, t); case 'temple': return V2() ? JST.temple(c, TEMPLE, t, shadowBlob) : temple(c, o, t); case 'pedestal': return V2() ? null : pedestal(c, o); case 'pile': return V2() ? null : pile(c, o, t);
    case 'fall': return V2() ? JST.fall(c, FALL, POOL, t, shadowBlob) : fall(c, o, t); case 'cave': return V2() ? JST.cave(c, o, t, shadowBlob) : cave(c, o, t); case 'crystal': return crystal(c, o, t); case 'ship': return ship(c, o, t); case 'peak': return peak(c, o); case 'bush': return bush(c, o, t, still); case 'snag': return snag(c, o, t); } }
  // ---------------- the frame: cam {x, y, z} (world point at the frame centre), k = canvas width / 1920; extra(o) = hook to draw actors y-sorted with the objects
  function draw(c, cam, t, k, actors = []) {
    const z = cam.z, hw = 960 / z, hh = 540 / z, x0 = cam.x - hw, y0 = cam.y - hh, x1 = cam.x + hw, y1 = cam.y + hh;
    c.save(); c.setTransform(k * z, 0, 0, k * z, k * (960 - cam.x * z), k * (540 - cam.y * z));
    c.fillStyle = '#1A5AA2'; c.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
    const far = z < .46, mid = z < .9;
    if (far) { const O = z < .24 ? overview() : overviewHi(), s = O === OV ? OVS : OVHS; c.imageSmoothingQuality = 'high'; c.drawImage(O, 0, 0, O.width / s, O.height / s); liveWater(c, x0, y0, x1, y1, t, z);
      for (const o of inRect(x0, y0, x1, y1)) if (o.k === 'fall' || o.k === 'crystal' && z > .3) drawObj(c, o, t, false);
      for (const a of actors) a.draw(c); liveAir(c, x0, y0, x1, y1, t, z); c.restore(); return; }
    const s = mid ? 1 : 2, TW = TILE / s; for (let ty = Math.floor(y0 / TW); ty <= Math.floor(y1 / TW); ty++) for (let tx = Math.floor(x0 / TW); tx <= Math.floor(x1 / TW); tx++) c.drawImage(tileAt(tx, ty, s), tx * TW, ty * TW, TW + 1.5 / z, TW + 1.5 / z);   // overlap: no seam line between tiles
    liveWater(c, x0, y0, x1, y1, t, z);
    if (V2() && window.JUNGLE_CROWNS !== 0) { crownPass(c, x0, y0, x1, y1, t, actors); liveAir(c, x0, y0, x1, y1, t, z); c.restore(); return; }
    for (const o of inRect(x0, y0, x1, y1 + 900)) drawObj(c, o, t, false);
    for (const a of [...actors].sort((p, q) => p.y - q.y)) a.draw(c);   // the actors over the crowns: a hero is never hidden by a tree
    liveAir(c, x0, y0, x1, y1, t, z); c.restore(); }
  // stage 3b (owner 17.12): the tree crowns are drawn OVER the heroes. Pass 1: every object, trees/palms only as trunk + ground shadow; then the actors
  //   (a hero registers its ball in c.__cuts and defers its HP bar to c.__bars). Pass 2: the crowns on an off-screen layer with a soft hole at every hero
  //   (radius 1.4 ball, the crown kept at 35 %, a 20 px soft edge at 1080p), composited. Then the deferred bars, then the overlay actors (y >= 1e8).
  let PART = null, CL = null, MK = null;
  function crownPass(c, x0, y0, x1, y1, t, actors) { const objs = inRect(x0, y0, x1, y1 + 900), crowned = o => o.k === 'tree' || o.k === 'palm';
    PART = 'trunk'; for (const o of objs) drawObj(c, o, t, false); PART = null;
    c.__cuts = []; c.__bars = []; const top = [], low = [];   // low (y <= -1e8): the gas tint — under the heroes as before, and again on the crown layer (masked to the leaves)
    for (const a of [...actors].sort((p, q) => p.y - q.y)) { if (a.y >= 1e8) top.push(a); else { if (a.y <= -1e8) low.push(a); a.draw(c); } }
    const cv = c.canvas; if (!CL) CL = document.createElement('canvas'); if (CL.width !== cv.width || CL.height !== cv.height) { CL.width = cv.width; CL.height = cv.height; }
    const g = CL.getContext('2d'), M = c.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CL.width, CL.height); g.setTransform(M);
    PART = 'crown'; for (const o of objs) if (crowned(o)) drawObj(g, o, t, false); PART = null;
    if (low.length) { if (!MK) MK = document.createElement('canvas'); MK.width = CL.width; MK.height = CL.height; const mk = MK.getContext('2d'); mk.drawImage(CL, 0, 0); for (const a of low) a.draw(g);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(MK, 0, 0); g.restore(); g.setTransform(M); }
    const edge = 20 * cv.height / 1920 / Math.hypot(M.a, M.b); g.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of c.__cuts) { const R0 = Math.max(1, r - edge / 2), R1 = r + edge / 2, gr = g.createRadialGradient(x, y, 0, x, y, R1); const ca = window.JCUT_A ?? .65; gr.addColorStop(0, `rgba(0,0,0,${ca})`); gr.addColorStop(R0 / R1, `rgba(0,0,0,${ca})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R1, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    // fix1 19.12 (long_jungle_1): the hero visibility probe — the mean crown cover over each registered ball disc (cut r / JCUT_K = the ball), for jungle1_vis_check.mjs
    if (window.JVIS) { const W = CL.width, H = CL.height; for (const [x, y, r, id] of c.__cuts) { if (!id) continue; const cx = M.a * x + M.e, cy = M.d * y + M.f, rr = r / (window.JCUT_K || 1.4) * Math.hypot(M.a, M.b), x0 = Math.max(0, Math.floor(cx - rr)), y0 = Math.max(0, Math.floor(cy - rr)), x1 = Math.min(W, Math.ceil(cx + rr)), y1 = Math.min(H, Math.ceil(cy + rr)); if (x1 <= x0 || y1 <= y0) continue;
      const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data; let n = 0, a = 0; for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { if ((xx + .5 - cx) ** 2 + (yy + .5 - cy) ** 2 > rr * rr) continue; n++; a += d[((yy - y0) * (x1 - x0) + (xx - x0)) * 4 + 3] / 255; } if (n) window.JVIS.push({ id, vis: 1 - a / n }); } }
c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(CL, 0, 0); c.restore();
    const bars = c.__bars; c.__cuts = null; c.__bars = null; for (const f of bars) f(c); for (const a of top) a.draw(c); }
  // the minimap: the whole island (overview), gas, markers by the caller (mapXY gives minimap coords)
  function minimap(c, X, Y, W, H) { const O = overview(); c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 14); c.save(); c.clip(); c.drawImage(O, 0, 0, O.width, O.height, X, Y, W, H); c.restore();
    c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,236,190,.9)'; c.stroke(); c.restore(); return { X, Y, W, H, sx: W / WW, sy: H / WH }; }
  // the map's own dangers (16.12, for tools/arena/hazard_check.mjs): always on, a ball whose ground point gets here must fall.
  //   the ravine: its dark bottom (the 130-px band drawn by drawRavine); the waterfall: the cliff face under the top (the falling sheet + rock)
  const HAZ = [{ id: 'ravine', kind: 'cliff', path: RAVINE, w: 65 }, { id: 'fall_cliff', kind: 'cliff', rect: [FALL.x - 210, FALL.y - FALL.top * .85, FALL.x + 210, FALL.y + 20] }];
  return { draw, minimap, ground, overview, overviewHi, WW, WH, CX, CY, ZONES, ZI, TEMPLE, PED, FALL, POOL, PATHS, RIVER, RAVINE, SHIP, HAZ, samp, GE, inRect, landE, fbm };
})();
