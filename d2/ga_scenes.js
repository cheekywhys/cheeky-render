// d2/ga_scenes.js — greenland_africa_1 «HOW MANY GREENLANDS FIT IN AFRICA?» (Canvas 2D, map B). Base: d2/ap_scenes.js (map B v2 drawing).
// World coords = a REAL projection that morphs: P(lon, lat, u) = lerp(Mercator, Equal Earth, u), x east, Y down (radians of the unit sphere).
// Both are pseudo-cylindrical, so every in-between is too: x = λ·k(φ, u), Y = Y(φ, u) → the relief rasters are drawn in latitude strips.
// Story: Greenland (giant on Mercator) lays its Mercator outline over Africa → the drop: the map morphs to Equal Earth, Greenland deflates →
// 14 true-size copies fill Africa → the dip: «at least 14…» → drop 2: Greenland's outline on Algeria (same scale, Algeria is bigger) →
// Greenland stubbornly inflates, the map morphs back → frame 0.
// Music: MONTAGEM URANIUM (Slowed) — ZAYLO from 0:08.9 (owner's recording music_lib/записи/uranium_slowed_rec.m4a, frame 0 = 9.887 s of it);
// grid fitted on the onsets: beat 0.5816 s (103.2 BPM), drop = 5.000 (rec 14.887), drop 2 = B(16) = 14.306 (rec 24.19).
// Layout of the 14 copies and of Greenland on Algeria: d2/ga_layout.mjs → d2/ga_layout.js (Equal Earth units, the same scale).
window.GAS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;
  const BP = .5816, B = k => 5 + BP * k, END = B(23), DROP = B(0), DROP2 = B(16);
  // ---------- events ----------
  const CAP_HOLD = 2.2, CAP_OUT = 2.6, CAP_IN = [17.95, END];
  const GRAB = 1.9, LIFT = [2.05, B(-3)], LAND1 = B(-3);
  // С3 (owner, stop 1): the deflation on the wide shot (Greenland and Africa in one frame), the push to the face only after it
  const MORPH = [DROP, 6.55], PUSH1 = [B(3) + .2, B(3) + .56], PULL = [B(5), B(5) + .37];
  const SLOT1 = [B(5) + .05, B(6)];                          // the true-size sheet hops into its slot = «1»
  const FALL = { 2: [B(8) - .8, B(8)], 3: [B(10) - .8, B(10)], w1: [B(11) - .58, B(11)], w2: [B(12) - .58, B(12)] };
  const DIP = B(13), FADE = [12.75, 13.35], DZ_STEP = [12.85, 13.75], DZ_FLAG = [13.0, 13.6], FLY2 = [13.1, DROP2], PUSH2 = [DROP2, DROP2 + .38];
  // С5b (owner, stop 1): Greenland pours into Algeria like paint (same area), the south strip of Algeria stays empty; С6: it gathers back
  const POUR = [DROP2, DROP2 + .8];
  const LOOP = B(20), UNPOUR = [LOOP, LOOP + .8], MORPH2 = [LOOP + .75, END - .08], FLY3 = [LOOP + .8, END], DZ_FLAG_OUT = [LOOP, 17.4];
  const SB = [0, B(-5), DROP, B(5), B(9), DIP, DROP2, LOOP, END];
  const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.7 + s % .8); return u < .07; };
  const jit = (t, a) => [a * sin(t * 94), a * cos(t * 81)];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const tx = (c, s, x0, y0, x1, y1) => { if (window.TL) TL.text(c, s, x0, y0, x1, y1); };
  const bxl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const ovl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.overlay(c, id, x0, y0, x1, y1); };

  // ---------- projections ----------
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, SQ = Math.sqrt(3);
  const EE = (lon, lat) => { const th = Math.asin(SQ / 2 * sin(lat * D)), t2 = th * th, t6 = t2 * t2 * t2;
    return [2 * SQ * lon * D * cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]; };
  const MERC = lat => -Math.log(Math.tan(PI / 4 + cl(lat, -85, 85) * D / 2));
  const P = (lon, lat, u) => { if (u <= 0) return [lon * D, MERC(lat)]; const e = EE(lon, lat); return u >= 1 ? [e[0], -e[1]] : [lerp(lon * D, e[0], u), lerp(MERC(lat), -e[1], u)]; };
  const kx = (lat, u) => lerp(1, EE(180, lat)[0] / PI, u);     // x = λ·kx
  function uAt(T) { if (T < MORPH[0]) return 0; if (T < MORPH[1]) return ease.io(seg(T, MORPH[0], MORPH[1])); if (T < MORPH2[0]) return 1;
    if (T < MORPH2[1]) return 1 - ease.io(seg(T, MORPH2[0], MORPH2[1])); return 0; }

  // ---------- geography ----------
  const GEO = window.TZGEO, LAY = window.GA_LAYOUT, RV = window.RELIEF_VEC;
  const inReg = rs => rs.some(r => r.some(([lo, la]) => lo > -125 && lo < 95 && la > -58));
  // owner (stop 1): «Америку убрать» — on 9:16 Brazil (east tip −35°) is in any frame that holds the whole of Greenland, so the
  // Americas are not drawn at all (every ring west of −30° except Greenland's); nothing else on the map changes
  const midLon = r => r.reduce((s, q) => s + q[0], 0) / r.length;
  const inRingLL = (x, y, r) => { let o = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  const GLRINGS = GEO.countries['304'].r;
  const keepRing = r => midLon(r) > -30 || GLRINGS.some(g => inRingLL(midLon(r), r.reduce((s, q) => s + q[1], 0) / r.length, g));
  const REG = Object.entries(GEO.countries).filter(([id, o]) => id !== '010' && inReg(o.r)).map(([id, o]) => ({ id, r: id === '304' ? o.r : o.r.filter(r => midLon(r) > -30) })).filter(o => o.r.length);
  const LANDR = GEO.land.filter(r => r.some(([lo, la]) => lo > -125 && lo < 95 && la > -58) && keepRing(r));
  const HEROES = { '304': 'GL', '012': 'DZ' };
  const MC = (() => { const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r; return MAPSTYLE.mapColors(rings, HEROES); })();
  for (const o of REG) { o.col = MC.col[o.id] || '#CCCCCC'; o.kind = MAPSTYLE.forestKind(o.col); }
  const BORDL = GEO.borders.filter(l => l.some(([lo, la]) => lo > -125 && lo < 95 && la > -58) && l.every(([lo]) => lo > -31));
  const RIVS = { rivers: RV.rivers.filter(r => r.p.some(([lo, la]) => lo > -125 && lo < 95 && la > -58) && r.p.every(([lo]) => lo > -31)), lakes: RV.lakes.filter(l => midLon(l.p) > -30) };
  // relief rasters (map_style v2): rows in MAP B's Miller-ish Y (d2/ap_scenes.js MY), x = lon −180…180
  const MYd = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * lat * D)) / D;
  const RM = MAPSTYLE.RELIEF.meta, rowF = lat => cl((-MYd(lat) - RM.y0) / (RM.h / RM.ppd), 0, 1);
  const GCACHE = new Map();
  function geo(u) {
    const key = u.toFixed(5); let g = GCACHE.get(key); if (g) return g;
    const f = (lo, la) => P(lo, la, u), ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const o of REG) { const p = new Path2D(); let b = [1e9, 1e9, -1e9, -1e9];
      for (const r of o.r) { r.forEach(([lo, la], i) => { const [x, y] = f(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }); p.closePath(); }
      ctry.push({ id: o.id, p, b, col: o.col }); if (o.id !== '012') { NH.addPath(p); K[o.kind].addPath(p); } }
    for (const r of LANDR) { r.forEach(([lo, la], i) => { const [x, y] = f(lo, la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    const strips = []; for (let la = -56; la < 84; la += 1) { const yt = f(0, la + 1)[1], yb = f(0, la)[1]; strips.push([rowF(la + 1), rowF(la), PI * kx(la + .5, u), yt, yb - yt + .0006]); }
    g = { u, ctry, byId: Object.fromEntries(ctry.map(o => [o.id, o])), NH, K, LAND, strips, BORDS: MAPSTYLE.smoothLines(BORDL, f), RIV: MAPSTYLE.riverPaths(RIVS, f), LK: MAPSTYLE.lakePaths(RIVS, f) };
    if (GCACHE.size > 5) GCACHE.delete(GCACHE.keys().next().value); GCACHE.set(key, g); return g;
  }
  geo(0); geo(1);

  // ---------- Greenland's outline: Mercator shape (home) ↔ true shape (Equal Earth units, ga_layout) — the same vertices ----------
  const GLR = GEO.countries['304'].r.slice().sort((a, b) => b.length - a.length)[0];
  const GL_M = GLR.map(([lo, la]) => P(lo, la, 0)), GL_MC = GL_M.reduce((a, q) => [a[0] + q[0] / GL_M.length, a[1] + q[1] / GL_M.length], [0, 0]);
  const SH_M = GL_M.map(([x, y]) => [x - GL_MC[0], y - GL_MC[1]]), SH_E = LAY.shape.map(([x, y]) => [x, -y]);
  const shapeAt = k => k <= 0 ? SH_M : k >= 1 ? SH_E : SH_M.map((q, i) => lerpA(q, SH_E[i], k));
  const bbOf = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const GL_HOME = u => { const s = GLR.reduce((a, [lo, la]) => { const q = P(lo, la, u); return [a[0] + q[0], a[1] + q[1]]; }, [0, 0]); return [s[0] / GLR.length, s[1] / GLR.length]; };
  // where the Mercator sheet is laid over Africa (covers most of it), and the copies (EE, north-up → Y down, rotation −a)
  const AF_LL = [19, 3];
  const COP = LAY.copies.map(([x, y, a], i) => ({ i, X: x, Y: -y, rot: -a }));
  const AF_E = P(...AF_LL, 1);
  COP.sort((a, b) => Math.hypot(a.X - AF_E[0], a.Y - AF_E[1]) - Math.hypot(b.X - AF_E[0], b.Y - AF_E[1]));
  const HERO_SLOT = COP.shift();                          // the nearest slot = where the hero sheet settles («1»)
  COP.sort((a, b) => a.Y - b.Y);                          // north → south
  const C2 = COP.splice(0, 1)[0], C3 = COP.splice(COP.length - 1, 1)[0];
  const W1 = COP.slice(0, 5), W2 = COP.slice(5);
  const COPIES = [{ ...C2, n: 2, fall: FALL[2] }, { ...C3, n: 3, fall: FALL[3] }, ...W1.map((q, k) => ({ ...q, n: 4 + k, fall: [FALL.w1[0] + .03 * k, FALL.w1[1]] })),
    ...W2.map((q, k) => ({ ...q, n: 9 + k, fall: [FALL.w2[0] + .03 * k, FALL.w2[1]] }))];
  const DZFIT = { X: LAY.algeria[0], Y: -LAY.algeria[1], rot: -LAY.algeria[2] };
  const rotNear = (from, to) => { let d = to - from; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return from + d; };

  // ---------- С5b: the paint. Greenland's true outline flows into Algeria from the north; the filled part has EXACTLY Greenland's
  // area (Equal Earth = equal area), so the paint ends at a level line and the south strip of Algeria stays empty ----------
  const sArea = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return s / 2; };
  const cOf = r => { let a = 0, x = 0, y = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const k = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += k; x += (r[j][0] + r[i][0]) * k; y += (r[j][1] + r[i][1]) * k; } return [x / (3 * a), y / (3 * a)]; };
  const clipY = (r, yc) => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], ia = a[1] <= yc, ib = b[1] <= yc; if (ia) o.push(a); if (ia !== ib) { const t = (yc - a[1]) / (b[1] - a[1]); o.push([a[0] + t * (b[0] - a[0]), yc]); } } return o; };
  const resample = (r, n) => { const L = [0]; for (let i = 1; i <= r.length; i++) L.push(L[i - 1] + Math.hypot(r[i % r.length][0] - r[i - 1][0], r[i % r.length][1] - r[i - 1][1]));
    const out = []; let j = 0; for (let k = 0; k < n; k++) { const s = k / n * L[r.length]; while (L[j + 1] < s) j++; const t = (s - L[j]) / (L[j + 1] - L[j] || 1), a = r[j], b = r[(j + 1) % r.length]; out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } return out; };
  const DZR = GEO.countries['012'].r.slice().sort((a, b) => b.length - a.length)[0].map(([lo, la]) => P(lo, la, 1));
  const A_GL = Math.abs(sArea(SH_E)), A_DZ = Math.abs(sArea(DZR));
  const YCUT = (() => { let lo = Math.min(...DZR.map(q => q[1])), hi = Math.max(...DZR.map(q => q[1])); for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (Math.abs(sArea(clipY(DZR, m))) < A_GL) lo = m; else hi = m; } return (lo + hi) / 2; })();
  const TGT = clipY(DZR, YCUT), TC = cOf(TGT), CS = cOf(SH_E);
  const ROT5 = [PI / 2, -PI / 2].map(a => rotNear(HERO_SLOT.rot, a)).sort((a, b) => Math.abs(a - HERO_SLOT.rot) - Math.abs(b - HERO_SLOT.rot))[0];   // lying sideways: sticks out over land, not into the sea
  const rotP = ([x, y], a) => [cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y];
  const X5 = [TC[0] - rotP(CS, ROT5)[0], TC[1] - rotP(CS, ROT5)[1]];   // the sheet's origin so that its area centre lands on the paint's
  const NP = 900;
  const PS = (() => { let s = resample(SH_E.map(q => rotP([q[0] - CS[0], q[1] - CS[1]], ROT5)), NP), t = resample(TGT.map(q => [q[0] - TC[0], q[1] - TC[1]]), NP);
    if (Math.sign(sArea(s)) !== Math.sign(sArea(t))) t.reverse();
    let best = 0, bd = 1e18; for (let k = 0; k < NP; k += 3) { let d = 0; for (let i = 0; i < NP; i += 3) { const a = s[i], b = t[(i + k) % NP]; d += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; } if (d < bd) { bd = d; best = k; } }
    t = t.map((_, i) => t[(i + best) % NP]); const y0 = Math.min(...t.map(q => q[1])), y1 = Math.max(...t.map(q => q[1]));
    return { s, t, q: t.map(q => (q[1] - y0) / (y1 - y0)) }; })();
  function pourPts(w, T) {   // w 0 → Greenland (lying sideways), 1 → the paint in Algeria; the area is held at Greenland's all the way
    const pts = PS.s.map((a, i) => { const k = ease.io(cl(w * 1.45 - .45 * PS.q[i], 0, 1)), b = PS.t[i], wob = .006 * sin(PI * k) * sin(i * .21 + T * 11);
      return [lerp(a[0], b[0], k) + wob, lerp(a[1], b[1], k) - wob]; });
    const f = cl(Math.sqrt(A_GL / Math.max(1e-9, Math.abs(sArea(pts)))), .8, 1.25), c0 = cOf(pts);
    return pts.map(([x, y]) => [c0[0] + (x - c0[0]) * f, c0[1] + (y - c0[1]) * f]);
  }

  // ---------- camera: keys [t, lon, lat, sx, sy, p (px per unit), easing of the segment that ENDS here]; the anchor follows the morph ----------
  // hook (owner, stop 1): only Greenland and Africa, as big as the 9:16 frame allows with the caption on top and ZA's face above y 1500
  const HV = { A: [[-6.44, 30, 540, 1020, 530], { GL: [-40, 66.5], DZ: [-0.5, 34.5], NG: [3.5, 8], CD: [29.5, 2], ZA: [19.5, -33.5] }], B: [[-10.22, 30, 540, 1040, 470], { GL: [-40, 66.5], DZ: [-7.5, 28.5], NG: [10.5, 12.5], CD: [28.5, -4.5], ZA: [20, -33.5] }], C: [[-10.22, 30, 540, 1040, 470], { GL: [-40, 66.5], DZ: [-0.5, 34.5], NG: [3.5, 8], CD: [29.5, 2], ZA: [19.5, -33.5] }, 115] }[window.GA_HV || 'C'];
  // fix3 (owner): frame 0 = the WHOLE Mercator Greenland (83.6°N … 59.8°N) and the whole of Africa (37°N … 34.8°S) — on Mercator they are
  // the same size (GL 1.58 × 1.08 units, Africa 1.35 × 1.20), the old frame cut ~170 px of Greenland off the top. p 440: GL top ≈ y 40,
  // Cape Agulhas ≈ y 1600; the caption lies over the north of Greenland (soft shade), GL's ball face below it
  if (!window.GA_HV || window.GA_HV === 'C') HV[0] = [-11, 30, 540, 1072, 440];
  const HOOK = HV[0];   // fix2: bigger and higher, so 4 Africa balls r 115 stand apart on their own countries
  const CAMK = [[0, ...HOOK], [2.0, HOOK[0], 30, 540, HOOK[3], HOOK[4] + 3], [LAND1 - .25, -11, 30, 540, 1181, 449], [DROP, -11, 30, 540, 1181, 452],
    [MORPH[1], -11, 30, 540, 1060, 454], [PUSH1[0], -11, 30, 540, 1060, 456], [PUSH1[1], -40, 66.5, 540, 1150, 1700, 'o'], [PULL[0], -40, 66.5, 540, 1150, 1770],
    [PULL[1], 6, 4, 520, 1170, 690, 'o'], [DIP, 6, 4, 520, 1170, 712], [PUSH2[0], 6, 4, 520, 1170, 720], [PUSH2[1], 2.5, 28, 540, 1090, 1700, 'o'],
    [LOOP, 2.5, 28, 540, 1090, 1770], [END, ...HOOK]];
  function camAt(T) {
    const u = uAt(T); let k = CAMK[CAMK.length - 1].slice(1, 6);
    for (let i = 1; i < CAMK.length; i++) if (T <= CAMK[i][0]) { const a = CAMK[i - 1], b = CAMK[i], f = b[6] === 'o' ? ease.o : b[6] === 'i' ? ease.i : ease.io, w = f(seg(T, a[0], b[0]));
      k = [lerp(a[1], b[1], w), lerp(a[2], b[2], w), lerp(a[3], b[3], w), lerp(a[4], b[4], w), Math.exp(lerp(Math.log(a[5]), Math.log(b[5]), w))]; break; }
    const [cx, cy] = P(k[0], k[1], u);
    const sh = 9 * pulse(T - LAND1, .02, .12) + 16 * pulse(T - DROP, .02, .16) + 7 * pulse(T - B(6), .02, .1) + 7 * pulse(T - B(8), .02, .1) + 7 * pulse(T - B(10), .02, .1)
      + 10 * pulse(T - B(11), .02, .12) + 12 * pulse(T - B(12), .02, .14) + 18 * pulse(T - DROP2, .02, .18);
    return { cx, cy, p: k[4], ox: k[2] + sh * sin(T * 73), oy: k[3] + sh * cos(T * 61), u };
  }
  const SX = (cam, [X, Y]) => [cam.ox + (X - cam.cx) * cam.p, cam.oy + (Y - cam.cy) * cam.p];
  const setW = (c, cam, ks) => c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p));

  // ---------- flags on land / sheets ----------
  const ASPF = { GL: 1.5, DZ: 1.5 };
  function flagFit(c, code, bb) {   // the flag fitted to the box height (or width), its field continued outside
    const w0 = bb[2] - bb[0], h0 = bb[3] - bb[1]; let h = h0, w = h * ASPF[code]; if (w < w0) { w = w0; h = w / ASPF[code]; }
    const x = (bb[0] + bb[2]) / 2 - w / 2, y = (bb[1] + bb[3]) / 2 - h / 2, X0 = bb[0] - w0, X1 = bb[2] + w0, Y0 = bb[1] - h0, Y1 = bb[3] + h0;
    if (code === 'GL') { c.fillStyle = '#FFFFFF'; c.fillRect(X0, Y0, X1 - X0, y + h / 2 - Y0); c.fillStyle = '#C8102E'; c.fillRect(X0, y + h / 2, X1 - X0, Y1 - y - h / 2); }
    else { c.fillStyle = '#006233'; c.fillRect(X0, Y0, x + w / 2 - X0, Y1 - Y0); c.fillStyle = '#FFFFFF'; c.fillRect(x + w / 2, Y0, X1 - x - w / 2, Y1 - Y0); }
    FUA.FLAG[code](c, x, y, w, h, {});
  }
  const aGLland = T => T < 2.05 ? 1 : T < 2.3 ? 1 - seg(T, 2.05, 2.3) : T > END - .12 ? seg(T, END - .12, END) : 0;
  const aDZ = T => T < DZ_FLAG[0] ? 0 : T < DZ_FLAG[1] ? ease.io(seg(T, DZ_FLAG[0], DZ_FLAG[1])) : T < DZ_FLAG_OUT[0] ? 1 : 1 - ease.io(seg(T, DZ_FLAG_OUT[0], DZ_FLAG_OUT[1]));

  // ---------- map (style B v2) ----------
  const LOG3 = Math.log(3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  // the rasters are warped strip by strip into a screen-size layer ONCE per image (no clip = fast), then laid on with the clips
  const OFF = {};
  function layer(name, img, cam, ks, vb) {
    const cv = OFF[name] || (OFF[name] = document.createElement('canvas')), W0 = Math.round(1080 * ks), H0 = Math.round(1920 * ks);
    if (cv.width !== W0 || cv.height !== H0) { cv.width = W0; cv.height = H0; }
    const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W0, H0); setW(o, cam, ks); o.imageSmoothingQuality = 'low';
    const W = img.width, H = img.height, g = geo(cam.u);
    for (const [r0, r1, hw, yt, yh] of g.strips) { if (yt + yh < vb[1] || yt > vb[3]) continue;
      const x0 = Math.max(-hw, vb[0]), x1 = Math.min(hw, vb[2]); if (x1 <= x0) continue;
      const s0 = (x0 / hw + 1) / 2 * W, s1 = (x1 / hw + 1) / 2 * W, sy = r0 * H, sh = Math.max(1, (r1 - r0) * H);
      o.drawImage(img, s0, sy, Math.max(1, s1 - s0), sh, x0, yt, x1 - x0, yh); }
    return cv;
  }
  function relief(c, g, vb, cam, ks) {
    const R = MAPSTYLE.RELIEF; if (!R.img) return;
    const dark = layer('dark', R.img.dark, cam, ks, vb), tint = layer('tint', R.img.tint, cam, ks, vb), rel = layer('relief', R.img.relief, cam, ks, vb);
    const put = (cv, clip, a = 1, op = 'source-over') => { c.save(); setW(c, cam, ks); c.clip(g.NH); if (clip) c.clip(clip); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = op; c.drawImage(cv, 0, 0); c.restore(); };
    put(dark, g.K.light, .35); put(dark, g.K.dark); put(tint, g.K.green); put(rel, null, 1, 'soft-light');
    setW(c, cam, ks);
  }
  function drawMap(c, cam, T, ks) {
    const g = geo(cam.u), p = cam.p, pdeg = p * D, SP = cl(pdeg * 14.6, 150, 600), us = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const V = { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; }, plane: (c2, k2, x, y) => { const [sx, sy] = SX(cam, [x, y]); c2.setTransform(k2 * p, 0, 0, -k2 * p, k2 * sx, k2 * sy); }, eye: [cam.cx, cam.cy] };
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    MAPSTYLE.cloudShadows(c, T, ks, vb, { dark: 0 }, V, { cell: 3 ** Math.round(Math.log(520 / p) / LOG3) });
    const all = new Path2D(); all.addPath(g.LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    const aG = aGLland(T), aD = aDZ(T);
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam, ks); c.lineJoin = 'round';
      const vis = g.ctry.filter(o => !(o.b[2] < vb[0] || o.b[0] > vb[2] || o.b[3] < vb[1] || o.b[1] > vb[3]));
      for (const o of vis) { c.fillStyle = o.col; c.fill(o.p);
        const a = o.id === '304' ? aG : o.id === '012' ? aD : 0;
        if (a > .01) { c.save(); c.clip(o.p); c.globalAlpha = a; flagFit(c, o.id === '304' ? 'GL' : 'DZ', o.id === '304' ? bbOf(GL_M) : o.b); c.restore(); } }
      relief(c, g, vb, cam, ks);
      for (const o of vis) MAPSTYLE.countryVolume(c, o.p, us, o.id === '012' ? .8 : 1);
      MAPSTYLE.rivers(c, g.RIV, us, vb, g.NH);
      MAPSTYLE.borders(c, g.BORDS, us);
      if (aD > .01) { c.globalAlpha = aD; c.strokeStyle = '#10223A'; c.lineWidth = .022 * us; c.stroke(g.byId['012'].p); c.globalAlpha = 1; }
      c.save(); c.clip(g.NH); MAPSTYLE.lakes(c, g.LK.all, us); c.restore(); MAPSTYLE.lakes(c, g.LK.big, us);
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
    return { us, SP };
  }

  // ---------- sheets: Greenland's outline with its flag (the hero's sheet and the 14 copies) ----------
  // s = { pts (world, Y down, centred), X, Y (world centre), rot, lift (0…1: shadow + a little bigger), a (alpha), dy (screen px up), sc }
  function sheet(c, cam, ks, s, id) {
    const [sx, sy] = SX(cam, [s.X, s.Y]), p = cam.p * (s.sc || 1) * (1 + .07 * (s.lift || 0)), lw = Math.max(3, Math.min(9, .0065 * cam.p));
    const path = new Path2D(); s.pts.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y)); path.closePath();
    const bb = bbOf(s.pts);
    c.save(); c.globalAlpha = s.a ?? 1;
    // drop shadow on the map (grows with the lift)
    const off = 6 + 38 * (s.lift || 0), flat = s.flat || 0;   // flat: paint lying in the land (no shadow)
    if (flat < .99) { c.setTransform(ks * p, 0, 0, ks * p, ks * (sx + off * .6), ks * (sy - (s.dy || 0) + off)); c.rotate(s.rot || 0);
      c.fillStyle = `rgba(3,20,50,${(.32 + .1 * (s.lift || 0)) * (1 - flat)})`; c.fill(path); }
    c.setTransform(ks * p, 0, 0, ks * p, ks * sx, ks * (sy - (s.dy || 0))); c.rotate(s.rot || 0);
    c.save(); c.clip(path);
    if (s.fr) { c.rotate(s.fr); flagFit(c, 'GL', bbOf(s.pts.map(q => rotP(q, -s.fr)))); c.rotate(-s.fr); } else flagFit(c, 'GL', bb);
    // bevel: light upper left, shade lower right (in screen px → local units)
    const u = 1 / p; c.lineJoin = 'round';
    c.translate(-3 * u, -4 * u); c.strokeStyle = 'rgba(20,0,30,.35)'; c.lineWidth = 12 * u; c.stroke(path);
    c.translate(6 * u, 8 * u); c.strokeStyle = 'rgba(255,255,240,.4)'; c.lineWidth = 7 * u; c.stroke(path);
    c.restore();
    c.strokeStyle = INK; c.lineWidth = lw * u; c.stroke(path);
    c.restore(); c.setTransform(ks, 0, 0, ks, 0, 0);
    if (id) { const cr = cos(s.rot || 0), sr = sin(s.rot || 0); let b = [1e9, 1e9, -1e9, -1e9];
      for (const [x, y] of s.pts) { const X = sx + p * (cr * x - sr * y), Y = sy - (s.dy || 0) + p * (sr * x + cr * y); b = [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)]; }
      ob(c, 'o_' + id, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.min(b[2] - b[0], b[3] - b[1]) / 2); if ((s.a ?? 1) > .5) bxl(c, id, ...b); }   // the box AFTER its own object (else the object «covers» it)
  }
  // the hero's sheet over time
  function heroSheet(T, u) {
    const k = 1 - u;   // shape: Mercator (u = 0) … true (u = 1)
    if (T < LIFT[0] || T >= END - 1e-6) return { pts: SH_M, X: GL_MC[0], Y: GL_MC[1], rot: 0, lift: 0 };
    if (T < LAND1 + .2) {   // С2: peel off home → glide to Africa → land on the beat
      const w = ease.io(seg(T, LIFT[0], LAND1)), A = GL_MC, Bp = P(...AF_LL, 0), arc = sin(PI * w) * .55;
      const lift = T < LAND1 ? Math.min(1, seg(T, LIFT[0], LIFT[0] + .25) * 1.2) * (1 - seg(T, LAND1 - .18, LAND1)) : 0;
      return { pts: SH_M, X: lerp(A[0], Bp[0], w), Y: lerp(A[1], Bp[1], w) - arc, rot: .12 * sin(PI * w), lift, sc: 1 + .06 * pulse(T - LAND1, .02, .12) * -1 };
    }
    if (T < SLOT1[0]) { const A = P(...AF_LL, u); return { pts: shapeAt(u), X: A[0], Y: A[1], rot: 0, lift: 0, sc: 1 - .03 * sin(T * 9) * seg(T, DROP, DROP + .3) * (1 - seg(T, MORPH[1] - .2, MORPH[1])) }; }
    if (T < FLY2[0]) { const w = ease.io(seg(T, SLOT1[0], SLOT1[1])), A = P(...AF_LL, 1);
      return { pts: SH_E, X: lerp(A[0], HERO_SLOT.X, w), Y: lerp(A[1], HERO_SLOT.Y, w), rot: lerp(0, HERO_SLOT.rot, w), lift: sin(PI * w) * .8, sc: 1 + .05 * pulse(T - SLOT1[1], .02, .12) }; }
    if (T < POUR[0]) { const w = ease.io(seg(T, FLY2[0], FLY2[1]));
      return { pts: SH_E, X: lerp(HERO_SLOT.X, X5[0], w), Y: lerp(HERO_SLOT.Y, X5[1], w) - sin(PI * w) * .06, rot: lerp(HERO_SLOT.rot, ROT5, w), lift: sin(PI * w) }; }
    // the paint: С5b pours in, holds; С6 gathers back into the sideways Greenland
    const pw = T < UNPOUR[0] ? seg(T, POUR[0], POUR[1]) : 1 - seg(T, UNPOUR[0], UNPOUR[1]);
    if (T < FLY3[0] && pw > 0) { const k = ease.io(pw); return { pts: pourPts(pw, T), X: TC[0], Y: TC[1], rot: 0, fr: lerp(ROT5, 0, k), flat: k, paint: 1 }; }
    // С6: back home, growing to Mercator size with the morph, lands on the loop point
    const w = ease.io(seg(T, FLY3[0], FLY3[1])), H = GL_HOME(u);   // home centre in the current projection
    const homeX = lerp(H[0], GL_MC[0], 1 - u), homeY = lerp(H[1], GL_MC[1], 1 - u), r0 = rotNear(0, ROT5);
    return { pts: shapeAt(u), X: lerp(X5[0], homeX, w), Y: lerp(X5[1], homeY, w) - sin(PI * w) * .12, rot: lerp(r0, 0, w), lift: Math.min(1, seg(T, FLY3[0], FLY3[0] + .2)) * (1 - seg(T, END - .25, END)) };
  }
  function drawCopies(c, cam, T, ks) {
    if (T < FALL[2][0] || T >= FADE[1]) return;
    for (const q of COPIES) {
      if (T < q.fall[0]) continue;
      const w = seg(T, q.fall[0], q.fall[1]), fall = 1 - ease.i(w), land = pulse(T - q.fall[1], .02, .1);
      const out = seg(T, FADE[0] + .03 * (q.n % 5), FADE[1]), a = (1 - ease.io(out)) * Math.min(1, w * 3);
      sheet(c, cam, ks, { pts: SH_E, X: q.X, Y: q.Y, rot: q.rot + fall * .5, lift: fall, dy: fall * 520, sc: (1 + .35 * fall) * (1 - .25 * ease.io(out)) * (1 + .05 * land), a }, `copy${q.n}`);
    }
  }

  // ---------- balls ----------
  // mouths (stop-list p.10: never two balls with the same mouth in a frame; open mouths only with a speech window, see SPEECH)
  // [t, mouth, brow, speech end (open mouths)]
  const MOUTHS = {
    GL: [[0, 'smugP', 'up'], [1.1, 'sideTongueP', 'up'], [1.6, 'smugP', 'up'], [2.05, 'pressP', 'angry'], [2.8, 'smugP', 'up'], [3.35, 'laughP', 'up', 3.95], [3.95, 'smugP', 'up'],
      [5.0, 'wavyP', 'worried'], [5.55, 'ohP', 'worried', 6.0], [6.0, 'wavyP', 'worried'], [7.0, 'gaspP', 'worried', 7.45], [7.45, 'wavyP', 'worried'], [7.908, 'flatP', 'worried'],
      [11.98, 'gaspP', 'worried', 12.45], [12.45, 'wavyP', 'worried'], [12.6, 'puffP', 'worried'], [13.2, 'smileT', 'worried'], [14.306, 'gaspP', 'worried', 14.85], [14.85, 'wavyP', 'worried'],
      [15.8, 'flatP', 'angry'], [16.632, 'puffP', 'angry'], [17.6, 'smugP', 'up']],
    DZ: [[0, 'flatP', 'angry'], [1.0, 'hmP', 'angry'], [2.1, 'flatP', 'angry'], [3.5, 'roarT', 'angry', 4.15], [4.15, 'tightT', 'angry'], [5.0, 'hmP', 'sly'], [5.45, 'smileT', 'sly'],
      [7.908, 'tightT', 'up'], [10.234, 'smugP', 'up'], [12.561, 'hmP', 'sly'], [13.0, 'tightT', 'sly'], [14.306, 'smugP', 'sly'], [15.2, 'grinT', 'up', 15.7], [15.7, 'smugP', 'sly'],
      [16.632, 'hmP', 'sly'], [17.5, 'flatP', 'angry']],
    NG: [[0, 'pressP', 'worried'], [1.3, 'tightT', 'worried'], [2.1, 'puffP', 'angry'], [3.4, 'ohP', 'worried', 3.9], [3.9, 'flatP', 'angry'], [5.0, 'pressP', 'sly'],
      [5.6, 'laughP', 'up', 6.15], [6.15, 'sideTongueP', 'up'], [7.908, 'smileT', 'up'], [9.653, 'wheeP', 'up', 10.1], [10.1, 'smileT', 'up'], [12.561, 'flatP', 'sly'],
      [14.306, 'laughP', 'up', 14.8], [14.8, 'sideTongueP', 'up'], [16.632, 'pressP', 'sly']],
    CD: [[0, 'puffP', 'angry'], [1.0, 'chewT', 'angry'], [2.1, 'yellT', 'angry', 2.6], [2.6, 'wavyP', 'angry'], [3.55, 'pressP', 'angry'], [4.15, 'yellT', 'angry', 4.7], [4.7, 'puffP', 'angry'],
      [5.0, 'tongueP', 'up', 5.5], [5.5, 'smugP', 'up'], [7.908, 'hmP', 'up'], [10.234, 'wheeP', 'up', 10.7], [10.7, 'chewT', 'up'], [12.561, 'sideTongueP', 'sly'],
      [14.306, 'tightT', 'up'], [15.2, 'wheeP', 'up', 15.7], [15.7, 'smileT', 'up'], [16.632, 'chewT', 'sly'], [17.6, 'puffP', 'angry']],
    ZA: [[0, 'tightT', 'angry'], [1.25, 'wavyP', 'angry'], [2.1, 'tightT', 'angry'], [3.4, 'chewT', 'angry'], [5.0, 'laughP', 'up', 5.5], [5.5, 'tightT', 'sly'], [7.908, 'smugP', 'up'],
      [10.234, 'laughP', 'up', 10.7], [10.7, 'pressP', 'up'], [14.306, 'smileT', 'up'], [15.2, 'laughP', 'up', 15.7], [15.7, 'pressP', 'up'], [16.632, 'flatP', 'angry'], [17.4, 'tightT', 'angry']] };
  const SPEECH = Object.entries(MOUTHS).flatMap(([who, l]) => l.filter(e => e[3]).map(e => ({ who, start: e[0], end: e[3] })));
  const mouthAt = (id, T) => { const l = MOUTHS[id]; let e = l[0]; for (const q of l) if (T >= q[0]) e = q; return e; };
  function baseBall(id, x, y, r, T, ph = 0) { const br = 1 + .025 * sin(T * 3.1 + ph); const [, m, brow, sp] = mouthAt(id, T);
    return { id, x, y, r, t: T, sx: br, sy: 2 - br, look: [0, 0], brow, lid: .2, squint: .25, mouth: m, mouthK: sp ? 1 + .15 * sin(T * 26) : 1, rot: .04 * sin(T * 2.4 + ph), under: [], over: [], props: [], inside: [], deep: .06 }; }
  function finish(b, seed) { if (blink(b.t, seed) && !b.happy && !b.wide) b.lid = 1; return b; }
  // fix3 loop seam: DRY = only build the ball (its pose at T − END), BL = those poses + weight → blended into the real ball before drawing
  let DRY = false, BL = null; const BALLCV = {};
  const BLK = ['x', 'y', 'r', 'sx', 'sy', 'rot', 'air', 'lid', 'squint', 'mouthK'];
  function put(c, b, seed) {
    finish(b, seed); if (DRY) return b;
    const b0 = BL && BL[b.id];
    if (!b0) { FUF.ball(c, b); return b; }
    // the pose numbers are blended; what runs on the ball's own clock (hat/cloth sway, the inner wobble of FUF.ball) is cross-faded:
    // the same blended ball drawn once more with frame 0's clock and outfit closures, laid on with alpha w
    const w = BL.w; for (const k of BLK) if (typeof b[k] === 'number' && typeof b0[k] === 'number') b[k] = lerp(b[k], b0[k], w);
    b.look = lerpA(b.look, b0.look, w); FUF.ball(c, b);
    const b2 = { ...b, t: b0.t, over: b0.over, under: b0.under, inside: b0.inside, props: b0.props };
    const cv = BALLCV.cv || (BALLCV.cv = document.createElement('canvas'));
    if (cv.width !== c.canvas.width || cv.height !== c.canvas.height) { cv.width = c.canvas.width; cv.height = c.canvas.height; }
    const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cv.width, cv.height); o.setTransform(c.getTransform());
    const tl = window.TL; window.TL = null; try { FUF.ball(o, b2); } finally { window.TL = tl; }   // the checks see the ball once
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = w; c.drawImage(cv, 0, 0); c.restore(); return b;
  }
  // emotion snap: a short squash when the mouth changes
  // (fix3: the mouth at t 0 is the loop's continuing mouth, not a change → no snap on frame 0; it made every ball squash at the seam)
  const snapK = (id, T) => { const l = MOUTHS[id]; let d = 9; for (const q of l) if (T >= q[0] && q[0] > 0) d = T - q[0]; return pulse(d, .03, .08); };
  // hops: airborne [t0, t0 + dur], height h (in radii)
  const hopAir = (T, t0, dur, h) => { const w = (T - t0) / dur; return w > 0 && w < 1 ? 4 * w * (1 - w) * h : 0; };
  const hopLand = (T, t0, dur) => pulse(T - t0 - dur, .02, .09);

  // ---- outfits (ball-local, r = radius, ground at +r) ----
  const furHat = t => (c, r) => { c.save(); c.translate(0, -.78 * r); c.rotate(-.06 + .03 * sin(t * 2.2));
    c.fillStyle = '#5E4030'; c.strokeStyle = INK; c.lineWidth = .045 * r; c.beginPath(); c.ellipse(0, -.06 * r, .74 * r, .36 * r, 0, PI, TAU); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,230,200,.25)'; c.beginPath(); c.ellipse(-.25 * r, -.24 * r, .22 * r, .08 * r, -.3, 0, TAU); c.fill();
    for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI, x = cos(a) * .78 * r, y = sin(a) * .3 * r + .02 * r, rr = (.14 + .03 * hash(i * 3.1)) * r * (1 + .05 * sin(t * 4 + i));
      c.fillStyle = i % 2 ? '#F6F2EA' : '#E4DDD2'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.lineWidth = .03 * r; c.stroke(); }
    c.restore(); };
  const beadCollar = () => (c, r) => { c.save(); c.beginPath(); c.rect(-r, .74 * r, 2 * r, .3 * r); c.clip(); c.fillStyle = '#16151C'; c.fillRect(-r, .74 * r, 2 * r, .3 * r);
    const cols = ['#E8323C', '#2D6BE0', '#F4C21B', '#FFFFFF', '#2BA84A']; for (let row = 0; row < 3; row++) for (let i = -12; i <= 12; i++) { c.fillStyle = cols[(i + row * 2 + 40) % 5]; c.beginPath(); c.arc(i * .085 * r + (row % 2) * .04 * r, (.8 + row * .07) * r, .03 * r, 0, TAU); c.fill(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.68 * r, .74 * r); c.quadraticCurveTo(0, .79 * r, .68 * r, .74 * r); c.stroke(); };
  const turban = t => (c, r) => { c.save(); c.translate(0, -.8 * r); c.rotate(.05 + .02 * sin(t * 2));
    c.strokeStyle = INK; c.lineWidth = .04 * r;
    // the tail of the chèche hanging behind on the right, swaying
    c.fillStyle = '#E9EEF7'; c.beginPath(); c.moveTo(.45 * r, -.05 * r); c.quadraticCurveTo(.95 * r + .06 * r * sin(t * 3), .35 * r, .78 * r + .08 * r * sin(t * 3.4), .78 * r); c.lineTo(.6 * r, .72 * r); c.quadraticCurveTo(.7 * r, .3 * r, .3 * r, .05 * r); c.closePath(); c.fill(); c.stroke();
    for (const [y, w, h, col] of [[.08, .78, .2, '#F4F6FB'], [-.08, .7, .2, '#2E4C9A'], [-.24, .58, .19, '#F4F6FB'], [-.38, .4, .15, '#2E4C9A']]) { c.fillStyle = col; c.beginPath(); c.ellipse(0, y * r, w * r, h * r, -.06, 0, TAU); c.fill(); c.stroke(); }
    c.restore(); };
  // the leopard-skin toque (owner, stop 1: read as cheese → real rosettes: broken black rings around a darker-orange centre, plus small
  // solid spots, a warm fur gradient and a furry top edge)
  const leopardToque = t => (c, r) => { c.save(); c.translate(.05 * r, -.86 * r); c.rotate(.08 + .02 * sin(t * 2.3));
    // a cylinder toque (slightly wider at the top, round top edge with fur), seen a little from the front
    const P2 = new Path2D(); P2.moveTo(-.46 * r, .1 * r); P2.lineTo(-.54 * r, -.5 * r);
    for (let i = 0; i <= 14; i++) { const a = PI + i / 14 * PI, x = cos(a) * .54 * r, y = -.5 * r + sin(a) * .16 * r - (i % 2 ? .03 * r : 0); P2.lineTo(x, y); }   // the fur rim
    P2.lineTo(.46 * r, .1 * r); P2.quadraticCurveTo(0, .24 * r, -.46 * r, .1 * r); P2.closePath();
    const g = c.createLinearGradient(-.5 * r, 0, .5 * r, 0); g.addColorStop(0, '#E39A22'); g.addColorStop(.35, '#F7C04A'); g.addColorStop(1, '#C97E16'); c.fillStyle = g; c.fill(P2);
    c.save(); c.clip(P2);
    const ros = [[-.36, -.5], [-.05, -.58], [.27, -.52], [-.44, -.2], [-.16, -.27], [.13, -.3], [.4, -.22], [-.3, .04], [-.01, .02], [.28, .04]];
    ros.forEach(([x0, y0], k) => { const x = x0 * r + (hash(k * 3.3) - .5) * .04 * r, y = y0 * r, R = (.085 + .015 * hash(k * 1.9)) * r;
      c.fillStyle = '#B8620E'; c.beginPath(); c.ellipse(x, y, R * .8, R * .66, 0, 0, TAU); c.fill();   // the darker centre
      c.fillStyle = '#120A04'; for (let j = 0; j < 4; j++) { const a = (j + .15) / 4 * TAU + hash(k) * TAU; if (j === 3 && hash(k * 5) < .5) continue;   // a broken black ring
        c.beginPath(); c.ellipse(x + cos(a) * R, y + sin(a) * R * .85, R * .52, R * .3, a + PI / 2, 0, TAU); c.fill(); } });
    c.fillStyle = '#120A04'; for (let j = 0; j < 9; j++) { c.beginPath(); c.arc((hash(j * 5.1) - .5) * .95 * r, (-.62 + hash(j * 2.3) * .74) * r, (.022 + .012 * hash(j)) * r, 0, TAU); c.fill(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.lineJoin = 'round'; c.stroke(P2); c.restore(); };
  const glove = (side, hx, hy, a, kind, s = .3) => (c, r) => FUF.glove(c, side * .82 * r, .2 * r, hx * r, hy * r, s * r, a, kind, { sleeve: '#F4EEE3' });
  const sweat = (k, side = 1) => (c, r) => { if (k <= 0) return; c.fillStyle = '#9FE3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; const y = -.45 * r + k * .35 * r, x = side * .78 * r;
    c.beginPath(); c.moveTo(x, y - .16 * r); c.quadraticCurveTo(x + .1 * r, y, x, y + .06 * r); c.quadraticCurveTo(x - .1 * r, y, x, y - .16 * r); c.fill(); c.stroke(); };

  // ---- ground points (lon, lat) and world radii ----
  // hook (owner, stop 1): the Africa balls 2× bigger — spread over Africa so no face is covered (points checked inside their countries)
  const HOME = HV[1];   // fix2 (owner, variant C): the hook has only DZ (north) and ZA (south) r 115, the middle of Africa stays open
  // NG and CD pop out onto their countries at the start of С2, indignant; they pop back down before the loop point (frame 0 has no NG/CD)
  const POP_IN = [SB[1], SB[1] + .32], POP_OUT = [17.55, 17.95];
  const popK = T => T < POP_IN[0] || T >= POP_OUT[1] ? 0 : T < POP_IN[1] ? ease.back(seg(T, ...POP_IN)) : T >= POP_OUT[0] ? 1 - ease.io(seg(T, ...POP_OUT)) : 1;
  const DZ_FRONT = [-1.5, 31], GL_PAINT = [9, 31];   // С5b: both stand in the north of Algeria, the paint and the empty south strip stay free
  const glR = T => { const big = .32, small = .1;   // fix3: .3 → .32 — the hook map is smaller (p 440), the ball keeps its ~141 px
    if (T < MORPH[0]) return big * (1 + .025 * sin(T * PI / BP));
    if (T < MORPH[1] + .1) return lerp(big, small, ease.io(seg(T, MORPH[0], MORPH[1] + .1))) * (1 + .04 * sin(T * 30) * seg(T, MORPH[0], MORPH[0] + .3) * (1 - seg(T, MORPH[1] - .3, MORPH[1])));
    if (T < MORPH2[0]) return small; return lerp(small, big, ease.io(seg(T, MORPH2[0], MORPH2[1] + .1))) * (1 + .03 * sin(T * 21) * (1 - seg(T, 17.9, END))); };
  // Africa: big in the hook; they cower (shrink) when the giant sheet comes down on Africa in С2, grow back for the loop
  const AF_BIG = (HV[2] || 115) / HOOK[4], AF_SHRINK = [2.0, 2.9], AF_GROW = [17.2, END - .05];
  const afR = (T, u) => { const s = lerp(.15, .128, u); if (T < AF_SHRINK[1]) return lerp(AF_BIG, s, ease.io(seg(T, ...AF_SHRINK))); if (T > AF_GROW[0]) return lerp(s, AF_BIG, ease.io(seg(T, ...AF_GROW))); return s; };
  const c5 = T => T >= DIP && T < LOOP + .6;   // the Algeria close-up: smaller caps, the paint must stay readable
  const AFMAX = T => c5(T) ? 92 : 128, GLMAX = T => c5(T) ? 98 : 152;
  // Greenland's ball: home, or RIDING its outline (С5: flies with it onto Algeria; С6: rides it back home, lands on the loop point)
  const OFF_M = (() => { const h = P(...HOME.GL, 0); return [h[0] - GL_MC[0], h[1] - GL_MC[1]]; })();
  const OFF_E = (() => { const bm = bbOf(SH_M), be = bbOf(SH_E); return [OFF_M[0] * (be[2] - be[0]) / (bm[2] - bm[0]), OFF_M[1] * (be[3] - be[1]) / (bm[3] - bm[1])]; })();
  const rideAt = (hs, u) => { const o = lerpA(OFF_M, OFF_E, u), c0 = cos(hs.rot || 0), s0 = sin(hs.rot || 0), k = hs.sc || 1; return [hs.X + k * (c0 * o[0] - s0 * o[1]), hs.Y + k * (s0 * o[0] + c0 * o[1])]; };
  let HS = null;   // the hero sheet of the current frame
  function glGround(T, u) {
    const home = P(...HOME.GL, u);
    if (T < FLY2[0]) return home;
    if (T < FLY2[1]) { const w = ease.io(seg(T, FLY2[0], FLY2[1])), tg = rideAt(HS, u); return [lerp(home[0], tg[0], w), lerp(home[1], tg[1], w) - sin(PI * w) * .22]; }
    if (T < FLY3[0]) {   // the paint: hops off the flowing sheet to its spot in the north of Algeria, back onto it for the flight home
      const R5 = rideAt({ X: X5[0], Y: X5[1], rot: ROT5 }, 1), S = P(...GL_PAINT, 1);
      const w = T < UNPOUR[0] ? ease.io(seg(T, POUR[0], POUR[0] + .5)) : 1 - ease.io(seg(T, UNPOUR[0], UNPOUR[1]));
      return [lerp(R5[0], S[0], w), lerp(R5[1], S[1], w) - sin(PI * w) * .05]; }
    return rideAt(HS, u);
  }

  function ballGL(c, cam, T) {
    const u = cam.u, [gx, gy] = SX(cam, glGround(T, u)), r = Math.min(GLMAX(T), glR(T) * cam.p);
    // hops on the beats in С1 (and the one that starts at the end of the video and lands after frame 0)
    let air = 0, land = 0; for (const k of [-9, -8, -7, -6]) { air += hopAir(T, B(k), .42, .32); land += hopLand(T, B(k), .42); }
    air += hopAir(T, END + B(-9), .42, .32);   // the end of the video: the hop of frame 0 begins
    const b = baseBall('GL', gx, gy, r, T, .3); b.air = air * r; b.inside = [beadCollar()]; b.over = [furHat(T)];
    b.look = [.45, .55]; b.sx *= 1.05 + .04 * sin(T * 4); b.sy *= .97; b.rot = -.1 + .05 * sin(T * 2.3);   // chest out, leaning back, looking down at Africa
    b.sy *= 1 - .1 * land; b.sx *= 1 + .08 * land;
    if (T >= GRAB && T < LAND1 + .3) {   // С2: grabs its sheet and flings it to Africa
      const w = seg(T, GRAB, LIFT[0] + .2), push = ease.o(seg(T, LIFT[0] + .1, LAND1 - .2));
      b.over.push(glove(-1, lerp(-.7, -.2 + .9 * push, w), lerp(.6, .75 - .3 * push, w), .6, 'grip'), glove(1, lerp(.7, .95 + .5 * push, w), lerp(.6, .65 - .25 * push, w), .2, push > .5 ? 'open' : 'grip'));
      b.rot = lerp(-.1, .18, push) - .1 * (1 - push) * w; b.look = [.7, .45];
    }
    if (T >= 3.3 && T < 4.7) {   // «the same!»: arms spread wide, bobbing
      const w = ease.back(seg(T, 3.3, 3.5)) * (1 - seg(T, 4.45, 4.7)), bob = .08 * sin(T * 12);
      b.over.push(glove(-1, -1.05 - .35 * w, -.05 + bob, -2.4, 'open'), glove(1, 1.05 + .35 * w, -.05 - bob, -.7, 'open')); b.look = [.5, .4]; b.rot = .06 * sin(T * 7);
    }
    if (T >= MORPH[0] && T < LOOP) {   // deflating → small, scared, sweating
      const d = seg(T, MORPH[0], MORPH[1]); b.fear = .35 + .4 * d; b.pale = .25 * d; b.wide = 1; b.look = [.3 * sin(T * 3), .65]; b.rot = .05 * sin(T * 9);
      b.sx = (1 + .03 * sin(T * 26)) * (1 - .06 * d); b.sy = 2 - b.sx; b.props.push(sweat(((T * 1.6) % 1), 1), sweat(((T * 1.6 + .5) % 1), -1));
      if (T < MORPH[1] + .2) b.jit = jit(T, 2.5);
      if (T >= PULL[0] && T < DIP) b.look = [.55, .5 + .15 * sin(T * 2)];       // С4: staring at Africa filling up
      if (T >= DIP && T < DROP2) { b.fear = .2; b.pale = 0; b.wide = 0; b.look = [.55, .45]; b.sy *= 1 - .08 * sin(PI * seg(T, 12.6, 13.45)); }   // the sigh (≥0.8 s, stop-list p.4)
      if (T >= DROP2) { b.fear = .5; b.wide = 1; b.look = [.6, .6]; b.jit = T < DROP2 + .5 ? jit(T, 3) : null; }
    }
    if (T >= LOOP) {   // stubbornly inflating: fists, puffed, angry
      const w = seg(T, LOOP, 17.6); b.over.push(glove(-1, -.95, .35 - .1 * sin(T * 9), -2.6, 'fist'), glove(1, .95, .35 + .1 * sin(T * 9), -.5, 'fist'));
      b.sx = 1 + .06 * sin(T * 14) * (1 - w * .5); b.sy = 2 - b.sx; b.look = [.4, .5]; b.rot = -.06 * seg(T, 17.4, 18.2);
      if (T >= 17.6) b.over = [furHat(T)];
    }
    const sn = snapK('GL', T); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn;
    return put(c, b, 1.1);
  }
  function ballDZ(c, cam, T) {
    const u = cam.u, step = ease.io(seg(T, DZ_STEP[0], DZ_STEP[1])) * (1 - ease.io(seg(T, LOOP, LOOP + 1.2)));
    const ll = lerpA(HOME.DZ, DZ_FRONT, step), [gx, gy] = SX(cam, P(ll[0], ll[1], u)), r = Math.min(AFMAX(T), afR(T, u) * cam.p) * (1 + .1 * step);
    const b = baseBall('DZ', gx, gy, r, T, 1.7); b.over = [turban(T)];
    b.air = (hopAir(T, DZ_STEP[0] + .1, .55, .5) + hopAir(T, 3.45, .3, .2) + hopAir(T, 15.2, .25, .15)) * r;
    b.look = T < LIFT[0] ? [-.55, -.6] : T < LAND1 ? [-.4 - .2 * seg(T, LIFT[0], LAND1), -.6 + .9 * seg(T, LIFT[0], LAND1)] : T < DROP ? [-.3, .3] : T < PULL[0] ? [-.6, -.7] : T < DIP ? [.1 * sin(T * 2), -.3] : T < DROP2 ? [-.5, -.5] : [-.6, .2];
    if (T < LIFT[0]) b.rot = .08 * sin(T * 5);   // shaking its head at the show-off
    if (T >= 3.45 && T < 4.3) b.over.push(glove(1, .85 + .1 * sin(T * 22), -.35 + .12 * sin(T * 22), -1.2, 'fist'));   // shakes a fist
    if (T >= DROP2 + .2 && T < LOOP) b.over.push(glove(-1, -1.05, .15 + .04 * sin(T * 6), -2.9, 'thumb'));            // thumb at the overlay: «mine is bigger»
    if (T >= 13.0 && T < DROP2) { b.brow = 'sly'; b.squint = .45; }
    const sn = snapK('DZ', T); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn;
    return put(c, b, 2.3);
  }
  function ballNG(c, cam, T) {
    const pk = popK(T); if (pk <= .02) return null;
    const u = cam.u, [gx, gy] = SX(cam, P(...HOME.NG, u)), r = Math.min(AFMAX(T), lerp(.15, .128, u) * cam.p) * pk, o = CLIB.outfit('NG', T, 'national');
    const b = baseBall('NG', gx, gy, r, T, 2.9); b.over = [...(o.over || [])]; b.under = [...(o.under || [])];
    b.air = (hopAir(T, POP_IN[0], .45, .55) + hopAir(T, 9.653 - .05, .35, .35) + hopAir(T, 5.6, .3, .2) + hopAir(T, 14.306, .3, .25)) * r;
    if (T >= POP_IN[0] && T < 3.4) { b.over.push(glove(-1, -1.0, .1 + .12 * sin(T * 18), -2.4, 'fist'), glove(1, 1.0, .1 - .12 * sin(T * 18), -.7, 'fist')); b.look = [.6, -.5]; b.rot = .07 * sin(T * 16); }   // indignant: fists up, shaking
    b.look = T < LIFT[0] ? [-.7, -.7] : T < DROP ? [-.6, -.4] : T < PULL[0] ? [-.7, -.75] : [-.2 + .3 * sin(T * 1.7), -.4];
    if (T >= 3.4 && T < 3.95) b.over.push(glove(-1, -.55, .15, -.6, 'open'), glove(1, .55, .15, -2.5, 'open'));      // hands to the cheeks: «oh!»
    if (T >= 5.6 && T < 6.2) b.rot = .15 * sin(T * 20);                                                               // laughing, rocking
    const sn = snapK('NG', T); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn;
    return put(c, b, 3.7);
  }
  function ballCD(c, cam, T) {
    const pk = popK(T); if (pk <= .02) return null;
    const u = cam.u, [gx, gy] = SX(cam, P(...HOME.CD, u)), r = Math.min(AFMAX(T), lerp(.15, .128, u) * cam.p) * pk;
    const b = baseBall('CD', gx, gy, r, T, 4.1); b.over = [leopardToque(T)];
    b.air = (hopAir(T, POP_IN[0] + .06, .45, .6) + hopAir(T, 10.234, .35, .4) + hopAir(T, 4.15, .3, .2) + hopAir(T, 15.2, .3, .3)) * r;
    if (T >= POP_IN[0] && T < 3.3) { b.over.push(glove(1, 1.0, -.2 + .1 * sin(T * 20), -.8, 'point')); b.look = [-.6, -.6]; b.rot = -.08 + .05 * sin(T * 14); }   // indignant: pointing up at the falling sheet
    b.look = T < LIFT[0] ? [-.8, -.7] : T < DROP ? [-.7, -.3] : T < PULL[0] ? [-.75, -.75] : [-.3 * sin(T * 1.3), -.5];
    if (T >= 4.1 && T < 4.75) b.over.push(glove(-1, -.95, -.3 + .1 * sin(T * 20), -2.2, 'fist'));
    if (T >= 5.0 && T < 5.5) b.rot = -.12;
    const sn = snapK('CD', T); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn;
    return put(c, b, 4.9);
  }
  function ballZA(c, cam, T) {
    const u = cam.u, [gx, gy] = SX(cam, P(...HOME.ZA, u)), r = Math.min(AFMAX(T), afR(T, u) * cam.p), o = CLIB.outfit('ZA', T, 'lifts');
    const b = baseBall('ZA', gx, gy, r, T, 5.3); b.over = [...(o.over || [])]; b.props = [...(o.props || [])];
    b.air = (hopAir(T, 10.234, .3, .3) + hopAir(T, 5.0, .3, .25) + hopAir(T, 15.2, .3, .3)) * r;
    b.look = T < LIFT[0] ? [-.8, -.8] : T < DROP ? [-.7, -.5] : T < PULL[0] ? [-.8, -.85] : [-.4, -.6 + .2 * sin(T * 1.5)];
    if (T < 2.0 || T >= 16.7) b.over.push(glove(-1, .25, .55, -.4, 'fist', .27), glove(1, -.25, .62, -2.7, 'fist', .27));   // arms crossed
    if (T >= 5.0 && T < 5.5) b.rot = .14 * sin(T * 22);
    const sn = snapK('ZA', T); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn;
    return put(c, b, 5.9);
  }

  // ---------- HUD ----------
  function outlined(c, s, x, y, size, fill = '#FFFFFF', w = .16, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * w; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
    const m = c.measureText(s).width, x0 = align === 'center' ? x - m / 2 : align === 'left' ? x : x - m; tx(c, s, x0, y - size * .55, x0 + m, y + size * .55); return m;
  }
  function mindBlown(c, x, y, R, T) {   // the 🤯 drawn (no emoji fonts in the cloud): a yellow face with the top of the head exploding
    c.save(); c.translate(x, y); c.rotate(.08 * sin(T * 5)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = R * .1;
    const puff = (px, py, pr, col) => { c.fillStyle = col; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.stroke(); };
    const k = 1 + .08 * sin(T * 9);
    puff(-.5 * R, -1.05 * R, .38 * R * k, '#9A9AA6'); puff(.5 * R, -1.08 * R, .36 * R * k, '#9A9AA6'); puff(0, -1.32 * R, .48 * R * k, '#B8B8C2');
    puff(-.18 * R, -.98 * R, .3 * R * k, '#FF8A1F'); puff(.25 * R, -.95 * R, .26 * R * k, '#FFC21F');
    c.fillStyle = '#FFCC33'; c.beginPath(); c.arc(0, 0, R, -.15 * PI, 1.15 * PI); c.lineTo(-.55 * R, -.62 * R); c.lineTo(-.2 * R, -.78 * R); c.lineTo(.2 * R, -.7 * R); c.lineTo(.6 * R, -.8 * R); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .34 * R, -.1 * R, .12 * R, .17 * R, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#5A1020'; c.beginPath(); c.ellipse(0, .45 * R, .22 * R, .26 * R, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }
  // a clean dissolve (owner, stop 1: no «ghost»): the overlay is drawn whole into its own layer, the layer fades as one piece;
  // a second pass with an empty clip only registers its texts/overlays for the checks
  const FL = {};
  function faded(c, ks, a, name, fn) {
    if (a <= .01) return; if (a >= .999) { fn(c); return; }
    const cv = FL[name] || (FL[name] = document.createElement('canvas')), W0 = Math.round(1080 * ks), H0 = Math.round(1920 * ks);
    if (cv.width !== W0 || cv.height !== H0) { cv.width = W0; cv.height = H0; }
    const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W0, H0); o.setTransform(ks, 0, 0, ks, 0, 0); fn(o);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(cv, 0, 0); c.restore();
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = a; c.beginPath(); c.rect(0, 0, 0, 0); c.clip(); fn(c); c.restore();
  }
  function caption(c, T, ks) {
    const a = T < CAP_HOLD ? 1 : T < CAP_OUT ? 1 - ease.io(seg(T, CAP_HOLD, CAP_OUT)) : T >= CAP_IN[0] ? ease.io(seg(T, CAP_IN[0], CAP_IN[1])) : 0;
    faded(c, ks, a, 'cap', c => captionBody(c, T));
  }
  function captionBody(c, T) {
    c.save();
    // safe box: x 54…950 (5 % margin, the YouTube icons on the right), from y 96 (5 %)
    const tg = c.createLinearGradient(0, 0, 0, 420); tg.addColorStop(0, 'rgba(6,16,45,.62)'); tg.addColorStop(.55, 'rgba(6,16,45,.38)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 420);
    const XC = 502, y1 = 148;
    c.font = '900 80px "Arial Black"'; const w1 = c.measureText('HOW MANY GREENLANDS').width, s1 = 80 * 860 / w1;
    outlined(c, 'HOW MANY GREENLANDS', XC, y1, s1, '#FFFFFF', .17);
    c.font = '900 100px "Arial Black"'; const w2a = c.measureText('FIT IN AFRICA?').width, s2 = Math.min(104, 100 * 700 / w2a); c.font = `900 ${s2}px "Arial Black"`;
    const w2 = c.measureText('FIT IN AFRICA?').width, x2 = XC - 62, y2 = y1 + s1 * .6 + s2 * .62;
    outlined(c, 'FIT IN AFRICA?', x2, y2, s2, '#FFE45C', .17);
    mindBlown(c, x2 + w2 / 2 + 66, y2 + 6, 44, T);
    ovl(c, 'mind_blown', x2 + w2 / 2 + 20, y2 - 86, x2 + w2 / 2 + 112, y2 + 50);
    c.restore();
  }
  // the counter: a small Greenland flag + «× n», pops on every landing; «14» stays until the copies go
  function counter(c, T, ks) {
    if (T < SLOT1[1] - .02 || T >= FADE[1]) return;
    faded(c, ks, 1 - ease.io(seg(T, FADE[0] + .15, FADE[1])), 'cnt', c => counterBody(c, T));
  }
  function counterBody(c, T) {
    let n = 1; for (const q of COPIES) if (T >= q.fall[1]) n = Math.max(n, q.n);
    const last = [SLOT1[1], ...COPIES.map(q => q.fall[1])].filter(t => t <= T).pop(), pop = pulse(T - last, .03, .16);
    const x = 640, y = 330;
    c.save(); c.translate(x, y); c.scale(1 + .22 * pop, 1 + .22 * pop);
    const fw = 120, fh = 80; c.save(); c.translate(-150, 0); c.rotate(-.08);
    c.fillStyle = INK; c.fillRect(-fw / 2 - 7, -fh / 2 - 7, fw + 14, fh + 14); FUA.FLAG.GL(c, -fw / 2, -fh / 2, fw, fh, {}); c.restore();
    outlined(c, '×', -55, 6, 92, '#FFFFFF', .18);
    outlined(c, String(n), 10, 4, n >= 10 ? 170 : 180, n >= 14 ? '#FFE45C' : '#FFFFFF', .15, 'left');
    c.restore(); ovl(c, 'counter', x - 230, y - 110, x + 270, y + 110);
  }
  function hud(c, T, ks) {
    c.setTransform(ks, 0, 0, ks, 0, 0);
    counter(c, T, ks); caption(c, T, ks);
    const fl = Math.max(pulse(T - DROP, .01, .14) * .7, pulse(T - DROP2, .01, .14) * .6);
    if (fl > .01) { c.fillStyle = `rgba(255,252,230,${.8 * fl})`; c.fillRect(0, 0, 1080, 1920); }
  }

  // ---------- frame ----------
  // fix3 (owner): the loop seam. In the last LOOPX s everything that runs on its own clock (sea waves, glints, cloud shadows, the coast foam,
  // the balls' breathing / sway / eyes / pose) is blended into the SAME things continued backwards from frame 0 (time T − END), so the
  // last frame flows into frame 0 without a jump; positions and sizes already arrive there by the story's own easings
  const LOOPX = .55, loopW = T => ease.io(seg(T, END - LOOPX, END));
  function drawMapLoop(c, cam, T, ks) {
    drawMap(c, cam, T, ks); const w = loopW(T); if (w <= .001) return;
    const cv = FL.map || (FL.map = document.createElement('canvas')), W0 = Math.round(1080 * ks), H0 = Math.round(1920 * ks);
    if (cv.width !== W0 || cv.height !== H0) { cv.width = W0; cv.height = H0; }
    const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W0, H0); drawMap(o, cam, T - END, ks);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = w; c.drawImage(cv, 0, 0); c.restore(); c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    if (window.TL) TL.cam(1);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const cam = camAt(T); drawMapLoop(c, cam, T, ks);
    drawCopies(c, cam, T, ks);
    const hs = HS = heroSheet(T, cam.u); sheet(c, cam, ks, hs, T >= LIFT[0] ? 'gl_sheet' : null);
    // balls: the lower one BEHIND — the body of the ball above then covers only the tall hat below it, never a face (hook, stop 1); Greenland last
    const order = [['ZA', ballZA], ['CD', ballCD], ['NG', ballNG], ['DZ', ballDZ], ['GL', ballGL]];
    const lw = loopW(T);
    if (lw > .001) { DRY = true; BL = { w: lw }; for (const [id, f] of order) { const b0 = f(c, cam, T - END); if (b0) BL[id] = b0; } DRY = false; }
    for (const [id, f] of order) if (!(window.GA_HIDE || []).includes(id)) f(c, cam, T);
    BL = null;
    const vg = c.createRadialGradient(540, 980, 720, 540, 960, 1320); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,40,.32)'); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    hud(c, T, ks);
  }
  const tlMeta = () => ({ end: END, cuts: [], scenes: SB.slice(1, -1), firstEvent: B(-8), title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: GRAB, name: 'gl_bounces_proud' }, { start: LIFT[0], end: LIFT[1], name: 'gl_flings_outline' }, { start: 3.3, end: 4.7, name: 'gl_same_size' },
      { start: MORPH[0], end: MORPH[1], name: 'morph_to_equal_earth' }, { start: MORPH[0], end: MORPH[1] + .1, name: 'gl_deflates' }, { start: SLOT1[0], end: FADE[0], name: 'copies_fill_africa' },
      { start: 12.6, end: 13.45, name: 'gl_sighs' }, { start: DZ_STEP[0], end: DZ_STEP[1], name: 'dz_steps_forward' }, { start: FLY2[0], end: FLY2[1], name: 'outline_to_algeria' }, { start: POUR[0], end: POUR[1], name: 'gl_pours_into_algeria' },
      { start: AF_SHRINK[0], end: AF_SHRINK[1], name: 'africa_cowers' }, { start: UNPOUR[0], end: UNPOUR[1], name: 'paint_gathers_back' },
      { start: MORPH2[0], end: MORPH2[1], name: 'morph_back' }, { start: MORPH2[0], end: MORPH2[1] + .1, name: 'gl_inflates' }],
    effects: [{ start: DROP, end: DROP + .2, name: 'flash_drop' }, { start: PUSH1[0], end: PUSH1[1], name: 'push_gl' }, { start: PULL[0], end: PULL[1], name: 'pull_africa' },
      { start: DROP2, end: DROP2 + .2, name: 'flash_drop2' }, { start: PUSH2[0], end: PUSH2[1], name: 'push_algeria' }, { start: FALL.w1[0], end: FALL.w2[1], name: 'copy_waves' }],
    mustSee: [{ id: 'GL', from: 0, to: 5.0 }, { id: 'DZ', from: 0, to: 5.0 }, { id: 'NG', from: POP_IN[1], to: 5.0 }, { id: 'CD', from: POP_IN[1], to: 5.0 }, { id: 'ZA', from: 0, to: 5.0 },
      { id: 'gl_sheet', from: LAND1, to: 5.0 }, { id: 'GL', from: PUSH1[1], to: PULL[0] }, { id: 'GL', from: PULL[1], to: DROP2 + 1.5 },
      // the copies lie edge to edge and under the African balls: judged for «in the frame», not for being covered
      { id: 'gl_sheet', from: SLOT1[1], to: FADE[0], maxOcc: null }, ...COPIES.map(q => ({ id: `copy${q.n}`, from: q.fall[1], to: FADE[0], maxOcc: null })),
      { id: 'DZ', from: DIP, to: LOOP }, { id: 'gl_sheet', from: DROP2, to: LOOP, maxOcc: .3 }] });
  return { draw, END, B, SB, tlMeta, camAt, uAt, layout: () => ({ hero: HERO_SLOT, copies: COPIES.map(q => [q.n, q.X, q.Y]), dz: DZFIT, stats: LAY.stats }), mapSwapped: () => MC.swapped };
})();
