// d2/ap_scenes.js — antipodes_1 «DIG THROUGH THE EARTH» (Canvas 2D). Base: d2/tz_scenes.js (flat Natural Earth map, camera flights).
// World coords: X = longitude (continuous, the map repeats every 360°), Y = −Miller(lat). Camera = { cx, cy, p (px per degree), ox, oy }.
// Story: the USA digs «to China» the whole video; China comes out in Argentina, Spain in New Zealand, the USA in the Indian Ocean.
// Antipode = (−lat, lon ± 180°): China 37N 119E → Argentina 37S 61W; La Coruña 43.4N 8.4W → Christchurch 43.5S 172.6E; Kansas 39N 98W → 39S 82E.
// Three modes: 'map' (all action on the map), 'sec' (flight through the Earth in a cross-section, China and the USA),
// 'globe' (side view of the cut globe, Spain → New Zealand).
// Music: FUNK UNIVERSO (Slowed) from 0:03 (owner's recording, frame 0 = 3.91 s of it); grid by the bass: beat n = 0.134 + 0.5454·n,
// the drop (bass back in) = beat 2 = 1.225 s.
// Mouths (stop-list p.10) — US: smugP tongueP wavyP clenchP flatP laughP tightT ohP gaspP puffP hmP; CN: tightT clenchP wheeP ohP wavyP smileT hmP;
// AR: pressP puffP ohP wavyP; ES: tightT tongueP wheeP gaspP hmP smugP; NZ: smileT ohP flatP.
window.APS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, D2R = PI / 180;
  const BP = .5454, B = n => .134 + BP * n, END = 17.0, DROP = B(2);
  // ---------- events ----------
  const CLOUD0 = .25, CLOUD1 = 1.95, CAP_OUT = 2.0;
  const WHIP1 = [2.05, 2.33];                         // USA → China (west over the Pacific)
  const CN_IN = B(6), ZOOM1 = [3.36, 3.62], SEC1 = [3.62, B(9)];
  const AR_CUT = B(9), CN_POP = AR_CUT + .03, CN_LAND = AR_CUT + .5, CHOKE = 5.18, G_DROP = 5.36, G_LAND = 6.1;
  const WHIP2 = [B(12), B(12) + .24], WHIP3 = [B(14), B(14) + .24];
  const ES_S1 = 8.02, ES_S2 = 8.47, ES_IN = 8.7;
  const GLB = [B(16), B(18)], TUN = [8.93, 9.93];
  const NZ_CUT = B(18), ES_POP = NZ_CUT + .02, ES_LAND = NZ_CUT + .38, NOSE = 10.3;
  const WHIP4 = [B(20), B(20) + .24];
  const PUNCH = B(21), ZOOM2 = [11.70, 11.92], SEC2 = [11.92, B(24)];
  // fix2 (13.12): С4 = a WHIRLPOOL (the shark is gone). The USA broke the ocean floor from below: the water twists, screws the USA up, it plops in.
  // 13.22 cut (core flash) → wide: the whirlpool turns slowly + «INDIAN OCEAN» + the edge of Australia; B(26) push-in; the USA screws up out of
  // the centre (spinning, scared), the excavator after it; PLOP = B(28) (a strong beat): splash, the whirlpool dies, rings calm down by ~15.85;
  // the excavator splashes in right after and sinks ≥ 0.8 s; «where's China?» ~15.7–16.25; then the rise to frame 0 as before.
  const SEA = B(24), PUSH = [B(26), B(27)], SCREW = [14.42, 15.15], PLOP = B(28), EX_FLY = [14.92, PLOP + .14], EX_SPLASH = PLOP + .14, EX_SINK = [EX_SPLASH, 16.42];
  const WHERE = [15.68, 16.25, 16.5], RISE = [16.25, END];
  const OCEAN_LBL = [13.40, 14.30];   // the label on the wide look: appears → reads → dissolves
  const SB = [0, B(4), B(9), B(12), B(14), B(16), B(20), B(24), B(28), END];
  const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.7 + s % .8); return u < .07; };
  const jit = (t, a) => [a * sin(t * 94), a * cos(t * 81)];
  const win = (T, a, b) => T >= a && T < b;
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const tx = (c, s, x0, y0, x1, y1) => { if (window.TL) TL.text(c, s, x0, y0, x1, y1); };
  const bxl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const ovl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.overlay(c, id, x0, y0, x1, y1); };

  // ---------- geography ----------
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * lat * D2R)) / D2R;
  const XY = (lon, lat) => [lon, -MY(lat)];
  const GEO = window.TZGEO, FOC = { '840': 'US', '156': 'CN', '032': 'AR', '724': 'ES', '554': 'NZ' };
  const PAL = ['#E8C35A', '#E39A62', '#8CC86E', '#DE8AA6', '#A996DB', '#62BFB0', '#E2AE6E', '#BCD06A', '#7CB6DE', '#D9CB7A'];
  const CTRY = [], LAND = new Path2D(), BORD = new Path2D();
  for (const [id, o] of Object.entries(GEO.countries)) {
    const p = new Path2D(), parts = []; let b = [1e9, 1e9, -1e9, -1e9];
    for (const r of o.r) { const q = new Path2D(); let pb = [1e9, 1e9, -1e9, -1e9];
      r.forEach(([lo, la], i) => { const y = -MY(la); (i ? p.lineTo : p.moveTo).call(p, lo, y); (i ? q.lineTo : q.moveTo).call(q, lo, y);
        pb = [Math.min(pb[0], lo), Math.min(pb[1], y), Math.max(pb[2], lo), Math.max(pb[3], y)]; });
      p.closePath(); q.closePath(); parts.push({ q, b: pb }); b = [Math.min(b[0], pb[0]), Math.min(b[1], pb[1]), Math.max(b[2], pb[2]), Math.max(b[3], pb[3])]; }
    const h = hash(+id || id.length * 7.3);
    CTRY.push({ id, p, parts, b, col: PAL[Math.floor(h * PAL.length)], foc: FOC[id] || null, ring: o.r });
  }
  for (const r of GEO.land) { r.forEach(([lo, la], i) => (i ? LAND.lineTo : LAND.moveTo).call(LAND, lo, -MY(la))); LAND.closePath(); }
  // fix2 (13.12): neighbours in the heroes' style — juicy colours by adjacency (no two neighbours alike, none in the colour of the hero next door),
  // thick dark soft borders (MAPSTYLE.smoothLines), a light bevel on every country
  { const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const [Y, O, G, PK, PU, TE, BL] = MAPSTYLE.VIVID;
    const { col } = MAPSTYLE.colorize(rings, { skip: Object.keys(FOC), avoid: { '156': [PK, O], '840': [PK, BL], '032': [BL, TE], '724': [PK, O, Y], '554': [BL] } });
    for (const o of CTRY) if (col[o.id]) o.col = col[o.id]; }
  // antipodes_1_map_v2 (owner 13.12): MAP B v2 — home colours (d2/data/country_colors.js) + reserve colour for a hero's close-coloured DIRECT
  // neighbour (MAPSTYLE.mapColors, heroes = FOC: all five are flags in every scene, so one call = per-scene heroes) + mountains, rivers / lakes,
  // forest (as map_style_v2_fix1). The heroes stay clean flags (layers only on NH = the non-heroes; on heroes only the biggest lakes).
  const MAPV2 = (() => { const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const mc = MAPSTYLE.mapColors(rings, FOC), NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() };
    for (const o of CTRY) if (!o.foc) { o.col = mc.col[o.id]; NH.addPath(o.p); K[MAPSTYLE.forestKind(o.col)].addPath(o.p); }
    const F = (lo, la) => [lo, -MY(la)];
    return { NH, K, swapped: mc.swapped, RIV: MAPSTYLE.riverPaths(window.RELIEF_VEC, F), LK: MAPSTYLE.lakePaths(window.RELIEF_VEC, F) }; })();
  const BORDS = MAPSTYLE.smoothLines(GEO.borders, (lo, la) => [lo, -MY(la)]);

  // ---------- places (world XY) and sizes (degrees) ----------
  const US_EX = XY(-94.5, 37.2), US_R = 4.72;                 // the excavator's ground point (Kansas) and the ball radius
  const US_PIT = [US_EX[0] - 3.25 * US_R, US_EX[1] + .05 * US_R];
  const CN_P = XY(112, 34.5), CN_R = 4.15;
  const AR_P = XY(-58.6, -37.0), AR_HOLE = XY(-69.6, -37.4), AR_R = 4.55, CNA_R = 4.3;
  // fix (13.12): Spain's pit on LAND next to La Coruña (43.4N 8.4W): pit centre 42.9N 7.75W, ~70 km SE of the city (the hole AND the dirt ring stay inside Galicia's coast) →
  // a smaller ball in degrees and a closer camera (same size on screen, r ≈ 150 px)
  const ES_R = .72, ES_PIT = XY(-7.75, 42.9), ES_P = [ES_PIT[0], ES_PIT[1] - .1 * ES_R];
  const NZ_HOLE = XY(170.75, -43.45), SHEEP_P = XY(173.15, -43.62), NZ_P = XY(173.75, -42.3), NZB_R = 1.13, ESN_R = 1.2, SHEEP_S = 1.18;
  const US_SEA = XY(82, -39), USS_R = 4.0;

  // ---------- fix2 (13.12): the hero's flag reads IN THE SHOT ----------
  // The flag is placed by its main detail: a WORLD point next to the hero's ball (beside it, not under the ball or the pit), sized in
  // ball radii — so it moves and scales with the camera, no jumps. Wide shots (the ball < ~45 px) blend smoothly back to the flag stretched
  // over the country's box (as before). Outside the flag rectangle its own pattern continues (field colour / stripes / the US canton up-left).
  // at = the ball's ground point, r = ball radius (deg), d = the detail's offset from «at» (radii), u, v = where the detail is in the flag
  // (US: the canton's lower right corner), h = flag height (radii), asp = width / height
  const HERO = {
    CN: { at: CN_P, r: CN_R, d: [-2.7, -2.1], u: 1 / 6, v: 1 / 4, h: 4.0, asp: 1.5 },        // the big star: up-left of the hat, inside China
    AR: { at: AR_P, r: AR_R, d: [-1.2, -3.2], u: .5, v: .5, h: 4.1, asp: 1.6 },              // the Sun of May: above both balls (Salta)
    ES: { at: ES_P, r: ES_R, d: [1.7, 1.3], u: 1 / 3, v: .5, h: 3.0, asp: 1.5 },             // the arms: right-below the pit (León)
    NZ: { at: NZ_P, r: NZB_R, d: [-3.75, 3.65], u: .75, v: .5, h: 3.2, asp: 2 },             // the Southern Cross: on the open South Island below the pit
    US: { at: US_PIT, r: US_R, d: [2.25, -1.2], u: .4, v: 7 / 13, h: 7, asp: 1.9 } };        // the canton's corner (stars up-left of it, above the ball)
  function heroFlag(c, cam, id, bb, natural) {
    const H = HERO[id], w = natural ? 0 : ease.io(cl((H.r * cam.p - 45) / 50));
    let R = [bb[0] - .01, bb[1] - .01, bb[2] - bb[0] + .02, bb[3] - bb[1] + .02];
    if (w > 0) { const hh = H.h * H.r, ww = hh * H.asp, tx = H.at[0] + H.d[0] * H.r, ty = H.at[1] + H.d[1] * H.r, A = [tx - H.u * ww, ty - H.v * hh, ww, hh]; R = R.map((v, i) => lerp(v, A[i], w)); }
    const [x, y, W, Hh] = R, X0 = Math.min(x, bb[0]) - 1, Y0 = Math.min(y, bb[1]) - 1, X1 = Math.max(x + W, bb[2]) + 1, Y1 = Math.max(y + Hh, bb[3]) + 1, F = (col, yy = Y0, hh = Y1 - Y0) => { c.fillStyle = col; c.fillRect(X0, yy, X1 - X0, hh); };
    if (id === 'CN') F('#EE1C25');
    else if (id === 'AR') { F('#74ACDF'); F('#FFFFFF', y + Hh / 3, Hh / 3); }
    else if (id === 'ES') { F('#AA151B'); F('#F1BF00', y + Hh / 4, Hh / 2); }
    else if (id === 'NZ') F('#012169');
    if (id !== 'US') { FUA.FLAG[id](c, x, y, W, Hh, {}); return; }
    // the USA: stripes everywhere, the canton = everything up-left of its corner, stars on the flag's own lattice
    const cw = W * .4, ch = Hh * 7 / 13, sh = Hh / 13, sy = ch / 10, sr = Hh * .03;
    for (let i = Math.floor((Y0 - y) / sh); y + i * sh < Y1; i++) F((i % 2 + 2) % 2 ? '#FFFFFF' : '#B22234', y + i * sh, sh * 1.02);
    c.fillStyle = '#3C3B6E'; c.fillRect(X0, Y0, x + cw - X0, y + ch - Y0); c.fillStyle = '#FFFFFF';
    for (let r = Math.floor((Y0 - y) / sy) - 1; r <= 8; r++) { const odd = (r % 2 + 2) % 2, yy = y + sy * (r + 1); if (yy < Y0 - sr) continue;
      for (let k = Math.floor(((X0 - x) / cw * 12 - (odd ? 2 : 1)) / 2); k <= (odd ? 4 : 5); k++) { const xx = x + cw * ((odd ? 2 : 1) + 2 * k) / 12; if (xx < X0 - sr) continue; star(c, xx, yy, sr); c.fill(); } }
  }

  // ---------- camera ----------
  const viewXY = ([X, Y], w, yAt = 960, xAt = 540) => { const p = 1080 / w; return [X - (xAt - 540) / p, Y - (yAt - 960) / p, Math.log(p)]; };
  const sh360 = (v, k) => [v[0] + 360 * k, v[1], v[2]];
  const C1a = viewXY(US_EX, 36.5, 1470, 660), C1b = viewXY(US_EX, 35, 1470, 660);
  const CNV = sh360(viewXY(CN_P, 30, 1270, 540), -1), CNV2 = sh360(viewXY(CN_P, 28.6, 1275, 540), -1), CNZ = sh360(viewXY(CN_P, 3.0, 1160, 540), -1);
  const ARV = viewXY(XY(-63.6, -37.2), 30, 1265, 540), ARV2 = viewXY(XY(-63.6, -37.2), 26.5, 1235, 540);
  const PITV = viewXY(US_PIT, 26, 1230, 440), PITV2 = viewXY(US_PIT, 24.6, 1230, 440);
  const ESV = viewXY(ES_P, 5.25, 1275, 540), ESV2 = viewXY(ES_P, 4.85, 1275, 540);
  const NZV = viewXY(XY(172.0, -43.5), 9, 1250, 540), NZV2 = viewXY(XY(172.0, -43.5), 8.5, 1240, 540);
  const PITV3 = sh360(viewXY(US_PIT, 27, 1240, 470), 1), PITV4 = sh360(viewXY(US_PIT, 25.5, 1240, 470), 1), PITZ = sh360(viewXY([US_PIT[0], US_PIT[1] + .45 * US_R], 7.5, 1000, 540), 1);   // fix: the dive ends on the USA's face (in frame until dark)
  const SEAV = viewXY(US_SEA, 26, 1240, 540), SEAV2 = viewXY(US_SEA, 23.5, 1240, 540);
  // fix2 (13.12): С4 opens WIDE — the whirlpool left of centre, the edge of Australia (SW, ~115E) on the right, «INDIAN OCEAN» above
  const SEAW = viewXY(US_SEA, 52, 1150, 330), SEAW2 = viewXY(US_SEA, 50, 1150, 335), SEAC = viewXY(US_SEA, 26, 1300, 540), SEAC2 = viewXY(US_SEA, 25, 1290, 540);
  const RISEM = viewXY(XY(176, 8), 150, 960, 540), ENDV = sh360(viewXY(US_EX, 37, 1470, 660), 1);
  // keys: [t, cx, cy, lp, easing of the segment that ENDS at this key]; two keys at (almost) the same time = a cut
  const CAMK = [[0, ...C1a], [WHIP1[0], ...C1b], [WHIP1[1], ...CNV], [ZOOM1[0], ...CNV2], [ZOOM1[1], ...CNZ, 'i'], [AR_CUT - 1e-4, ...CNZ],
    [AR_CUT, ...ARV], [5.42, ...ARV], [5.72, ...ARV2, 'o'], [WHIP2[0], ...ARV2], [WHIP2[1], ...PITV], [WHIP3[0], ...PITV2], [WHIP3[1], ...ESV], [GLB[0] - 1e-4, ...ESV2],
    [NZ_CUT, ...NZV], [WHIP4[0], ...NZV2], [WHIP4[1], ...PITV3], [ZOOM2[0], ...PITV4], [ZOOM2[1], ...PITZ, 'i'], [SEA - 1e-4, ...PITZ],
    [SEA, ...SEAW], [PUSH[0], ...SEAW2], [PUSH[1], ...SEAC], [PLOP, ...SEAC2], [15.95, ...SEAV2], [RISE[0], ...viewXY(US_SEA, 22.8, 1240, 540)], [16.62, ...RISEM, 'i'], [END, ...ENDV, 'o']];
  function camAt(T) {
    let k = CAMK[CAMK.length - 1].slice(1, 4);
    for (let i = 1; i < CAMK.length; i++) if (T <= CAMK[i][0]) { const a = CAMK[i - 1], b = CAMK[i], f = b[4] === 'i' ? ease.i : b[4] === 'o' ? ease.o : ease.io, u = f(seg(T, a[0], b[0]));
      k = [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; break; }
    const sh = 7 * pulse(T - B(0), .02, .1) + 16 * pulse(T - DROP, .02, .14) + 10 * pulse(T - CN_IN, .02, .12) + 14 * pulse(T - CN_POP, .02, .14) + 9 * pulse(T - ES_POP, .02, .12)
      + 18 * pulse(T - PUNCH, .02, .16) + 16 * pulse(T - PLOP, .02, .14) + 10 * pulse(T - EX_SPLASH, .02, .12);
    return { cx: k[0], cy: k[1], p: Math.exp(k[2]), ox: 540 + sh * sin(T * 73), oy: 960 + sh * cos(T * 61) };
  }
  const SX = (cam, [X, Y]) => { const Xw = X + 360 * Math.round((cam.cx - X) / 360); return [cam.ox + (Xw - cam.cx) * cam.p, cam.oy + (Y - cam.cy) * cam.p]; };

  // ---------- map ----------
  function wraps(cam) { const x0 = cam.cx - cam.ox / cam.p, x1 = cam.cx + (1080 - cam.ox) / cam.p, out = []; for (let k = -2; k <= 2; k++) if (x1 > -180 + 360 * k && x0 < 190 + 360 * k) out.push(360 * k); return out; }
  function setW(c, cam, off, ks) { c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox + (off - cam.cx) * cam.p), ks * (cam.oy - cam.cy * cam.p)); }
  // the map = style B «выпуклая» (d2/map_style.js, the look of clash_mongol_japan_1): flags with a light volume, a thick dark coast,
  // a light shallow band + a shadow under the land edge, blue water with white wave strokes; nothing on the land (owner 13.12).
  // Stroke scale: 600 px per «style unit» on the close plans (= cmj), less on the wide ones so small coasts do not drown.
  const LOG3 = Math.log(3), lad = w => 3 ** Math.round(Math.log(w) / LOG3);
  function viewOf(cam) {
    const SP = cl(cam.p * 14.6, 150, 600);
    return { SP, vb: [cam.cx - cam.ox / cam.p, cam.cy - cam.oy / cam.p, cam.cx + (1080 - cam.ox) / cam.p, cam.cy + (1920 - cam.oy) / cam.p],
      V: { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; },
        plane: (c, ks, x, y) => { const [sx, sy] = SX(cam, [x, y]); c.setTransform(ks * cam.p, 0, 0, -ks * cam.p, ks * sx, ks * sy); }, eye: [cam.cx, cam.cy] } };
  }
  // wave layers: the cmj look has crests ~240 px and ~88 px apart; the world cell comes from a ×3 ladder, cross-faded while zooming
  function waveCells(p) { const out = [];
    for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); }
    return out; }
  function drawMap(c, cam, T, ks, o = {}) {
    const p = cam.p, offs = wraps(cam), { SP, vb, V } = viewOf(cam), st = { dark: 0, rough: 0 };
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, st, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    if (!o.noClouds) MAPSTYLE.cloudShadows(c, T, ks, vb, st, V, { cell: lad(520 / p) });   // on the water only (the land covers them)
    const all = new Path2D(); for (const off of offs) all.addPath(LAND, new DOMMatrix([p, 0, 0, p, cam.ox + (off - cam.cx) * p, cam.oy - cam.cy * p]));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      for (const off of offs) {
        setW(c, cam, off, ks); c.lineJoin = 'round';
        const x0 = cam.cx - off - cam.ox / p, x1 = x0 + 1080 / p, y0 = cam.cy - cam.oy / p, y1 = y0 + 1920 / p;
        const u = SP / p, vis = [];
        for (const o2 of CTRY) {
          if (o2.b[2] < x0 || o2.b[0] > x1 || o2.b[3] < y0 || o2.b[1] > y1) continue; vis.push(o2);
          if (o2.foc) { for (const pt of o2.parts) { if (pt.b[2] < x0 || pt.b[0] > x1 || pt.b[3] < y0 || pt.b[1] > y1) continue; const bb = o2.foc === 'US' && pt.b[0] < -130 ? pt.b : o2.foc === 'US' ? [-125, -MY(49.5), -66.5, -MY(24.5)] : pt.b;
            c.save(); c.clip(pt.q); heroFlag(c, cam, o2.foc, bb, o2.foc === 'US' && pt.b[0] < -130); c.restore(); } }
          else { c.fillStyle = o2.col; c.fill(o2.p); }
        }
        MAPSTYLE.reliefLayers(c, MAPV2.NH, { mtn: 1, forest: 1, warm: MAPV2.K.dark, cool: MAPV2.K.green, light: MAPV2.K.light });   // map v2
        for (const o2 of vis) MAPSTYLE.countryVolume(c, o2.p, u, o2.foc ? .8 : 1);
        MAPSTYLE.rivers(c, MAPV2.RIV, u, [x0, y0, x1, y1], MAPV2.NH);
        MAPSTYLE.borders(c, BORDS, u);
        c.strokeStyle = '#10223A'; c.lineWidth = .02 * u; for (const o2 of vis) if (o2.foc) c.stroke(o2.p);   // heroes: the thickest outline
        c.save(); c.clip(MAPV2.NH); MAPSTYLE.lakes(c, MAPV2.LK.all, u); c.restore(); MAPSTYLE.lakes(c, MAPV2.LK.big, u);
      }
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    // clip = the union of the countries (the LAND rings cancel each other in places under nonzero → «holes» over Canada)
    let ctryAll = null; if (MAPSTYLE.landClouds && !o.noClouds) { ctryAll = new Path2D(); for (const off of offs) { const m = new DOMMatrix([p, 0, 0, p, cam.ox + (off - cam.cx) * p, cam.oy - cam.cy * p]); for (const o2 of CTRY) ctryAll.addPath(o2.p, m); } }
    if (ctryAll) MAPSTYLE.drawLandClouds(c, T, ks, ctryAll, vb, V, p, { cell: 1.5 ** Math.round(Math.log(880 / p) / Math.log(1.5)), fill: 1, speed: 35, seed: 45.9 });   // seed: the grid phase picked so ~2 shadows fall on land in the hook and in China   // trial switch MAPSTYLE.landClouds
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }

  // ---------- particles (dirt clods, rice, water drops, mate, wool): ground point (world XY) + height (deg) ----------
  const PARTS = [];
  const emit = (t0, n, [X, Y], R, o = {}) => { for (let i = 0; i < n; i++) { const h1 = hash(t0 * 31.7 + i * 1.91 + (o.seed || 0)), h2 = hash(t0 * 17.3 + i * 4.37 + (o.seed || 0)), h3 = hash(t0 * 7.1 + i * 9.13 + (o.seed || 0));
    const a = (o.dir != null ? o.dir + (h1 - .5) * (o.spread ?? 1.6) : h1 * TAU), sp = R * lerp(o.v0 ?? 1, o.v1 ?? 3, h2);
    PARTS.push({ t0: t0 + (o.dt || 0) * h3, X: X + (o.dx || 0) * R, Y: Y + (o.dy || 0) * R, H0: (o.h0 || 0) * R, vx: cos(a) * sp, vy: sin(a) * sp * .55, vh: R * lerp(o.vh0 ?? 4, o.vh1 ?? 7, h3), g: R * (o.g ?? 14),
      s: R * lerp(o.s0 ?? .09, o.s1 ?? .18, hash(i * 3.3 + t0)), kind: o.kind || 'clod', spin: (h2 - .5) * 14, k: hash(i * 5.7 + t0 * 3), stay: o.stay ?? .25, R }); } };
  const CLOD = ['#8B5A2B', '#6E4320', '#A8743E', '#5C3A1E'];
  function drawPart(c, cam, q, T) {
    const dt = T - q.t0; if (dt < 0) return;
    const tl = (q.vh + Math.sqrt(q.vh * q.vh + 2 * q.g * q.H0)) / q.g, td = Math.min(dt, tl);
    if (dt > tl + q.stay) return;
    const X = q.X + q.vx * td, Y = q.Y + q.vy * td, H = Math.max(0, q.H0 + q.vh * td - .5 * q.g * td * td);
    const [x, y] = SX(cam, [X, Y]), s = q.s * cam.p, a = dt > tl ? cl(1 - (dt - tl) / q.stay) : 1;
    if (x < -50 || x > 1130 || y < -200 || y > 2100 || s < .8) return;
    c.save(); c.globalAlpha = a;
    if (q.kind !== 'drop' && q.kind !== 'wool') { c.fillStyle = 'rgba(10,10,20,.28)'; c.beginPath(); c.ellipse(x, y, s * .8, s * .3, 0, 0, TAU); c.fill(); }
    c.translate(x, y - H * cam.p); c.rotate(q.spin * td);
    c.strokeStyle = INK; c.lineWidth = Math.max(1, s * .14);
    if (q.kind === 'clod') { c.fillStyle = CLOD[Math.floor(q.k * 4)]; c.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU, rr = s * (.75 + .35 * hash(q.k * 9 + k)); k ? c.lineTo(cos(aa) * rr, sin(aa) * rr) : c.moveTo(cos(aa) * rr, sin(aa) * rr); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,230,190,.35)'; c.beginPath(); c.arc(-s * .25, -s * .25, s * .25, 0, TAU); c.fill(); }
    else if (q.kind === 'rice') { c.fillStyle = q.k < .8 ? '#F6D44A' : '#E8482F'; c.lineWidth = Math.max(1, s * .2); c.beginPath(); c.ellipse(0, 0, s * .6, s * .28, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (q.kind === 'shrimp') { c.strokeStyle = INK; c.lineWidth = s * .55; c.beginPath(); c.arc(0, 0, s * 1.2, -.3, PI * 1.25); c.stroke(); c.strokeStyle = '#FF8A4C'; c.lineWidth = s * .38; c.stroke();
      c.strokeStyle = '#FFD0B0'; c.lineWidth = s * .08; for (let k = 0; k < 4; k++) { const aa = -.1 + k * .9; c.beginPath(); c.moveTo(cos(aa) * s * 1.05, sin(aa) * s * 1.05); c.lineTo(cos(aa) * s * 1.38, sin(aa) * s * 1.38); c.stroke(); } }
    else if (q.kind === 'drop') { c.fillStyle = q.k < .5 ? '#E9FBFF' : '#9FE3FF'; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = Math.max(1, s * .12); c.beginPath(); c.ellipse(0, 0, s * .45, s * .7, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (q.kind === 'mate') { c.fillStyle = q.k < .5 ? '#6FBF3A' : '#4E9A2A'; c.strokeStyle = INK; c.lineWidth = Math.max(1, s * .15); c.beginPath(); c.ellipse(0, 0, s * .5, s * .65, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (q.kind === 'wool') { c.fillStyle = '#FFFDF4'; c.strokeStyle = 'rgba(120,110,100,.9)'; c.lineWidth = Math.max(1, s * .1); c.beginPath(); c.arc(-s * .3, 0, s * .45, 0, TAU); c.arc(s * .3, -s * .1, s * .5, 0, TAU); c.arc(0, s * .25, s * .42, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  // ---------- the dig cycle of the excavator (2 beats): strike → curl → lift → dump → lower ----------
  const CYC = 2 * BP;
  const digU = T => { const u = (T - B(0)) / CYC; return u - Math.floor(u); };
  // emitters: excavator strikes / dumps (С1 + loop), China's fountain, Argentina burst, Spain's pan, NZ pop, the punch, sea splashes
  for (let k = -1; k < 3; k++) { const ts = B(0) + k * CYC; if (ts > -.3) emit(ts, k === 1 ? 16 : 9, US_PIT, US_R, { v0: .6, v1: 2.2, vh0: 3, vh1: 6, s0: .08, s1: .15 });
    emit(ts + .6 * CYC, 9, [US_PIT[0] - .55 * US_R, US_PIT[1] - .1 * US_R], US_R, { h0: 2.3, v0: .2, v1: .9, vh0: 0, vh1: 1.2, dt: .12, s0: .1, s1: .17 }); }
  for (let k = -2; k < 1; k++) { const ts = END + B(0) + k * CYC; emit(ts, 9, [US_PIT[0] + 360, US_PIT[1]], US_R, { v0: .6, v1: 2.2, vh0: 3, vh1: 6, s0: .08, s1: .15, seed: 3 }); }
  for (let i = 0; i < 24; i++) { const t0 = 2.3 + i * .045; for (const sd of [-1, 1]) emit(t0, 1, CN_P, CN_R, { dx: sd * 1.05, dir: sd < 0 ? PI : 0, spread: 1.0, v0: 1.6, v1: 3.0, vh0: 4, vh1: 7, s0: .07, s1: .13, g: 16, seed: i + sd }); }
  for (const sd of [-1, 1]) emit(CN_IN, 7, CN_P, CN_R, { dx: sd * 1.1, dir: sd < 0 ? PI : 0, spread: .9, v0: 1.4, v1: 2.8, vh0: 3, vh1: 5.5, s0: .07, s1: .13, seed: 9 + sd });   // fix: sideways, off China's face
  emit(CN_POP, 14, AR_HOLE, CNA_R, { dir: PI, spread: 2.2, v0: 1.2, v1: 3.2, vh0: 3, vh1: 6, s0: .07, s1: .15 });
  for (const ts of [ES_S1, ES_S2]) { emit(ts + .16, 10, [ES_P[0] + .2 * ES_R, ES_P[1]], ES_R, { dir: -.3, spread: 1.2, v0: 1.5, v1: 3, h0: 1.6, vh0: 4, vh1: 6.5, s0: .07, s1: .13 });
    emit(ts + .16, 14, [ES_P[0] + .2 * ES_R, ES_P[1]], ES_R, { dir: -.3, spread: 1.4, v0: 1.5, v1: 3.4, h0: 1.6, vh0: 4, vh1: 7, s0: .035, s1: .05, kind: 'rice', seed: 5 }); }
  emit(ES_S2 + .16, 1, [ES_P[0] + .2 * ES_R, ES_P[1]], ES_R, { dir: -.2, spread: .1, v0: 2.6, v1: 2.6, h0: 1.7, vh0: 6.5, vh1: 6.5, s0: .1, s1: .1, kind: 'shrimp', stay: .5 });
  for (const sd of [-1, -1.35]) emit(ES_POP, 8, NZ_HOLE, ESN_R, { dx: sd * 1.15, dy: -.3, dir: -PI + (sd < -1.1 ? .7 : 1.15), spread: .5, v0: 1.6, v1: 3.2, vh0: 3, vh1: 5.5, s0: .07, s1: .13, stay: .12, seed: 6 + sd });   // fix1: all to the LEFT and up, over the empty sea — never onto Spain's face, the sheep or NZ
  for (let i = 0; i < 5; i++) emit(9.98 + i * .07, 2, [SHEEP_P[0] + .3 * SHEEP_S, SHEEP_P[1] - .3 * SHEEP_S], SHEEP_S, { h0: .8, dir: 0, spread: 1.2, v0: .8, v1: 1.8, vh0: .5, vh1: 1.5, g: 4, s0: .12, s1: .2, kind: 'wool', stay: .3, seed: i });
  for (const ts of [6.92, 7.12, 7.6]) for (const sd of [-1, 1]) emit(ts, 4, US_PIT, US_R, { dx: sd * 1.0, dir: sd < 0 ? PI : 0, spread: .9, v0: 1.2, v1: 2.4, vh0: 2.5, vh1: 4, s0: .06, s1: .11, seed: ts + sd });
  for (const sd of [-1, 1]) emit(PUNCH, 11, US_PIT, US_R, { dx: sd * 1.2, dir: sd < 0 ? PI : 0, spread: .9, v0: 1.2, v1: 3, vh0: 3, vh1: 6, s0: .07, s1: .14, seed: 4 + sd });   // fix: sideways, off the face
  for (const sd of [-1, 1]) emit(PLOP, 15, US_SEA, USS_R, { dx: sd * 1.2, dir: sd < 0 ? PI : 0, spread: .9, v0: 1.2, v1: 3.5, vh0: 3, vh1: 7, s0: .05, s1: .1, kind: 'drop', seed: 8 + sd });   // fix2: sideways, off the face
  emit(EX_SPLASH, 26, [US_SEA[0] + 1.3 * USS_R, US_SEA[1] - .7 * USS_R], USS_R, { v0: 1, v1: 3.2, vh0: 4, vh1: 8, s0: .05, s1: .1, kind: 'drop', seed: 2 });
  emit(G_LAND, 12, [AR_P[0] - .75 * AR_R, AR_P[1] + .25 * AR_R], AR_R, { v0: .4, v1: 1.5, vh0: 1.5, vh1: 3, s0: .03, s1: .06, kind: 'mate' });

  // ---------- pits ----------
  function pitBack(c, x, y, rx, ry, T, seed = 0) {
    // the dirt ring (clumpy), the dark hole, the lit far wall
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(10,10,20,.3)'; c.beginPath(); c.ellipse(x + rx * .08, y + ry * .2, rx * 1.55, ry * 1.6, 0, 0, TAU); c.fill();
    const ring = (k, col, lw) => { c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = k * (1 + .1 * hash(seed + i * 1.7)); const px = x + cos(a) * rx * rr, py = y + sin(a) * ry * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
    ring(1.45, '#8B5A2B', Math.max(2, rx * .05)); ring(1.25, '#A0693A', 0);
    const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#5A3418'); g.addColorStop(.45, '#2A160A'); g.addColorStop(1, '#0E0704');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
    c.fillStyle = 'rgba(160,100,55,.75)'; c.beginPath(); c.ellipse(x, y - ry * .55, rx * 1.05, ry * .6, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(60,30,12,.6)'; c.lineWidth = Math.max(1, ry * .04); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y - ry * (.2 - i * .18), rx * (1.02 - i * .05), ry * .55, 0, PI * 1.05, PI * 1.95); c.stroke(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(2, rx * .045); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
    c.restore();
  }
  function pitFront(c, x, y, rx, ry, seed = 0) {
    // the near lip over whatever stands in the hole + a few clods on the ring
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI); for (let i = 12; i >= 0; i--) { const a = i / 12 * PI, rr = 1.32 + .1 * hash(seed + i * 2.3); c.lineTo(x + cos(a) * rx * rr, y + sin(a) * ry * rr); } c.closePath();
    const g = c.createLinearGradient(0, y, 0, y + ry * 1.4); g.addColorStop(0, '#B57A42'); g.addColorStop(1, '#7E4E24'); c.fillStyle = g; c.fill();
    c.strokeStyle = INK; c.lineWidth = Math.max(2, rx * .045); c.beginPath(); c.ellipse(x, y, rx, ry, 0, .02, PI - .02); c.stroke();
    for (let i = 0; i < 7; i++) { const a = .2 + i / 6 * (PI - .4), px = x + cos(a) * rx * 1.18, py = y + sin(a) * ry * 1.2, s = rx * (.06 + .04 * hash(seed + i)); c.fillStyle = CLOD[i % 4]; c.beginPath(); c.arc(px, py, s, 0, TAU); c.fill(); c.lineWidth = Math.max(1, s * .2); c.stroke(); }
    c.restore();
  }
  // clip for a ball standing in a hole: everything above the hole centre line + the hole opening
  const pitClip = (c, x, y, rx, ry) => { c.beginPath(); c.rect(-400, -400, 1880, y + 400); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); };
  const pitShade = (c, x, y, rx, ry, k = .55) => { c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, 'rgba(15,6,2,0)'); g.addColorStop(.5, `rgba(15,6,2,${k * .6})`); g.addColorStop(1, `rgba(15,6,2,${k})`); c.fillStyle = g; c.fillRect(x - rx, y - ry, 2 * rx, 2 * ry); c.restore(); };

  // ---------- the excavator (3/4 view, tracks + turning body + boom/stick/bucket), x,y = ground under the tracks, s = the driver's radius ----------
  function beam(c, A, Bp, w0, w1, col, colL) {
    const a = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), nx = -sin(a), ny = cos(a);
    c.beginPath(); c.moveTo(A[0] + nx * w0 / 2, A[1] + ny * w0 / 2); c.lineTo(Bp[0] + nx * w1 / 2, Bp[1] + ny * w1 / 2); c.arc(Bp[0], Bp[1], w1 / 2, a + PI / 2, a - PI / 2, true);
    c.lineTo(A[0] - nx * w0 / 2, A[1] - ny * w0 / 2); c.arc(A[0], A[1], w0 / 2, a - PI / 2, a + PI / 2, true); c.closePath();
    c.fillStyle = col; c.fill(); c.stroke();
    c.strokeStyle = colL; c.lineWidth *= .7; c.beginPath(); c.moveTo(A[0] - nx * w0 * .28, A[1] - ny * w0 * .28); c.lineTo(Bp[0] - nx * w1 * .28, Bp[1] - ny * w1 * .28); c.stroke(); c.strokeStyle = INK; c.lineWidth /= .7;
  }
  function cyl(c, A, Bp, w, s) { const m = lerpA(A, Bp, .55); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + s * .06; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(Bp[0], Bp[1]); c.stroke();
    c.strokeStyle = '#D9DDE4'; c.lineWidth = w * .5; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(Bp[0], Bp[1]); c.stroke(); c.strokeStyle = '#3A3D45'; c.lineWidth = w; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(m[0], m[1]); c.stroke(); c.strokeStyle = INK; }
  function ik(P0, W, L1, L2) {
    let dx = W[0] - P0[0], dy = W[1] - P0[1], d = Math.hypot(dx, dy); const dm = (L1 + L2) * .995; if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
    const A = Math.atan2(dy, dx), Bb = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const E1 = [P0[0] + L1 * cos(A + Bb), P0[1] + L1 * sin(A + Bb)], E2 = [P0[0] + L1 * cos(A - Bb), P0[1] + L1 * sin(A - Bb)];
    return [E1[1] < E2[1] ? E1 : E2, [P0[0] + dx, P0[1] + dy]];
  }
  function bucket(c, W, a3, s, load) {
    c.save(); c.translate(W[0], W[1]); c.rotate(a3); c.lineJoin = 'round';
    const P = new Path2D(); P.moveTo(.08 * s, -.08 * s); P.lineTo(-.3 * s, -.02 * s); P.quadraticCurveTo(-.66 * s, .42 * s, -.15 * s, .8 * s); P.lineTo(.26 * s, .64 * s); P.quadraticCurveTo(.28 * s, .2 * s, .08 * s, -.08 * s); P.closePath();
    const g = c.createLinearGradient(-.6 * s, 0, .3 * s, .6 * s); g.addColorStop(0, '#8A9099'); g.addColorStop(1, '#41454D'); c.fillStyle = g; c.fill(P); c.strokeStyle = INK; c.lineWidth = .06 * s; c.stroke(P);
    c.fillStyle = '#2A2C31'; c.beginPath(); c.moveTo(.26 * s, .64 * s); c.quadraticCurveTo(.3 * s, .22 * s, .08 * s, -.04 * s); c.quadraticCurveTo(-.05 * s, .4 * s, .26 * s, .64 * s); c.fill();
    for (let i = 0; i < 4; i++) { const u = .1 + i * .27, bx = lerp(-.15, .26, u) * s, by = lerp(.8, .64, u) * s; c.fillStyle = '#D6DAE0'; c.beginPath(); c.moveTo(bx - .05 * s, by - .02 * s); c.lineTo(bx + .14 * s, by + .08 * s); c.lineTo(bx + .05 * s, by - .07 * s); c.closePath(); c.fill(); c.lineWidth = .03 * s; c.stroke(); }
    if (load > 0) { c.fillStyle = '#8B5A2B'; c.beginPath(); c.ellipse(.17 * s, .3 * s, .2 * s * load, .3 * s * load, -.3, 0, TAU); c.fill(); c.lineWidth = .04 * s; c.stroke(); c.fillStyle = '#A8743E'; c.beginPath(); c.arc(.25 * s, .15 * s, .08 * s * load, 0, TAU); c.fill(); }
    c.fillStyle = '#C9CDD4'; c.beginPath(); c.arc(0, 0, .1 * s, 0, TAU); c.fill(); c.lineWidth = .04 * s; c.stroke();
    c.restore();
  }
  function track(c, ox, oy, s, T, far, roll) {
    c.save(); c.translate(ox, oy); c.lineWidth = .06 * s; c.strokeStyle = INK;
    c.fillStyle = far ? '#1C1D22' : '#2D2F36'; c.beginPath(); c.roundRect(-1.95 * s, -.58 * s, 3.9 * s, .58 * s, .29 * s); c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = far ? '#33353D' : '#4A4D57'; c.lineWidth = .07 * s; const ph = ((roll || 0) * 4) % 1;
    for (let i = -10; i <= 10; i++) { const xx = (i + ph) * .22 * s; c.beginPath(); c.moveTo(xx, -.58 * s); c.lineTo(xx + .04 * s, -.46 * s); c.stroke(); c.beginPath(); c.moveTo(xx, -.04 * s); c.lineTo(xx + .04 * s, 0); c.stroke(); } c.restore();
    if (!far) for (let i = 0; i < 6; i++) { const xx = (-1.6 + i * .64) * s; c.fillStyle = '#6E727C'; c.beginPath(); c.arc(xx, -.29 * s, .17 * s, 0, TAU); c.fill(); c.lineWidth = .04 * s; c.stroke(); c.fillStyle = '#B8BCC4'; c.beginPath(); c.arc(xx, -.29 * s, .07 * s, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  function excavator(c, x, y, s, T, arm, o = {}) {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .06 * s;
    if (!o.noShadow) { c.fillStyle = 'rgba(10,10,30,.35)'; c.beginPath(); c.ellipse(.15 * s, .02 * s, 2.5 * s, .42 * s, 0, 0, TAU); c.fill(); }
    track(c, .38 * s, -.34 * s, s, T, true, o.roll); track(c, 0, 0, s, T, false, o.roll);
    c.fillStyle = '#26282E'; c.beginPath(); c.ellipse(.2 * s, -.66 * s, 1.15 * s, .2 * s, 0, 0, TAU); c.fill(); c.stroke();
    // body: side face, top face, front face; the counterweight with hazard stripes; exhaust with smoke; the antenna with a US flag
    const top = [[-1.2, -1.62], [1.75, -1.62], [2.08, -1.9], [-.88, -1.9]], side = [[1.75, -1.62], [2.08, -1.9], [2.08, -.98], [1.75, -.72]];
    const poly = (pts, col) => { c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s)); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
    poly(side, '#C88A10'); poly(top, '#FFE07A');
    const fg = c.createLinearGradient(0, -1.62 * s, 0, -.72 * s); fg.addColorStop(0, '#FFC93C'); fg.addColorStop(1, '#E39B12'); c.fillStyle = fg; c.beginPath(); c.roundRect(-1.2 * s, -1.62 * s, 2.95 * s, .9 * s, .1 * s); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.rect(.95 * s, -1.0 * s, .8 * s, .28 * s); c.clip(); c.fillStyle = '#1F2024'; c.fillRect(.95 * s, -1.0 * s, .8 * s, .28 * s); c.fillStyle = '#FFD23A';
    for (let i = -2; i < 8; i++) { c.beginPath(); c.moveTo((.95 + i * .16) * s, -.72 * s); c.lineTo((.95 + i * .16 + .08) * s, -.72 * s); c.lineTo((.95 + i * .16 + .36) * s, -1.0 * s); c.lineTo((.95 + i * .16 + .28) * s, -1.0 * s); c.closePath(); c.fill(); } c.restore();
    c.strokeRect(.95 * s, -1.0 * s, .8 * s, .28 * s);
    c.fillStyle = '#2A2C31'; for (let i = 0; i < 4; i++) c.fillRect((-.1 + i * .2) * s, -1.42 * s, .1 * s, .42 * s);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-1.1 * s, -1.56 * s, 2.7 * s, .07 * s);
    c.fillStyle = '#5A5E66'; c.fillRect(1.32 * s, -2.32 * s, .14 * s, .5 * s); c.strokeRect(1.32 * s, -2.32 * s, .14 * s, .5 * s);
    if (!o.noSmoke) for (let i = 0; i < 4; i++) { const u = ((T * 1.6 + i / 4) % 1), r0 = (.12 + .25 * u) * s; c.fillStyle = `rgba(90,92,100,${.55 * (1 - u)})`; c.beginPath(); c.arc((1.39 + .5 * u + .1 * sin(T * 3 + i)) * s, (-2.4 - 1.0 * u) * s, r0, 0, TAU); c.fill(); }
    if (o.flag !== false) { const fx = 1.95 * s, fy = -3.35 * s; c.strokeStyle = '#3A3D45'; c.lineWidth = .05 * s; c.beginPath(); c.moveTo(1.9 * s, -1.85 * s); c.lineTo(fx, fy); c.stroke();
      miniFlag(c, fx, fy, .62 * s, T); c.strokeStyle = INK; }
    // the arm
    c.lineWidth = .06 * s;
    const P0 = [-1.0 * s, -1.32 * s], [E, W] = ik(P0, [arm.w[0] * s, arm.w[1] * s], 2.15 * s, 1.75 * s);
    cyl(c, [-.55 * s, -.82 * s], lerpA(P0, E, .45), .17 * s, s);
    beam(c, P0, E, .46 * s, .34 * s, '#F5B51E', '#FFE07A');
    cyl(c, lerpA(P0, E, .72), lerpA(E, W, .25), .13 * s, s);
    beam(c, E, W, .3 * s, .22 * s, '#F5B51E', '#FFE07A');
    c.fillStyle = '#C9CDD4'; for (const q of [P0, E]) { c.beginPath(); c.arc(q[0], q[1], .1 * s, 0, TAU); c.fill(); c.lineWidth = .04 * s; c.stroke(); }
    bucket(c, W, arm.a3, s, arm.load || 0);
    // joysticks (the driver's hands grip the red knobs)
    if (!o.noSticks) for (const [bx, k] of [[-.32, 1], [1.02, -1]]) { const lean = .12 * k * sin(T * 6); c.strokeStyle = INK; c.lineWidth = .1 * s; c.beginPath(); c.moveTo(bx * s, -1.88 * s); c.lineTo((bx + lean) * s, -2.32 * s); c.stroke();
      c.strokeStyle = '#3A3D45'; c.lineWidth = .06 * s; c.stroke(); c.fillStyle = '#D9262E'; c.beginPath(); c.arc((bx + lean) * s, -2.36 * s, .09 * s, 0, TAU); c.fill(); c.lineWidth = .04 * s; c.strokeStyle = INK; c.stroke(); }
    c.restore();
    return { tip: [x + W[0], y + W[1]] };
  }
  function miniFlag(c, x, y, w, T) {   // a waving US flag on a pole top (x, y)
    const h = w * .55, N = 10; c.save(); c.translate(x, y);
    c.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N; c.lineTo(u * w, sin(u * 5 - T * 9) * h * .1 * u); } for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(u * w, h + sin(u * 5 - T * 9) * h * .1 * u); } c.closePath();
    c.save(); c.clip(); FUA.FLAG.US(c, 0, -h * .1, w, h * 1.2, {}); c.restore(); c.strokeStyle = INK; c.lineWidth = w * .05; c.stroke(); c.restore();
  }
  // the dig cycle → arm pose (local units of s) for a pit at local (px, py)
  function digArm(u, px, py, big = 0) {
    const S0 = [px - .25, py - .5], S1 = [px + .35, py - .72], UP = [-2.25, -3.25], DU = [px - .75, -2.55];
    if (u < .22) { const k = ease.io(u / .22); return { w: lerpA(S0, S1, k), a3: lerp(.25, -1.25, k), load: k }; }
    if (u < .5) { const k = ease.io((u - .22) / .28); return { w: lerpA(S1, UP, k), a3: -1.3, load: 1 }; }
    if (u < .62) { const k = ease.io((u - .5) / .12); return { w: lerpA(UP, DU, k), a3: lerp(-1.3, 1.6, k), load: 1 - k }; }
    const k = ease.io((u - .62) / .38); return { w: lerpA(DU, S0, k), a3: lerp(1.6, .25, k), load: 0 };
  }

  // ---------- characters: hats / props ----------
  const GLV = '#F4EEE3';
  const hardHat = (tilt = 0) => (c, r) => { c.save(); c.translate(.02 * r, -.8 * r); c.rotate(-.12 + tilt); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    const g = c.createLinearGradient(-.6 * r, -.5 * r, .6 * r, .1 * r); g.addColorStop(0, '#FFF07A'); g.addColorStop(.5, '#FFC21A'); g.addColorStop(1, '#D98A00');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, .06 * r, .9 * r, .17 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.64 * r, .04 * r); c.bezierCurveTo(-.66 * r, -.52 * r, .66 * r, -.52 * r, .64 * r, .04 * r); c.quadraticCurveTo(0, .14 * r, -.64 * r, .04 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFD84A'; c.beginPath(); c.moveTo(-.1 * r, -.38 * r); c.quadraticCurveTo(0, -.43 * r, .1 * r, -.38 * r); c.lineTo(.1 * r, .08 * r); c.lineTo(-.1 * r, .08 * r); c.closePath(); c.fill(); c.lineWidth = .03 * r; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.36 * r, -.22 * r, .14 * r, .06 * r, -.7, 0, TAU); c.fill();
    c.save(); c.translate(.34 * r, -.14 * r); c.rotate(.25); c.beginPath(); c.rect(-.12 * r, -.07 * r, .24 * r, .14 * r); c.clip(); FUA.FLAG.US(c, -.12 * r, -.07 * r, .24 * r, .14 * r, {}); c.restore();
    c.restore(); };
  const vest = () => (c, r) => { c.save(); c.beginPath(); c.rect(-r, .78 * r, 2 * r, .3 * r); c.clip(); c.fillStyle = '#FF7A1A'; c.fillRect(-r, .78 * r, 2 * r, .3 * r); c.fillStyle = '#E8F0F0'; c.fillRect(-r, .86 * r, 2 * r, .06 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-r, .78 * r); c.lineTo(r, .78 * r); c.stroke(); };
  const montera = (tilt = 0) => (c, r) => { c.save(); c.translate(0, -.84 * r); c.rotate(.08 + tilt); c.fillStyle = '#16151C'; c.strokeStyle = INK; c.lineWidth = .045 * r;
    c.beginPath(); c.moveTo(-.62 * r, .1 * r); c.quadraticCurveTo(-.75 * r, -.12 * r, -.55 * r, -.28 * r); c.quadraticCurveTo(-.3 * r, -.3 * r, -.2 * r, -.18 * r); c.quadraticCurveTo(0, -.5 * r, .2 * r, -.18 * r); c.quadraticCurveTo(.3 * r, -.3 * r, .55 * r, -.28 * r); c.quadraticCurveTo(.75 * r, -.12 * r, .62 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, -.62 * r, .1 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#E8B83A'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.5 * r, .05 * r); c.quadraticCurveTo(0, .14 * r, .5 * r, .05 * r); c.stroke();
    for (const s of [-1, 1]) { c.fillStyle = '#16151C'; c.beginPath(); c.arc(s * .6 * r, -.12 * r, .16 * r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(); c.strokeStyle = '#E8B83A'; c.lineWidth = .025 * r; c.beginPath(); c.arc(s * .6 * r, -.12 * r, .09 * r, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-.12 * r, -.25 * r, .14 * r, .05 * r, -.3, 0, TAU); c.fill();
    c.fillStyle = '#E0233A'; c.beginPath(); c.arc(.38 * r, -.02 * r, .09 * r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .025 * r; c.stroke();   // a red carnation
    c.restore(); };
  const gauchoHat = (tilt = 0, lift = 0) => (c, r) => { c.save(); c.translate(.05 * r, -.82 * r - lift * r); c.rotate(-.1 + tilt); c.strokeStyle = INK; c.lineWidth = .045 * r;
    c.fillStyle = '#1D1A20'; c.beginPath(); c.ellipse(0, .05 * r, .95 * r, .16 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.48 * r, .04 * r); c.lineTo(-.44 * r, -.42 * r); c.quadraticCurveTo(0, -.5 * r, .44 * r, -.42 * r); c.lineTo(.48 * r, .04 * r); c.quadraticCurveTo(0, .12 * r, -.48 * r, .04 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(-.47 * r, -.06 * r); c.quadraticCurveTo(0, .02 * r, .47 * r, -.06 * r); c.lineTo(.46 * r, -.16 * r); c.quadraticCurveTo(0, -.08 * r, -.46 * r, -.16 * r); c.closePath(); c.fill(); c.lineWidth = .025 * r; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-.25 * r, -.32 * r, .12 * r, .05 * r, -.2, 0, TAU); c.fill(); c.restore(); };
  const neckerchief = col => (c, r) => { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.2 * r, .88 * r); c.quadraticCurveTo(0, .98 * r, .2 * r, .88 * r); c.lineTo(.04 * r, 1.12 * r); c.lineTo(-.04 * r, 1.12 * r); c.closePath(); c.fill(); c.stroke(); };
  const bushHat = (tilt = 0) => (c, r) => { c.save(); c.translate(-.02 * r, -.84 * r); c.rotate(.1 + tilt); c.strokeStyle = INK; c.lineWidth = .045 * r;
    c.fillStyle = '#8A5A2E'; c.beginPath(); c.moveTo(-.95 * r, .1 * r); c.quadraticCurveTo(0, -.15 * r, .95 * r, .1 * r); c.quadraticCurveTo(0, .26 * r, -.95 * r, .1 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.46 * r, .05 * r); c.quadraticCurveTo(-.48 * r, -.4 * r, -.18 * r, -.42 * r); c.quadraticCurveTo(0, -.3 * r, .18 * r, -.42 * r); c.quadraticCurveTo(.48 * r, -.4 * r, .46 * r, .05 * r); c.quadraticCurveTo(0, .12 * r, -.46 * r, .05 * r); c.closePath(); c.fillStyle = '#9C6A38'; c.fill(); c.stroke();
    c.fillStyle = '#3B2614'; c.beginPath(); c.moveTo(-.46 * r, -.04 * r); c.quadraticCurveTo(0, .04 * r, .46 * r, -.04 * r); c.lineTo(.46 * r, -.12 * r); c.quadraticCurveTo(0, -.04 * r, -.46 * r, -.12 * r); c.closePath(); c.fill();
    c.restore(); };
  const fernCollar = () => (c, r) => { c.save(); c.beginPath(); c.rect(-r, .8 * r, 2 * r, .3 * r); c.clip(); c.fillStyle = '#121216'; c.fillRect(-r, .8 * r, 2 * r, .3 * r); c.fillStyle = '#F2F2F2'; c.fillRect(-r, .8 * r, 2 * r, .035 * r);
    c.strokeStyle = '#E8E8E8'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(.3 * r, 1.0 * r); c.quadraticCurveTo(.42 * r, .88 * r, .55 * r, .86 * r); c.stroke(); for (let i = 0; i < 4; i++) { const u = i / 4, px = lerp(.32, .52, u) * r, py = lerp(.98, .87, u) * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px - .03 * r, py - .05 * r); c.moveTo(px, py); c.lineTo(px + .04 * r, py + .03 * r); c.stroke(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-r, .8 * r); c.lineTo(r, .8 * r); c.stroke(); };
  const sweat = (k, side = 1) => (c, r) => { if (k <= 0) return; c.fillStyle = '#9FE3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; const y = -.45 * r + k * .35 * r, x = side * .64 * r;
    c.beginPath(); c.moveTo(x, y - .14 * r); c.quadraticCurveTo(x + .12 * r, y + .02 * r, x, y + .06 * r); c.quadraticCurveTo(x - .12 * r, y + .02 * r, x, y - .14 * r); c.fill(); c.stroke(); };
  const handAt = (side, hx, hy, a, kind, s = .34, sleeve) => (c, r) => FUF.glove(c, side * .82 * r, .2 * r, hx * r, hy * r, s * r, a, kind, { sleeve: sleeve || GLV });
  // a hand shovel: grip (T-handle) at (x, y), the shaft along angle a, a steel spade at the end
  function shovel(c, x, y, L, a, load) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
    c.lineWidth = L * .085; c.beginPath(); c.moveTo(0, -L * .09); c.lineTo(0, L * .09); c.stroke(); c.strokeStyle = '#7A4E24'; c.lineWidth = L * .05; c.stroke();
    c.strokeStyle = INK; c.lineWidth = L * .075; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * .7, 0); c.stroke(); c.strokeStyle = '#C08A4A'; c.lineWidth = L * .045; c.stroke();
    const P = new Path2D(); P.moveTo(L * .66, -L * .1); P.lineTo(L * .9, -L * .14); P.quadraticCurveTo(L * 1.08, 0, L * .9, L * .14); P.lineTo(L * .66, L * .1); P.closePath();
    const g = c.createLinearGradient(L * .66, -L * .14, L * 1.0, L * .14); g.addColorStop(0, '#E4E8EE'); g.addColorStop(1, '#7E858F'); c.fillStyle = g; c.fill(P); c.lineWidth = L * .03; c.strokeStyle = INK; c.stroke(P);
    if (load > 0) { c.fillStyle = '#8B5A2B'; c.beginPath(); c.ellipse(L * .86, 0, L * .12 * load, L * .1 * load, 0, 0, TAU); c.fill(); c.lineWidth = L * .02; c.stroke(); }
    c.restore();
  }
  // Argentina's mate: a gourd with a silver rim, green yerba and a metal bombilla (straw)
  function mate(c, x, y, s, rot, strawTo) {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.strokeStyle = INK;
    if (strawTo) { c.lineCap = 'round'; c.lineWidth = s * .16; c.beginPath(); c.moveTo(s * .05, -s * .45); c.lineTo(strawTo[0], strawTo[1]); c.stroke(); c.strokeStyle = '#D9DDE4'; c.lineWidth = s * .09; c.stroke(); c.strokeStyle = INK; }
    const g = c.createRadialGradient(-s * .25, -s * .1, s * .05, 0, s * .1, s * .65); g.addColorStop(0, '#C9894A'); g.addColorStop(1, '#6E3E17');
    c.fillStyle = g; c.lineWidth = s * .07; c.beginPath(); c.moveTo(-s * .32, -s * .42); c.bezierCurveTo(-s * .75, -s * .1, -s * .55, s * .6, 0, s * .6); c.bezierCurveTo(s * .55, s * .6, s * .75, -s * .1, s * .32, -s * .42); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(70,35,10,.5)'; c.lineWidth = s * .03; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-s * (.4 - i * .3), -s * .2); c.quadraticCurveTo(-s * (.42 - i * .3), s * .25, -s * (.25 - i * .3), s * .5); c.stroke(); }
    c.fillStyle = '#D9DDE4'; c.strokeStyle = INK; c.lineWidth = s * .05; c.beginPath(); c.ellipse(0, -s * .44, s * .36, s * .1, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#5DA83A'; c.beginPath(); c.ellipse(0, -s * .46, s * .28, s * .07, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-s * .28, s * .05, s * .07, s * .18, .3, 0, TAU); c.fill();
    c.restore();
  }
  // Spain's paella pan (3/4 view): steel rim, yellow rice, prawns, lemon, red pepper, two red handles
  function paella(c, x, y, s, rot, load = 1, T = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.strokeStyle = INK;
    for (const k of [-1, 1]) { c.lineWidth = s * .07; c.fillStyle = '#C8202E'; c.beginPath(); c.ellipse(k * s * 1.08, 0, s * .16, s * .09, 0, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#2E3238'; c.lineWidth = s * .06; c.beginPath(); c.ellipse(0, s * .05, s * .98, s * .44, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#4A5058'; c.beginPath(); c.ellipse(0, 0, s * .92, s * .4, 0, 0, TAU); c.fill(); c.lineWidth = s * .035; c.stroke();
    if (load > 0) { c.save(); c.beginPath(); c.ellipse(0, s * .02, s * .84, s * .34, 0, 0, TAU); c.clip();
      const g = c.createRadialGradient(-s * .2, -s * .1, s * .05, 0, 0, s * .9); g.addColorStop(0, '#FFE066'); g.addColorStop(1, '#E7A928'); c.fillStyle = g; c.fillRect(-s, -s, 2 * s, 2 * s);
      c.fillStyle = '#7C4A22'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc((hash(i * 3.3) - .5) * 1.4 * s, (hash(i * 5.1) - .5) * .5 * s, s * .09, 0, TAU); c.fill(); }   // dirt on top
      c.fillStyle = '#FFF7D6'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((hash(i * 1.3) - .5) * 1.6 * s, (hash(i * 2.9) - .5) * .6 * s, s * .03, s * .015, hash(i) * 3, 0, TAU); c.fill(); }
      for (let i = 0; i < 4; i++) { const px = (-.5 + i * .33) * s, py = (i % 2 ? .08 : -.1) * s; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = s * .13; c.beginPath(); c.arc(px, py, s * .11, -.4, PI * 1.2); c.stroke(); c.strokeStyle = '#FF7B45'; c.lineWidth = s * .08; c.stroke(); }
      c.fillStyle = '#FFE95C'; c.strokeStyle = INK; c.lineWidth = s * .025; for (const [px, py] of [[.55, -.05], [-.62, .08]]) { c.beginPath(); c.moveTo(px * s, py * s); c.arc(px * s, py * s, s * .14, -.2, 1.3); c.closePath(); c.fill(); c.stroke(); }
      c.strokeStyle = '#D8262E'; c.lineWidth = s * .05; for (let i = 0; i < 4; i++) { const px = (hash(i * 7.7) - .5) * 1.2 * s, py = (hash(i * 4.4) - .5) * .4 * s; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s * .16, py + s * .04); c.stroke(); }
      c.fillStyle = '#4CB848'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((hash(i * 9.1) - .5) * 1.3 * s, (hash(i * 6.2) - .5) * .45 * s, s * .04, 0, TAU); c.fill(); }
      c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * .55, -s * .28, s * .22, s * .05, -.15, 0, TAU); c.fill();
    c.restore();
  }
  // the sheep (facing left): a wool cloud body, black face, ears, chewing a tuft of grass; part of the back already shorn
  function sheep(c, x, y, s, T, o = {}) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; const lw = s * .05;
    c.fillStyle = 'rgba(10,30,20,.3)'; c.beginPath(); c.ellipse(0, 0, s * 1.25, s * .3, 0, 0, TAU); c.fill();
    const br = 1 + .03 * sin(T * 3.4);
    for (const [lx, d] of [[-.65, .1], [-.3, -.05], [.35, .1], [.7, -.05]]) { c.fillStyle = '#26262C'; c.lineWidth = lw; c.beginPath(); c.roundRect((lx - .09) * s, -(.55 + d) * s, .18 * s, (.55 + d) * s, .06 * s); c.fill(); c.stroke(); }
    c.save(); c.scale(1, br); const blobs = [[-.75, -.85, .42], [-.35, -1.05, .48], [.1, -1.1, .5], [.55, -1.0, .45], [.85, -.75, .38], [-.55, -.55, .4], [0, -.6, .48], [.5, -.55, .42], [-.15, -.85, .5], [.35, -.85, .48]];
    const P = new Path2D(); for (const [bx, by, br2] of blobs) { P.moveTo((bx + br2) * s, by * s); P.arc(bx * s, by * s, br2 * s, 0, TAU); }
    c.fillStyle = '#FFFDF2'; c.fill(P); c.lineWidth = lw * 1.4; c.stroke(P); c.fillStyle = '#FFFDF2'; c.fill(P);
    c.save(); c.clip(P); const g = c.createLinearGradient(0, -1.5 * s, 0, -.2 * s); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,140,130,.35)'); c.fillStyle = g; c.fillRect(-1.5 * s, -1.7 * s, 3 * s, 1.6 * s);
    if (o.shorn > 0) { c.fillStyle = '#F2C2B4'; c.beginPath(); c.ellipse(.55 * s, -1.05 * s, .38 * s * o.shorn, .22 * s * o.shorn, .2, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,90,80,.6)'; c.lineWidth = lw * .6; c.stroke(); }
    c.strokeStyle = 'rgba(160,150,140,.7)'; c.lineWidth = lw * .6; for (let i = 0; i < 9; i++) { const px = (hash(i * 3.1) - .5) * 1.8 * s, py = -(.55 + hash(i * 1.7) * .6) * s; c.beginPath(); c.arc(px, py, s * .1, .3, 2.6); c.stroke(); }
    c.restore(); c.restore();
    // head (front-left)
    const hb = o.chew ? .03 * sin(T * 18) : 0, hx = -1.12 * s, hy = (-.92 + hb) * s, ha = o.headA || 0;
    c.save(); c.translate(hx, hy); c.rotate(ha);
    for (const k of [-1, 1]) { const ea = k * (.5 + .15 * sin(T * 5 + k)); c.save(); c.translate(k * .2 * s, -.22 * s); c.rotate(ea + (k < 0 ? PI : 0)); c.fillStyle = '#2E2E34'; c.lineWidth = lw; c.beginPath(); c.ellipse(.22 * s, 0, .22 * s, .09 * s, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E8A0A0'; c.beginPath(); c.ellipse(.22 * s, 0, .13 * s, .04 * s, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#2E2E34'; c.lineWidth = lw; c.beginPath(); c.ellipse(0, 0, .34 * s, .44 * s, .15, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#FFFDF2'; for (const [bx, by, rr] of [[-.12, -.4, .16], [.08, -.45, .17], [.22, -.36, .13]]) { c.beginPath(); c.arc(bx * s, by * s, rr * s, 0, TAU); c.fill(); c.lineWidth = lw * .7; c.stroke(); }
    const wide = o.wide || 0, ey = -.1 * s;
    for (const k of [-1, 1]) { const ex = k * .15 * s - .03 * s; c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex, ey, (.1 + .04 * wide) * s, (.12 + .05 * wide) * s, 0, 0, TAU); c.fill(); c.lineWidth = lw * .6; c.stroke();
      if (o.blink) { c.fillStyle = '#2E2E34'; c.beginPath(); c.ellipse(ex, ey, (.11 + .04 * wide) * s, (.13 + .05 * wide) * s, 0, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = lw * .5; c.beginPath(); c.moveTo(ex - .08 * s, ey); c.lineTo(ex + .08 * s, ey); c.stroke(); c.strokeStyle = INK; }
      else { c.fillStyle = INK; c.beginPath(); c.arc(ex - .04 * s + (o.lookX || 0) * .03 * s, ey + .02 * s, .04 * s * (1 - .3 * wide), 0, TAU); c.fill(); } }
    // muzzle + chewing grass
    c.fillStyle = '#4A4A52'; c.beginPath(); c.ellipse(-.06 * s, .26 * s, .2 * s, .14 * s, 0, 0, TAU); c.fill(); c.lineWidth = lw * .6; c.stroke();
    const ch = o.chew ? sin(T * 18) : 0, mo = o.open ? .06 : .02 + .02 * abs(ch);
    c.fillStyle = '#1A0A10'; c.beginPath(); c.ellipse(-.1 * s, .33 * s, .09 * s, mo * s, 0, 0, TAU); c.fill();
    if (o.grass !== false) { c.strokeStyle = '#2F7A2A'; c.lineCap = 'round'; c.lineWidth = s * .05; for (let i = 0; i < 4; i++) { const a = PI * .62 + i * .16 + .08 * ch + (o.droop || 0); c.beginPath(); c.moveTo(-.12 * s, .34 * s); c.quadraticCurveTo(-.12 * s + cos(a) * .2 * s, .34 * s + sin(a) * .12 * s, -.12 * s + cos(a) * .42 * s, .34 * s + sin(a) * .32 * s); c.stroke(); }
      c.strokeStyle = '#6CCB4E'; c.lineWidth = s * .025; for (let i = 0; i < 4; i++) { const a = PI * .62 + i * .16 + .08 * ch + (o.droop || 0); c.beginPath(); c.moveTo(-.12 * s, .34 * s); c.quadraticCurveTo(-.12 * s + cos(a) * .2 * s, .34 * s + sin(a) * .12 * s, -.12 * s + cos(a) * .42 * s, .34 * s + sin(a) * .32 * s); c.stroke(); } }
    c.restore();
    c.restore();
  }
  // NZ's hand shears (two blades joined by a spring bow); open 0..1
  function shears(c, x, y, s, a, open) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK;
    c.lineWidth = s * .12; c.beginPath(); c.ellipse(-s * .55, 0, s * .2, s * .26, 0, PI * .5, PI * 1.5); c.stroke(); c.strokeStyle = '#B8BEC8'; c.lineWidth = s * .06; c.stroke();
    for (const k of [-1, 1]) { const op = k * open * .25; c.save(); c.rotate(op); c.fillStyle = '#C9CED6'; c.strokeStyle = INK; c.lineWidth = s * .04;
      c.beginPath(); c.moveTo(-s * .55, k * s * .24); c.lineTo(-s * .05, k * s * .1); c.lineTo(s * .75, k * s * .02); c.lineTo(-s * .05, k * s * .2 * 0 - k * s * .02); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#7A4E24'; c.beginPath(); c.roundRect(-s * .5, -s * .3, s * .34, s * .6, s * .08); c.fill(); c.lineWidth = s * .04; c.stroke();
    c.restore();
  }
  // fix2 (13.12): the WHIRLPOOL seen from above (slightly flattened): a dark funnel, 4 white foam spiral arms turning slowly and evenly
  // (~0.18 turn/s), foam flecks sliding in along the arms, a foam rim. a = strength (1 → 0 when it dies out).
  function whirl(c, x, y, R, T, a) {
    if (a <= .01) return;
    c.save(); c.translate(x, y); c.scale(1, .8); c.lineCap = 'round'; c.lineJoin = 'round';
    const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(2,12,36,${.95 * a})`); g.addColorStop(.16, `rgba(5,34,84,${.88 * a})`); g.addColorStop(.55, `rgba(10,70,150,${.5 * a})`); g.addColorStop(1, 'rgba(16,100,185,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    const ph = -1.15 * T, N = 4, ang = s => ph + 2.4 * PI * s;   // s = 0 at the rim … 1 at the eye
    for (let k = 0; k < N; k++) { const a0 = k * TAU / N;
      for (let i = 0; i < 36; i++) { const s0 = i / 36, s1 = (i + 1) / 36, r0 = R * (.95 - .86 * s0), r1 = R * (.95 - .86 * s1), t0 = ang(s0) + a0, t1 = ang(s1) + a0;
        c.strokeStyle = `rgba(235,250,255,${a * (.9 - .45 * s0) * cl(s0 * 6)})`; c.lineWidth = R * lerp(.075, .018, s0);
        c.beginPath(); c.moveTo(r0 * cos(t0), r0 * sin(t0)); c.lineTo(r1 * cos(t1), r1 * sin(t1)); c.stroke(); }
      // a thinner, darker water line just inside each arm (depth)
      c.strokeStyle = `rgba(4,30,80,${.35 * a})`; c.lineWidth = R * .02; c.beginPath();
      for (let i = 0; i <= 30; i++) { const s = i / 30, rr = R * (.9 - .8 * s), t = ang(s) + a0 + .35; i ? c.lineTo(rr * cos(t), rr * sin(t)) : c.moveTo(rr * cos(t), rr * sin(t)); } c.stroke(); }
    for (let i = 0; i < 46; i++) { const s = (hash(i * 3.7) + T * .42) % 1, k = i % N, rr = R * (.95 - .86 * s), t = ang(s) + k * TAU / N + (hash(i * 5.1) - .5) * .5;
      c.fillStyle = `rgba(255,255,255,${a * .85 * cl(s * 5) * cl((1 - s) * 4)})`; c.beginPath(); c.arc(rr * cos(t), rr * sin(t), R * (.012 + .016 * hash(i)), 0, TAU); c.fill(); }
    c.save(); c.setLineDash([R * .09, R * .07]); c.lineDashOffset = T * R * .35; c.strokeStyle = `rgba(230,250,255,${.6 * a})`; c.lineWidth = R * .025; c.beginPath(); c.arc(0, 0, R * .97, 0, TAU); c.stroke(); c.restore();
    c.restore();
  }
  // thought cloud (screen): puffs around (x, y) of size w×h, trailing bubbles to (tx, ty)
  function thought(c, x, y, w, h, toX, toY, a, sc = 1) {
    if (a <= .01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc); c.translate(-x, -y); c.lineJoin = 'round';
    for (const [k, rr] of [[.82, .045], [.64, .065]]) { const bx = lerp(toX, x, k), by = lerp(toY, y + h * .45, k); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(lerp(toX, bx, .6), lerp(toY, by, .6), w * rr, 0, TAU); c.fill(); c.stroke(); }
    const P = new Path2D(); const n = 9; for (let i = 0; i < n; i++) { const aa = i / n * TAU, px = x + cos(aa) * w * .4, py = y + sin(aa) * h * .36, rr = (i % 2 ? .2 : .25) * Math.min(w, h * 1.3); P.moveTo(px + rr, py); P.arc(px, py, rr, 0, TAU); } P.moveTo(x + w * .4, y); P.ellipse(x, y, w * .42, h * .38, 0, 0, TAU);
    c.fillStyle = 'rgba(10,20,50,.25)'; c.save(); c.translate(6, 9); c.fill(P); c.restore();
    c.lineWidth = 9; c.strokeStyle = INK; c.stroke(P); c.fillStyle = '#FFFFFF'; c.fill(P);
    c.restore();
  }

  // ---------- balls ----------
  function baseBall(id, x, y, r, T, ph = 0) { const br = 1 + .025 * sin(T * 3.1 + ph); return { id, x, y, r, t: T, sx: br, sy: 2 - br, look: [0, 0], brow: 'sly', lid: .2, squint: .25, mouth: 'smugP', mouthK: 1, rot: .04 * sin(T * 2.4 + ph), under: [], over: [], props: [], inside: [], deep: .06 }; }
  // fix (13.12): Spain's arms at the ball's left edge (as in portugal_spain_1: centre −.64 r), the face on clean yellow
  const esFlag = (c, r, b) => { const sh = (b && !b.noFace ? b.faceX || 0 : 0) * r, W = 3.2 * r;
    c.fillStyle = '#AA151B'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#F1BF00'; c.fillRect(-r, -r / 2, 2 * r, r);
    FUA.FLAG.ES(c, -.64 * r - .4 * W + sh, -r, W, 2 * r, { ball: true }); };
  function finish(b, seed) { if (b.id === 'ES' && !b.flagDraw) b.flagDraw = esFlag; if (blink(b.t, seed) && !b.happy && !b.wide && !b.winkR) b.lid = 1; return b; }

  // ---- USA ----
  function usOnExcavator(c, cam, T, ex, ey, s, loop) {
    // the driver: hard hat, hi-vis collar, both hands on the joysticks; smug → cheeky on the drop → smug
    const u = digU(loop ? T - END : T), b = baseBall('US', ex + .35 * s, ey - 1.78 * s, s, T, .3);
    b.props = [hardHat(.04 * sin(T * 2.2))]; b.inside = [vest()];
    const lean = .12 * sin(T * 6);
    b.over = [(c2, rr) => { FUF.glove(c2, -.75 * rr, .25 * rr, (-.67 + lean) * rr, .42 * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV }); FUF.glove(c2, .75 * rr, .25 * rr, (.67 - lean) * rr, .42 * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV }); }];
    const hit = loop ? 0 : pulse(T - DROP, .03, .3), Tl = loop ? 0 : T;
    b.look = [lerp(-.8, -.4, (u < .5 ? u * 2 : 2 - u * 2)), .25];
    b.mouth = Tl < DROP - .02 ? 'smugP' : Tl < DROP + .42 ? 'tongueP' : 'smugP'; b.brow = Tl >= DROP - .02 && Tl < DROP + .5 ? 'up' : 'sly'; b.lid = Tl >= DROP && Tl < DROP + .5 ? .05 : .3; b.squint = .3;
    if (Tl >= 1.75 && Tl < 2.3) { b.look = [.5, -.55]; b.mouth = 'smugP'; b.brow = 'up'; b.mouthK = 1.3; }   // eyes up to the dream
    b.sy = (2 - (1 + .025 * sin(T * 3.1))) * (1 + .1 * hit); b.sx = (1 + .025 * sin(T * 3.1)) * (1 - .07 * hit); b.rot = .05 * sin(T * 4) - .08 * hit;
    if (u > .15 && u < .3) b.jit = jit(T, 1.2);
    return finish(b, 1.3);
  }
  function drawUSC1(c, cam, T, loop) {
    const [ex, ey] = SX(cam, US_EX), s = US_R * cam.p, [px, py] = SX(cam, US_PIT), Tu = loop ? T - END : T;
    const prx = (lerp(1.25, 1.9, cl(Tu / 2.2))) * cam.p, pry = prx * .55;
    pitBack(c, px, py, prx, pry, T, 1); pitFront(c, px, py, prx, pry, 1);
    const u = digU(Tu), arm = digArm(u, (US_PIT[0] - US_EX[0]) / US_R, (US_PIT[1] - US_EX[1]) / US_R);
    excavator(c, ex, ey, s, T, arm, { roll: 0 });
    if (!loop) bxl(c, 'excavator', ex - 4 * s, ey - 3.6 * s, ex + 2.2 * s, ey + .2 * s);
    const b = usOnExcavator(c, cam, T, ex, ey, s, loop); FUF.ball(c, b);
    if (!loop) US1 = { x: b.x, y: b.y - s, r: s };
  }
  let US1 = null;
  // USA standing in the Kansas pit (С3a sweating by the waist / С4a victorious, punches the bottom)
  function drawUSPit(c, cam, T) {
    const [px, py] = SX(cam, US_PIT), r = US_R * cam.p, late = T >= WHIP4[0], prx = (late ? 1.45 : 1.3) * r, pry = prx * .5, [ex, ey] = SX(cam, US_EX);
    pitBack(c, px, py, prx, pry, T, 2);
    // the excavator stands at the rim, its arm reaching down into the pit
    const sway = .1 * sin(T * 1.7);
    const fall = late ? ease.i(seg(T, PUNCH + .1, ZOOM2[0] + .15)) : 0;
    excavator(c, ex - fall * 2.6 * r, ey + fall * .2 * r, r, T, { w: [(US_PIT[0] - US_EX[0]) / US_R + 1.1 + sway, -.9 - fall], a3: .5 + fall * 2, load: 0 }, { rot: -fall * .8, noSticks: true });
    let k = late ? .85 : .95, b = baseBall('US', px, py + k * r, r, T, .3);
    b.props = [hardHat(.05 * sin(T * 2.4))]; b.inside = [vest()];
    if (!late) {   // С3a: sweating, digging with the hands, then a determined grit
      const dig = sin(T * 9), grit = T >= 7.2;
      b.mouth = T < 7.2 ? 'wavyP' : T < 7.52 ? 'clenchP' : 'flatP'; b.brow = grit ? 'angry' : 'worried'; b.lid = grit ? .35 : .15; b.look = grit ? [.6, -.2] : [0, .6];
      b.over = [sweat((T * 1.6) % 1, 1), sweat(((T * 1.6) + .5) % 1, -1)];
      b.under = grit && T < 7.5 ? [handAt(-1, -.7, -.55, -PI * .55, 'open'), handAt(1, 1.05, .55 + .2 * dig, .2, 'open')] : [handAt(-1, -1.05, .55 + .2 * dig, PI - .2, 'open'), handAt(1, 1.05, .55 - .2 * dig, .2, 'open')];
      if (grit && T < 7.5) b.under[0] = (c2, rr) => FUF.glove(c2, -.82 * rr, .2 * rr, lerp(-.95, -.2, seg(T, 7.2, 7.45)) * rr, -.55 * rr, .32 * rr, -PI * .1, 'open', { sleeve: GLV });   // wipes the forehead
      b.rot = .06 * sin(T * 9); b.sy = 1 + .04 * sin(T * 9); b.sx = 2 - b.sy;
    } else {   // С4a: victory → the punch → falls in
      const up = ease.io(seg(T, WHIP4[0] + .05, PUNCH - .12)), hit = seg(T, PUNCH - .12, PUNCH), drop = ease.io(seg(T, PUNCH + .05, ZOOM2[1]));   // draft fix: the whole act ≥ 0.8 s (stop-list p.4)
      b.y = py + (k + .6 * drop) * r;   // fix: sinks only to the hole's middle — the face stays in the hole (and in frame) until the dark
      b.mouth = T < 11.3 ? 'smugP' : T < PUNCH - .14 ? 'laughP' : T < PUNCH + .1 ? 'tightT' : 'ohP'; b.brow = T < PUNCH + .1 ? 'up' : 'worried'; b.happy = T >= 11.3 && T < PUNCH - .14 ? 1 : 0; b.wide = T >= PUNCH + .1 ? 1 : 0; b.lid = .1;
      b.look = T < PUNCH - .14 ? [.3, -.6] : [0, .9];
      const fx = lerp(.9, .5, hit), fy = lerp(lerp(.4, -1.25, up), 1.4, ease.i(hit));
      b.under = [handAt(-1, -1.0, lerp(.4, -1.1, up), -PI * .6, 'fist'), (c2, rr) => FUF.glove(c2, .82 * rr, .2 * rr, fx * rr, fy * rr, .38 * rr, -PI / 2 + PI * hit, 'fist', { sleeve: GLV })];
      b.sy = 1 + .1 * sin(T * 8) * (1 - hit); b.sx = 2 - b.sy; b.rot = -.1 * up + .15 * hit;
    }
    // the punch burst (rays + cracks on the pit floor) — UNDER the ball (fix: it crossed the face)
    if (late && T >= PUNCH && T < PUNCH + .35) { const u = seg(T, PUNCH, PUNCH + .35); c.save(); c.strokeStyle = `rgba(255,235,160,${1 - u})`; c.lineWidth = 10; c.lineCap = 'round';
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r0 = prx * (.3 + .6 * u), r1 = prx * (.6 + 1.0 * u); c.beginPath(); c.moveTo(px + cos(a) * r0, py + sin(a) * r0 * .5); c.lineTo(px + cos(a) * r1, py + sin(a) * r1 * .5); c.stroke(); } c.restore();
      c.save(); c.strokeStyle = INK; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; c.beginPath(); c.moveTo(px, py + pry * .2); c.lineTo(px + cos(a) * prx * .5 * (1 + u), py + pry * .2 + sin(a) * pry * .5 * (1 + u)); c.lineTo(px + cos(a + .25) * prx * .9 * (1 + u * .5), py + pry * .2 + sin(a + .25) * pry * .9); c.stroke(); } c.restore(); }
    c.save(); pitClip(c, px, py, prx, pry); FUF.ball(c, finish(b, 1.3)); c.restore(); pitShade(c, px, py, prx, pry, .45);
    pitFront(c, px, py, prx, pry, 2);
    US1 = { x: px, y: b.y - (b.air || 0) - r, r };
  }

  // ---- China (С2a): digging with shovels in both hands + three shovels around, sinking into the hole, dives in on the beat ----
  function drawCN(c, cam, T) {
    const [x, y] = SX(cam, CN_P), r = CN_R * cam.p, rx = lerp(1.15, 1.45, seg(T, 2.3, CN_IN)) * r, ry = rx * .5;
    pitBack(c, x, y + .1 * r, rx, ry, T, 3);
    const sink = lerp(.25, .75, ease.io(seg(T, 2.35, 3.2))) + 1.6 * ease.i(seg(T, CN_IN - .12, CN_IN + .1)), b = baseBall('CN', x, y + .1 * r + sink * r, r, T, 1.1);
    const f = 5.2, ph = T * f * TAU, s1 = sin(ph), s2 = sin(ph + PI);
    b.props = [FUA.douli(T, 1)];
    b.mouth = T < 2.8 ? 'tightT' : T < 3.18 ? 'clenchP' : 'wheeP'; b.brow = T < 3.18 ? 'angry' : 'up'; b.lid = T < 3.18 ? .35 : 0; b.wide = T >= 3.18 ? .6 : 0; b.look = T < 3.18 ? [0, .7] : [0, .9];
    b.rot = .1 * s1; b.sy = 1 + .06 * s1; b.sx = 2 - b.sy; b.jit = jit(T, 1.5);
    if (T >= 3.18) { b.rot = lerp(0, .5, seg(T, 3.18, CN_IN)); }
    b.under = [(c2, rr) => { for (const [side, sv] of [[-1, s1], [1, s2]]) { const hx = side * 1.05 * rr, hy = (.35 + .25 * sv) * rr; const a = PI / 2 + side * (.35 - .25 * sv);
      shovel(c2, hx, hy - .55 * rr, 1.6 * rr, a, sv > .3 ? 1 : 0); FUF.glove(c2, side * .82 * rr, .2 * rr, hx, hy, .32 * rr, a, 'fist', { sleeve: GLV }); } }];
    // three shovels around him, digging on their own (back ones before the ball)
    const around = front => { for (let i = 0; i < 3; i++) { const th = i / 3 * TAU + T * 1.6, fr = sin(th) > 0; if (fr !== front) continue; const sv = sin(ph * 1.1 + i * 2.1);
      const gx = x + cos(th) * 1.75 * r, gy = y + .1 * r + sin(th) * .55 * r - (.9 + .35 * sv) * r; shovel(c, gx, gy, 1.35 * r, PI / 2 + .25 * cos(th) - .3 * sv, sv > .2 ? 1 : 0);
      c.strokeStyle = `rgba(255,255,255,${.6})`; c.lineWidth = 4; c.beginPath(); c.arc(gx, gy, .25 * r, -PI * .9, -PI * .3); c.stroke(); if (front) ob(c, 'shovels', gx + .9 * r * cos(PI / 2), gy + .9 * r, .3 * r); } };
    around(false);
    c.save(); pitClip(c, x, y + .1 * r, rx, ry); FUF.ball(c, finish(b, 2.1)); c.restore(); pitShade(c, x, y + .1 * r, rx, ry, .5);
    around(true);
    pitFront(c, x, y + .1 * r, rx, ry, 3);
  }

  // ---- Argentina (С2b): sipping mate → China bursts out of the ground → chokes, drops the gourd ----
  function drawAR(c, cam, T) {
    const [hx, hy] = SX(cam, AR_HOLE), [ax, ay] = SX(cam, AR_P), r = AR_R * cam.p, rc = CNA_R * cam.p, prx = 1.05 * rc, pry = prx * .5;
    if (T >= CN_POP - .01) pitBack(c, hx, hy, prx * cl(seg(T, CN_POP - .01, CN_POP + .08)), pry * cl(seg(T, CN_POP - .01, CN_POP + .08)), T, 4);
    // China: out of the hole in an arc, lands nose to nose
    const pu = seg(T, CN_POP, CN_LAND), lx = hx + .12 * rc, gx = lerp(hx, lx, ease.o(pu)), air = pu < 1 ? sin(pu * PI) * 1.5 * rc - (1 - pu) * 1.4 * rc * (pu < .3 ? (1 - pu / .3) : 0) : 0;
    const cb = baseBall('CN', gx, hy + .05 * rc, rc, T, 1.1); cb.props = [FUA.douli(T, 1)]; cb.air = Math.max(-1.5 * rc, air); cb.look = [1, -.1];
    if (T < CN_LAND) { cb.mouth = 'wheeP'; cb.brow = 'up'; cb.wide = .5; cb.lid = 0; cb.rot = -.4 * (1 - pu) + .2; cb.sy = 1.15; cb.sx = .9;
      cb.under = [handAt(-1, -1.15, -.75, -PI * .7, 'open'), handAt(1, 1.15, -.75, -PI * .3, 'open')]; }
    else if (T < 5.95) { const land = pulse(T - CN_LAND, .03, .12); cb.sy = 1 - .18 * land; cb.sx = 1 + .14 * land; cb.mouth = 'smileT'; cb.happy = 1; cb.brow = 'up';
      const wv = sin(T * 16); cb.under = [handAt(-1, -1.05, -.8 + .1 * wv, -PI / 2 - .35 * wv, 'open'), handAt(1, .95, .5, .3, 'open')]; cb.rot = .06 * wv; }
    else { cb.mouth = 'hmP'; cb.brow = 'worried'; cb.lid = .1; cb.look = [.9, .1]; cb.under = [handAt(1, .7, .15, -.6, 'open'), handAt(-1, -.95, .5, PI * .8, 'open')]; cb.rot = .1 * sin(T * 3) - .08;
      cb.over = [(c2, rr) => { c2.save(); c2.font = `900 ${.5 * rr}px "Arial Black"`; c2.textAlign = 'center'; c2.fillStyle = '#FFFFFF'; c2.strokeStyle = INK; c2.lineWidth = .08 * rr; const qy = -1.45 * rr - .08 * rr * abs(sin(T * 6)); c2.strokeText('?', .2 * rr, qy); c2.fillText('?', .2 * rr, qy); c2.restore(); }]; }
    // Argentina
    const ab = baseBall('AR', ax, ay, r, T, 2.2); ab.flagDraw = (c2, rr) => FUA.FLAG.AR(c2, -.66 * rr - 1.6 * rr, -rr, 3.2 * rr, 2 * rr);   // the sun moved off the face (left of the eyes)
    ab.props = [gauchoHat(.04 * sin(T * 2))]; ab.over = []; ab.inside = []; ab.look = [-.85, 0];
    const held = T < G_DROP, choke = T >= CHOKE, gr = .42 * r;
    if (!choke) { ab.mouth = 'pressP'; ab.lid = .55; ab.brow = 'flat'; ab.look = [-.2, .4]; }
    else if (T < 5.55) { ab.mouth = 'puffP'; ab.mouthK = 1.3; ab.wide = 1; ab.lid = 0; ab.brow = 'up'; ab.jit = jit(T, 4); ab.sy = 1 + .06 * sin(T * 40); ab.sx = 2 - ab.sy; }
    else if (T < 5.95) { ab.mouth = 'ohP'; ab.mouthK = 1.2; ab.wide = 1; ab.lid = 0; ab.brow = 'up'; ab.browK = 1.4; ab.jit = jit(T, 3); ab.rot = -.12; }
    else { ab.mouth = 'wavyP'; ab.wide = 1; ab.lid = 0; ab.brow = 'worried'; ab.jit = jit(T, 2); ab.pale = .3; ab.rot = -.06 + .04 * sin(T * 5); ab.dots = true; }
    // the gourd: held at the mouth (straw in), released on G_DROP, tumbles down and lies on the ground
    const sip = !choke ? .02 * sin(T * 8) : 0;
    if (held) ab.over.push((c2, rr) => { const gxl = -.42 * rr, gyl = (.74 + sip) * rr; FUF.glove(c2, -.82 * rr, .25 * rr, gxl + .02 * rr, gyl + .18 * rr, .3 * rr, -.2, 'fist', { sleeve: GLV });
      mate(c2, gxl, gyl, gr * rr / r, choke ? .25 * sin(T * 30) : -.15, [(-.02 * rr - gxl), (.4 * rr - gyl)]); });
    else ab.over.push(handAt(-1, -1.2, -.3, PI * 1.2, 'open'));
    ab.under = [handAt(1, 1.05, .55, .3, 'open')];
    FUF.ball(c, finish(ab, 3.3));
    if (held) { const m = c.getTransform(); ob(c, 'gourd', ax - .42 * r, ay - r + .74 * r, gr * .7); }
    else { const u = seg(T, G_DROP, G_LAND), sx0 = ax - .42 * r, sy0 = ay - r + .74 * r, gxF = ax - .85 * r, gyF = ay + .28 * r, k = ease.i(u);
      const gx = lerp(sx0, gxF, u), gy = lerp(sy0, gyF, k) - (u < 1 ? sin(u * PI) * .25 * r : 0) - pulse(T - G_LAND, .05, .1) * .2 * r, rot = lerp(-.15, -1.9, ease.o(u)) + (T > G_LAND ? .1 * sin((T - G_LAND) * 20) * Math.exp(-(T - G_LAND) * 6) : 0);
      c.fillStyle = 'rgba(10,20,10,.3)'; c.beginPath(); c.ellipse(gxF, gyF + .12 * r, gr * .6, gr * .18, 0, 0, TAU); c.fill();
      mate(c, gx, gy, gr, rot, [lerp(-.02, .15, u) * r + .02 * r, -.9 * gr]); ob(c, 'gourd', gx, gy, gr * .7);
      if (u < 1) { c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(gx + (i - 1) * .12 * r, gy - .35 * r); c.lineTo(gx + (i - 1) * .12 * r, gy - .6 * r); c.stroke(); } c.restore(); } }
    // China on top of the hole (drawn after Argentina only while it is in the air above her line)
    if (T >= CN_POP) { c.save(); if (T < CN_POP + .14) pitClip(c, hx, hy, prx, pry); FUF.ball(c, finish(cb, 2.1)); c.restore(); }
    if (T >= CN_POP - .01) { if (T < CN_POP + .2) pitShade(c, hx, hy, prx, pry, .5); pitFront(c, hx, hy, prx * cl(seg(T, CN_POP - .01, CN_POP + .08)), pry * cl(seg(T, CN_POP - .01, CN_POP + .08)), 4); }
  }

  // ---- Spain (С3b): digs with the paella pan (two scoops over the shoulder), sinks, dives in ----
  function drawES(c, cam, T) {
    const [x, y] = SX(cam, ES_P), r = ES_R * cam.p, rx = 1.15 * r, ry = rx * .5;
    pitBack(c, x, y + .1 * r, rx, ry, T, 5);
    const sink = lerp(.2, .6, ease.io(seg(T, 7.85, ES_IN))) + 1.7 * ease.i(seg(T, ES_IN, ES_IN + .16)), b = baseBall('ES', x, y + .1 * r + sink * r, r, T, 1.7);
    b.props = [montera(.04 * sin(T * 2.6))]; b.inside = []; b.over = [neckerchief('#C8102E')];
    const scoop = tt => { const u = seg(T, tt - .32, tt + .3); if (u <= 0 || u >= 1) return null; return u; };
    const u1 = scoop(ES_S1), u2 = scoop(ES_S2), u = u1 ?? u2;
    // pan pose (ball-local): resting at the front low, down into the hole, then flung up over the right shoulder
    let pX = -.15, pY = .95, pR = .1, load = 0;
    if (u != null) { if (u < .45) { const k = ease.io(u / .45); pX = lerp(-.15, -.35, k); pY = lerp(.95, 1.35, k); pR = lerp(.1, .5, k); load = k; }
      else { const k = ease.o((u - .45) / .55), kx = ease.o(cl((u - .45) / .3)), ky = ease.i(cl((u - .45) / .55)); pX = lerp(-.35, 1.05, kx); pY = lerp(1.35, -.95, ky); pR = lerp(.5, -1.1, k); load = 1 - cl((k - .45) * 3); } }
    if (T >= ES_IN - .12) { const k = ease.io(seg(T, ES_IN - .12, ES_IN + .05)); pX = lerp(-.15, 0, k); pY = lerp(.95, -1.5, k); pR = lerp(.1, 0, k); }
    b.mouth = T < 8.25 ? 'tightT' : T < 8.58 ? 'tongueP' : 'wheeP'; b.brow = T < 8.25 ? 'angry' : 'up'; b.lid = T < 8.25 ? .35 : .05; b.happy = T >= 8.25 && T < 8.58 ? 1 : 0;
    b.look = u != null && u > .45 ? [.8, -.6] : [-.3, .7]; b.rot = .08 * sin(T * 3) + (u != null ? .2 * sin(u * PI) : 0); b.wide = T >= 8.58 ? .5 : 0;
    const panDraw = (c2, rr) => { FUF.glove(c2, -.82 * rr, .2 * rr, (pX - .62) * rr, pY * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV }); FUF.glove(c2, .82 * rr, .2 * rr, (pX + .62) * rr, pY * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV });
      paella(c2, pX * rr, pY * rr, .62 * rr, pR, 1, T); };
    b.over.push(panDraw);
    c.save(); pitClip(c, x, y + .1 * r, rx, ry); FUF.ball(c, finish(b, 4.1)); c.restore(); pitShade(c, x, y + .1 * r, rx, ry, .45);
    pitFront(c, x, y + .1 * r, rx, ry, 5);
    const bx = x, by = b.y - r; ob(c, 'pan', bx + pX * r * cos(b.rot), by + pY * r, .55 * r);
  }

  // ---- New Zealand (С3c end): Spain pops out nose to nose with a chewing sheep; NZ (shearing it) blinks ----
  function drawNZ(c, cam, T) {
    const [hx, hy] = SX(cam, NZ_HOLE), [sx, sy] = SX(cam, SHEEP_P), [nx, ny] = SX(cam, NZ_P), r = ESN_R * cam.p, rn = NZB_R * cam.p, ss = SHEEP_S * cam.p, prx = 1.05 * r, pry = prx * .5;
    const surprise = T >= NOSE;
    // NZ ball behind the sheep, shearing (snip-snip) until the surprise, then frozen and blinking
    const nb = baseBall('NZ', nx, ny, rn, T, 2.9); nb.props = [bushHat(.04 * sin(T * 2))]; nb.inside = [fernCollar()]; nb.look = surprise ? [-.9, .3] : [-.3, .7];
    const snip = surprise ? .15 : .5 + .5 * sin(T * 22);
    nb.mouth = !surprise ? 'smileT' : T < 10.7 ? 'ohP' : 'flatP'; nb.brow = surprise ? 'up' : 'sly'; nb.wide = surprise ? 1 : 0; nb.lid = surprise ? 0 : .35;
    if (surprise && ((T - NOSE) % .32) < .06) nb.lid = 1, nb.wide = 0;   // blink-blink-blink
    nb.over = [(c2, rr) => { const hx2 = -1.05 * rr, hy2 = .95 * rr; FUF.glove(c2, -.82 * rr, .2 * rr, hx2, hy2, .32 * rr, PI * .9, 'fist', { sleeve: GLV }); shears(c2, hx2 - .45 * rr, hy2 + .15 * rr, .62 * rr, PI * .8, snip); }];
    nb.under = [handAt(1, 1.0, .5, .3, 'open')]; nb.rot = surprise ? 0 : .05 * sin(T * 11); if (surprise) nb.jit = jit(T, 1.2);
    FUF.ball(c, finish(nb, 5.5));
    ob(c, 'shears', nx - 1.6 * rn, ny - rn + .7 * rn, .4 * rn);
    // sheep: chewing, then stops chewing and stares (eyes wide), the grass droops
    sheep(c, sx, sy, ss, T, { chew: !surprise, wide: surprise ? 1 : 0, blink: surprise ? ((T - NOSE) % .45) < .07 : blink(T, 7.7), shorn: lerp(.5, 1, seg(T, 9.95, NOSE)), droop: surprise ? .35 : 0, lookX: surprise ? -1 : 0, headA: surprise ? -.08 : .05 * sin(T * 2) });
    ob(c, 'sheep', sx - .3 * ss, sy - .8 * ss, .9 * ss);
    // the hole + Spain popping out (with the pan up high)
    pitBack(c, hx, hy, prx * cl(seg(T, ES_POP - .01, ES_POP + .08)), pry * cl(seg(T, ES_POP - .01, ES_POP + .08)), T, 6);
    const pu = seg(T, ES_POP, ES_LAND), out = ease.o(pu), b = baseBall('ES', hx + .1 * r * out, hy + lerp(2.2, .55, out) * r, r, T, 1.7);
    b.props = [montera(.04 * sin(T * 2.6))]; b.over = [neckerchief('#C8102E')]; b.look = [1, 0];
    b.mouth = T < NOSE ? 'wheeP' : T < 10.68 ? 'gaspP' : 'hmP'; b.brow = 'up'; b.wide = T >= NOSE && T < 10.68 ? 1 : 0; b.lid = T >= 10.68 ? .3 : 0; b.browK = 1.3;
    if (T >= NOSE) { const pr = pulse(T - NOSE, .04, .2); b.sx = 1 - .08 * pr; b.sy = 1 + .1 * pr; b.jit = jit(T, T < 10.68 ? 3 : 1); }
    if (T >= 10.68) { b.brow = 'worried'; b.look = [.9, .2]; }
    b.over.push((c2, rr) => { const py2 = T < NOSE ? -1.25 : -.95; FUF.glove(c2, -.82 * rr, .2 * rr, -.62 * rr, py2 * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV }); FUF.glove(c2, .82 * rr, .2 * rr, .62 * rr, py2 * rr, .3 * rr, -PI / 2, 'fist', { sleeve: GLV }); paella(c2, 0, py2 * rr, .6 * rr, -.15, 1, T); });
    c.save(); pitClip(c, hx, hy, prx, pry); FUF.ball(c, finish(b, 4.1)); c.restore(); pitShade(c, hx, hy, prx, pry, .45);
    pitFront(c, hx, hy, prx * cl(seg(T, ES_POP - .01, ES_POP + .08)), pry * cl(seg(T, ES_POP - .01, ES_POP + .08)), 6);
  }

  // ---- the Indian Ocean (С4, fix2): the whirlpool screws the USA up, plop, the excavator sinks, «where's China?» ----
  const water = (c, x, y, w, T, a = 1) => { c.save(); c.strokeStyle = `rgba(235,252,255,${.85 * a})`; c.lineWidth = Math.max(3, w * .05); c.beginPath(); c.ellipse(x, y, w, w * .26, 0, 0, TAU); c.stroke();
    c.strokeStyle = `rgba(200,240,255,${.45 * a})`; for (let i = 0; i < 2; i++) { const u = ((T * .7 + i * .5) % 1), ww = w * (1.15 + .9 * u); c.globalAlpha = (1 - u) * a; c.beginPath(); c.ellipse(x, y, ww, ww * .26, 0, 0, TAU); c.stroke(); } c.restore(); };
  function sub(c, x, y, rr, wl, col = 'rgba(16,96,190,.72)') {   // water over the part of a round thing below the water line wl
    c.save(); c.beginPath(); c.arc(x, y, rr, 0, TAU); c.clip(); const g = c.createLinearGradient(0, wl, 0, y + rr); g.addColorStop(0, col); g.addColorStop(1, 'rgba(8,50,120,.92)'); c.fillStyle = g; c.fillRect(x - rr, wl, 2 * rr, y + rr - wl + 2); c.restore(); }
  function drawSea(c, cam, T) {
    const [x, y] = SX(cam, US_SEA), r = USS_R * cam.p, wy = y + .45 * r, [exw, eyw] = SX(cam, [US_SEA[0] + 1.3 * USS_R, US_SEA[1] - .7 * USS_R]);
    // the whirlpool: turns from the cut until the plop, then dies out in .35 s
    const wa = T < PLOP ? 1 : 1 - ease.io(seg(T, PLOP, PLOP + .35));
    whirl(c, x, wy, 3.0 * r, T, wa);
    if (wa > .5) ob(c, 'whirl', x, wy, 1.4 * r);
    // bubbles boiling up in the eye (something is down there) until the USA comes out
    if (T < SCREW[0] + .25) { c.save(); for (let i = 0; i < 9; i++) { const u = (T * 1.5 + i / 9) % 1, bx = x + (hash(i * 2.1) - .5) * .7 * r, by = wy + (hash(i * 4.3) - .5) * .3 * r - u * .25 * r;
      c.globalAlpha = (1 - u) * cl((SCREW[0] + .25 - T) * 4); c.fillStyle = 'rgba(225,248,255,.85)'; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, (.05 + .07 * u) * r, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
    // the excavator: thrown out of the eye after the USA (tumbling), splashes in on the right, sinks (≥ 0.8 s)
    if (T >= EX_FLY[0] && T < EX_SINK[1]) { const s = .55 * r, arm = { w: [-2.6, -2.2], a3: 1.0 };
      if (T < EX_SPLASH) { const u = seg(T, EX_FLY[0], EX_FLY[1]), ex = lerp(x + 1.5 * r, exw, ease.io(u)), ey = lerp(wy, eyw, u) - sin(u * PI) * 1.7 * r;
        c.save(); c.globalAlpha = cl(u / .12); excavator(c, ex, ey, s, T, arm, { rot: TAU * ease.o(u) - .35 * u, noShadow: true, noSmoke: true, noSticks: true }); c.restore();
        bxl(c, 'excavator_sea', ex - 2.2 * s, ey - 3.2 * s, ex + 2.4 * s, ey); }
      else { const sinkU = seg(T, EX_SPLASH, EX_SINK[1]), ex = exw, ey = eyw + ease.i(sinkU) * 1.6 * s, wl = eyw - .1 * s, o = { rot: -.35 - .25 * sinkU, noShadow: true, noSmoke: true, noSticks: true };
        c.save(); c.beginPath(); c.rect(0, 0, 1080, wl); c.clip(); excavator(c, ex, ey, s, T, arm, Object.assign({ flag: sinkU < .7 }, o)); c.restore();
        c.save(); c.globalAlpha = .45; c.beginPath(); c.rect(0, wl, 1080, 1920); c.clip(); excavator(c, ex, ey, s, T, arm, Object.assign({ flag: false }, o)); c.restore();
        water(c, ex, wl, 2.0 * s, T); bxl(c, 'excavator_sea', ex - 2.2 * s, ey - 3.2 * s, ex + 2.4 * s, ey);
        c.save(); for (let i = 0; i < 7; i++) { const u = ((T * 1.3 + i / 7) % 1), bx = exw + (hash(i * 3.1) - .5) * 1.8 * s, by = eyw - u * .4 * s; c.globalAlpha = (1 - u) * cl(2 - sinkU * 1.5); c.fillStyle = 'rgba(230,250,255,.8)'; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, (.06 + .06 * hash(i)) * s, 0, TAU); c.fill(); c.stroke(); } c.restore();
        if (T < EX_SPLASH + .3) { const u = seg(T, EX_SPLASH, EX_SPLASH + .3); c.save(); c.globalAlpha = 1 - u; c.fillStyle = 'rgba(235,252,255,.9)'; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = 3;
          for (let i = 0; i < 7; i++) { const a = PI + i / 6 * PI, h = (.7 + .5 * hash(i + 9)) * s * 1.6 * ease.o(u); c.beginPath(); c.moveTo(ex + cos(a) * 1.4 * s - .1 * s, wl); c.quadraticCurveTo(ex + cos(a) * 1.9 * s, wl - h, ex + cos(a) * 2.0 * s + .1 * s, wl); c.closePath(); c.fill(); c.stroke(); } c.restore(); } } }
    // the USA: screwed up out of the eye (spinning around itself, scared, ≥ 0.7 s, no freeze), plops in on the strong beat, bobs, lost
    if (T < SCREW[0]) { US1 = null; return; }
    const before = T < PLOP, u = seg(T, SCREW[0], SCREW[1]), sm = u * u * (3 - 2 * u), fu = ease.i(seg(T, SCREW[1], PLOP));
    const hgt = before ? (T < SCREW[1] ? lerp(-2.0, 2.5, sm) : lerp(2.5, 0, fu)) * r : 0;
    const spin = before ? (T < SCREW[1] ? 4 * PI * ease.o(u) : .22 * sin(fu * PI)) : 0;
    const bob = before ? 0 : .07 * r * sin(T * 4.2), k = .45 + (before ? 0 : .12 * pulse(T - PLOP, .05, .2));
    const b = baseBall('US', x, y + k * r + bob, r, T, .3); b.air = hgt; b.props = [hardHat(.08 * sin(T * 2.6) + (before ? -.25 * sin(sm * PI) : 0))]; b.inside = [vest()];
    const cy = b.y - hgt - r;   // the ball's centre
    if (before) { const fl = sin(T * 22); b.mouth = 'gaspP'; b.wide = 1; b.lid = 0; b.brow = 'up'; b.browK = 1.4; b.fear = .8; b.look = [.2 * sin(T * 9), -.6]; b.jit = jit(T, 2);
      b.sy = T < SCREW[1] ? 1 + .14 * sin(sm * PI) : 1.08; b.sx = 2 - b.sy; b.under = [handAt(-1, -1.2, -.85 + .18 * fl, -PI * .7, 'open'), handAt(1, 1.2, -.85 - .18 * fl, -PI * .3, 'open')]; }
    else if (T < WHERE[0]) { b.mouth = 'puffP'; b.mouthK = 1.3; b.wide = .5; b.lid = .1; b.brow = 'worried'; b.look = [-.3, .3]; b.jit = jit(T, 2);
      b.under = [handAt(-1, -1.15, .1 + .15 * sin(T * 12), PI * 1.1, 'open'), handAt(1, 1.15, .1 - .15 * sin(T * 12), -.1, 'open')];
      if (T > PLOP + .08) b.over = [(c2, rr) => { c2.save(); c2.fillStyle = '#9FE3FF'; c2.strokeStyle = INK; c2.lineWidth = .02 * rr; for (let i = 0; i < 4; i++) { const v = ((T - PLOP - .08) * 3 + i * .25) % 1; c2.globalAlpha = 1 - v; c2.beginPath(); c2.arc(-.15 * rr - v * .6 * rr, .4 * rr - sin(v * PI) * .3 * rr, .04 * rr, 0, TAU); c2.fill(); c2.stroke(); } c2.restore(); }]; }
    else { b.mouth = T < 16.2 ? 'hmP' : 'wavyP'; b.lid = .1; b.brow = 'worried'; b.browK = 1.3; b.look = [0, 0]; b.rot = .1 * sin(T * 1.8);
      b.under = [handAt(-1, -1.05, .2, PI, 'open'), (c2, rr) => FUF.glove(c2, .82 * rr, .2 * rr, .78 * rr, -.75 * rr, .32 * rr, -PI * .55, 'open', { sleeve: GLV })]; }   // scratching the hard hat
    // the twisting water spout under the ball while it screws up + swirl streaks around it
    if (before && T < SCREW[1] + .12) { const bot = cy + r, a = cl((SCREW[1] + .12 - T) / .25);
      if (bot < wy) { c.save(); c.globalAlpha = .85 * a; const g = c.createLinearGradient(0, bot, 0, wy); g.addColorStop(0, 'rgba(210,245,255,.95)'); g.addColorStop(1, 'rgba(40,140,215,.9)'); c.fillStyle = g; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(x - .55 * r, wy); c.quadraticCurveTo(x - .2 * r, (bot + wy) / 2, x - .32 * r, bot); c.lineTo(x + .32 * r, bot); c.quadraticCurveTo(x + .2 * r, (bot + wy) / 2, x + .55 * r, wy); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; for (let i = 0; i < 5; i++) { const v = ((T * 3 + i / 5) % 1), yy = lerp(wy, bot, v), w = lerp(.5, .3, v) * r; c.beginPath(); c.ellipse(x, yy, w, .1 * r, 0, -.2 + T * 9 % TAU, 2.2 + T * 9 % TAU); c.stroke(); } c.restore(); }
      c.save(); c.globalAlpha = .75 * a * cl(sm * 4); c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const t0 = spin * 1.1 + i * TAU / 3; c.lineWidth = 9 - 2 * i; c.beginPath(); c.ellipse(x, cy, 1.45 * r, .55 * r, 0, t0, t0 + 1.4); c.stroke(); } c.restore(); }
    // the ball (spinning around its own centre) with the water over its lower part while it is in the water
    c.save(); c.translate(x, cy); c.rotate(spin); c.translate(-x, -cy); FUF.ball(c, finish(b, 1.3)); c.restore();
    if (cy + r > wy) sub(c, x, cy, r * 1.04, wy - (before ? 0 : .02 * r * sin(T * 4)));
    if (!before) { c.save(); c.strokeStyle = 'rgba(235,252,255,.8)'; c.lineWidth = Math.max(3, r * .05); c.beginPath(); c.ellipse(x, wy, 1.1 * r, .29 * r, 0, 0, TAU); c.stroke(); c.restore(); }
    US1 = { x, y: cy - r, r };
    // the plop: a sharp crown + drops, then rings that calm down by ~PLOP + .5 (the water goes flat)
    if (T >= PLOP && T < PLOP + .4) { const v = seg(T, PLOP, PLOP + .4); c.save(); c.globalAlpha = 1 - v; c.fillStyle = 'rgba(235,252,255,.92)'; c.strokeStyle = 'rgba(10,60,120,.8)'; c.lineWidth = 4;
      for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, h = (1.0 + .6 * hash(i)) * r * ease.o(v); if (abs(cos(a)) < .6) continue; c.beginPath(); c.moveTo(x + cos(a) * .9 * r - .1 * r, wy); c.quadraticCurveTo(x + cos(a) * 1.2 * r, wy - h, x + cos(a) * 1.3 * r + .1 * r, wy); c.closePath(); c.fill(); c.stroke(); }
      for (let i = 0; i < 14; i++) { const a = -PI * (.1 + .8 * hash(i * 2.9)), sp = (1.6 + 1.4 * hash(i * 6.1)) * r, dx = cos(a) * sp * v * 1.3, dy = sin(a) * sp * v + 4.5 * r * v * v; c.beginPath(); c.arc(x + dx, wy - .2 * r + dy, (.06 + .05 * hash(i)) * r, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
    for (let j = 0; j < 3; j++) { const v = seg(T, PLOP + j * .07, PLOP + .38 + j * .07); if (v <= 0 || v >= 1) continue; const rr = r * (1.15 + 2.1 * ease.o(v));
      c.save(); c.strokeStyle = `rgba(235,252,255,${.85 * (1 - v)})`; c.lineWidth = Math.max(3, r * .05 * (1 - v * .6)); c.beginPath(); c.ellipse(x, wy, rr, rr * .29, 0, 0, TAU); c.stroke(); c.restore(); }
  }

  // ---------- the flight through the Earth (cross-section; the ball stays in the middle, the layers rush up) ----------
  const LAY = [[1.0, '#7A4A28', '#9A6236'], [.94, '#B5502A', '#D86A35'], [.74, '#922A1E', '#B8402A'], [.55, '#F09A1E', '#FFC23A'], [.2, '#FFF2B0', '#FFFFFF']];
  const ROCKS = Array.from({ length: 70 }, (_, i) => [hash(i * 3.7) * 2 - 1, (hash(i * 5.3) - .5) * 2, .01 + .02 * hash(i * 7.1), hash(i * 1.9)]);
  function section(c, T, ks, t0, t1, z0, z1, who) {
    const u = seg(T, t0, t1), e = who === 'US' ? u + .07 * sin(u * TAU) : .55 * u + .45 * ease.io(u), z = lerp(z0, z1, e), K = 2300, X0 = 540, Yc = 960 + z * K;
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.fillStyle = '#06081A'; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * hash(i * 2.2)})`; c.fillRect(hash(i * 3.1) * 1080, hash(i * 7.9) * 1920, 3, 3); }
    // layers: concentric discs around the Earth's centre
    for (const [R, col, colL] of LAY) { const g = c.createRadialGradient(X0, Yc, R * K * .5, X0, Yc, R * K); g.addColorStop(0, colL); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(X0, Yc, R * K, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,6,4,.75)'; c.lineWidth = 7; c.stroke(); }
    const cg = c.createRadialGradient(X0, Yc, 0, X0, Yc, .62 * K); cg.addColorStop(0, 'rgba(255,255,230,.9)'); cg.addColorStop(.35, 'rgba(255,220,120,.45)'); cg.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = cg; c.beginPath(); c.arc(X0, Yc, .62 * K, 0, TAU); c.fill();
    // mantle swirls + crust strata
    c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const R = lerp(.6, .92, hash(i * 2.3)), a0 = hash(i * 4.1) * TAU + T * (.3 + .3 * hash(i)) * (i % 2 ? 1 : -1); c.strokeStyle = `rgba(255,190,110,${.25 + .2 * hash(i)})`; c.lineWidth = 8 + 8 * hash(i * 9); c.beginPath(); c.arc(X0, Yc, R * K, a0, a0 + .25 + .2 * hash(i * 3)); c.stroke(); }
    for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(60,30,12,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(X0, Yc, (.955 + i * .009) * K, 0, TAU); c.stroke(); }
    // surface: grass line on the far ends of the diameter
    c.strokeStyle = '#4FB548'; c.lineWidth = 16; c.beginPath(); c.arc(X0, Yc, K * 1.0 + 4, 0, TAU); c.stroke();
    // the tunnel: a dark shaft with jagged walls, light streaks rushing up
    const W2 = 170; c.save(); c.beginPath(); c.moveTo(X0 - W2, -10); for (let yy = -10; yy <= 1930; yy += 40) c.lineTo(X0 - W2 - 14 * hash(Math.floor((yy + z * K) / 40) * 1.3), yy); c.lineTo(X0 + W2, 1930);
    for (let yy = 1930; yy >= -10; yy -= 40) c.lineTo(X0 + W2 + 14 * hash(Math.floor((yy + z * K) / 40) * 2.9), yy); c.closePath();
    const tg = c.createLinearGradient(X0 - W2, 0, X0 + W2, 0); tg.addColorStop(0, 'rgba(25,10,4,.92)'); tg.addColorStop(.5, 'rgba(50,20,8,.82)'); tg.addColorStop(1, 'rgba(25,10,4,.92)'); c.fillStyle = tg; c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.clip();
    const heat = cl(1 - abs(z) / .45); if (heat > 0) { c.fillStyle = `rgba(255,170,60,${.35 * heat})`; c.fillRect(0, 0, 1080, 1920); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const yy = ((hash(i * 4.4) * 2400 + (T * 2600)) % 2400) - 240, xx = X0 + (hash(i * 6.6) - .5) * 260; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 130 + 80 * hash(i)); c.stroke(); }
    for (const [rx, ry, rs, rk] of ROCKS) { const yy = 960 + (z - ry) * K, xx = X0 + rx * 140, s = rs * K; if (yy < -60 || yy > 1980) continue; c.fillStyle = CLOD[Math.floor(rk * 4)]; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(xx, yy, s * .5, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
    // labels on the cut face (fade before the edges)
    c.save(); c.font = '900 28px "Arial Black"'; c.textAlign = 'left'; c.textBaseline = 'middle';   // draft fix (p.7): 38 → 28 px, the plate ends ≤ ~320 px, left of the ball
    for (const [Y, s] of [[.97, 'CRUST'], [.83, 'MANTLE'], [.38, 'OUTER CORE'], [0, 'CORE'], [-.38, 'OUTER CORE'], [-.83, 'MANTLE'], [-.97, 'CRUST']]) {
      const ly = Yc - Y * K, a = cl((ly - 160) / 90) * cl((1420 - ly) / 90); if (a < .06) continue; const w = c.measureText(s).width + 36;
      c.globalAlpha = a; c.fillStyle = 'rgba(12,10,24,.78)'; c.beginPath(); c.roundRect(58, ly - 26, w, 52, 26); c.fill(); c.fillStyle = Y === 0 ? '#FFE45C' : '#FFFFFF'; c.fillText(s, 76, ly + 2); tx(c, s, 58, ly - 26, 58 + w, ly + 26); }
    c.restore();
    // who falls: China (spinning, then flipping at the core) / the USA with the excavator tumbling above
    const spin = (who === 'US' ? 1.6 : 3) * T, flip = PI * ease.io(cl((-z + .15) / .3)), cx = X0 + 20 * sin(T * 5), cy = 980 + 25 * sin(T * 3.7);
    if (who === 'US') { c.save(); c.translate(cx + 60, cy - 330); c.rotate(T * 2.2); excavator(c, 0, 1.0 * 95, 95, T, { w: [-2.4, -2.6], a3: 1 }, { noShadow: true, noSmoke: true, noSticks: true }); c.restore(); }
    const r = who === 'US' ? 175 : 165, b = baseBall(who, cx, cy + r, r, T, .5); b.rot = (who === 'US' ? .3 * sin(T * 3) : spin) + flip; b.shadow = 0;
    if (who === 'CN') { b.props = [FUA.douli(T, 1)]; const hot = abs(z) < .22;
      b.mouth = hot ? 'ohP' : z > 0 ? 'smugP' : 'wavyP'; b.wide = hot ? 1 : z < 0 ? .6 : 0; b.brow = hot ? 'up' : z > 0 ? 'sly' : 'worried'; b.lid = hot ? 0 : .2; b.over = [sweat(z < .25 ? (T * 2) % 1 : 0, 1)];
      b.under = [handAt(-1, -1.15, -.6, -PI * .7, 'open'), handAt(1, 1.15, -.6, -PI * .3, 'open')]; b.rot = (z > .3 ? spin * .4 : 0) + flip; }
    else { b.props = [hardHat(.1 * sin(T * 4))]; b.inside = [vest()]; const hot = abs(z) < .2;
      b.mouth = hot ? 'gaspP' : z > 0 ? 'wavyP' : 'smugP'; b.wide = hot ? 1 : z > 0 ? .5 : 0; b.brow = hot ? 'up' : z > 0 ? 'worried' : 'sly'; b.lid = hot ? 0 : z < 0 ? .35 : .1; b.over = [sweat(hot ? (T * 2) % 1 : 0, -1)]; b.fear = z > 0 && !hot ? .3 : 0;
      b.under = [handAt(-1, -1.15, -.7, -PI * .7, 'open'), z < -.2 ? (c2, rr) => FUF.glove(c2, .82 * rr, .2 * rr, .95 * rr, -1.0 * rr, .34 * rr, -PI / 2, 'fist', { sleeve: GLV }) : handAt(1, 1.15, -.7, -PI * .3, 'open')]; b.rot = .25 * sin(T * 3) + flip; }
    if (who === 'CN') { c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(cx - 120 + i * 60, cy - r - 40 - 60 * hash(i)); c.lineTo(cx - 120 + i * 60, cy - r - 220 - 60 * hash(i)); c.stroke(); } c.restore(); }
    FUF.ball(c, finish(b, 3.1));
    US1 = { x: cx, y: cy, r };
    // fade in from the hole's darkness
    const fi = 1 - cl((T - t0) / .14); if (fi > 0) { c.fillStyle = `rgba(0,0,0,${fi})`; c.fillRect(0, 0, 1080, 1920); }
  }

  // ---------- the cut globe (С3c): side view, the tunnel cut from Spain (top) to New Zealand (bottom) ----------
  const G0 = { lat: -46.6, lon: -8.4 }, sf0 = Math.sin(G0.lat * D2R), cf0 = Math.cos(G0.lat * D2R);
  const ortho = (lon, lat) => { const f = lat * D2R, l = (lon - G0.lon) * D2R, x = Math.cos(f) * Math.sin(l), y = cf0 * Math.sin(f) - sf0 * Math.cos(f) * Math.cos(l), z = sf0 * Math.sin(f) + cf0 * Math.cos(f) * Math.cos(l); return [x, -y, z]; };
  const GPATH = [];
  for (const o of CTRY) { const P = new Path2D(); let any = false;
    for (const ring of o.ring) { let vis = 0; const pts = ring.map(([lo, la]) => { const [x, y, z] = ortho(lo, la); if (z > 0) vis++; if (z <= 0) { const h = Math.hypot(x, y) || 1; return [x / h, y / h]; } return [x, y]; });
      if (!vis) continue; any = true; pts.forEach(([x, y], i) => i ? P.lineTo(x, y) : P.moveTo(x, y)); P.closePath(); }
    if (any) GPATH.push({ P, col: o.foc === 'ES' ? '#D8262E' : o.foc === 'NZ' ? '#1F3E9C' : o.col, foc: o.foc }); }
  const WORLDCAM = { cx: 10, cy: -8, p: 1080 / 300, ox: 540, oy: 960 };
  const ESPAN_DY = 6;
  function globe(c, T, ks) {
    drawMap(c, WORLDCAM, T, ks, { noDeco: true, noClouds: true });
    c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = 'rgba(4,10,32,.72)'; c.fillRect(0, 0, 1080, 1920);
    const GX = 540, GY = 980, GR = 400;
    const zin = 1 + 1.4 * (1 - ease.o(seg(T, GLB[0], GLB[0] + .2))), zout = ease.i(seg(T, 9.78, GLB[1])), sc = zin * (1 + 2.2 * zout), ay = lerp(0, GR * .95, zout);
    c.save(); c.translate(GX, GY); c.scale(sc, sc); c.translate(0, -ay);
    // atmosphere glow
    const ag = c.createRadialGradient(0, 0, GR * .95, 0, 0, GR * 1.18); ag.addColorStop(0, 'rgba(120,200,255,.55)'); ag.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = ag; c.beginPath(); c.arc(0, 0, GR * 1.18, 0, TAU); c.fill();
    // left half: the globe surface
    c.save(); c.beginPath(); c.rect(-GR - 10, -GR - 10, GR + 10, 2 * GR + 20); c.clip(); c.beginPath(); c.arc(0, 0, GR, 0, TAU); c.clip();
    const sg = c.createRadialGradient(-GR * .4, -GR * .4, GR * .1, 0, 0, GR); sg.addColorStop(0, '#3FA0F0'); sg.addColorStop(1, '#0B3F8F'); c.fillStyle = sg; c.fillRect(-GR, -GR, 2 * GR, 2 * GR);
    c.save(); c.scale(GR, GR); c.lineJoin = 'round'; for (const g of GPATH) { c.fillStyle = g.col; c.fill(g.P); c.strokeStyle = 'rgba(16,36,58,.8)'; c.lineWidth = 1.6 / GR; c.stroke(g.P); } c.restore();
    const shd = c.createRadialGradient(-GR * .35, -GR * .35, GR * .2, 0, 0, GR * 1.02); shd.addColorStop(0, 'rgba(255,255,255,.18)'); shd.addColorStop(.7, 'rgba(0,0,0,0)'); shd.addColorStop(1, 'rgba(0,10,40,.5)'); c.fillStyle = shd; c.fillRect(-GR, -GR, 2 * GR, 2 * GR);
    c.restore();
    // right half: the cut face with the layers
    c.save(); c.beginPath(); c.rect(0, -GR - 10, GR + 10, 2 * GR + 20); c.clip();
    for (const [R, col, colL] of LAY) { const g = c.createRadialGradient(0, 0, R * GR * .4, 0, 0, R * GR); g.addColorStop(0, colL); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * GR, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,6,4,.7)'; c.lineWidth = 4; c.stroke(); }
    const cg = c.createRadialGradient(0, 0, 0, 0, 0, GR * .6); cg.addColorStop(0, `rgba(255,255,220,${.8 + .15 * sin(T * 9)})`); cg.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = cg; c.beginPath(); c.arc(0, 0, GR * .6, 0, TAU); c.fill();
    c.strokeStyle = '#4FB548'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, GR, -PI / 2, PI / 2); c.stroke();
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, GR, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, -GR); c.lineTo(0, GR); c.lineWidth = 5; c.stroke();
    // the tunnel cutting down from the top
    const tu = ease.io(seg(T, TUN[0], TUN[1])), ty = lerp(-GR, GR, tu);
    c.setLineDash([14, 14]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, ty); c.lineTo(0, GR); c.stroke(); c.setLineDash([]);
    if (tu > 0) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(0, -GR); c.lineTo(0, ty); c.stroke(); c.strokeStyle = '#2A1206'; c.lineWidth = 20; c.stroke(); c.strokeStyle = 'rgba(255,190,80,.8)'; c.lineWidth = 6; c.stroke();
      for (let i = 0; i < 10; i++) { const a = -PI / 2 + (hash(i + Math.floor(T * 20)) - .5) * 2.4 + PI, L = 18 + 30 * hash(i * 3 + Math.floor(T * 20)); c.strokeStyle = i % 2 ? '#FFE45C' : '#FF8A3D'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, ty); c.lineTo(sin(a) * L, ty - cos(a) * L); c.stroke(); } }
    // tiny Spain at the digging tip (before: standing on top) ; tiny NZ + sheep at the bottom, upside down
    const es = baseBall('ES', 0, tu > 0 ? ty + 20 : -GR, 34, T, 1.7); es.props = [montera(0)]; es.mouth = 'smugP'; es.rot = tu > 0 && tu < 1 ? PI : 0; es.look = [0, .5]; es.shadow = 0;
    if (tu < 1) { if (tu > 0) { c.save(); c.translate(0, ty); c.rotate(PI); c.translate(0, -ty); }
      FUF.ball(c, finish(es, 4.1)); if (tu <= 0) paella(c, 38, -GR - 30, 22, .4, 1, T); if (tu > 0) c.restore();
      if (tu > 0) paella(c, 0, ESPAN_DY + ty, 22, .25 * sin(T * 9), 1, T); }   // fix1: the pan digs BELOW the ball (towards the core), the mouth stays open
    c.save(); c.translate(0, GR); c.rotate(PI); const nz = baseBall('NZ', 30, 0, 34, T, 2.9); nz.props = [bushHat(0)]; nz.mouth = 'smileT'; nz.shadow = 0; nz.look = [-.5, 0]; FUF.ball(c, finish(nz, 5.5)); sheep(c, -42, 0, 30, T, { chew: true, shorn: .5 }); c.restore();
    bxl(c, 'tunnel', -40, -GR, 40, ty);
    c.restore();
    // labels (screen): SPAIN top-left, NEW ZEALAND bottom-left, with leader lines
    const la = cl(1 - zout * 3) * cl(seg(T, GLB[0] + .1, GLB[0] + .25));
    if (la > .05) { c.save(); c.globalAlpha = la; c.font = '900 46px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const [s, lx, ly, pxp, pyp, col] of [['SPAIN', 300, 520, GX - 8, GY - GR, '#FFD23A'], ['NEW ZEALAND', 268, 1452, GX - 60, GY + GR - 10, '#9FD3FF']]) {
        const w = c.measureText(s).width + 44; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(lx + w * .3, ly + (ly < 1000 ? 34 : -34)); c.lineTo(pxp, pyp); c.stroke();
        c.fillStyle = 'rgba(12,18,40,.88)'; c.beginPath(); c.roundRect(lx - w / 2, ly - 36, w, 72, 36); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.fillStyle = col; c.fillText(s, lx, ly + 2); tx(c, s, lx - w / 2, ly - 36, lx + w / 2, ly + 36); }
      c.restore(); }
  }

  // ---------- HUD: the hook caption, thought clouds, flashes ----------
  function outlined(c, s, x, y, size, fill = '#FFFFFF', w = .16) {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * w; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
    const m = c.measureText(s).width; tx(c, s, x - m / 2, y - size * .55, x + m / 2, y + size * .55); return m;
  }
  function caption(c, T) {
    const a = T < CAP_OUT ? 1 : T < CAP_OUT + .4 ? 1 - ease.io(seg(T, CAP_OUT, CAP_OUT + .4)) : T >= 16.72 ? ease.io(seg(T, 16.72, END)) : 0;
    if (a <= .01) return; c.save(); c.globalAlpha = a;
    // map v2 (owner 13.12): a softer, longer shade top → down (no plate) so the white «THE EARTH» reads on the snowy Canada
    const tg = c.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(6,16,45,.66)'); tg.addColorStop(.52, 'rgba(6,16,45,.44)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 620);
    const pop = 1 + .04 * pulse(T - DROP, .03, .2);
    c.font = '900 104px "Arial Black"'; const w1 = c.measureText('DIG THROUGH').width, sz = Math.min(108, 108 * 800 / w1) * pop;
    outlined(c, 'DIG THROUGH', 512, 162, sz, '#FFE45C', .17);
    c.font = `900 ${sz}px "Arial Black"`; const w2 = c.measureText('THE EARTH').width, x2 = 512 - 62;
    outlined(c, 'THE EARTH', x2, 162 + sz * 1.05, sz, '#FFFFFF', .17);
    // the hole icon (drawn: no emoji fonts in the cloud)
    const hx = x2 + w2 / 2 + 78, hy = 162 + sz * 1.05 + 8;
    c.fillStyle = '#8B5A2B'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse(hx, hy, 62, 30, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0E0704'; c.beginPath(); c.ellipse(hx, hy + 2, 44, 19, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,100,55,.8)'; c.beginPath(); c.ellipse(hx, hy - 6, 40, 9, 0, PI, TAU); c.fill();
    c.restore();
  }
  function hud(c, T, ks) {
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // С1: the dream — a thought cloud with China's flag over the USA's head
    const ca = cl(seg(T, CLOUD0, CLOUD0 + .2)) * (1 - seg(T, CLOUD1, CLOUD1 + .2));
    if (ca > .01 && US1 && T < 2.3) { const sc = ease.back(seg(T, CLOUD0, CLOUD0 + .25)), x = 760, y = 610;
      thought(c, x, y, 330, 250, US1.x + .35 * US1.r, US1.y - 1.05 * US1.r, ca, sc);
      c.save(); c.globalAlpha = ca; c.translate(x, y); c.scale(sc, sc); const fw = 190, fh = 127, N = 12;
      c.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N; c.lineTo(-fw / 2 + u * fw, -fh / 2 + sin(u * 5 - T * 8) * 6 * u); } for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(-fw / 2 + u * fw, fh / 2 + sin(u * 5 - T * 8) * 6 * u); } c.closePath();
      c.save(); c.clip(); FUA.FLAG.CN(c, -fw / 2, -fh / 2 - 6, fw, fh + 12, {}); c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
      c.restore(); ob(c, 'cloud_cn', x, y, 120); ovl(c, 'cloud_cn', x - 165 * sc, y - 125 * sc, x + 165 * sc, y + 125 * sc); }
    // С4c: «WHERE'S CHINA?»
    const wa = cl(seg(T, WHERE[0], WHERE[0] + .18)) * (1 - seg(T, WHERE[1], WHERE[2]));
    if (wa > .01 && US1) { const sc = ease.back(seg(T, WHERE[0], WHERE[0] + .25)), x = 540, y = Math.min(US1.y - US1.r * 2.0, 760);
      thought(c, x, y, 700, 230, US1.x + .3 * US1.r, US1.y - 1.15 * US1.r, wa, sc);
      c.save(); c.globalAlpha = wa; c.translate(x, y); c.scale(sc, sc); c.font = '900 70px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText("WHERE'S CHINA?", 0, 4);
      const m = c.measureText("WHERE'S CHINA?").width; c.restore(); c.save(); c.globalAlpha = wa; tx(c, "WHERE'S CHINA?", x - m / 2 * sc, y - 40 * sc, x + m / 2 * sc, y + 40 * sc); c.restore();
      ob(c, 'cloud_where', x, y, 200); ovl(c, 'cloud_where', x - 350 * sc, y - 115 * sc, x + 350 * sc, y + 115 * sc); }
    // С4 (fix 13.12): «INDIAN OCEAN» on the wide look — appears (pop) → reads → dissolves, ~1.0 s in all
    const oa = cl(seg(T, OCEAN_LBL[0], OCEAN_LBL[0] + .2)) * (1 - seg(T, OCEAN_LBL[1] - .35, OCEAN_LBL[1]));
    if (oa > .01) { const sc = lerp(.85, 1, ease.back(seg(T, OCEAN_LBL[0], OCEAN_LBL[0] + .3))) + .02 * (T - OCEAN_LBL[0]);
      c.save(); c.globalAlpha = oa; c.translate(575, 700); c.scale(sc, sc); c.font = '900 74px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.strokeStyle = INK; c.lineWidth = 74 * .17; c.strokeText('INDIAN OCEAN', 0, 0); c.fillStyle = '#BFEAFF'; c.fillText('INDIAN OCEAN', 0, 0); c.restore();
      c.save(); c.globalAlpha = oa; c.font = '900 74px "Arial Black"'; const m = c.measureText('INDIAN OCEAN').width * sc; tx(c, 'INDIAN OCEAN', 575 - m / 2, 700 - 41 * sc, 575 + m / 2, 700 + 41 * sc); c.restore(); }
    caption(c, T);
    // flashes on the exits from the Earth (cuts) + the zoom-in to the globe
    const fl = Math.max(pulse(T - AR_CUT, .01, .16), pulse(T - SEA, .01, .16), pulse(T - NZ_CUT, .01, .12) * .8, pulse(T - GLB[0], .01, .1) * .6);
    if (fl > .01) { c.fillStyle = `rgba(255,252,230,${.9 * fl})`; c.fillRect(0, 0, 1080, 1920); }
    // dives: the hole's darkness fills the screen
    const dk = Math.max(win(T, ZOOM1[0], SEC1[0]) ? ease.i(seg(T, ZOOM1[0] + .1, ZOOM1[1])) : 0, win(T, ZOOM2[0], SEC2[0]) ? ease.i(seg(T, ZOOM2[0] + .1, ZOOM2[1])) : 0, win(T, ES_IN, GLB[0]) ? ease.i(seg(T, ES_IN + .05, GLB[0])) * .6 : 0);
    if (dk > .01 && !(T >= SEC1[0] && T < SEC1[1]) && !(T >= SEC2[0] && T < SEC2[1])) { c.fillStyle = `rgba(0,0,0,${dk})`; c.fillRect(0, 0, 1080, 1920); }
    // whip pans: speed streaks
    for (const [a, b] of [WHIP1, WHIP2, WHIP3, WHIP4, [16.3, 16.95]]) { const u = seg(T, a, b); if (u <= 0 || u >= 1) continue; const k = sin(u * PI); c.save(); c.strokeStyle = `rgba(255,255,255,${.35 * k})`; c.lineCap = 'round';
      for (let i = 0; i < 14; i++) { const yy = hash(i * 3.3) * 1920, xx = ((hash(i * 7.1) * 1600 + u * 2400) % 1600) - 260; c.lineWidth = 6 + 10 * hash(i); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 260 * k, yy); c.stroke(); } c.restore(); }
  }

  // ---------- frame ----------
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6)); US1 = null;
    if (window.TL) TL.cam(1);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (win(T, SEC1[0], SEC1[1])) { section(c, T, ks, SEC1[0], SEC1[1], .9, -.92, 'CN'); hud(c, T, ks); return; }
    if (win(T, SEC2[0], SEC2[1])) { section(c, T, ks, SEC2[0], SEC2[1], .72, -.82, 'US'); hud(c, T, ks); return; }
    if (win(T, GLB[0], GLB[1])) { globe(c, T, ks); hud(c, T, ks); return; }
    const cam = camAt(T);
    drawMap(c, cam, T, ks);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (T < WHIP1[1]) drawUSC1(c, cam, T, false);
    if (T >= 16.3) drawUSC1(c, cam, T, true);
    if (win(T, WHIP1[0], SEC1[0])) drawCN(c, cam, T);
    if (win(T, AR_CUT, WHIP2[1])) drawAR(c, cam, T);
    if (win(T, WHIP2[0], WHIP3[1]) || win(T, WHIP4[0], SEC2[0])) drawUSPit(c, cam, T);
    if (win(T, WHIP3[0], GLB[0])) drawES(c, cam, T);
    if (win(T, NZ_CUT, WHIP4[1])) drawNZ(c, cam, T);
    if (T >= SEA) drawSea(c, cam, T);
    for (const q of PARTS) drawPart(c, cam, q, T);
    const vg = c.createRadialGradient(540, 980, 700, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,40,.35)'); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    hud(c, T, ks);
  }
  const SPEECH = [{ who: 'US', start: DROP - .05, end: DROP + .45 }, { who: 'US', start: 11.25, end: PUNCH + .45 }, { who: 'US', start: SCREW[0], end: PLOP + .05 }, { who: 'CN', start: 3.15, end: 3.62 }, { who: 'CN', start: CN_POP, end: CN_LAND },
    { who: 'ES', start: 8.55, end: GLB[0] }, { who: 'ES', start: ES_POP, end: 10.7 }];
  const tlMeta = () => ({ end: END, cuts: [AR_CUT, GLB[0], NZ_CUT, SEA], scenes: SB.slice(1, -1), firstEvent: B(0), title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: 2.0, name: 'us_excavator_digs' }, { start: CLOUD0, end: CLOUD1, name: 'dream_china' }, { start: 2.33, end: CN_IN, name: 'cn_shovels' }, { start: SEC1[0], end: SEC1[1], name: 'cn_through_earth' },
      { start: CN_POP, end: 5.95, name: 'cn_pops_out' }, { start: G_DROP, end: G_LAND + .2, name: 'mate_drop' }, { start: WHIP2[1], end: WHIP3[0], name: 'us_in_pit' }, { start: ES_S1 - .32, end: ES_IN, name: 'es_paella_dig' },
      { start: TUN[0], end: TUN[1], name: 'tunnel_es_nz' }, { start: ES_POP, end: WHIP4[0], name: 'es_meets_sheep' }, { start: WHIP4[0] + .05, end: ZOOM2[1], name: 'us_victory_punch' }, { start: ZOOM2[0], end: SEC2[1], name: 'us_through_earth' },
      { start: SEA, end: PLOP, name: 'whirlpool' }, { start: SCREW[0], end: PLOP, name: 'us_screwed_up' }, { start: EX_SPLASH, end: EX_SINK[1], name: 'excavator_sinks' }, { start: WHERE[0], end: WHERE[2], name: 'wheres_china' }],
    effects: [{ start: WHIP1[0], end: WHIP1[1], name: 'whip_cn' }, { start: ZOOM1[0], end: SEC1[0] + .15, name: 'dive_cn' }, { start: AR_CUT, end: AR_CUT + .2, name: 'flash_ar' }, { start: WHIP2[0], end: WHIP2[1], name: 'whip_us' },
      { start: WHIP3[0], end: WHIP3[1], name: 'whip_es' }, { start: ES_IN, end: GLB[0] + .25, name: 'cut_globe' }, { start: 9.78, end: NZ_CUT + .15, name: 'zoom_nz' }, { start: WHIP4[0], end: WHIP4[1], name: 'whip_us2' },
      { start: PUNCH, end: PUNCH + .3, name: 'punch' }, { start: ZOOM2[0], end: SEC2[0] + .15, name: 'dive_us' }, { start: SEA, end: SEA + .2, name: 'flash_sea' }, { start: PLOP, end: PLOP + .4, name: 'plop_splash' }, { start: RISE[0], end: END, name: 'loop_rise' }],
    mustSee: [{ id: 'US', from: .1, to: 1.95 }, { id: 'cloud_cn', from: .5, to: 1.9, maxOcc: null }, { id: 'excavator', from: 0, to: 1.95 }, { id: 'CN', from: 2.4, to: 3.3 }, { id: 'shovels', from: 2.4, to: 3.3 },
      { id: 'CN', from: SEC1[0] + .2, to: SEC1[1] - .05 }, { id: 'AR', from: AR_CUT + .05, to: WHIP2[0] }, { id: 'CN', from: CN_LAND, to: WHIP2[0] }, { id: 'gourd', from: AR_CUT + .05, to: G_LAND + .3 },
      { id: 'US', from: WHIP2[1] + .05, to: WHIP3[0] }, { id: 'ES', from: WHIP3[1] + .05, to: ES_IN }, { id: 'pan', from: WHIP3[1] + .05, to: ES_IN }, { id: 'tunnel', from: TUN[0] + .2, to: 9.75 },
      { id: 'ES', from: ES_LAND, to: WHIP4[0] }, { id: 'sheep', from: NZ_CUT + .05, to: WHIP4[0] }, { id: 'NZ', from: NZ_CUT + .05, to: WHIP4[0] }, { id: 'US', from: WHIP4[1] + .05, to: PUNCH + .1 },
      { id: 'US', from: SEC2[0] + .2, to: SEC2[1] - .05 }, { id: 'whirl', from: SEA + .1, to: SCREW[0] }, { id: 'US', from: SCREW[0] + .15, to: RISE[0] }, { id: 'excavator_sea', from: EX_FLY[0] + .1, to: EX_SINK[1] - .35 }, { id: 'cloud_where', from: WHERE[0] + .2, to: WHERE[1], maxOcc: null }] });
  return { draw, END, B, SB, tlMeta, camAt, mapv2Swapped: () => MAPV2.swapped.map(([id, a, b, d, m]) => [GEO.countries[id].n, a, b, d, m || '']) };
})();
