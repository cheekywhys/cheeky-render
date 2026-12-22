// d2/danube_scenes.js — danube_1 «Дунай: одна уточка, 10 стран» (short, 17.098 s = beat 37; text: «1 RIVER — 10 COUNTRIES», «N/10», «< 1 km»; no sounds).
// One map-B shot (top view) from frame 0 to the end — no cuts; scenes change by camera flights (stop-list p.3 «scenes» = STORYBOARD_danube_1.md).
// A duckling swims down the Danube from the source (Donaueschingen) to the Black Sea; the 10 Danube countries stand on their land the whole video,
// each greets it its own way; the counter clicks at every country; the turn — Moldova's < 1 km of Danube shore: she is too late to wave.
// Map B: d2/map_style.js + d2/data/country_colors.js (MAPSTYLE.mapColors with the heroes); the 10 hero countries = clean flags (after d2/border_scenes.js).
// Faces: d2/face_sprites.js (FSPR, faces_lib). Outfits: d2/outfits.js OUTFIT.kit (the shared library). Duck, rope, paprika, splash: d2/props_code.js.
// Flags HU RS BG MD: tools/arena/lib/set8.js; HR AT: set5. River: d2/data/relief/rivers.js «Donau→Danube» (Natural Earth 50m) + the delta arms by hand.
// TIMING: tools/beat_grid.py on the track file (music_lib\записи\one_more_game_beats.json): beat n = 0.4621·n (track 0:22.285 = 0.00).
window.DNB = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180, abs = Math.abs, exp = Math.exp;
  // ---------------------------------------------------------------- timing (beats)
  const BT = 0.4621, B = n => +(n * BT).toFixed(3), END = B(37);
  const SB = [0, B(3), B(7), B(13), B(19), B(25), B(31), END];                     // S1 · S2A · S2B · S3 · S4 · S5 · S6
  const KICK = B(2), PULL = [KICK, KICK + .25], FLY2 = [B(3), B(3) + .25], AT_IN = B(4), FLY_SK = [B(7), B(7) + .25], SK_WAVE = [B(7) + .25, B(9) + .2],
    FLY_HU = [B(9), B(9) + .25], HU_SAL = [B(9) + .25, B(13)], FLY3 = [B(13), B(13) + .231], PULL3 = [B(13) + .231, B(17)], SPIN3 = [B(17), B(19)],
    FLY4 = [B(19), B(19) + .3], CROUCH = [B(19) + .3, B(21)], JUMP = B(21), SLIP = B(22), BONK = B(23), FALL = [B(23), B(24)], HOLD = [B(24), B(25)],
    SLOW = [B(25), B(26)], PASS = B(26), MD_LATE = B(27), MD_WAVE = [B(28), B(31)], FLY6 = [B(31), B(31) + .3], UA_10 = B(32), SPLASH = B(34), BACK = [B(36), END];
  const COUNT_AT = [[0, 1], [AT_IN, 2], [B(7), 3], [B(9), 4], [B(13), 5], [B(14), 6], [B(19), 7], [B(20), 8], [PASS, 9], [UA_10, 10]];
  const ORDER = ['DE', 'AT', 'SK', 'HU', 'HR', 'RS', 'RO', 'BG', 'MD', 'UA'];

  // ---------------------------------------------------------------- projection, camera (after border_scenes.js)
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * cl(lat, -89, 89) * D));
  const W = (lon, lat) => [lon * D, -MY(lat)];
  const OY = 1090;                                                          // the view centre sits at screen (540, OY) (title + counter on top)
  const view = (lon, lat, w) => ({ cx: lon * D, cy: -MY(lat), p: 1080 / (w * D) });
  const mixV = (A, Bv, e) => ({ cx: lerp(A.cx, Bv.cx, e), cy: lerp(A.cy, Bv.cy, e), p: Math.exp(lerp(Math.log(A.p), Math.log(Bv.p), e)) });
  const flyV = (A, Bv, u, pMin) => { const m = mixV(A, Bv, ease.io(u)); if (pMin) { const d = Math.max(0, Math.log(Math.min(A.p, Bv.p) / pMin)); m.p = Math.exp(Math.log(m.p) - d * sin(PI * u)); } return m; };
  const SX = (cam, q) => [cam.ox + (q[0] - cam.cx) * cam.p, cam.oy + (q[1] - cam.cy) * cam.p];
  const setW = (c, cam, ks) => c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p));
  const V1a = view(10.6, 47.55, 10), V1b = view(10.65, 47.5, 9.6);   // DE + the duck at y ≈ 1150–1290 (centre between the counter and the bottom)
  const VW = view(19.2, 46.7, 25), VWb = view(19.2, 46.7, 24.2);
  const ZC = 1.2, vz = (lon, lat, w) => view(lon, lat, w / ZC);   // draft 2 (owner 21.12): scene cameras closer — balls 30 % / 22 % of the width
  const V2A = T => vz(lerp(16.5, 16.75, seg(T, FLY2[1], B(7))), 49.25, lerp(6.2, 5.9, seg(T, FLY2[1], B(7))));
  const V2B1 = vz(17.75, 50.0, 5.2), V2B2 = T => vz(19.45, 48.5, lerp(5.6, 5.3, seg(T, FLY_HU[1], B(13))));
  const V3 = T => vz(19.3, 46.25, lerp(4.6, 4.45, ease.io(seg(T, PULL3[0], SB[4]))));
  const V4 = T => vz(25.1, 43.8, lerp(4.6, 4.45, seg(T, FLY4[1], SB[5])));
  // S5: the brake — a long ease-out from the RO–BG view toward Giurgiulești (never instant), then a slow push on Moldova
  const V5 = T => { const e = 1 - (1 - seg(T, SLOW[0], PASS + .35)) ** 3, z = ease.io(seg(T, PASS + .35, SB[6]));
    return view(lerp(25.1, 28.45, e), lerp(43.8, 46.65, e), lerp(4.45 / ZC, 3.35, e) - 0 * z); };   // final: S5 wider so RO and UA stay in the safe zone   // starts where V4 ends (no jump)
  const V6 = T => vz(29.25, 46.2, lerp(3.9, 3.7, seg(T, FLY6[1], BACK[0])));
  const P_WIDE = VW.p;                                                       // camera scale 1.00 = the widest view (stop-list p.8)
  function camBase(T) {
    if (T < PULL[0]) return mixV(V1a, V1b, ease.io(seg(T, 0, KICK)));       // movement from frame 0: a slow push
    if (T < PULL[1]) return mixV(V1b, VW, ease.o(seg(T, PULL[0], PULL[1])));   // the sharp pull-out on the kick
    if (T < FLY2[0]) return mixV(VW, VWb, seg(T, PULL[1], FLY2[0]));
    if (T < FLY2[1]) return flyV(VWb, V2A(FLY2[1]), seg(T, FLY2[0], FLY2[1]));
    if (T < FLY_SK[0]) return V2A(T);
    if (T < FLY_SK[1]) return flyV(V2A(FLY_SK[0]), V2B1, seg(T, FLY_SK[0], FLY_SK[1]));
    if (T < FLY_HU[0]) return V2B1;
    if (T < FLY_HU[1]) return flyV(V2B1, V2B2(FLY_HU[1]), seg(T, FLY_HU[0], FLY_HU[1]));
    if (T < FLY3[0]) return V2B2(T);
    if (T < FLY3[1]) return flyV(V2B2(FLY3[0]), V3(FLY3[1]), seg(T, FLY3[0], FLY3[1]), P_WIDE * 1.6);
    if (T < FLY4[0]) return V3(T);
    if (T < FLY4[1]) return flyV(V3(FLY4[0]), V4(FLY4[1]), seg(T, FLY4[0], FLY4[1]), P_WIDE * 1.6);
    if (T < SB[5]) return V4(T);
    if (T < FLY6[0]) return V5(T);
    if (T < FLY6[1]) return flyV(V5(FLY6[0]), V6(FLY6[1]), seg(T, FLY6[0], FLY6[1]));
    if (T < BACK[0]) return V6(T);
    return flyV(V6(BACK[0]), V1a, seg(T, BACK[0], END - .2), P_WIDE);   // lands on the frame-0 view 0.2 s before the end (loop seam)           // the loop: back up the river to the frame-0 view by movement
  }
  const punch = (u, amp, d = .16) => u < 0 || u > d * 2.4 ? 0 : amp * (u < .05 ? u / .05 : exp(-(u - .05) / d * 1.6));
  const PUNCH = [[KICK, .05], [AT_IN, .03], [B(9), .03], [BONK, .08], [PASS, .04], [SPLASH, .09]];
  const SHAKE = [[BONK, 12, .3], [SPLASH, 10, .3], [KICK, 5, .2]];
  function camAt(T) {
    const v = camBase(T); let k = 1; for (const [t0, a] of PUNCH) k += punch(T - t0, a);
    let sx = 0, sy = 0; for (const [t0, a, d] of SHAKE) { const u = T - t0; if (u >= 0 && u < d) { const q = (1 - u / d) * a; sx += q * sin(u * 95 + t0); sy += q * cos(u * 83 + t0 * 2); } }
    return { cx: v.cx, cy: v.cy, p: v.p * k, ox: 540 + sx, oy: OY + sy };
  }
  const wDeg = cam => 1080 / (cam.p * D);

  // ---------------------------------------------------------------- the Danube (data) + the delta arms
  const KILIYA = [[28.761, 45.234], [28.84, 45.33], [29.0, 45.37], [29.27, 45.43], [29.45, 45.42], [29.6, 45.4], [29.7, 45.35], [29.78, 45.31]];
  const SEA = [[29.86, 45.28], [29.98, 45.24]];
  const SULINA = [[28.761, 45.234], [28.9, 45.2], [29.2, 45.17], [29.45, 45.16], [29.68, 45.155]];
  const GEORGE = [[28.761, 45.234], [28.85, 45.15], [29.05, 45.02], [29.3, 44.96], [29.55, 44.87], [29.67, 44.83]];
  let RV = null;
  function river() {
    if (RV) return RV;
    const R0 = (window.RELIEF_VEC.rivers.find(r => /Danube/.test(r.n)) || { p: [] }).p;
    const pts = [...R0, ...KILIYA.slice(1)], path = [...pts, ...SEA], wp = path.map(q => W(q[0], q[1]));
    const acc = [0]; for (let i = 1; i < wp.length; i++) acc.push(acc[i - 1] + Math.hypot(wp[i][0] - wp[i - 1][0], wp[i][1] - wp[i - 1][1]));
    const L = acc[acc.length - 1], Lr = acc[pts.length - 1];
    RV = { pts, path, wp, acc, L, Lr, arms: [SULINA, GEORGE].map(a => a.map(q => W(q[0], q[1]))) };
    return RV;
  }
  // the point at arc length s (world units) + the tangent
  function atS(s) { const R = river(), A = R.acc; s = cl(s, 0, R.L); let i = 1; while (i < A.length - 1 && A[i] < s) i++;
    const k = (s - A[i - 1]) / ((A[i] - A[i - 1]) || 1), a = R.wp[i - 1], b = R.wp[i]; return { q: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], d: [b[0] - a[0], b[1] - a[1]] }; }
  // arc length of the river point nearest to (lon, lat)
  function sNear(lon, lat) { const R = river(), q = W(lon, lat); let best = 0, bd = 1e9;
    for (let i = 1; i < R.wp.length; i++) { const a = R.wp[i - 1], b = R.wp[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-12, k = cl(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2), x = a[0] + dx * k, y = a[1] + dy * k, d = Math.hypot(q[0] - x, q[1] - y);
      if (d < bd) { bd = d; best = R.acc[i - 1] + k * Math.hypot(dx, dy); } }
    return best; }
  // the duck's way: [T, lon, lat] keys → arc length, eased between (the rewind at the end runs the whole river back)
  const DK = [[0, 8.62, 47.97], [KICK, 8.62, 47.97], [KICK + .45, 10.2, 48.45], [FLY2[1], 15.0, 48.2], [AT_IN, 16.0, 48.22], [B(7), 17.0, 48.14], [B(8.2), 17.5, 48.0],
    [FLY_HU[1], 19.05, 47.62], [B(12.6), 18.95, 47.15], [FLY3[1], 18.98, 45.5], [B(19), 19.0, 45.47], [FLY4[1], 24.55, 43.71], [SLIP, 24.95, 43.68], [BONK, 25.55, 43.66],
    [SB[5], 26.6, 43.95], [PASS - .05, 28.08, 45.43], [PASS + .3, 28.5, 45.35], [B(29), 28.84, 45.33], [FLY6[1], 29.0, 45.37], [SPLASH, 29.9, 45.26], [BACK[0], 29.93, 45.255], [END, 8.62, 47.97]];
  let DS = null;
  function duckS(T) {
    if (!DS) DS = DK.map(k => [k[0], sNear(k[1], k[2])]);
    let i = 1; while (i < DS.length - 1 && DS[i][0] <= T) i++;
    const a = DS[i - 1], b = DS[i], u = seg(T, a[0], b[0]);
    // the kick and the rush-back: fast start; S2–S6 swims: smooth; the pass by Moldova: a whoosh
    const e = a[0] === KICK || a[0] === BACK[0] ? ease.o(u) : a[0] === PASS - .05 ? ease.o(u) : ease.io(u);
    return lerp(a[1], b[1], e);
  }

  // ---------------------------------------------------------------- map B (after border_scenes.js)
  const HERO = { '276': 'DE', '040': 'AT', '703': 'SK', '348': 'HU', '191': 'HR', '688': 'RS', '642': 'RO', '100': 'BG', '498': 'MD', '804': 'UA' };
  let G = null;
  function geo() {
    if (G) return G;
    const GEO = window.TZGEO, RVV = window.RELIEF_VEC;
    const pathOf = rings => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
    const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const MC0 = MAPSTYLE.mapColors(rings, HERO);
    const ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const [id, o] of Object.entries(GEO.countries)) { if (id === '010') continue;
      let lo0 = 1e9, la0 = 1e9, lo1 = -1e9, la1 = -1e9; for (const r of o.r) for (const [lo, la] of r) { lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo); la0 = Math.min(la0, la); la1 = Math.max(la1, la); }
      if (lo1 < -25 || lo0 > 60 || la1 < 25 || la0 > 72) continue;
      const col = MC0.col[id] || '#CCCCCC', p = pathOf(o.r), hero = HERO[id] || null;
      // a hero's flag is fitted to its main body (the biggest ring), not to far islands / exclaves
      let main = null; if (hero) { let best = -1; for (const r of o.r) { let a = 1e9, b = 1e9, a2 = -1e9, b2 = -1e9; for (const q of r) { const [x, y] = W(q[0], q[1]); a = Math.min(a, x); b = Math.min(b, y); a2 = Math.max(a2, x); b2 = Math.max(b2, y); }
        const ar = (a2 - a) * (b2 - b); if (ar > best) { best = ar; main = [a, b, a2, b2]; } } }
      ctry.push({ id, p, col, hero, bb: main }); if (!hero) { NH.addPath(p); K[MAPSTYLE.forestKind(col)].addPath(p); } }
    for (const r of GEO.land) { let ok = false; for (const [lo, la] of r) if (lo > -25 && lo < 60 && la > 25 && la < 72) { ok = true; break; } if (!ok) continue;
      r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    G = { ctry, NH, K, LAND, BORDS: MAPSTYLE.smoothLines(GEO.borders, W), RIV: RVV ? MAPSTYLE.riverPaths(RVV, W) : [], LK: RVV ? MAPSTYLE.lakePaths(RVV, W) : null };
    return G;
  }
  const LOG3 = Math.log(3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  function relief(c, cam, ks, G0) {
    const R = MAPSTYLE.RELIEF; if (!R || !R.img) return; const M = R.meta, y0 = M.y0 * D, hh = M.h / M.ppd * D;
    const putR = (img, clip, a = 1, op = 'source-over') => { c.save(); setW(c, cam, ks); c.clip(G0.NH); if (clip) c.clip(clip); c.globalAlpha = a; c.globalCompositeOperation = op; c.imageSmoothingQuality = 'low'; c.drawImage(img, -PI, y0, 2 * PI, hh); c.restore(); };
    putR(R.img.dark, G0.K.light, .35); putR(R.img.dark, G0.K.dark); putR(R.img.tint, G0.K.green); putR(R.img.relief, null, 1, 'soft-light');
    setW(c, cam, ks);
  }
  function flagFill(c, id, x, y, w, h) { const f = FUA.FLAG[id]; if (!f) return; const k = w / 600; c.save(); c.translate(x, y); c.scale(k, k); f(c, 0, 0, 600, h / k, {}); c.restore(); }
  function mapLayer(c, T, ks, cam) {
    const G0 = geo(), p = cam.p, SP = cl(p * D * 14.6, 150, 600), us = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const V = { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; }, plane: (c2, k2, x, y) => { const [sx, sy] = SX(cam, [x, y]); c2.setTransform(k2 * p, 0, 0, -k2 * p, k2 * sx, k2 * sy); }, eye: [cam.cx, cam.cy] };
    c.setTransform(ks, 0, 0, ks, 0, 0);
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    const all = new Path2D(); all.addPath(G0.LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam, ks); c.lineJoin = 'round';
      for (const o of G0.ctry) { c.fillStyle = o.col; c.fill(o.p); }
      relief(c, cam, ks, G0);
      for (const o of G0.ctry) if (!o.hero) MAPSTYLE.countryVolume(c, o.p, us, 1);
      if (G0.RIV.length) MAPSTYLE.rivers(c, G0.RIV, us, vb, G0.NH);
      if (G0.LK) { c.save(); c.clip(G0.NH); MAPSTYLE.lakes(c, G0.LK.all, us); c.restore(); }
      c.save(); c.fillStyle = 'rgba(40,36,60,.28)'; c.fill(G0.NH); c.restore();             // neighbours a little muted, heroes = clean flags
      for (const o of G0.ctry) if (o.hero) { const [x0, y0, x1, y1] = o.bb; if (x1 < vb[0] - 1 || x0 > vb[2] + 1 || y1 < vb[1] - 1 || y0 > vb[3] + 1) { c.save(); c.clip(o.p); flagFill(c, o.hero, x0, y0, x1 - x0, y1 - y0); c.restore(); continue; }
        const asp = FUA.ASP[o.hero] || 1.5, w = Math.max(x1 - x0, (y1 - y0) * asp) * 1.04, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, h = w / asp;
        c.save(); c.clip(o.p); flagFill(c, o.hero, mx - w / 2, my - h / 2, w, h); c.restore(); }
      for (const o of G0.ctry) if (o.hero) MAPSTYLE.countryVolume(c, o.p, us, 1);
      MAPSTYLE.borders(c, G0.BORDS, us);
      danube(c, T, cam, us);
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  // the Danube itself: a wide blue band (wider toward the delta), dark banks, flowing light dashes (the current), glints
  function danube(c, T, cam, us) {
    const R = river(), p = cam.p, hook = Math.max(1 - seg(T, KICK + .3, FLY2[1]), seg(T, END - .45, END)), wpx = cl(p * D * .085, 4.5, 30) * (1 + 1.2 * hook), N = R.pts.length;   // the hook: a wide river = «the way» (owner 21.12)
    const strokePart = (P, w, col) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = col; c.lineWidth = w / p; c.stroke(); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const main = R.wp.slice(0, N), CH = 12, chunks = []; for (let i = 0; i < N - 1; i += CH) chunks.push([i, Math.min(N - 1, i + CH)]);
    const wAt = i => wpx * (1 + 1.1 * (i / N) ** 1.5);
    for (const arm of R.arms) strokePart(arm, wpx * 1.2 + 6, 'rgba(18,40,80,.85)');
    for (const [a, b] of chunks) strokePart(main.slice(a, b + 1), wAt(b) + 6, 'rgba(18,40,80,.85)');            // the dark banks
    for (const arm of R.arms) strokePart(arm, wpx * 1.2, '#3FA4E8');
    for (const [a, b] of chunks) strokePart(main.slice(a, b + 1), wAt(b), '#3FA4E8');
    for (const [a, b] of chunks) strokePart(main.slice(a, b + 1), wAt(b) * .45, 'rgba(140,215,255,.55)');           // the lighter middle
    // the current: light dashes running downstream
    c.setLineDash([wpx * 1.6 / p, wpx * 3.2 / p]); c.lineDashOffset = -T * wpx * 9 / p;
    c.beginPath(); main.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.2, wpx * .14) / p; c.stroke();
    c.setLineDash([]);
    // glints
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 40; i++) { const s = R.Lr * ((hash(i * 7.1) + T * .03) % 1), q = atS(s).q, k = .5 + .5 * sin(T * 6 + i * 2.3); if (k < .6) continue;
      c.beginPath(); c.ellipse(q[0], q[1], wpx * .22 * k / p, wpx * .07 / p, -.3, 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------- heroes: where they stand (on their own land)
  // stops: [arrive from, arrive by, lon, lat] — a ball walks (hops) to its new spot while the camera flies; r comes from the camera (rOf)
  const STOPS = {
    DE: [[0, 0, 8.36, 48.3]],
    AT: [[0, 0, 15.8, 47.75]],
    SK: [[0, 0, 18.15, 48.62], [FLY3[0], FLY3[1], 17.9, 48.28]],   // S3: steps west, out from under the counter (gap ≥ 60 px, owner 21.12)
    HU: [[0, 0, 19.85, 47.05]],
    HR: [[0, 0, 18.55, 45.2]],
    RS: [[0, 0, 20.3, 45.35]],
    RO: [[0, 0, 24.45, 44.22], [SB[5], PASS - .1, 27.45, 45.8], [BACK[0], END, 24.45, 44.22]],
    BG: [[0, 0, 25.6, 42.85]],
    MD: [[0, 0, 28.42, 46.12], [FLY4[0], SB[5], 28.33, 45.72]],
    UA: [[0, 0, 30.2, 46.45], [FLY3[0], SB[5], 29.4, 45.75], [FLY6[0], FLY6[1], 29.55, 45.56]   /* 10/10: down at the delta, clear of Moldova's arms (owner 21.12) */, [BACK[0], END, 30.2, 46.45]],
  };
  function anchorAt(id, T) {
    const S = STOPS[id]; let i = 0; while (i < S.length - 1 && T >= S[i + 1][0]) i++;
    const s = S[i]; if (i === 0 || T >= s[1]) return [s[2], s[3], 0];
    const pv = S[i - 1], u = seg(T, s[0], s[1]), e = ease.io(u);
    return [lerp(pv[2], s[2], e), lerp(pv[3], s[3], e), 4 * u * (1 - u)];   // [2] = walking hop
  }
  // the hero of each stretch is a little bigger (rule §9: main ≥ 20 %, others ≥ 16 %, the general plan ≥ 11 %)
  // draft 2 (owner 21.12): 1 = the main ball of the stretch (≥ 30 % of the width), 0 = the others (≥ 22 %); wide shots ≥ 12 % with fewer balls
  const HEROK = [[0, { DE: 1 }], [FLY2[0], { AT: 1 }], [FLY_SK[0], { SK: 1 }], [FLY_HU[0], { HU: 1 }], [FLY3[0], { HR: 1, RS: 1 }],
    [FLY4[0], { RO: 1, BG: 1 }], [SB[5], { MD: 1 }], [FLY6[0], { UA: 1 }], [BACK[0], { DE: 1 }]];
  function heroK(id, T) { let i = 0; while (i < HEROK.length - 1 && T >= HEROK[i + 1][0]) i++;
    const kOf = j => (HEROK[j][1][id] ?? 0), k1 = kOf(i); if (i === 0) return k1; const u = seg(T, HEROK[i][0], HEROK[i][0] + .3); return lerp(kOf(i - 1), k1, ease.io(u)); }
  const R_MAIN = 166, R_OTH = 122, R_WIDE = 68;
  // wide shots: only these balls (the rest shrink away as the camera opens) — ≥ 12 % each without a crowd
  const FLIGHTS = [[PULL[0], FLY2[1], ['DE', 'AT', 'HU', 'RO', 'UA']], [FLY3[0], FLY3[1], ['HU', 'HR', 'RS']], [FLY4[0], FLY4[1], ['HR', 'RS', 'RO', 'BG']], [BACK[0], END, ['DE', 'AT', 'HU', 'RO', 'UA']]];
  const visK = (id, T) => { if (id === 'SK' && T >= FLY3[0]) return 0;   // S3 on: Slovakia leaves (its hat under the counter)
    for (const [a, b, set] of FLIGHTS) if (T >= a && T < b && !set.includes(id)) return 0; return 1; };   // off during the whip flight (blurred), no tiny shrinking balls
  const rOf = (id, cam, T) => { const w = wDeg(cam), u = ease.io(seg(w, 11, 14)), near = lerp(R_OTH, R_MAIN, heroK(id, T));
    return lerp(near, R_WIDE, u) * visK(id, T); };
  // faces: [from, eyes, mouth, opts] — every visible ball its own mouth (stop-list p.10); open mouths only in SPEECH
  const KEYS = {
    DE: [[0, 'smirk_2_eyes', 'smirk_1_mouth', { gaze: 'duck' }], [.6, 'eyes_white_angry', 'talk_M2', { gaze: 'duck' }], [KICK, 'laugh_1_eyes', 'smirk_3_mouth'], [B(3), 'smirk_1_eyes', 'smirk_1_mouth', { gaze: 'duck' }],
      [B(10), 'smirk_2_eyes', 'talk_M', { gaze: 'duck' }], [B(20), 'idle_half', 'smirk_1_mouth'], [B(30), 'laugh_3_eyes', 'talk_smile', { gaze: 'duck' }], [BACK[0], 'smirk_2_eyes', 'smirk_1_mouth', { gaze: 'duck' }]],
    AT: [[0, 'laugh_3_eyes', 'talk_smile', { gaze: 'duck' }], [FLY2[1], 'laugh_2_eyes', 'talk_smile'], [B(5), 'smirk_1_eyes', 'smirk_1_mouth', { yaw: .5 }], [B(6), 'laugh_1_eyes', 'talk_smile', { yaw: -.5 }],
      [B(8), 'smirk_1_eyes', 'talk_I', { gaze: 'duck' }], [B(15), 'idle_up', 'talk_smile'], [B(28), 'laugh_2_eyes', 'talk_I', { gaze: 'duck' }]],
    SK: [[0, 'smirk_3_eyes', 'talk_I', { gaze: 'duck' }], [B(5), 'smirk_3_eyes', 'talk_U', { gaze: 'duck' }], [FLY_SK[1], 'laugh_2_eyes', 'laugh_2_mouth'], [B(8), 'smirk_2_eyes', 'smirk_3_mouth', { gaze: 'duck' }],
      [FLY_HU[1], 'shock_1_eyes', 'talk_U', { gaze: 'HU' }], [B(11.5), 'smirk_2_eyes', 'smirk_3_mouth', { gaze: 'duck' }], [B(20), 'laugh_3_eyes', 'talk_smile', { gaze: 'duck' }]],
    HU: [[0, 'smirk_3_eyes', 'smirk_2_mouth', { gaze: 'duck' }], [B(7.5), 'eyes_white_wide', 'smirk_2_mouth', { gaze: 'duck' }], [HU_SAL[0], 'laugh_1_eyes', 'laugh_1_mouth'], [B(11), 'smirk_1_eyes', 'smirk_2_mouth', { gaze: 'duck' }],
      [B(12), 'laugh_2_eyes', 'talk_smile'], [B(16), 'shock_2_eyes', 'talk_FV', { gaze: 'duck' }]],
    HR: [[0, 'anger_3_eyes', 'talk_M', { gaze: 'duck' }], [FLY3[0], 'eyes_white_angry', 'talk_M2', { gaze: 'duck' }], [PULL3[0], 'anger_2_eyes', 'anger_1_mouth'], [B(15.5), 'anger_3_eyes', 'talk_M', { gaze: 'RS' }],
      [SPIN3[0], 'shock_2_eyes', 'talk_O'], [B(18), 'anger_1_eyes', 'talk_M2', { gaze: 'RS' }], [B(20), 'smirk_1_eyes', 'talk_M', { gaze: 'duck' }]],
    RS: [[0, 'smirk_1_eyes', 'talk_M2', { gaze: 'duck' }], [FLY3[0], 'smirk_3_eyes', 'talk_FV', { gaze: 'duck' }], [PULL3[0], 'anger_1_eyes', 'anger_3_mouth'], [B(15.5), 'anger_2_eyes', 'talk_U', { gaze: 'HR' }],
      [SPIN3[0], 'shock_1_eyes', 'talk_A'], [B(18), 'eyes_white_angry', 'talk_U', { gaze: 'HR' }], [B(20), 'anger_3_eyes', 'talk_M2', { gaze: 'duck' }]],
    RO: [[0, 'laugh_1_eyes', 'talk_I', { gaze: 'duck' }], [FLY4[1], 'smirk_1_eyes', 'smirk_1_mouth', { gaze: 'duck' }], [JUMP, 'eyes_white_wide', 'talk_O'], [BONK, 'shock_3_eyes', 'shock_1_mouth'],
      [HOLD[0], 'cry_1_eyes', 'talk_U', { spin: 1 }], [SB[5], 'cry_1_eyes', 'talk_U', { gaze: 'duck' }], [PASS, 'eyes_white_wide', 'talk_FV', { gaze: 'duck' }], [B(29), 'smirk_2_eyes', 'talk_U', { gaze: 'MD' }]],
    BG: [[0, 'anger_1_eyes', 'talk_FV', { gaze: 'duck' }], [FLY4[1], 'smirk_3_eyes', 'smirk_2_mouth', { gaze: 'duck' }], [JUMP, 'eyes_white_angry', 'talk_A'], [BONK, 'shock_2_eyes', 'horror_1_mouth'],
      [HOLD[0], 'cry_2_eyes', 'talk_FV', { spin: 1 }], [SB[5], 'anger_2_eyes', 'smirk_2_mouth', { gaze: 'duck' }]],
    MD: [[0, 'laugh_2_eyes', 'talk_rest', { gaze: 'duck' }], [SLOW[0], 'laugh_3_eyes', 'talk_smile', { gaze: 'duck' }], [PASS, 'shock_1_eyes', 'talk_O'], [MD_LATE, 'eyes_white_wide', 'talk_I', { gaze: 'duck' }],
      [MD_WAVE[0], 'cry_1_eyes', 'talk_smile', { gaze: 'duck' }], [B(30), 'cry_3_eyes', 'talk_rest', { gv: [.9, .1] }], [FLY6[0], 'cry_2_eyes', 'talk_rest', { gaze: 'duck' }]],
    UA: [[0, 'smirk_1_eyes', 'talk_rest', { gaze: 'duck' }], [SB[5], 'smirk_2_eyes', 'smirk_3_mouth', { gaze: 'duck' }], [PASS, 'eyes_white_wide', 'talk_M2', { gaze: 'duck' }], [FLY6[1], 'laugh_2_eyes', 'smirk_3_mouth'],
      [UA_10, 'smirk_1_eyes', 'talk_smile', { gaze: 'duck' }], [SPLASH, 'laugh_1_eyes', 'laugh_2_mouth'], [B(35.5), 'laugh_3_eyes', 'smirk_3_mouth', { gaze: 'duck' }], [BACK[0], 'laugh_2_eyes', 'smirk_3_mouth', { gaze: 'duck' }]],
  };
  // shouts / laughs (open mouths allowed while they last; stop-list p.10 «speech»)
  const SPEECH = [{ who: 'HU', start: HU_SAL[0], end: B(11) }, { who: 'HR', start: PULL3[0], end: B(15.5) }, { who: 'RS', start: PULL3[0], end: B(15.5) },
    { who: 'RO', start: JUMP, end: HOLD[0] }, { who: 'BG', start: JUMP, end: HOLD[0] }, { who: 'SK', start: FLY_SK[1], end: SK_WAVE[1] + .15 }, { who: 'UA', start: SPLASH, end: B(35.5) }];
  const faceOf = (keys, T) => { let k = keys[0]; for (const q of keys) if (T >= q[0]) k = q; return { t0: k[0], e: k[1], m: k[2], o: k[3] || {} }; };
  const blinkK = (t, s) => ((t + s * 1.7) % (2.7 + s % .8)) < .09;
  const centre = b => [b.x, b.y - (b.air || 0) - b.r * (b.sy || 1)];
  const handP = (b, side, up = .05, out = 1.12) => { const [cx, cy] = centre(b); return [cx + side * b.r * out * (b.sx || 1), cy - b.r * up]; };
  function zoneOK(id, T) { const cam = camAt(T), a = anchorAt(id, T), [x, y] = SX(cam, W(a[0], a[1])), r = rOf(id, cam, T); if (r <= 2) return false;
    const cy = y - r; return x - r >= 0 && x + r <= 1080 && cy - r >= 0 && x + .45 * r <= 950 && cy + .45 * r <= 1500; }
  function base(id, T, cam) {
    const a = anchorAt(id, T); const [x, y] = SX(cam, W(a[0], a[1])), ph = ORDER.indexOf(id) * 1.37;
    // safe zone (owner 21.12, final): a ball is drawn only whole inside the frame, its face not under the YouTube buttons (x > 950) / captions (y > 1500);
    // one that comes in pops up over 0.12 s (during whips / the brake), so nothing is ever cut by an edge
    const n = [0, .04, .08, .12].filter(d => zoneOK(id, Math.max(0, T - d))).length, r = !zoneOK(id, T) ? 0 : rOf(id, cam, T) * (.4 + .6 * (n - 1) / 3);
    // everybody lives: breathing in drawBall, a sway of its own (own period / phase), small hops now and then
    const rot = .05 * sin(T * (1.3 + .17 * ORDER.indexOf(id)) + ph), air = a[2] * r * .25 + r * .05 * Math.max(0, sin(T * (2.1 + .13 * ORDER.indexOf(id)) + ph)) ** 6;
    const k = OUTFIT.kit(id);
    return { id, x, y, r, t: T, T, sx: 1, sy: 1, rot, air, under: k.under, inside: k.inside, over: k.over, props: [], ph };
  }

  // ---------------------------------------------------------------- per-ball action
  let DUCK = null;                                                           // this frame's duck (screen): { x, y, R, ang, … }
  const towards = (b, q, k) => { if (!q) return; const dx = q[0] - b.x; b.rot += cl(dx / 600, -.25, .25) * k; };
  function spec(id, T, cam) {
    const b = base(id, T, cam), r = b.r, s = { id, b, hands: [], fx: [] };
    if (id === 'DE') {
      // frame 0 → the kick: rock back (wind-up), lunge right into the duck on beat 2, proud after
      if (T < KICK + .5) { const w = ease.io(seg(T, 0, KICK - .12)), l = ease.o(seg(T, KICK - .12, KICK)), back = ease.io(seg(T, KICK + .05, KICK + .5));
        b.rot += -.22 * w * (1 - l) + .3 * l * (1 - back); b.x += (-r * .18 * w * (1 - l) + r * .35 * l) * (1 - back); b.sx *= 1 + .08 * l * (1 - back); b.sy *= 1 - .08 * l * (1 - back);
        if (l > 0 && back < 1) s.hands.push({ side: 1, up: .05, out: 1.08, kind: 'open' }); }
      if (T >= BACK[0]) { const w = ease.io(seg(T, BACK[0] + .1, END)); b.rot += -.22 * w * 0; }
    }
    if (id === 'AT') {
      // the waltz: a 3/4 sway + turning (yaw in the face keys), stepping in a small circle, coat tails fly out
      const on = T >= FLY2[0] && T < B(13) ? 1 : 0;
      if (on) { const ph = (T - FLY2[1]) / BT; b.x += r * .22 * sin(ph * PI * 2 / 3); b.y += r * .06 * cos(ph * PI * 2 / 3); b.rot += .22 * sin(ph * PI * 2 / 3);
        b.air += r * .08 * abs(sin(ph * PI)); b.twirl = .6 + .4 * abs(sin(ph * PI * 2 / 3)); b.sy *= 1 + .04 * sin(ph * PI * 2);
        s.hands.push({ side: 1, up: .55 + .1 * sin(ph * PI), out: 1.0, kind: 'open' }, { side: -1, up: .1, out: 1.08, kind: 'open' }); }
    }
    if (id === 'SK') {
      // takes the shepherd's hat off and waves it at the duck, then puts it back
      const wv = T >= SK_WAVE[0] && T < SK_WAVE[1] + .15;
      if (wv) { b.over = []; const u = seg(T, SK_WAVE[0], SK_WAVE[1]); s.hatWave = u; s.hands.push({ side: 1, up: .9 + .15 * sin(T * 16), out: 1.0, kind: 'fist' }); b.rot += .1 * sin(T * 16); b.air += r * .06 * abs(sin(T * 8)); }
      else if (T >= FLY2[1] && T < SK_WAVE[0]) towards(b, DUCK && [DUCK.x, DUCK.y], .5);
    }
    if (id === 'HU') {
      // the paprika salute: the right palm up, a fountain of pods; the left hand waves
      if (T >= HU_SAL[0] && T < B(14)) { const k = ease.o(seg(T, HU_SAL[0], HU_SAL[0] + .2)) * (1 - seg(T, B(13), B(14)));
        s.hands.push({ side: 1, up: .75 * k + .05, out: 1.05, kind: 'palmUp' }, { side: -1, up: .5 + .15 * sin(T * 14), out: 1.08, kind: 'open' }); b.rot += .06 * sin(T * 7); b.air += r * .05 * abs(sin(T * 6.8));
        s.paprika = k; }
    }
    if (id === 'HR' || id === 'RS') {
      // the tug of war across the river: lean back, squash, shake; the spin: they stumble back when the rope goes slack
      const side = id === 'HR' ? -1 : 1, on = T >= PULL3[0] - .1 && T < SB[4] + .15;
      if (on) { const k = ease.o(seg(T, PULL3[0] - .1, PULL3[0] + .15)), yank = .5 + .5 * sin((T - PULL3[0]) * 7.3 + (side > 0 ? PI : 0)), slack = T >= SPIN3[0] && T < SPIN3[0] + .5 ? sin(PI * seg(T, SPIN3[0], SPIN3[0] + .5)) : 0;
        b.rot += side * (.2 + .08 * yank) * k - side * .25 * slack; b.sx *= 1 + .07 * k; b.sy *= 1 - .07 * k; b.x += side * r * (.05 * yank * k + .12 * slack) + 2.5 * sin(T * 70 + side) * k;
        s.hands.push({ side: -side, up: .15, out: 1.12, kind: 'fist' }); s.rope = k; if (T < SPIN3[0]) b.inside.push(anger(.55 * k)); s.sweat = k; }
    }
    if (id === 'RO' || id === 'BG') {
      // crouch → jump toward the duck → it slips away → heads collide over the water → fall back to the own bank → hold the forehead
      const side = id === 'RO' ? -1 : 1, KISS = 1.3;   // heads touch at BONK (ball centres ~0.9 of the two radii apart, measured 21.12)
      if (T >= CROUCH[0] && T < JUMP) { const k = ease.io(seg(T, CROUCH[0], CROUCH[0] + .3)); b.sy *= 1 - .12 * k; b.sx *= 1 + .08 * k; towards(b, DUCK && [DUCK.x, DUCK.y], .6); }
      if (T >= JUMP && T < HOLD[0]) {
        const M = s.meet = meetPoint(cam), home = [b.x, b.y], tgt = [M[0] + side * r * KISS, M[1] - side * r * .1];
        const go = T < BONK ? ease.io(seg(T, JUMP, BONK)) : 1 - ease.i(seg(T, BONK + .08, FALL[1]));
        b.x = lerp(home[0], tgt[0], go); b.y = lerp(home[1], tgt[1], go); b.air += (T < BONK ? sin(PI * .5 * seg(T, JUMP, BONK)) : sin(PI * .5 * (1 - seg(T, BONK + .08, FALL[1])))) * r * .35;
        b.rot += -side * .35 * go; if (T >= BONK && T < BONK + .15) { const u = (T - BONK) / .15; b.sx *= 1 - .22 * sin(PI * u); b.sy *= 1 + .12 * sin(PI * u); }
        if (T < BONK) s.hands.push({ side: -side, up: .35, out: 1.1, kind: 'open' }); }
      if (T >= FALL[1] - .1 && T < SB[5] + .4) { const u = T - FALL[1]; if (u > 0 && u < .3) { const q = .16 * exp(-u * 10) * cos(u * 30); b.sx *= 1 + q; b.sy *= 1 - q; }
        s.hands.push({ side: -side, up: .78, out: .55, kind: 'open' }); s.stars = 1 - seg(T, SB[5], SB[5] + .4); b.rot += .08 * sin(T * 9); }
      if (T >= BONK) s.bump = ease.back(seg(T, BONK, BONK + .2)) * (T < SB[6] ? 1 : 1 - seg(T, SB[6], SB[6] + .3));
    }
    if (id === 'MD') {
      // sees the duck coming, the duck whooshes past, she raises a hand too late, waves at nothing
      if (T >= SLOW[0] && T < PASS) { b.air += r * .04 * abs(sin(T * 9)); towards(b, DUCK && [DUCK.x, DUCK.y], .5); }
      if (T >= PASS && T < PASS + .3) { const u = (T - PASS) / .3; b.rot += .25 * sin(PI * u); b.x += r * .08 * sin(PI * u); }
      if (T >= MD_LATE && T < MD_WAVE[0]) { const k = ease.back(seg(T, MD_LATE, MD_LATE + .3)); s.hands.push({ side: 1, up: .2 + .75 * k, out: 1.05, kind: 'open' }); }
      if (T >= MD_WAVE[0] && T < SB[6] + .2) { s.hands.push({ side: 1, up: .95 + .1 * sin(T * 11), out: 1.0 + .12 * sin(T * 11), kind: 'open' }); b.rot += .06 * sin(T * 11); s.sweat = .8;
        b.sy *= 1 - .03 * seg(T, B(30), SB[6]); }
    }
    if (id === 'UA') {
      // cheers on the duck in the delta: hops on the beats, hands up; the splash — a big jump
      if (T >= FLY6[1] && T < BACK[0] + .1) { const q = ((T - FLY6[1]) / BT) % 1, big = T >= SPLASH && T < SPLASH + .5 ? sin(PI * seg(T, SPLASH, SPLASH + .5)) : 0;
        b.air += r * (.12 * Math.max(0, sin(PI * q)) + .35 * big); b.rot += .07 * sin(T * 7);
        s.hands.push({ side: 1, up: .9 + .1 * sin(T * 13), out: 1.0, kind: 'open' }, { side: -1, up: T >= UA_10 ? .9 + .1 * sin(T * 13 + 1) : .2, out: 1.0, kind: 'open' }); }
      if (T >= SB[5] && T < FLY6[0] && T >= PASS + .2) towards(b, DUCK && [DUCK.x, DUCK.y], .4);
    }
    return s;
  }
  const anger = k => (c, r) => { if (k <= 0) return; const gr = c.createLinearGradient(0, -r, 0, .35 * r); gr.addColorStop(0, `rgba(225,20,30,${.75 * k})`); gr.addColorStop(1, 'rgba(225,20,30,0)'); c.fillStyle = gr; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const sweatL = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; for (const [sd, ph] of [[1, 0], [-1, .45]]) { const y = -.55 * r + (((t * .9 + ph) % 1)) * .45 * r, x = sd * .72 * r;
    c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(x, y - .15 * r); c.quadraticCurveTo(x + sd * .12 * r, y + .02 * r, x + sd * .02 * r, y + .07 * r); c.quadraticCurveTo(x - sd * .1 * r, y + .02 * r, x, y - .15 * r); c.fill(); c.stroke(); } c.restore(); };
  // the point over the water where RO and BG meet (the duck's place when they jump)
  let MEET = null; const meetPoint = cam => { if (!MEET) MEET = (() => { const s = duckS(JUMP + .2); return atS(s).q; })(); return SX(cam, MEET); };

  // ---------------------------------------------------------------- drawing a hero
  function gazeFor(s, f, T, S) {
    const b = s.b, o = f.o;
    if (o.spin) return [cos(T * 11) * .85, sin(T * 11) * .85];
    if (o.gv) return o.gv;
    if (o.gaze) { const tg = o.gaze === 'duck' ? DUCK && [DUCK.x, DUCK.y] : S[o.gaze] ? centre(S[o.gaze].b) : null; if (tg) return FSPR.gaze(b, tg[0], tg[1]); }
    return [.15 * sin(T * .9 + b.ph), .1 * sin(T * 1.3 + b.ph)];
  }
  function drawBall(c, s, T, S) {
    const b = s.b, f = faceOf(KEYS[s.id], T);
    if (f.t0 > 0) { const v = RIG.vol(RIG.click(T - f.t0)); b.sx *= v.sx; b.sy *= v.sy; }
    const Tb = T >= SLOW[0] && T < SB[6] ? SLOW[0] + (T - SLOW[0]) * .5 : T;                      // the brake: breathing slows down
    const br = 1 + .022 * sin(Tb * 3.1 + b.ph); b.sx /= Math.sqrt(br); b.sy *= br;
    if (s.sweat) b.over.push(sweatL(s.sweat, T));
    let e = f.e, m = f.m;
    if (/^(eyes_white_|idle_open)/.test(e) && !f.o.spin && blinkK(T, b.ph)) e = 'idle_closed';
    const gz = gazeFor(s, f, T, S), o = { eyes: e, mouth: m, gaze: gz, look: [gz[0] * .6, gz[1] * .4] };
    if (f.o.yaw != null) o.yaw = f.o.yaw; if (f.o.pupil) o.pupil = f.o.pupil;
    if (T - f.t0 < .15 && f.t0 > 0) o.jolt = 1 - (T - f.t0) / .15;
    FSPR.ball(c, b, 'calm', 1, o);
    for (const h of s.hands) { const p = h.p, [cx, cy] = centre(b), ax = cx + h.side * b.r * .8 * (b.sx || 1), ay = cy + b.r * .12, gs = b.r * .3;
      FUF.glove(c, ax, ay, p[0] - h.side * gs * .1, p[1], gs, h.kind === 'open' ? (h.side > 0 ? -.6 : -PI + .6) : h.side > 0 ? 0 : PI, h.kind); }
    if (s.hatWave != null) { const h = s.hands[0].p, gs = b.r * .3; OUTFIT.lib.skHatAt(c, h[0], h[1] - gs * .9, b.r * .55, .35 * sin(T * 16), T); if (window.TL) TL.obj(c, 'hat_SK', h[0], h[1] - gs * .9, b.r * .45, { holder: 'SK' }); }
    if (s.bump > 0) { const [cx, cy] = centre(b); PROPS.bump(c, cx + (s.id === 'RO' ? 1 : -1) * b.r * .35, cy - b.r * .78, b.r * .2, s.bump); }
    if (s.stars > 0) { const [cx, cy] = centre(b); PROPS.stars(c, cx, cy - b.r * 1.15, b.r * .6, T, s.stars); }
  }

  // ---------------------------------------------------------------- the duck, ropes, paprika, the splash
  function duckNow(T, cam) {
    const s = duckS(T), A = atS(s), [x, y] = SX(cam, A.q), ang = Math.atan2(A.d[1], A.d[0]), w = wDeg(cam);
    const R = lerp(cl(220 / w ** .55, 20, 62) * (T < PULL[0] || T >= BACK[0] + .3 ? 1.1 : T >= SB[5] && T < SB[6] ? 1.05 : .9), 80, Math.max(1 - ease.io(seg(T, KICK + .3, FLY2[1])), ease.io(seg(T, END - .45, END))));   // the hook: a big duck (≥ 12 % of the width, owner 21.12)
    let hop = 0, dx = 0, dy = 0, spin = 0, sq = 0, wet = 0;
    // the kick: a hop arc into the river + a plop
    if (T >= KICK && T < KICK + .35) { const u = seg(T, KICK, KICK + .3); hop = R * 2.2 * sin(PI * u); sq = u < .1 ? .2 : 0; }
    if (T >= KICK + .28 && T < KICK + .9) wet = 1 - seg(T, KICK + .28, KICK + .9);
    // the tug of war: jerked toward the side that pulls, spins on the slack
    if (T >= PULL3[0] && T < SB[4]) { const k = ease.o(seg(T, PULL3[0], PULL3[0] + .2)); dx = R * .9 * sin((T - PULL3[0]) * 7.3) * k * (T < SPIN3[0] ? 1 : 1 - seg(T, SPIN3[0], SPIN3[0] + .3));
      if (T >= SPIN3[0]) spin = 2 * ease.io(seg(T, SPIN3[0], SPIN3[1] - .1)); }
    // RO–BG: ducks under (a squash) and slips forward
    if (T >= SLIP - .1 && T < SLIP + .3) sq = .3 * sin(PI * seg(T, SLIP - .1, SLIP + .3));
    // the sea: bobbing after the splash
    if (T >= SPLASH && T < BACK[0]) { dy = R * .1 * sin((T - SPLASH) * 8); wet = Math.max(wet, 1 - seg(T, SPLASH, SPLASH + .6)); }
    const dir = abs(cos(ang)) > .2 ? Math.sign(cos(ang)) : 1, fast = (T >= KICK + .2 && T < FLY2[1]) || (T >= PASS - .05 && T < PASS + .3) || T >= BACK[0];
    return { x: x + dx, y: y + dy, R, ang, dir: T >= BACK[0] ? -dir : dir, hop, spin, sq, wet, fast, s };
  }
  function drawDuck(c, T, d) {
    PROPS.wake(c, d.x, d.y, d.R, d.ang + (d.dir < 0 && T >= BACK[0] ? PI : 0), d.fast ? 1 : T >= SPLASH ? .3 : .6, T);
    const look = d.dir > 0 ? [1, 0] : [1, 0];
    PROPS.duck(c, d.x, d.y, d.R, { t: T, dir: d.dir, hop: d.hop, spin: d.spin, sq: d.sq, wet: d.wet, look, blink: ((T + .3) % 2.3) < .08, flap: T >= KICK && T < KICK + .3 ? .8 : T >= SPLASH && T < SPLASH + .4 ? .9 : 0, quack: T >= SPLASH && T < SPLASH + .4 ? 1 : 0 });
    if (d.fast) { c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = Math.max(2, d.R * .1);
      const bx = -cos(d.ang) * (T >= BACK[0] ? -1 : 1), by = -sin(d.ang) * (T >= BACK[0] ? -1 : 1);
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(d.x + bx * d.R * 1.2 - by * i * d.R * .5, d.y + by * d.R * 1.2 + bx * i * d.R * .5 - d.R * .2); c.lineTo(d.x + bx * d.R * 2.4 - by * i * d.R * .55, d.y + by * d.R * 2.4 + bx * i * d.R * .55 - d.R * .2); c.stroke(); } c.restore(); }
    if (window.TL) TL.obj(c, 'duck', d.x, d.y - d.hop - d.R * .2, d.R * 1.05);
  }
  function ropes(c, T, S) {
    if (!DUCK) return;
    for (const id of ['HR', 'RS']) { const s = S[id]; if (!s || !s.rope) continue; const h = s.hands.find(q => q.kind === 'fist'); if (!h) continue;
      const side = id === 'HR' ? -1 : 1, tie = [DUCK.x + side * DUCK.R * .55, DUCK.y - DUCK.R * .25], slack = T >= SPIN3[0] && T < SPIN3[0] + .6 ? sin(PI * seg(T, SPIN3[0], SPIN3[0] + .6)) : 0;
      const P = PROPS.rope(c, h.p, tie, cl(DUCK.R * .18, 4, 11), { t: T + (side > 0 ? 1.3 : 0), taut: s.rope * (1 - slack), sag: 25 + 60 * slack });
      if (window.TL) { let a = 1e9, b = 1e9, a2 = -1e9, b2 = -1e9; for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); a2 = Math.max(a2, q[0]); b2 = Math.max(b2, q[1]); } TL.box(c, 'rope_' + id, a - 6, b - 6, a2 + 6, b2 + 6); } }
  }
  function paprikaFountain(c, T, s) {
    if (!s || !s.paprika) return; const h = s.hands.find(q => q.kind === 'palmUp'); if (!h) return; const r = s.b.r;
    for (let i = 0; i < 16; i++) { const t0 = HU_SAL[0] + i * .085, u = (T - t0) / 1.0; if (u < 0 || u > 1) continue;
      const a = -PI / 2 + (hash(i * 3.3) - .5) * 1.4, v = r * (2.0 + 1.0 * hash(i * 7.7)), px = h.p[0] + cos(a) * v * u, py = h.p[1] - r * .2 + sin(a) * v * u + r * 3.2 * u * u;
      c.save(); c.globalAlpha = s.paprika * (u > .8 ? (1 - u) / .2 : 1); PROPS.paprika(c, px, py, r * .34, a + u * 8 * (hash(i) - .5)); c.restore();
      if (i === 3 && window.TL) TL.obj(c, 'paprika', px, py, r * .17, {}); }
  }

  // ---------------------------------------------------------------- text: the header and the counter (with the current country's flag)
  function countAt(T) { if (T >= BACK[0]) { const u = seg(T, BACK[0], END - .08); return Math.max(1, Math.round(10 - 9 * ease.io(u))); } let n = 1; for (const [t0, k] of COUNT_AT) if (T >= t0) n = k; return n; }
  function header(c, T) {
    const tg = c.createLinearGradient(0, 0, 0, 470); tg.addColorStop(0, 'rgba(6,16,45,.62)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 470);
    c.save(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const parts = [['1 RIVER', '#7FD4FF'], [' \u2014 ', '#FFFFFF'], ['10 COUNTRIES', '#FFE45C']];
    let fs = 84; c.font = `900 ${fs}px "Arial Black"`; let wd = parts.reduce((a, [s]) => a + c.measureText(s).width, 0); if (wd > 800) { fs *= 800 / wd;   /* final: inside x ≤ 950 (YouTube buttons) and the 5 % margin */ c.font = `900 ${fs}px "Arial Black"`; wd = parts.reduce((a, [s]) => a + c.measureText(s).width, 0); }
    let x = 540 - wd / 2; const y = 150;
    for (const [s, col] of parts) { c.lineWidth = fs * .18; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); x += c.measureText(s).width; }
    if (window.TL) TL.text(c, '1 RIVER — 10 COUNTRIES', 540 - wd / 2 - 8, y - fs * .6, 540 + wd / 2 + 8, y + fs * .6);
    // counter: a plate with the flag of the country the duck is in + «N/10»; pops on every click; gold at 10/10 on the splash
    const n = countAt(T), tc = [...COUNT_AT.map(q => q[1] === n ? q[0] : null).filter(v => v != null)].pop() ?? 0, pop = T < BACK[0] ? punch(T - tc, .35, .14) : 0, gold = T >= SPLASH && T < BACK[0] + .2 ? ease.o(seg(T, SPLASH, SPLASH + .15)) : 0;
    const id = ORDER[n - 1], num = `${n}/10`, sc = 1 + pop + .12 * gold * (1 + .3 * sin(T * 10));
    c.translate(540, 280); c.scale(sc, sc);
    c.font = '900 104px "Arial Black"'; const tw = c.measureText(num).width, R = 46, Wd = 2 * R + 28 + tw + 44, H = 2 * R + 26, x0 = -Wd / 2;
    if (gold > .02) { c.save(); c.shadowColor = '#FFD84A'; c.shadowBlur = 50 * gold; c.fillStyle = 'rgba(255,216,74,.02)'; c.beginPath(); c.roundRect(x0, -H / 2, Wd, H, H / 2); c.fill(); c.restore(); }
    c.fillStyle = gold > .02 ? `rgba(70,46,0,${.75 + .15 * gold})` : 'rgba(10,18,40,.8)'; c.strokeStyle = gold > .02 ? '#FFD84A' : 'rgba(255,255,255,.92)'; c.lineWidth = 6 + 3 * gold;
    c.beginPath(); c.roundRect(x0, -H / 2, Wd, H, H / 2); c.fill(); c.stroke();
    const fx = x0 + 22 + R; c.save(); c.beginPath(); c.arc(fx, 0, R, 0, TAU); c.clip(); const asp = FUA.ASP[id] || 1.5; flagFill(c, id, fx - R * asp, -R, 2 * R * asp, 2 * R);
    const sh = c.createRadialGradient(fx - R * .4, -R * .4, R * .1, fx, 0, R * 1.1); sh.addColorStop(0, 'rgba(255,255,255,.3)'); sh.addColorStop(1, 'rgba(0,0,20,.3)'); c.fillStyle = sh; c.fillRect(fx - R, -R, 2 * R, 2 * R); c.restore();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(fx, 0, R, 0, TAU); c.stroke();
    const nx = fx + R + 26; c.lineWidth = 17; c.strokeStyle = INK; c.strokeText(num, nx, 6); c.fillStyle = gold > .02 ? '#FFD84A' : '#FFFFFF'; c.fillText(num, nx, 6);
    if (window.TL) { TL.text(c, num, nx - 6, -H / 2, nx + tw + 6, H / 2); TL.box(c, 'counter', x0, -H / 2, x0 + Wd, H / 2); }
    c.restore();
  }
  // «< 1 km» at Moldova's shore (Giurgiulești): a glowing bracket on the bank + the label
  const MDSHORE = [[28.19, 45.475], [28.215, 45.468]];
  function shoreLabel(c, T, cam) {
    const k = ease.o(seg(T, PASS, PASS + .25)) * (1 - seg(T, FLY6[0], FLY6[0] + .25)); if (k <= .02) return;
    const a = SX(cam, W(...MDSHORE[0])), b = SX(cam, W(...MDSHORE[1])), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    c.save(); c.globalAlpha = k; c.lineCap = 'round';
    const pul = .5 + .5 * sin(T * 9); c.strokeStyle = `rgba(255,230,80,${.6 + .4 * pul})`; c.lineWidth = 16; c.beginPath(); c.moveTo(a[0] - 6, a[1]); c.lineTo(b[0] + 6, b[1]); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0] - 6, a[1] - 18); c.lineTo(a[0] - 6, a[1]); c.lineTo(b[0] + 6, b[1]); c.lineTo(b[0] + 6, b[1] - 18); c.stroke();
    const lx = mx - 40, ly = my + 120; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(mx, my + 12); c.lineTo(lx + 10, ly - 46); c.stroke(); c.setLineDash([]);
    c.font = '900 76px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const s0 = '< 1 km', tw = c.measureText(s0).width;
    c.translate(lx, ly); const sc = .85 + .15 * ease.back(seg(T, PASS, PASS + .3)); c.scale(sc, sc);
    c.fillStyle = 'rgba(10,18,40,.82)'; c.beginPath(); c.roundRect(-tw / 2 - 24, -50, tw + 48, 100, 50); c.fill(); c.strokeStyle = '#FFE45C'; c.lineWidth = 6; c.stroke();
    c.lineWidth = 14; c.strokeStyle = INK; c.strokeText(s0, 0, 4); c.fillStyle = '#FFE45C'; c.fillText(s0, 0, 4);
    if (window.TL) { TL.text(c, s0, -tw / 2 - 8, -46, tw / 2 + 8, 46); TL.box(c, 'km_label', -tw / 2 - 24, -50, tw / 2 + 24, 50); }
    c.restore();
  }

  // ---------------------------------------------------------------- effects
  function speedLines(c, k, T, ang = 0) { if (k <= 0) return; c.save(); c.globalAlpha = .55 * k; c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.translate(540, 960); c.rotate(ang); c.translate(-540, -960);
    for (let i = 0; i < 26; i++) { const y = hash(i * 7.7) * 1920, x0 = ((hash(i * 3.3) * 1700 + T * 7000) % 1700) - 300, L = 180 + 300 * hash(i); c.lineWidth = 2 + 6 * hash(i * 2.2); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 - L, y); c.stroke(); }
    c.restore(); }
  function darkVignette(c, k) { if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(540, 1000); c.scale(1, 1920 / 1080);
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, 720); gr.addColorStop(0, 'rgba(0,0,10,0)'); gr.addColorStop(.5, 'rgba(0,0,10,.15)'); gr.addColorStop(.8, 'rgba(0,0,10,.6)'); gr.addColorStop(1, 'rgba(0,0,10,.85)');
    c.fillStyle = gr; c.fillRect(-1400, -1400, 2800, 2800); c.restore(); }

  // ---------------------------------------------------------------- frame
  function world(c, T, ks, cam) {
    mapLayer(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    DUCK = duckNow(T, cam);
    const S = {}; for (const id of ORDER) { const s = spec(id, T, cam); const b = s.b; if (b.r > 2 && b.x > -2 * b.r && b.x < 1080 + 2 * b.r && b.y - (b.air || 0) > -b.r && b.y - (b.air || 0) - 2 * b.r < 1920 + b.r) S[id] = s; }
    for (const s of Object.values(S)) for (const h of s.hands) h.p = handP(s.b, h.side, h.up, h.out);
    // the kick splash at the source, the sea splash
    const sp = (t0, R, seed) => { const u = seg(T, t0, t0 + .7); if (u > 0 && u < 1) PROPS.splash(c, DUCK.x, DUCK.y + DUCK.R * .3, R, u, seed); };
    if (T >= KICK + .25 && T < KICK + 1) { const u = seg(T, KICK + .25, KICK + .85); if (u > 0 && u < 1) PROPS.splash(c, DUCK.x, DUCK.y + DUCK.R * .3, DUCK.R * 1.2, u, 3); }
    sp(SPLASH, DUCK.R * 1.6, 7);
    const duckFront = T >= JUMP && T < FALL[1];   // final: the slip between RO and BG — the duck over the balls (must_see: not hidden > 20 %)
    if (!duckFront) drawDuck(c, T, DUCK);
    ropes(c, T, S);
    const zOf = s => s.b.y - (s.b.air || 0) * .2;
    for (const s of Object.values(S).sort((a, b) => zOf(a) - zOf(b))) drawBall(c, s, T, S);
    if (duckFront) drawDuck(c, T, DUCK);
    paprikaFountain(c, T, S.HU);
    // the bonk: a white burst between the two heads
    if (S.RO && S.BG && T >= BONK && T < BONK + .35) { const a = centre(S.RO.b), b = centre(S.BG.b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 20, u = seg(T, BONK, BONK + .35);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,250,210,${1 - u})`; c.lineWidth = 10 * (1 - u) + 2; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; c.beginPath(); c.moveTo(x + cos(an) * 40 * (1 + u), y + sin(an) * 40 * (1 + u)); c.lineTo(x + cos(an) * 120 * (1 + u), y + sin(an) * 120 * (1 + u)); c.stroke(); } c.restore(); }
    shoreLabel(c, T, cam);
  }
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    const cam = camAt(T); if (window.TL) TL.cam(Math.max(1, cam.p / P_WIDE), { x: cam.cx / D, y: cam.cy });
    world(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const fl = [[FLY2, 0], [FLY_SK, 0], [FLY_HU, .5], [FLY3, 1.2], [FLY4, -.4], [FLY6, .3], [BACK, PI + .2]];
    for (const [f, a] of fl) speedLines(c, sin(PI * seg(T, f[0], f[1])) * (f === BACK ? 1 : .8), T, a);
    darkVignette(c, T >= SLOW[0] && T < FLY6[1] ? .9 * ease.io(seg(T, SLOW[0], PASS)) * (1 - ease.io(seg(T, FLY6[0], FLY6[1]))) : 0);
    if (T >= SPLASH && T < SPLASH + .2) { c.fillStyle = `rgba(255,255,255,${.8 * (1 - (T - SPLASH) / .2)})`; c.fillRect(0, 0, 1080, 1920); }
    if (T >= KICK && T < KICK + .1) { c.fillStyle = `rgba(255,250,220,${.35 * (1 - (T - KICK) / .1)})`; c.fillRect(0, 0, 1080, 1920); }
    header(c, T);
  }

  // ---------------------------------------------------------------- timeline meta (stop-list, must_see, viewer_check)
  const f3 = v => +v.toFixed(3);
  const tlMeta = () => {
    const actions = [
      { start: 0, end: KICK, name: 'DE_winds_up_and_shoves_the_duck_into_the_river', simple: true, loopFrom: BACK[0] },
      { start: KICK, end: SB[1], name: 'duck_plops_and_rushes_down_the_river', simple: true },
      { start: FLY2[1], end: B(7), name: 'AT_waltzes_in_the_tailcoat' },
      { start: AT_IN, end: B(7), name: 'duck_swims_past_vienna_counter_2', simple: true },
      { start: SK_WAVE[0], end: f3(SK_WAVE[1]), name: 'SK_waves_the_shepherd_hat_counter_3', simple: true },
      { start: HU_SAL[0], end: HU_SAL[1], name: 'HU_paprika_salute_and_waves_counter_4' },
      { start: PULL3[0], end: SPIN3[0], name: 'HR_RS_tug_the_duck_with_ropes' },
      { start: SPIN3[0], end: SB[4], name: 'duck_spins_in_the_middle', simple: true },
      { start: CROUCH[0], end: JUMP, name: 'RO_BG_crouch_watch_the_duck', simple: true },
      { start: JUMP, end: SLIP, name: 'RO_BG_jump_at_the_duck', simple: true },
      { start: SLIP, end: BONK, name: 'duck_slips_through', simple: true },
      { start: BONK, end: FALL[1], name: 'RO_BG_bonk_heads', simple: true },
      { start: FALL[1], end: SB[5], name: 'RO_BG_fall_back_hold_foreheads', simple: true },
      { start: PASS, end: f3(PASS + BT), name: 'duck_whooshes_past_moldova_counter_9', simple: true },
      { start: PASS, end: f3(FLY6[0]), name: 'moldova_shore_and_less_than_1_km' },
      { start: MD_WAVE[0], end: SB[6], name: 'MD_waves_at_nothing' },
      { start: f3(MD_LATE), end: SB[6], name: 'RO_UA_look_after_the_duck', simple: true },
      { start: f3(FLY6[1]), end: SPLASH, name: 'UA_cheers_counter_10', simple: true },
      { start: SPLASH, end: BACK[0], name: 'duck_in_the_black_sea_rings_10_10_gold' },
      { start: BACK[0], end: END, name: 'duck_rewinds_up_the_river', simple: true },
    ];
    const effects = [
      { start: KICK, end: f3(PULL[1]), name: 'pull_out_whole_river' }, { start: FLY2[0], end: f3(FLY2[1]), name: 'fly_to_vienna' }, { start: FLY_SK[0], end: f3(FLY_SK[1]), name: 'jerk_to_bratislava' },
      { start: FLY_HU[0], end: f3(FLY_HU[1]), name: 'jerk_to_budapest' }, { start: FLY3[0], end: f3(FLY3[1]), name: 'fly_south' }, { start: f3(PULL3[0]), end: SB[4], name: 'slow_push' },
      { start: FLY4[0], end: f3(FLY4[1]), name: 'fly_east' }, { start: BONK, end: f3(BONK + .25), name: 'punch_bonk' }, { start: SLOW[0], end: PASS, name: 'brake_slowdown_push' },
      { start: SLOW[0], end: SB[6], name: 'dark_edges' }, { start: FLY6[0], end: f3(FLY6[1]), name: 'fly_to_delta' }, { start: SPLASH, end: f3(SPLASH + .2), name: 'flash_splash' },
      { start: BACK[0], end: END, name: 'loop_rush_back_to_the_source' },
    ];
    const mustSee = [
      { id: 'DE', from: 0, to: .9 }, { id: 'duck', from: 0, to: .9, key: true, name: 'the duck at the source' },
      { id: 'duck', from: 1.0, to: 1.38, key: true, name: 'the duck in the river, the whole river' },
      { id: 'AT', from: 1.7, to: 3.2 }, { id: 'counter', from: AT_IN, to: 3.2, name: '2/10', key: true },
      { id: 'HU', from: 4.45, to: 5.95 }, { id: 'counter', from: B(9), to: 5.95, name: '4/10', key: true },
      { id: 'HR', from: 6.3, to: 8.7 }, { id: 'RS', from: 6.3, to: 8.7 }, { id: 'duck', from: 6.3, to: 8.7, key: true },
      { id: 'RO', from: 9.8, to: 11.0 }, { id: 'BG', from: 9.8, to: 11.0 }, { id: 'duck', from: 10.1, to: 10.6, key: true },
      { id: 'MD', from: 12.0, to: 14.3 }, { id: 'km_label', from: 12.3, to: 14.3, name: '< 1 km', key: true },
      { id: 'UA', from: 14.7, to: 16.6 }, { id: 'duck', from: 15.3, to: 16.6, key: true }, { id: 'counter', from: UA_10, to: 16.6, name: '10/10', key: true },
    ];
    return { end: END, cuts: [], scenes: SB.slice(1, -1).map(f3), firstEvent: 0, title: { present: true, required: true }, speech: SPEECH.map(s => ({ who: s.who, start: f3(s.start), end: f3(s.end) })),
      actions: actions.map(a => Object.assign(a, { start: f3(a.start), end: f3(a.end) })), effects: effects.map(a => Object.assign(a, { start: f3(a.start), end: f3(a.end) })), mustSee,
      beatGrid: { provisional: false, source: 'tools/beat_grid.py 21.12 (music_lib/записи/one_more_game_beats.json)', bt: BT, first: 0, drop: PASS, bass: SPLASH } };
  };
  // what land is under a screen point at time T (for tools\own_land_check.mjs): hero id ('UA'), other country's numeric id, or 'sea'
  let HIT = null;
  function landAt(T, x, y) {
    const G0 = geo(), cam = camAt(T), q = [cam.cx + (x - cam.ox) / cam.p, cam.cy + (y - cam.oy) / cam.p];
    HIT = HIT || new OffscreenCanvas(4, 4).getContext('2d');
    for (const o of G0.ctry) if (HIT.isPointInPath(o.p, q[0], q[1])) return o.hero || o.id;
    return 'sea';
  }
  // every visible ball's ground point (b.y = where it stands; air = jump height) at T — call after draw(c, T) (the duck state is set by draw)
  function ballsAt(T) { const cam = camAt(T), out = [];
    for (const id of ORDER) { const b = spec(id, T, cam).b; if (b.r > 2 && b.x > -b.r && b.x < 1080 + b.r && b.y > 0 && b.y < 1920 + b.r) out.push({ id, x: b.x, y: b.y, r: b.r, air: b.air || 0 }); }
    return out; }
  return { draw, END, tlMeta, SB, BT, KEYS, STOPS, river: () => river(), duckS, duck: () => DUCK, landAt, ballsAt, widthDeg: T => wDeg(camAt(T)),
    zoneDbg: T => ORDER.map(id => { const cam = camAt(T), a = anchorAt(id, T), [x, y] = SX(cam, W(a[0], a[1])), r = rOf(id, cam, T); return [id, Math.round(x), Math.round(y - r), Math.round(r), zoneOK(id, T)]; }) };
})();
