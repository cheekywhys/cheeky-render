// d2/border_scenes.js — border_france_1 «FRANCE'S LONGEST BORDER IS WITH…?» (short, 18.171 s = beat 38, no words, no sounds; music GGEZ from 0:06).
// Spain 623 / Belgium 620 / Germany 451 fight for «the longest border with France» → Brazil 730 via French Guiana (the drop).
// ONE map-B shot (top view) from frame 0 to the end — no cuts; scenes change by camera flights (stop-list p.3 «scenes»).
// Map B: d2/map_style.js + d2/data/country_colors.js (MAPSTYLE.mapColors with the heroes); hero countries = clean flags (France incl. Guiana).
// Mechanics of map / camera after d2/tz_scenes.js and d2/gt_scenes.js (world X = lon rad, Y = −Miller-like(lat), camera = centre + px per unit).
// Faces: d2/face_sprites.js (FSPR, faces_lib, live pupils). Outfits: tools/arena/lib (Spain — the toreador capote, Brazil — the carnival
// headdress, theme 'national'; the montera is NOT worn: the task lists only the cape). Tape measure and the LONGEST! sash — drawn here.
// TIMING: on the beat grid built by Claude in chat from the track file (answer r2; track 0:06 = 0.00). All times are constants below.
window.BFR = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180, abs = Math.abs, exp = Math.exp;
  // ---------------------------------------------------------------- timing
  // beat grid (Claude in chat, from the track file, answer r2): 128.38 BPM, beat 0.4674 s, beats of the clip = 0.410 + n·0.4674; bass 5.084, drop 13.030
  const BT = 0.4674, BEAT = n => +(0.410 + n * BT).toFixed(3), END = BEAT(38), DROP = BEAT(27), BASS = BEAT(10);   // END = 18.171 (on a beat, no tail)
  const SB = [0, BEAT(2), BASS, BEAT(19), DROP, BEAT(33), END];                                       // 0 · 1.345 · 5.084 · 9.291 · 13.030 · 15.834 · 18.171
  const S2F = SB[1] + .25, S3F = BASS + .3, S4F = SB[3] + .35;                                         // the camera flights land
  // fix2: Belgium jumps in on the bass 5.084 and hops over her land until 5.9 (0.82 s, stop-list p.4 ≥ 0.8); she lays 5.9 → 620 on beat 14
  // (6.954), shouts to the slap; Germany lays from beat 13 (6.486) to 7.30 (0.81 s)
  const YANK1 = BEAT(0), REL = BEAT(1), ES_T = [1.62, BEAT(7)], BE_IN = BASS, BE_LAND = 5.9, BE_T = [BE_LAND, BEAT(14)], DE_T = [BEAT(13), 7.30], HIT = BEAT(15), SNAP_END = 7.75;
  const LAUGH = [HIT + .03, SB[3]], SASH = BEAT(20), BOWS = [BEAT(21), BEAT(23)], LOOKW = BEAT(22), SLOW = BEAT(24), DARK = [11.5, 12.9], FLY5 = [12.78, DROP];
  const GF_IN = 13.18, BR_T = [BEAT(28), BEAT(31)], GOLD = BEAT(31), FLY6 = [SB[5], SB[5] + .37], DROPS = BEAT(34), JAWS = BEAT(35), YANK6 = BEAT(36),
    STORM = BEAT(37), BACK = [BEAT(37), END], LOOPT = [17.78, 18.05];
  // S6 (answer r2: one action per beat): 15.834 pull-out · 16.302 Spain drops LONGEST! · 16.769 jaws of BE + DE, France shrugs · 17.237 Brazil yanks
  // · 17.704–18.171 the loop (Belgium hops off north on the way, so frame 18.171 = frame 0)
  const KM = { ES: 623, BE: 620, DE: 451, BR: 730 };
  const tl = T => (T >= 9 ? T - END : T);   // loop-safe phase for wobbles that must match frame 0 at the end

  // ---------------------------------------------------------------- projection, camera
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * cl(lat, -89, 89) * D));
  const W = (lon, lat) => [lon * D, -MY(lat)];
  const OY = 1010;                                                          // the view centre sits at screen (540, OY) (title on top)
  const view = (lon, lat, w) => ({ cx: lon * D, cy: -MY(lat), p: 1080 / (w * D) });
  const mixV = (A, B, e) => ({ cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e), p: Math.exp(lerp(Math.log(A.p), Math.log(B.p), e)) });
  const flyV = (A, B, u, pMin) => { const m = mixV(A, B, ease.io(u)); if (pMin) { const d = Math.max(0, Math.log(Math.min(A.p, B.p) / pMin)); m.p = Math.exp(Math.log(m.p) - d * sin(PI * u)); } return m; };
  const SX = (cam, q) => [cam.ox + (q[0] - cam.cx) * cam.p, cam.oy + (q[1] - cam.cy) * cam.p];
  const setW = (c, cam, ks) => c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p));
  const V1a = view(2.6, 46.4, 26), V1b = view(2.6, 46.4, 25.2);
  const V2at = T => { const u = ease.io(seg(T, ES_T[0] + .15, ES_T[1])), z = ease.o(seg(T, ES_T[1], ES_T[1] + .3)), dr = seg(T, ES_T[1] + .3, BASS);
    return view(lerp(-.8, 1.4, u), lerp(43.0, 42.95, u), lerp(13, 12.2, z) - .35 * dr); };
  const V3at = T => view(4.6, 49.0, lerp(14, 13.5, seg(T, S3F, SB[3])));
  const V4at = T => { const u = seg(T, S4F, FLY5[0]); return view(lerp(-4, -4.3, u), lerp(45.5, 45.4, u), lerp(28, 26.9, u)); };
  // fix1: S5 framed on Amapá (Brazil whole on Brazilian land, Guiana above it, the flag circle bottom-left); S6 tighter (80°, was 84°) with big balls
  const V5at = T => { const g = ease.o(seg(T, GOLD, GOLD + .3)); return view(lerp(-52.2, -52.8, g), lerp(2.2, 1.2, g), lerp(8, 6.6, g) - .25 * seg(T, GOLD + .3, FLY6[0])); };
  // fix2: S6 wider (87°, was 80°) and centred west: Guiana (−52.3) at x≈147 — edge ≥ 69 px (1080), ≥ 44 px on the yank punch + shake;
  // Germany (13.3) at x≈961 — edge ≥ 12 px on the punch (was 990 + 78 = 1068)
  const V6 = view(-20.64, 31.4, 88), V6b = view(-20.64, 31.5, 87);
  // fix1: the pull-out S5 → S6 goes straight back from Brazil: the pivot (between Guiana and Amapá) slides on screen in a line while the scale
  // drops — every frame of the flight holds the two balls and the land around them (no flight over empty ocean)
  const PIV6 = W(-52.0, 2.0);
  const pivotFly = (A, B, u, q) => { const e = ease.io(u), p = Math.exp(lerp(Math.log(A.p), Math.log(B.p), e));
    const sx = lerp((q[0] - A.cx) * A.p, (q[0] - B.cx) * B.p, e), sy = lerp((q[1] - A.cy) * A.p, (q[1] - B.cy) * B.p, e);
    return { cx: q[0] - sx / p, cy: q[1] - sy / p, p }; };
  const P_WIDE = V6.p;                                                       // camera scale 1.00 = the widest view (stop-list p.8)
  function camBase(T) {
    if (T < SB[1]) return mixV(V1a, V1b, ease.io(seg(T, 0, SB[1])));         // movement from frame 0: a slow push
    if (T < S2F) return flyV(V1b, V2at(S2F), seg(T, SB[1], S2F));
    if (T < BASS) return V2at(T);
    if (T < S3F) return flyV(V2at(BASS), V3at(S3F), seg(T, BASS, S3F));
    if (T < SB[3]) return V3at(T);
    if (T < S4F) return flyV(V3at(SB[3]), V4at(S4F), seg(T, SB[3], S4F));
    if (T < FLY5[0]) return V4at(T);
    if (T < FLY5[1]) return flyV(V4at(FLY5[0]), V5at(FLY5[1]), seg(T, FLY5[0], FLY5[1]), P_WIDE);   // across the Atlantic: dips to the wide view
    if (T < FLY6[0]) return V5at(T);
    if (T < FLY6[1]) return pivotFly(V5at(FLY6[0]), V6, seg(T, FLY6[0], FLY6[1]), PIV6);
    if (T < BACK[0]) return mixV(V6, V6b, ease.io(seg(T, FLY6[1], BACK[0])));
    return mixV(V6b, V1a, ease.io(seg(T, BACK[0], END)));                      // the loop: back to the frame-0 view by movement
  }
  const punch = (u, amp, d = .16) => u < 0 || u > d * 2.4 ? 0 : amp * (u < .05 ? u / .05 : exp(-(u - .05) / d * 1.6));
  const PUNCH = [[REL, .05], [ES_T[1], .04], [HIT, .07], [DROP, .09], [GOLD, .06], [YANK6, .04]];
  const SHAKE = [[HIT, 9, .3], [DROP, 14, .35], [YANK6, 6, .25]];
  function camAt(T) {
    const v = camBase(T); let k = 1; for (const [t0, a] of PUNCH) k += punch(T - t0, a);
    let sx = 0, sy = 0; for (const [t0, a, d] of SHAKE) { const u = T - t0; if (u >= 0 && u < d) { const q = (1 - u / d) * a; sx += q * sin(u * 95 + t0); sy += q * cos(u * 83 + t0 * 2); } }
    return { cx: v.cx, cy: v.cy, p: v.p * k, ox: 540 + sx, oy: OY + sy };
  }

  // ---------------------------------------------------------------- map B
  const HERO = { '250': 'FR', '724': 'ES', '056': 'BE', '276': 'DE', '076': 'BR' };
  // the shared border of countries a and b: the arc of a's ring that holds every vertex shared with b (the complement of the largest gap);
  // Andorra splits Spain–France in two runs — the arc goes over it. Fallback (no shared vertices in the data): hand points.
  const FALLBACK = {
    ES: [[-1.78, 43.36], [-1.38, 43.03], [-.73, 42.88], [0, 42.69], [.67, 42.84], [1.45, 42.6], [1.98, 42.45], [2.6, 42.35], [3.17, 42.43]],
    BE: [[2.55, 51.09], [2.9, 50.7], [3.6, 50.4], [4.2, 49.97], [4.85, 49.8], [5.47, 49.5], [5.82, 49.55]],
    DE: [[6.37, 49.46], [7.0, 49.15], [7.6, 49.08], [8.22, 48.97], [7.8, 48.6], [7.58, 48.1], [7.59, 47.59]],
    BR: [[-54.0, 2.2], [-53.2, 2.25], [-52.6, 2.4], [-52.2, 3.0], [-51.85, 3.8], [-51.62, 4.25]] };
  function sharedArc(C, a, b) {
    if (!C[a] || !C[b]) return [];
    const key = q => q[0].toFixed(2) + ',' + q[1].toFixed(2), S = new Set(); for (const r of C[b].r) for (const q of r) S.add(key(q));
    let best = [];
    for (const r of C[a].r) { const n = r.length, idx = []; for (let i = 0; i < n; i++) if (S.has(key(r[i]))) idx.push(i);
      if (idx.length < 2) continue;
      let gi = 0, gmax = -1; for (let k = 0; k < idx.length; k++) { const i0 = idx[k], i1 = idx[(k + 1) % idx.length], gap = ((i1 - i0 + n) % n) || n; if (gap > gmax) { gmax = gap; gi = k; } }
      const start = idx[(gi + 1) % idx.length], end = idx[gi], arc = []; for (let i = start, g = 0; g <= n; i = (i + 1) % n, g++) { arc.push(r[i]); if (i === end) break; }
      if (arc.length > best.length) best = arc; }
    return best;
  }
  let G = null;
  function geo() {
    if (G) return G;
    const GEO = window.TZGEO, RV = window.RELIEF_VEC;
    const pathOf = rings => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
    const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const MC0 = MAPSTYLE.mapColors(rings, HERO);
    const ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const [id, o] of Object.entries(GEO.countries)) { if (id === '010') continue;
      let lo0 = 1e9, la0 = 1e9, lo1 = -1e9, la1 = -1e9; for (const r of o.r) for (const [lo, la] of r) { lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo); la0 = Math.min(la0, la); la1 = Math.max(la1, la); }
      if (lo1 < -95 || lo0 > 45 || la1 < -35 || la0 > 75) continue;
      const col = MC0.col[id] || '#CCCCCC', p = pathOf(o.r), hero = HERO[id] || null;
      const parts = hero ? o.r.map(r => { let a = 1e9, b = 1e9, a2 = -1e9, b2 = -1e9; for (const q of r) { const [x, y] = W(q[0], q[1]); a = Math.min(a, x); b = Math.min(b, y); a2 = Math.max(a2, x); b2 = Math.max(b2, y); } return { p: pathOf([r]), bb: [a, b, a2, b2] }; }) : null;
      ctry.push({ id, p, col, hero, parts }); if (!hero) { NH.addPath(p); K[MAPSTYLE.forestKind(col)].addPath(p); } }
    for (const r of GEO.land) { let ok = false; for (const [lo, la] of r) if (lo > -95 && lo < 45 && la > -35 && la < 75) { ok = true; break; } if (!ok) continue;
      r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    const arcs = {}, arcSrc = {};
    for (const [k, a, dir] of [['ES', '724', 'W'], ['BE', '056', 'W'], ['DE', '276', 'N'], ['BR', '076', 'W']]) {
      let A = sharedArc(GEO.countries, a, '250'); arcSrc[k] = A.length >= 4 ? 'data' : 'fallback'; if (A.length < 4) A = FALLBACK[k];
      const s = A[0], e = A[A.length - 1]; if (dir === 'W' ? s[0] > e[0] : s[1] < e[1]) A = A.slice().reverse();
      arcs[k] = A.map(q => W(q[0], q[1])); }
    G = { ctry, NH, K, LAND, BORDS: MAPSTYLE.smoothLines(GEO.borders, W), RIV: RV ? MAPSTYLE.riverPaths(RV, W) : [], LK: RV ? MAPSTYLE.lakePaths(RV, W) : null, arcs, arcSrc };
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
  // a flag drawn at 600 px wide, scaled into (x, y, w, h) — the flag code never meets world units
  function flagFill(c, id, x, y, w, h) { const f = FUA.FLAG[id === 'GF' ? 'FR' : id]; if (!f) return; const k = w / 600; c.save(); c.translate(x, y); c.scale(k, k); f(c, 0, 0, 600, h / k, {}); c.restore(); }
  // fix1: Brazil's flag-fill. Fitted to the whole country it shows only a yellow wedge of the rhombus on the Amapá close-up; on close views
  // (≤ 14° wide) the flag is a local one (fixed in the world, west-south-west of the ball: green field, rhombus, blue circle on screen), on wide
  // views (≥ 40°) the whole-country fit as before; in between (the flights) it morphs. The rest of Brazil's land = the flag's green.
  const BR_GREEN = '#009C3B', BRLOC = (() => { const [x, y] = W(-54.8, -1.6), w = 6.4 * D; return [x, y, w]; })();
  function mapLayer(c, T, ks, cam) {
    const G0 = geo(), p = cam.p, SP = cl(p * D * 14.6, 150, 600), us = SP / p, kLoc = 1 - seg(1080 / (p * D), 14, 40);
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
      for (const o of G0.ctry) if (o.hero) for (const q of o.parts) { const [x0, y0, x1, y1] = q.bb; if (x1 < vb[0] || x0 > vb[2] || y1 < vb[1] || y0 > vb[3]) continue;
        const asp = FUA.ASP[o.hero] || 1.5; let w = Math.max(x1 - x0, (y1 - y0) * asp) * 1.04, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        c.save(); c.clip(q.p);
        if (o.hero === 'BR') { c.fillStyle = BR_GREEN; c.fill(q.p); if (kLoc > 0) { const e = ease.io(kLoc); mx = lerp(mx, BRLOC[0], e); my = lerp(my, BRLOC[1], e); w = Math.exp(lerp(Math.log(w), Math.log(BRLOC[2]), e)); } }
        const h = w / asp; flagFill(c, o.hero, mx - w / 2, my - h / 2, w, h); c.restore(); }
      for (const o of G0.ctry) if (o.hero) MAPSTYLE.countryVolume(c, o.p, us, 1);
      MAPSTYLE.borders(c, G0.BORDS, us);
      c.setTransform(ks, 0, 0, ks, 0, 0);                                                     // land() goes on in screen px (bevel, coast)
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }

  // ---------------------------------------------------------------- props: tape measure, sash, effects
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const polyLen = P => { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; };
  function polyCut(P, L) { if (L <= 0) return [P[0], P[0]]; const out = [P[0]]; let acc = 0;
    for (let i = 1; i < P.length; i++) { const d = dist(P[i - 1], P[i]); if (acc + d >= L) { const k = d ? (L - acc) / d : 0; out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); return out; } acc += d; out.push(P[i]); }
    return out; }
  const bez = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]];
  const bezPts = (a, m, b, n = 16) => { const o = []; for (let i = 0; i <= n; i++) o.push(bez(a, m, b, i / n)); return o; };
  // the case: a yellow rounded body, black rubber bumper, a darker face plate with a chrome hub + screw, the red lock button, the tape slot, gloss
  function tapeCase(c, x, y, R, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(5,0,15,.32)'; c.beginPath(); c.ellipse(R * .14, R * .22, R * 1.02, R * .98, 0, 0, TAU); c.fill();
    const body = new Path2D(); body.roundRect(-R, -R, 2 * R, 2 * R, R * .62);
    const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#FFF27E'); g.addColorStop(.45, '#F7C51E'); g.addColorStop(1, '#B87A00'); c.fillStyle = g; c.fill(body);
    c.save(); c.clip(body); c.fillStyle = '#1C1C24'; c.fillRect(-R, -R, R * .3, 2 * R); c.fillRect(-R, R * .74, 2 * R, R * .3); c.restore();
    c.lineJoin = 'round'; c.lineWidth = R * .1; c.strokeStyle = INK; c.stroke(body);
    c.fillStyle = '#E2A70B'; c.beginPath(); c.arc(R * .1, -R * .06, R * .6, 0, TAU); c.fill(); c.lineWidth = R * .06; c.stroke();
    const hg = c.createRadialGradient(R * .02, -R * .16, R * .02, R * .1, -R * .06, R * .3); hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(.5, '#B9C0CC'); hg.addColorStop(1, '#5E6674');
    c.fillStyle = hg; c.beginPath(); c.arc(R * .1, -R * .06, R * .28, 0, TAU); c.fill(); c.lineWidth = R * .05; c.stroke();
    c.beginPath(); c.moveTo(R * -.04, -R * .06); c.lineTo(R * .24, -R * .06); c.stroke();
    c.fillStyle = '#D9262C'; c.beginPath(); c.roundRect(-R * .18, -R * 1.24, R * .56, R * .3, R * .1); c.fill(); c.lineWidth = R * .06; c.stroke();
    c.fillStyle = '#1C1C24'; c.fillRect(R * .76, R * .4, R * .3, R * .3); c.lineWidth = R * .05; c.strokeRect(R * .76, R * .4, R * .3, R * .3);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-R * .2, -R * .62, R * .38, R * .12, -.35, 0, TAU); c.fill();
    c.restore();
  }
  // the blade: yellow steel band with a dark edge, a shine streak, black ticks (every 5th long) and small numbers, the metal hook at the tip
  function tapeDraw(c, P, w, hook = true) {
    if (P.length < 2 || w < 1 || polyLen(P) < 1) return;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
    const path = new Path2D(); P.forEach((q, i) => (i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])));
    c.save(); c.translate(w * .2, w * .32); c.strokeStyle = 'rgba(5,0,20,.35)'; c.lineWidth = w + 4; c.stroke(path); c.restore();
    c.strokeStyle = INK; c.lineWidth = w + Math.max(3, w * .32); c.stroke(path);
    c.strokeStyle = '#F6C21C'; c.lineWidth = w; c.stroke(path);
    c.save(); c.translate(-w * .1, -w * .18); c.strokeStyle = 'rgba(255,250,200,.7)'; c.lineWidth = w * .2; c.stroke(path); c.restore();
    c.strokeStyle = '#1A1208'; c.fillStyle = '#1A1208'; const step = Math.max(4, w * .5); let next = step, n = 0;
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0); if (d < .01) continue;
      const ux = (x1 - x0) / d, uy = (y1 - y0) / d, nx = -uy, ny = ux; let s = next;
      while (s <= d) { const px = x0 + ux * s, py = y0 + uy * s, big = n % 5 === 0, L = (big ? .6 : .32) * w;
        c.lineWidth = Math.max(1, w * (big ? .1 : .07)); c.beginPath(); c.moveTo(px - nx * w * .48, py - ny * w * .48); c.lineTo(px - nx * (w * .48 - L), py - ny * (w * .48 - L)); c.stroke();
        if (n % 10 === 0 && w >= 10) { c.save(); c.translate(px + nx * w * .2, py + ny * w * .2); c.rotate(Math.atan2(uy, ux)); c.font = `900 ${Math.round(w * .44)}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String((n / 10) % 9 + 1), 0, 0); c.restore(); }
        n++; s += step; }
      next = s - d; }
    if (hook) { const [xa, ya] = P[P.length - 2], [xb, yb] = P[P.length - 1]; c.save(); c.translate(xb, yb); c.rotate(Math.atan2(yb - ya, xb - xa));
      const hg = c.createLinearGradient(0, -w, 0, w); hg.addColorStop(0, '#F2F4F8'); hg.addColorStop(1, '#7C8494'); c.fillStyle = hg; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .14);
      c.beginPath(); c.roundRect(-w * .12, -w * .8, w * .44, w * 1.6, w * .1); c.fill(); c.stroke(); c.restore(); }
    c.restore();
  }
  // LONGEST! — a red satin sash (ball-local layer, under the face); inK = 0…1 it slides on from the right, off = 0…1 it slides down off the ball.
  // fix2: the sash lies over the LOWER half, under the mouth (centre line y = .835 r, rising only past x = .35 r to the right shoulder);
  // the word is level on the flat part: its box .74 r … .93 r, the face box (d2/timeline.js TL.ball) ends at .66 r — eyes and mouth stay open.
  // It never crosses the face: in from the side at a constant height, off straight down.
  const SASH_Y = .835;
  const sashL = (inK, off, t) => (c, r) => {
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.clip();
    c.translate((1 - ease.o(inK)) * 2.3 * r, ease.i(off) * 1.3 * r);
    const y0 = SASH_Y * r, hw = .15 * r, N = 16, X = i => -1.25 * r + 2.5 * r * i / N, Wd = i => hw * (1 + .08 * sin(i * 1.7 + t * 3));
    const Yc = x => y0 - (x > .35 * r ? .95 * (x - .35 * r) ** 2 / r : 0);                                      // up over the right shoulder
    const P = new Path2D(); for (let i = 0; i <= N; i++) i ? P.lineTo(X(i), Yc(X(i)) - Wd(i)) : P.moveTo(X(i), Yc(X(i)) - Wd(i)); for (let i = N; i >= 0; i--) P.lineTo(X(i), Yc(X(i)) + Wd(i)); P.closePath();
    const g = c.createLinearGradient(0, y0 - hw, 0, y0 + hw); g.addColorStop(0, '#8A0614'); g.addColorStop(.35, '#E3203A'); g.addColorStop(.5, '#FF7A88'); g.addColorStop(.65, '#D81A32'); g.addColorStop(1, '#7A0410');
    c.fillStyle = g; c.fill(P); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(P);
    c.strokeStyle = '#F2C230'; c.lineWidth = .022 * r; for (const s of [-1, 1]) { c.beginPath(); for (let i = 0; i <= N; i++) { const y = Yc(X(i)) + s * Wd(i) * .74; i ? c.lineTo(X(i), y) : c.moveTo(X(i), y); } c.stroke(); }
    c.strokeStyle = 'rgba(70,0,10,.45)'; c.lineWidth = .02 * r; for (let i = 1; i < N; i += 3) { const yc = Yc(X(i)); c.beginPath(); c.moveTo(X(i), yc - Wd(i) * .7); c.quadraticCurveTo(X(i) + .06 * r, yc, X(i) - .02 * r, yc + Wd(i) * .7); c.stroke(); }
    // the word: as big as fits the ball's chord under it (glyph bottom ≈ y + .36 fs must stay inside the outline)
    let fs = .17 * r; c.font = `900 ${fs}px "Arial Black"`; let tw = c.measureText('LONGEST!').width;
    const half = r * Math.sqrt(Math.max(.05, 1.03 ** 2 - (SASH_Y + .36 * .17) ** 2));   // the sash wraps a little past the outline (clip 1.05 r) if (tw / 2 > half) { fs *= half / (tw / 2); c.font = `900 ${fs}px "Arial Black"`; tw = c.measureText('LONGEST!').width; }
    const ty = y0 + fs * .04; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = fs * .22; c.strokeStyle = '#4A0610'; c.strokeText('LONGEST!', 0, ty); c.fillStyle = '#FFD84A'; c.fillText('LONGEST!', 0, ty);
    if (window.TL) { if (inK > .5 && off < .5) TL.text(c, 'LONGEST!', -tw / 2, ty - fs * .6, tw / 2, ty + fs * .6); TL.box(c, 'sash', -1.05 * r, y0 - hw - .4 * r, 1.05 * r, y0 + hw); }
    c.restore();
    if (window.TL) TL.obj(c, 'sash', 0, y0, .5 * r, { holder: 'ES' }); };
  // Belgium's red tape print across the cheeks after the slap
  const printL = k => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.rotate(-.28); c.fillStyle = 'rgba(235,70,80,.55)'; c.fillRect(-1.1 * r, .08 * r, 2.2 * r, .16 * r);
    c.strokeStyle = 'rgba(120,10,20,.6)'; c.lineWidth = .018 * r; for (let i = 0; i < 22; i++) { const x = -1.05 * r + i * .1 * r; c.beginPath(); c.moveTo(x, .08 * r); c.lineTo(x, (i % 5 ? .14 : .19) * r); c.stroke(); } c.restore(); };
  const anger = k => (c, r) => { if (k <= 0) return; const gr = c.createLinearGradient(0, -r, 0, .35 * r); gr.addColorStop(0, `rgba(225,20,30,${.8 * k})`); gr.addColorStop(1, 'rgba(225,20,30,0)'); c.fillStyle = gr; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const sweat = (k, t, side = 1) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; for (const [s, ph] of [[side, 0], [-side, .45]]) { const y = -.55 * r + (((t * .9 + ph) % 1)) * .45 * r, x = s * .72 * r;
    c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(x, y - .15 * r); c.quadraticCurveTo(x + s * .12 * r, y + .02 * r, x + s * .02 * r, y + .07 * r); c.quadraticCurveTo(x - s * .1 * r, y + .02 * r, x, y - .15 * r); c.fill(); c.stroke(); } c.restore(); };
  function steam(c, x, y, r, k, t) { if (k <= 0) return; c.save(); c.lineWidth = Math.max(1, r * .025); c.strokeStyle = 'rgba(60,70,90,.55)';
    for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i / 6) % 1, s = i % 2 ? 1 : -1, px = x + s * r * (.2 + .3 * ph) + sin(t * 5 + i) * r * .05, py = y - r * 1.02 - ph * r * 1.1, rr = r * (.1 + .2 * ph);
      c.globalAlpha = k * (1 - ph) * .9; c.fillStyle = '#F4F6FA'; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  function leaves(c, x, y, u, R, seed = 1) { if (u <= 0 || u >= 1) return; c.save(); c.strokeStyle = INK; c.lineWidth = 2;
    for (let i = 0; i < 18; i++) { const a = -PI * (.05 + .9 * hash(i + seed)), v = R * (.7 + .9 * hash(i * 3.1 + seed)), px = x + cos(a) * v * ease.o(u), py = y + sin(a) * v * ease.o(u) + 300 * u * u;
      c.save(); c.translate(px, py); c.rotate(u * 9 * (hash(i * 5.5) - .5) + a); c.globalAlpha = 1 - u; c.fillStyle = i % 3 ? '#2E9B3A' : '#1E6E2A';
      c.beginPath(); c.ellipse(0, 0, R * .1, R * .045, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.restore(); }
  function sparks(c, x, y, u, n, spread, seed, col = '255,236,150') { if (u <= 0 || u >= 1) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const a = hash(i + seed) * TAU, v = spread * (.5 + .7 * hash(i * 3 + seed)), px = x + cos(a) * v * ease.o(u), py = y + sin(a) * v * ease.o(u) + 120 * u * u;
      c.strokeStyle = `rgba(${col},${1 - u})`; c.lineWidth = 4 * (1 - u) + 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(a) * 18 * (1 - u), py - sin(a) * 18 * (1 - u)); c.stroke(); }
    c.restore(); }
  function shockRing(c, x, y, u, R, col = '255,250,220', w = 14) { if (u <= 0 || u >= 1) return; c.save(); c.strokeStyle = `rgba(${col},${1 - u})`; c.lineWidth = w * (1 - u) + 2; c.beginPath(); c.arc(x, y, R * ease.o(u), 0, TAU); c.stroke(); c.restore(); }
  function rays(c, x, y, k, t) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(t * .4);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, w = .08 + .04 * hash(i); c.fillStyle = `rgba(255,${i % 2 ? 230 : 200},${i % 2 ? 140 : 60},${.3 * k})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a - w) * 900, sin(a - w) * 900); c.lineTo(cos(a + w) * 900, sin(a + w) * 900); c.closePath(); c.fill(); }
    c.restore(); }
  function speedLines(c, k, T) { if (k <= 0) return; c.save(); c.globalAlpha = .6 * k; c.strokeStyle = '#FFFFFF'; c.lineCap = 'round';
    for (let i = 0; i < 28; i++) { const y = hash(i * 7.7) * 1920, x0 = ((hash(i * 3.3) * 1700 + T * 7000) % 1700) - 300, L = 180 + 300 * hash(i); c.lineWidth = 2 + 6 * hash(i * 2.2); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 - L, y); c.stroke(); }
    c.restore(); }
  function motionLines(c, x, y, r, k) { if (k <= 0) return; c.save(); c.strokeStyle = `rgba(255,255,255,${.85 * k})`; c.lineCap = 'round'; c.lineWidth = Math.max(2, r * .06);
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + r * 1.15, y + i * r * .45); c.lineTo(x + r * 1.9, y + i * r * .5); c.stroke(); } c.restore(); }
  const OFF = [];
  const off = (k, Wd, H) => { let o = OFF[k]; if (!o) o = OFF[k] = document.createElement('canvas'); if (o.width !== Wd || o.height !== H) { o.width = Wd; o.height = H; } return o; };
  function rgbSplit(c, ks, k, fn) {
    const Wd = c.canvas.width, H = c.canvas.height, O = off(0, Wd, H), o = O.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, Wd, H); o.setTransform(ks, 0, 0, ks, 0, 0);
    const keep = window.TL; window.TL = null; try { fn(o); } finally { window.TL = keep; }
    for (const [n, col, dx] of [[1, '#FF0000', -9], [2, '#00FFFF', 9]]) {
      const Q = off(n, Wd, H), q = Q.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, Wd, H); q.drawImage(O, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, Wd, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(O, 0, 0); q.globalCompositeOperation = 'source-over';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .75 * k; c.globalCompositeOperation = 'screen'; c.drawImage(Q, dx * ks, 0); c.restore(); }
  }
  function darkVignette(c, k) { if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(540, 960); c.scale(1, 1920 / 1080);
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, 720); gr.addColorStop(0, 'rgba(0,0,10,.25)'); gr.addColorStop(.45, 'rgba(0,0,10,.4)'); gr.addColorStop(.75, 'rgba(0,0,10,.75)'); gr.addColorStop(1, 'rgba(0,0,10,.9)');
    c.fillStyle = gr; c.fillRect(-1400, -1400, 2800, 2800); c.restore(); }

  // ---------------------------------------------------------------- heroes: where they stand (on their own land), faces, hands
  // stops: [arrive from, arrive by, lon, lat, r px] — the ball walks to the new spot while the camera flies (anchors checked on the map in the storyboard)
  const STOPS = {
    // fix1: S3 Spain (0.3, 42.2) — Huesca, inside the frame (was −1.0 at the lower-left edge); S5 Brazil (−51.6, 0.4) — central Amapá, the
    // whole ball on Brazilian land (was half over Guiana); S6 all r 78–92 (≥ 1/7 of the frame width), Europe four in a 2×2-like cluster
    // (small edge overlaps; Belgium drawn in front of France, see z in specBE), Brazil in Maranhão below-right of Guiana
    ES: [[0, 0, -3.7, 40.2, 130], [SB[1], S2F, -3.2, 42.6, 135], [BASS, S3F, .3, 42.2, 100], [SB[3], S4F, -3.7, 40.4, 140], [FLY6[0], FLY6[1], -6.0, 37.0, 78], [BACK[0], END, -3.7, 40.2, 130]],
    FR: [[0, 0, 2.4, 45.6, 135], [SB[1], S2F, 1.5, 44.8, 125], [BASS, S3F, 2.4, 47.2, 105], [SB[3], S4F, 1.5, 46.6, 120], [FLY6[0], FLY6[1], -.5, 44.0, 80], [BACK[0], END, 2.4, 45.6, 135]],
    // fix2 S6: DE 14.0 → 13.3 (Berlin), GF −52.6 → −52.3 (still 0.5° west of the Oyapock), BR (−44, −6) → (−43, −7) Piauí (clear of Guiana)
    DE: [[0, 0, 10.2, 51.0, 125], [BASS, S3F, 9.3, 49.6, 115], [SB[3], S4F, 12.0, 51.0, 60], [FLY6[0], FLY6[1], 13.3, 52.0, 78], [BACK[0], END, 10.2, 51.0, 125]],
    BE: [[BE_IN, BE_IN, 5.2, 50.25, 115], [SB[3], S4F, 4.8, 50.6, 50], [FLY6[0], FLY6[1], 3.6, 50.9, 78]],
    BR: [[DROP, DROP, -51.6, .4, 150], [FLY6[0], FLY6[1], -43.0, -7.0, 92]],
    GF: [[GF_IN, GF_IN, -52.6, 3.9, 80], [FLY6[0], FLY6[1], -52.3, 3.9, 78]],
  };
  function anchorAt(id, T) {
    const S = STOPS[id]; if (T < S[0][0]) return null; let i = 0; while (i < S.length - 1 && T >= S[i + 1][0]) i++;
    const s = S[i]; if (i === 0 || T >= s[1]) return [s[2], s[3], s[4], 0];
    const p = S[i - 1], u = seg(T, s[0], s[1]), e = ease.io(u);
    return [lerp(p[2], s[2], e), lerp(p[3], s[3], e), lerp(p[4], s[4], e), 4 * u * (1 - u)];   // [3] = walking hop
  }
  // faces: [from, eyes part, mouth part, opts] — no two visible balls share a mouth (stop-list p.10); open mouths (anger/cry/horror/laugh/shock,
  // talk_A/O/ajar/L) ≤ 0.5 s unless it is a shout / laugh listed in speech[]. opts: spin (eyes roll), gaze 'ES'|'FR'|'GF'|'tapeES'|'tapeNE'|'tapeBR',
  // gv [x, y] fixed gaze, laugh (the other mouth of the ha-ha rhythm), yaw, pupil
  // S6 mouths per beat (6 balls visible, all different): 15.834 FR talk_U · ES smirk_1 · DE talk_M2 · BE talk_M · BR smirk_2 · GF talk_I;
  // 16.302 ES horror_2 (.47 s); 16.769 DE shock_3 · BE shock_1 (.47 s) · FR smirk_3 · ES talk_M; 17.237 FR talk_U · DE talk_M2 · BE talk_FV · BR talk_I · GF talk_O (.47 s);
  // 17.704 (loop, = frame 0) FR talk_U · ES talk_FV · DE talk_M2 · BE anger_1 (speech) · BR talk_I · GF talk_rest
  const KEYS = {
    FR: [[0, 'eyes_white_wide', 'talk_U', { spin: 1 }], [REL, 'shock_2_eyes', 'shock_2_mouth'], [SB[1], 'eyes_white_normal', 'talk_FV', { gaze: 'tapeES' }], [ES_T[1], 'anger_2_eyes', 'talk_M2'],
      [BASS, 'eyes_white_angry', 'talk_M', { gaze: 'tapeNE' }], [HIT, 'shock_1_eyes', 'talk_U'], [8.0, 'smirk_2_eyes', 'smirk_1_mouth'], [SB[3], 'eyes_white_wide', 'talk_FV', { gaze: 'ES' }],
      [LOOKW, 'eyes_white_wide', 'talk_I', { gv: [-1, .1], yaw: -.55, pupil: .8 }], [12.3, 'horror_3_eyes', 'talk_U', { yaw: -.4 }], [SB[5], 'eyes_white_normal', 'talk_U', { gaze: 'BR' }],
      [JAWS, 'idle_up', 'smirk_3_mouth'], [YANK6, 'shock_3_eyes', 'talk_U'], [BACK[0], 'eyes_white_wide', 'talk_U', { spin: 1 }]],
    ES: [[0, 'anger_3_eyes', 'talk_FV'], [REL, 'shock_3_eyes', 'talk_ajar'], [SB[1], 'smirk_1_eyes', 'smirk_2_mouth'], [ES_T[1], 'smirk_3_eyes', 'smirk_3_mouth'], [BASS, 'smirk_2_eyes', 'smirk_1_mouth'],
      [BE_T[1], 'smirk_1_eyes', 'smirk_2_mouth'], [LAUGH[0], 'laugh_2_eyes', 'talk_smile', { laugh: 'laugh_2_mouth' }], [SB[3], 'smirk_2_eyes', 'talk_smile'], [BOWS[0], 'laugh_1_eyes', 'smirk_2_mouth'],
      [12.0, 'eyes_white_normal', 'smirk_1_mouth', { gaze: 'FR' }], [DROPS, 'shock_1_eyes', 'horror_2_mouth'], [JAWS, 'shock_2_eyes', 'talk_M'], [BACK[0], 'anger_3_eyes', 'talk_FV']],
    DE: [[0, 'eyes_white_angry', 'talk_M2', { gaze: 'ES' }], [REL, 'shock_2_eyes', 'talk_O'], [SB[1], 'idle_open', 'talk_M2'], [BASS, 'eyes_white_normal', 'talk_rest', { gaze: 'tapeNE' }],
      [DE_T[0], 'anger_2_eyes', 'talk_M2'], [DE_T[1], 'shock_1_eyes', 'talk_O'], [SNAP_END, 'idle_left', 'talk_FV'], [SB[3], 'idle_open', 'talk_M2'], [JAWS, 'shock_3_eyes', 'shock_3_mouth'],
      [YANK6, 'shock_2_eyes', 'talk_M2'], [BACK[0], 'eyes_white_angry', 'talk_M2', { gaze: 'ES' }]],
    BE: [[BE_IN, 'smirk_3_eyes', 'talk_smile'], [BE_T[1], 'anger_2_eyes', 'anger_2_mouth'], [HIT, 'eyes_white_wide', 'talk_M2', { spin: 1 }],
      [8.4, 'anger_3_eyes', 'talk_I'], [SB[3], 'anger_1_eyes', 'talk_M'], [11.0, 'cry_1_eyes', 'talk_M'], [JAWS, 'shock_2_eyes', 'shock_1_mouth'], [YANK6, 'eyes_white_wide', 'talk_FV'],
      [STORM, 'anger_2_eyes', 'anger_1_mouth']],
    BR: [[DROP, 'eyes_white_wide', 'talk_A', { gv: [0, -.2] }], [BR_T[0], 'smirk_1_eyes', 'smirk_3_mouth'], [GOLD, 'laugh_1_eyes', 'laugh_1_mouth', { laugh: 'smirk_3_mouth' }],
      [SB[5], 'smirk_3_eyes', 'smirk_2_mouth'], [YANK6, 'eyes_white_angry', 'talk_I', { gaze: 'GF' }]],
    GF: [[GF_IN, 'idle_open', 'talk_smile'], [BR_T[0] + .1, 'eyes_white_normal', 'talk_smile', { gaze: 'tapeBR' }], [GOLD, 'laugh_2_eyes', 'talk_I'], [YANK6, 'shock_2_eyes', 'talk_O'], [BACK[0], 'shock_2_eyes', 'talk_rest']],
  };
  // shouts / laughs (open mouths allowed while they last; stop-list p.10 «speech»)
  const SPEECH = [{ who: 'BE', start: BE_T[1], end: HIT }, { who: 'ES', start: LAUGH[0], end: LAUGH[1] }, { who: 'BR', start: DROP, end: BR_T[0] }, { who: 'BR', start: GOLD, end: SB[5] }, { who: 'BE', start: STORM, end: STORM + .45 }];
  const faceOf = (keys, T) => { let k = keys[0]; for (const q of keys) if (T >= q[0]) k = q; return { t0: k[0], e: k[1], m: k[2], o: k[3] || {} }; };
  const blinkK = (t, s) => ((t + s * 1.7) % (2.7 + s % .8)) < .09;
  // ball: b.y = the ground point (FUF.ball), centre = y − air − r·sy
  const centre = b => [b.x, b.y - (b.air || 0) - b.r * (b.sy || 1)];
  const handP = (b, side, up = .05, out = 1.12) => { const [cx, cy] = centre(b); return [cx + side * b.r * out * (b.sx || 1), cy - b.r * up]; };
  function base(id, T, cam) {
    const a = anchorAt(id, T); if (!a) return null; const [x, y] = SX(cam, W(a[0], a[1]));
    return { id, x, y, r: a[2], t: T, sx: 1, sy: 1, rot: .03 * sin(T * 1.7 + id.charCodeAt(0)), air: a[3] * a[2] * .25, under: [], over: [], props: [], inside: [] };
  }

  function specES(T, cam) {
    const b = base('ES', T, cam); if (!b) return null; const r = b.r, tt = tl(T);
    b.under = (CLIB.outfit('ES', T, 'national').under || []).slice();         // the toreador's red capote (with its own glove), no montera
    let pitch = null, jx = 0, jy = 0;
    const tug = T < REL || T >= LOOPT[1], yk = ease.o(seg(T, YANK1, YANK1 + .1)) * (1 - ease.io(seg(T, YANK1 + .1, REL)));
    if (tug) { const k = T < REL ? 1 : ease.o(seg(T, LOOPT[1], LOOPT[1] + .1)); b.rot += (-.14 - .1 * yk) * k; b.sx *= 1 + (.05 + .04 * yk) * k; b.sy *= 1 - (.05 + .04 * yk) * k; jx = 2.5 * sin(tt * 70) * k; jy = 1.5 * cos(tt * 63) * k - 1.5 * k; }
    if (T >= REL && T < REL + .5) { const u = T - REL; b.rot += -.3 * sin(u * 14) * exp(-u * 6); b.air += r * .22 * Math.max(0, sin(u * 11)) * exp(-u * 7); }
    if (T >= S2F - .1 && T < ES_T[0] + .25) b.rot += .14 * sin(PI * seg(T, S2F - .1, ES_T[0] + .25));                // the throw of the hook
    if (T >= ES_T[1] && T < S3F) { const k = ease.o(seg(T, ES_T[1], ES_T[1] + .25)) * (1 - ease.io(seg(T, BASS, S3F))); pitch = -.38 * k; b.rot += -.08 * k; b.sy *= 1 + .05 * k; }   // nose up
    if (T >= LAUGH[0] && T < LAUGH[1]) { const k = 1 - seg(T, LAUGH[1] - .15, LAUGH[1]); jy -= 6 * abs(sin(T * 15)) * k; b.rot += .07 * sin(T * 15) * k; b.sy *= 1 + .03 * sin(T * 30) * k; }   // laughs
    for (const tb of BOWS) { const u = seg(T, tb, tb + .55); if (u > 0 && u < 1) { const k = sin(PI * u); pitch = .45 * k; b.sy *= 1 - .1 * k; b.sx *= 1 + .05 * k; } }
    if (T >= DROPS && T < BACK[0]) { const k = ease.o(seg(T, DROPS, DROPS + .1)) * (1 - seg(T, BACK[0] - .2, BACK[0])); jx += 3 * sin(T * 90) * k; jy += 2 * cos(T * 77) * k; b.pale = .45 * k; }
    b.x += jx; b.y += jy;
    if (T >= SASH && T < DROPS + .45) { const fall = seg(T, SASH, SASH + .45), offk = seg(T, DROPS, DROPS + .45); b.props.push(sashL(fall, offk, T)); }
    const up = tug ? .32 : T >= LAUGH[0] && T < LAUGH[1] ? .2 + .08 * sin(T * 15) : .05;
    return { id: 'ES', b, ph: 1.3, pitch, hands: [{ side: 1, up, out: 1.12, item: 'case', kind: 'fist' }] };
  }
  function specFR(T, cam) {
    const b = base('FR', T, cam); if (!b) return null; const r = b.r, tt = tl(T); let jx = 0;
    const yk = ease.o(seg(T, YANK1, YANK1 + .1)) * (1 - ease.io(seg(T, YANK1 + .1, REL)));
    const sq = T < REL ? 1 : T >= LOOPT[0] ? ease.io(seg(T, LOOPT[1] - .12, LOOPT[1])) : 0;                       // pressed by the tape across her middle
    if (sq > 0) { b.sx *= 1 + (.14 + .03 * sin(tt * 20) + .07 * yk) * sq; b.sy *= 1 - (.13 + .06 * yk) * sq; jx = 2 * sin(tt * 55) * sq; }
    if (T >= REL && T < REL + .55) { const u = T - REL, s = -.2 * cos(u * 24) * exp(-u * 6); b.sy *= 1 + s; b.sx *= 1 - .8 * s; }   // springs back
    if (T >= ES_T[0] && T < ES_T[1]) { b.rot += .05 * sin(T * 9); jx += 1.5 * sin(T * 40); }                                   // the tape scrapes past her
    if (T >= SB[3] && T < DROP) { const f = ease.io(seg(T, LOOKW, 12.8)); b.fear = .75 * f; jx += (1 + 3 * f) * sin(T * 60); b.over.push(sweat(seg(T, S4F, S4F + .3), T, -1)); }
    const shrug = T >= JAWS && T < YANK6 ? sin(PI * seg(T, JAWS, YANK6 - .05)) : 0; if (shrug) b.sy *= 1 - .05 * shrug;
    const yu = T >= YANK6 && T < BACK[0] + .1 ? ease.o(seg(T, YANK6, YANK6 + .1)) * (1 - ease.io(seg(T, YANK6 + .1, BACK[0]))) : 0;
    if (yu) { jx -= r * .45 * yu; b.sx *= 1 + .22 * yu; b.sy *= 1 - .15 * yu; b.rot -= .22 * yu; }
    b.x += jx;
    const hands = shrug > .05 ? [-1, 1].map(s => ({ side: s, up: -.1 + .35 * shrug, out: 1.12, item: null, kind: 'palmUp' })) : [];
    return { id: 'FR', b, ph: 2.2, hands, yank: yu };
  }
  function specDE(T, cam) {
    const b = base('DE', T, cam); if (!b) return null; const r = b.r, tt = tl(T); let jx = 0;
    const tug = T < REL || T >= LOOPT[1], yk = ease.o(seg(T, YANK1, YANK1 + .1)) * (1 - ease.io(seg(T, YANK1 + .1, REL)));
    if (tug) { const k = T < REL ? 1 : ease.o(seg(T, LOOPT[1], LOOPT[1] + .1)); b.rot += (.14 + .1 * yk) * k; b.sx *= 1 + .05 * k; b.sy *= 1 - .05 * k; jx = 2 * sin(tt * 66) * k; }
    if (T >= REL && T < REL + .5) { const u = T - REL; b.rot += .32 * sin(u * 14) * exp(-u * 6); b.air += r * .2 * Math.max(0, sin(u * 11)) * exp(-u * 7); }
    if (T >= DE_T[0] && T < DE_T[1]) b.rot += .1 * ease.o(seg(T, DE_T[0], DE_T[0] + .2));
    if (T >= DE_T[1] && T < SNAP_END + .1) b.rot += .22 * sin(PI * seg(T, DE_T[1], SNAP_END + .1));                             // the case jerks in her hand
    if (T >= SNAP_END && T < SB[3] + .2) { b.rot += .08; b.over.push(sweat(seg(T, SNAP_END, SNAP_END + .2), T, 1)); }
    if (T >= JAWS && T < BACK[0]) { const k = ease.o(seg(T, JAWS, JAWS + .1)) * (1 - seg(T, BACK[0] - .2, BACK[0])); jx += 2.5 * sin(T * 85) * k; }
    b.x += jx;
    const hands = [];
    if (T < SB[1] + .2) hands.push({ side: -1, up: .3, out: 1.1, item: T < REL ? 'hook' : null, kind: T < REL ? 'fist' : 'open' });
    else if (T >= BASS - .2 && T < SB[3] + .1) hands.push({ side: -1, up: .08, out: 1.12, item: 'case', kind: 'fist' });
    else if (T >= LOOPT[0] - .1) hands.push({ side: -1, up: .3, out: 1.1, item: T >= LOOPT[1] ? 'hook' : null, kind: T >= LOOPT[1] ? 'fist' : 'open' });
    return { id: 'DE', b, ph: 3.1, hands };
  }
  function specBE(T, cam) {
    if (T >= STORM + .45) return null;
    const b = base('BE', T, cam); if (!b) return null; let jx = 0;
    // fix2: jumps in on the bass (pops up in the east of Belgium) and hops twice west over her land to her spot, 5.084 → 5.9, lands with a squash
    if (T < BE_LAND) { const u = seg(T, BE_IN, BE_LAND), e = ease.io(u), q = SX(cam, W(lerp(6.0, 5.2, e), lerp(50.55, 50.25, e)));
      b.x = q[0]; b.y = q[1]; b.r *= Math.max(.05, ease.back(cl(u / .3))); b.air += b.r * .32 * abs(sin(2 * PI * u)); b.rot += -.12 * sin(2 * PI * u); }
    else if (T < BE_LAND + .25) { const u = T - BE_LAND, s = .16 * exp(-u * 12) * cos(u * 30); b.sx *= 1 + s; b.sy *= 1 - s; }
    const r = b.r;
    if (T >= BE_T[0] && T < BE_T[1]) b.rot -= .1 * ease.o(seg(T, BE_T[0], BE_T[0] + .2));
    let red = 0;
    if (T >= BE_T[1] && T < SB[3] + .3) { red = .85 * ease.o(seg(T, BE_T[1], BE_T[1] + .2)) * (1 - .4 * seg(T, 8.4, 8.6)) * (1 - seg(T, SB[3], SB[3] + .3));
      for (const th of [7.0, 7.2]) b.air += r * .12 * Math.max(0, sin(PI * seg(T, th, th + .18)));                   // stomps
      jx += 2.5 * sin(T * 80) * red; }
    if (T >= HIT && T < 8.6) { const u = T - HIT, s = .3 * exp(-u * 7) * cos(u * 28); b.sx *= 1 + s; b.sy *= 1 - s; b.rot += .3 * exp(-u * 5) * sin(u * 20); jx -= r * .12 * ease.o(seg(T, HIT, HIT + .1)) * (1 - seg(T, 8.0, 8.6));
      b.props.push(printL(1 - seg(T, 8.2, 8.6))); }
    if (T >= S4F && T < JAWS) b.rot -= .1;
    if (T >= JAWS && T < STORM) { const k = ease.o(seg(T, JAWS, JAWS + .1)); jx += 2.5 * sin(T * 90) * k; }
    // fix2: hops off EAST during the loop (was north through the title — «text on a face»): up over Germany's head, then out of the right edge
    if (T >= STORM) { const u = seg(T, STORM, STORM + .45); b.air += 260 * ease.o(u); jx += 1200 * ease.i(u); b.rot += .4 * u; red = .7; }
    if (red) b.inside.push(anger(red));
    b.x += jx;
    const hands = T >= BE_T[0] - .1 && T < STORM ? [{ side: -1, up: .1, out: 1.12, item: 'case', kind: 'fist' }] : [];
    return { id: 'BE', b, ph: 4.4, hands, z: T >= FLY6[0] ? 1e5 : null, steam: T >= BE_T[1] + .06 && T < HIT ? 1 : T >= 8.4 && T < SB[3] + .2 ? .6 * (1 - seg(T, SB[3] - .1, SB[3] + .2)) : T >= STORM ? .8 : 0 };
  }
  function specBR(T, cam) {
    const b = base('BR', T, cam); if (!b) return null;
    const pin = seg(T, DROP, BR_T[0]); if (pin < 1) { b.r *= lerp(.35, 1, ease.o(seg(T, DROP, DROP + .12))); b.air += 4 * pin * (1 - pin) * b.r * 1.0; }   // leaps out of the Amapá jungle
    const r = b.r; if (T >= BR_T[0] && T < BR_T[0] + .2) { const u = T - BR_T[0], s = .18 * exp(-u * 10) * cos(u * 30); b.sx *= 1 + s; b.sy *= 1 - s; }
    b.over = (CLIB.outfit('BR', T, 'national').over || []).slice();                                                                // carnival headdress (the plumes sway)
    if (T >= BR_T[0] && T < GOLD) b.rot -= .1;
    if (T >= GOLD && T < FLY6[0]) { const q = ((T - GOLD) / BT) % 1; b.air += r * .14 * Math.max(0, sin(PI * q)); b.rot += .08 * sin(T * 6); }
    const yu = T >= YANK6 && T < BACK[0] + .2 ? ease.o(seg(T, YANK6, YANK6 + .1)) * (1 - ease.io(seg(T, YANK6 + .1, BACK[0] - .1))) : 0; if (yu) { b.rot -= .28 * yu; b.x += r * .2 * yu; }
    const hands = [{ side: -1, up: .05, out: 1.12 + .25 * yu, item: 'case', kind: 'fist' }];
    if (T >= GOLD && T < FLY6[0]) hands.push({ side: 1, up: 1.05 + .08 * sin(T * 8), out: .8, item: null, kind: 'fist' });
    return { id: 'BR', b, ph: 5.6, hands };
  }
  function specGF(T, cam) {
    const b = base('GF', T, cam); if (!b) return null;
    const pin = seg(T, GF_IN, GF_IN + .25); if (pin < 1) { b.r *= Math.max(.05, ease.back(pin)); b.air += 4 * pin * (1 - pin) * b.r * .5; }
    if (T >= GOLD && T < FLY6[0]) b.air += b.r * .2 * Math.max(0, sin(PI * (((T - GOLD) / BT + .5) % 1)));
    const yu = T >= YANK6 && T < BACK[0] + .2 ? ease.o(seg(T, YANK6, YANK6 + .1)) * (1 - ease.io(seg(T, YANK6 + .1, BACK[0] - .1))) : 0; if (yu) { b.x += b.r * .3 * yu; b.rot += .25 * yu; }   // fix2: pulled TOWARD Brazil (right; was left, out of the frame)
    b.flagDraw = (c, r) => FUA.FLAG.FR(c, -r, -r, 2 * r, 2 * r, {});                                                                // French Guiana = the flag of France
    const hands = [];
    const wave = (T >= GF_IN && T < BR_T[0] + .1) || (T >= GOLD && T < FLY6[0]);
    if (wave) hands.push({ side: -1, up: .55 + .12 * sin(T * 14), out: 1.05, item: null, kind: 'open' });
    if (T >= BR_T[0] + .1 && T < GOLD) hands.push({ side: 1, up: .15, out: 1.15, item: null, kind: 'open' });
    else if (T >= GOLD && T < BACK[0] + .15) hands.push({ side: 1, up: .15, out: 1.12, item: 'hook', kind: 'fist' });
    return { id: 'GF', b, ph: 6.3, hands };
  }
  const SPECS = [specES, specFR, specDE, specBE, specBR, specGF];
  const onScreen = b => b.r > 2 && b.x > -2 * b.r && b.x < 1080 + 2 * b.r && b.y - (b.air || 0) > -b.r && b.y - (b.air || 0) - 2 * b.r < 1920 + b.r;

  // ---------------------------------------------------------------- tapes (+ counters)
  let TIPS = {}, CNT = {};
  // the blade from the hand: the hook flies to the start of the border (.15 s), then runs along it (counter = the share of the border), then (BR) to the catcher
  function along(hand, arc, tail, T, t0, t1) {
    const tl0 = t0 + .15, tt = tail ? t1 - .15 : t1, f = ease.io(seg(T, tl0, tt));
    const full = tail ? [hand, ...arc, tail] : [hand, ...arc];
    const L = dist(hand, arc[0]) * seg(T, t0, tl0) + polyLen(arc) * f + (tail ? dist(arc[arc.length - 1], tail) * seg(T, tt, t1) : 0);
    return { P: polyCut(full, L), f, full };
  }
  const tw = r => cl(r * .11, 4, 17);
  const handOf = (s, side) => (s && s.hands.find(h => h.side === side) || {}).p;
  function boxOf(c, id, P) { if (!window.TL || P.length < 2) return; let a = 1e9, b = 1e9, a2 = -1e9, b2 = -1e9; for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); a2 = Math.max(a2, q[0]); b2 = Math.max(b2, q[1]); } TL.box(c, id, a - 6, b - 6, a2 + 6, b2 + 6); }
  function tapes(c, T, cam, S) {
    const G0 = geo(), arcS = k => G0.arcs[k].map(q => SX(cam, q));
    // S1 and the loop: Spain's case → Germany's hand, straight across France
    if (S.ES && S.DE) { const a = handOf(S.ES, 1), bh = handOf(S.DE, -1) || handP(S.DE.b, -1, .3, 1.1);
      let u = null; if (T < REL) u = 1; else if (T < REL + .15) u = 1 - ease.i(seg(T, REL, REL + .15)); else if (T >= LOOPT[0]) u = ease.o(seg(T, LOOPT[0], LOOPT[1]));
      if (a && u != null && u > 0) { const P = [a, [lerp(a[0], bh[0], u), lerp(a[1], bh[1], u)]]; tapeDraw(c, P, tw(S.ES.b.r)); boxOf(c, 'tape', P); TIPS.tape = P[1]; } }
    // Spain along the Pyrenees
    if (S.ES && T >= ES_T[0] && T < BACK[0] + .1) { const h = handOf(S.ES, 1), A = along(h, arcS('ES'), null, T, ES_T[0], ES_T[1]);
      let P = A.P; if (T >= BACK[0]) P = polyCut(A.full, polyLen(A.full) * (1 - seg(T, BACK[0], BACK[0] + .1)));
      tapeDraw(c, P, tw(S.ES.b.r * (T > 9 ? .8 : 1))); TIPS.tapeES = P[P.length - 1]; CNT.ES = A.f; if (T < BASS) boxOf(c, 'tape_ES', P); }
    else if (T >= ES_T[0]) CNT.ES = 1;
    // Belgium along her border
    if (S.BE && T >= BE_T[0] && T < STORM + .1) { const h = handOf(S.BE, -1) || handP(S.BE.b, -1); const A = along(h, arcS('BE'), null, T, BE_T[0], BE_T[1]);
      let P = A.P; if (T >= STORM) P = polyCut(A.full, polyLen(A.full) * (1 - seg(T, STORM, STORM + .1)));
      tapeDraw(c, P, tw(S.BE.b.r)); TIPS.tapeBE = P[P.length - 1]; CNT.BE = A.f; if (T < 9) boxOf(c, 'tape_BE', P); }
    else if (T >= BE_T[0]) CNT.BE = 1;
    // Germany: lays 451, the blade runs out, snaps back and slaps Belgium in the face
    if (S.DE && T >= DE_T[0] && T < SNAP_END) { const h = handOf(S.DE, -1) || handP(S.DE.b, -1), w = tw(S.DE.b.r);
      if (T < DE_T[1]) { const A = along(h, arcS('DE'), null, T, DE_T[0], DE_T[1]); tapeDraw(c, A.P, w); TIPS.tapeDE = A.P[A.P.length - 1]; CNT.DE = A.f; boxOf(c, 'tape_DE', A.P); }
      else { CNT.DE = 1; const arc = arcS('DE'), end = arc[arc.length - 1], fc = S.BE ? centre(S.BE.b) : end, face = [fc[0] + 12, fc[1] + 10];
        let P; if (T < HIT) { const u = ease.i(seg(T, DE_T[1], HIT)), ctl = [(end[0] + face[0]) / 2 - 140, Math.min(end[1], face[1]) - 220], H = bez(end, ctl, face, u);
          P = bezPts(h, [(h[0] + H[0]) / 2 + 60 * sin(T * 40), (h[1] + H[1]) / 2 - 90], H); }
        else { const u = ease.o(seg(T, HIT, SNAP_END)), H = [lerp(face[0], h[0], u), lerp(face[1], h[1], u)]; P = bezPts(h, [(h[0] + H[0]) / 2, (h[1] + H[1]) / 2 - 40 * (1 - u) * sin(T * 50)], H); }
        tapeDraw(c, P, w); TIPS.tapeDE = P[P.length - 1]; boxOf(c, 'tape_DE', P); } }
    else if (T >= DE_T[0]) CNT.DE = 1;
    // Brazil: from her case along the Tumuc-Humac and the Oyapock to French Guiana's hand
    if (S.BR && T >= BR_T[0] && T < BACK[0] + .15) { const h = handOf(S.BR, -1) || handP(S.BR.b, -1), arc = arcS('BR'), tail = S.GF ? handOf(S.GF, 1) || handP(S.GF.b, 1, .15) : null;
      const A = along(h, arc, tail, T, BR_T[0], BR_T[1]); let P = A.P; if (T >= BACK[0]) P = polyCut(A.full, polyLen(A.full) * (1 - seg(T, BACK[0], BACK[0] + .15)));
      if (T >= YANK6 && T < BACK[0]) { const k = sin(PI * seg(T, YANK6, BACK[0])); P = P.map((q, i) => [q[0] + (i ? 0 : -4 * k), q[1]]); }
      tapeDraw(c, P, tw(S.BR.b.r)); TIPS.tapeBR = P[P.length - 1]; CNT.BR = A.f; boxOf(c, 'tape_BR', P); }
    else if (T >= BR_T[0]) CNT.BR = 1;
    // the active tape in scene 3 (what France and Germany look at)
    TIPS.tapeNE = T < DE_T[0] ? TIPS.tapeBE : TIPS.tapeDE || TIPS.tapeBE;
  }

  // ---------------------------------------------------------------- drawing a hero
  function gazeFor(s, f, T, S) {
    const b = s.b, o = f.o;
    if (o.spin) return [cos(T * 11) * .85, sin(T * 11) * .85];
    if (o.gv) return o.gv;
    if (o.gaze) { const tg = o.gaze.startsWith('tape') ? TIPS[o.gaze] : S[o.gaze] ? centre(S[o.gaze].b) : null; if (tg) return FSPR.gaze(b, tg[0], tg[1]); }
    return [.15 * sin(T * .9 + s.ph), .1 * sin(T * 1.3 + s.ph)];
  }
  function drawBall(c, s, T, S) {
    const b = s.b, f = faceOf(KEYS[s.id], T);
    if (f.t0 > 0) { const v = RIG.vol(RIG.click(T - f.t0)); b.sx *= v.sx; b.sy *= v.sy; }
    const Tb = T < SLOW || T >= DROP ? T : SLOW + (T - SLOW) * .45;                               // the pause: breathing slows down
    const br = 1 + .022 * sin(Tb * 3.1 + s.ph); b.sx /= Math.sqrt(br); b.sy *= br;
    let e = f.e, m = f.m; if (f.o.laugh && Math.floor((T - f.t0) / .22) % 2) m = f.o.laugh;
    if (/^(eyes_white_|idle_open)/.test(e) && !f.o.spin && blinkK(T, s.ph)) e = 'idle_closed';
    const gz = gazeFor(s, f, T, S), o = { eyes: e, mouth: m, gaze: gz, look: [gz[0] * .6, gz[1] * .4] };
    if (f.o.yaw != null) o.yaw = f.o.yaw; if (f.o.pupil) o.pupil = f.o.pupil; if (s.pitch != null) o.pitch = s.pitch;
    if (T - f.t0 < .15 && f.t0 > 0) o.jolt = 1 - (T - f.t0) / .15;
    FSPR.ball(c, b, 'calm', 1, o);
    // hands: the arm from the ball's side, the glove; the case / hook in it
    for (const h of s.hands) { const p = h.p, [cx, cy] = centre(b), ax = cx + h.side * b.r * .8 * (b.sx || 1), ay = cy + b.r * .12, gs = b.r * .3;
      if (h.item === 'case') { const R = b.r * .34; tapeCase(c, p[0], p[1], R, h.side > 0 ? 0 : PI); if (window.TL) TL.obj(c, 'case_' + s.id, p[0], p[1], R, { holder: s.id }); }
      FUF.glove(c, ax, ay, p[0] - h.side * gs * .1, p[1], gs, h.kind === 'open' ? (h.side > 0 ? -.6 : -PI + .6) : h.side > 0 ? 0 : PI, h.kind === 'case' ? 'fist' : h.kind);
      if (h.item === 'hook' && window.TL) TL.obj(c, 'hook_' + s.id, p[0], p[1], gs * .6, { holder: s.id }); }
    if (s.steam) steam(c, b.x, b.y - (b.air || 0) - b.r * (b.sy || 1), b.r, s.steam, T);
    if (s.yank) motionLines(c, centre(b)[0], centre(b)[1], b.r, s.yank);
  }

  // ---------------------------------------------------------------- counters: a plate with the flag under the ball
  function chip(c, x, y, s, id, n, o = {}) {
    if (s <= .05 || (o.a ?? 1) <= .02) return;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); const sc = s * (1 + .35 * (o.hot || 0)); c.scale(sc, sc);
    const R = 38; c.font = '900 88px "Arial Black"'; const num = String(n), tw2 = c.measureText(num).width; c.font = '900 44px "Arial Black"'; const kw = c.measureText('km').width;
    const Wd = 2 * R + 16 + tw2 + 10 + kw + 40, H = 2 * R + 22, x0 = -Wd / 2;
    { const hw = Wd / 2 * sc; let dx = 0; if (x + hw > 1066) dx = 1066 - x - hw; if (x - hw < 14) dx = 14 - x + hw; if (dx) c.translate(dx / sc, 0); }   // fix2: the plate stays in the frame (a «hot» swell at the edge)
    const gold = o.gold || 0, red = o.red || 0;
    if (gold > .02) { c.save(); c.shadowColor = '#FFD84A'; c.shadowBlur = 40 * gold; c.fillStyle = 'rgba(255,216,74,.01)'; c.beginPath(); c.roundRect(x0, -H / 2, Wd, H, H / 2); c.fill(); c.restore(); }
    c.fillStyle = gold > .02 ? `rgba(70,46,0,${.72 + .15 * gold})` : 'rgba(10,18,40,.78)'; c.strokeStyle = gold > .02 ? '#FFD84A' : 'rgba(255,255,255,.9)'; c.lineWidth = 5 + 3 * gold;
    c.beginPath(); c.roundRect(x0, -H / 2, Wd, H, H / 2); c.fill(); c.stroke();
    const fx = x0 + 20 + R; c.save(); c.beginPath(); c.arc(fx, 0, R, 0, TAU); c.clip(); const asp = FUA.ASP[id === 'GF' ? 'FR' : id] || 1.5; flagFill(c, id, fx - R * asp, -R, 2 * R * asp, 2 * R); c.restore();
    c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.arc(fx, 0, R, 0, TAU); c.stroke();
    const nx = fx + R + 16, col = gold > .02 ? '#FFD84A' : red > .02 ? '#FF9A9A' : '#FFFFFF';
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = '900 88px "Arial Black"'; c.lineWidth = 15; c.strokeStyle = INK; c.strokeText(num, nx, 4); c.fillStyle = col; c.fillText(num, nx, 4);
    c.font = '900 44px "Arial Black"'; c.lineWidth = 9; c.strokeText('km', nx + tw2 + 10, 16); c.fillStyle = col; c.fillText('km', nx + tw2 + 10, 16);
    if (window.TL) { TL.text(c, num + ' km', nx - 6, -H / 2, nx + tw2 + 10 + kw + 6, H / 2); TL.box(c, 'count_' + id, x0, -H / 2, x0 + Wd, H / 2); }
    c.restore();
  }
  function chips(c, T, S) {
    const k3 = ease.io(seg(T, BASS, S3F)) * (1 - ease.io(seg(T, SB[3], S4F)));
    const fadeEnd = 1 - seg(T, BACK[0] - .1, BACK[0] + .05);
    const put = (id, n, o = {}) => { const s = S[id]; if (!s) return; const b = s.b, sc = cl(b.r / 140, .28, 1.0); let x = b.x, y = b.y + 26 + 50 * sc;
      if (id === 'ES' && k3 > 0) { x = lerp(x, b.x + b.r + 150 * sc, k3); y = lerp(y, b.y - b.r * .55, k3); }
      chip(c, x, y, sc, id, n, o); };
    if (CNT.ES != null) put('ES', Math.round(KM.ES * CNT.ES), { a: seg(T, ES_T[0], ES_T[0] + .15) * fadeEnd, hot: punch(T - ES_T[1], .8, .14) });
    if (CNT.BE != null) put('BE', Math.round(KM.BE * CNT.BE), { a: seg(T, BE_T[0], BE_T[0] + .15) * (1 - seg(T, FLY6[0], FLY6[0] + .2)), hot: punch(T - BE_T[1], .8, .14), red: T >= BE_T[1] ? 1 : 0 });
    if (CNT.DE != null) put('DE', Math.round(KM.DE * CNT.DE), { a: seg(T, DE_T[0], DE_T[0] + .15) * (1 - seg(T, SB[3], SB[3] + .3)), hot: punch(T - DE_T[1], .6, .14) });
    if (CNT.BR != null) put('BR', Math.round(KM.BR * CNT.BR), { a: seg(T, BR_T[0], BR_T[0] + .15) * fadeEnd, hot: punch(T - GOLD, 1.0, .2), gold: ease.o(seg(T, GOLD, GOLD + .15)) });
  }

  // ---------------------------------------------------------------- title
  function title(c) {
    const tg = c.createLinearGradient(0, 0, 0, 420); tg.addColorStop(0, 'rgba(6,16,45,.6)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 420);
    const lines = [[["FRANCE'S ", '#FFFFFF'], ['LONGEST', '#FFE45C']], [['BORDER IS WITH\u2026?', '#FFFFFF']]];
    c.save(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    lines.forEach((L, i) => { let fs = 92; c.font = `900 ${fs}px "Arial Black"`; let wd = L.reduce((a, [s]) => a + c.measureText(s).width, 0); if (wd > 900) { fs *= 900 / wd; c.font = `900 ${fs}px "Arial Black"`; wd = L.reduce((a, [s]) => a + c.measureText(s).width, 0); }
      let x = 540 - wd / 2; const y = 150 + i * fs * 1.12;
      for (const [s, col] of L) { c.lineWidth = fs * .17; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); x += c.measureText(s).width; }
      if (window.TL) TL.text(c, L.map(q => q[0]).join(''), 540 - wd / 2 - 8, y - fs * .6, 540 + wd / 2 + 8, y + fs * .6); });
    c.restore();
  }

  // ---------------------------------------------------------------- frame
  function world(c, T, ks, cam) {
    mapLayer(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const S = {}; for (const f of SPECS) { const s = f(T, cam); if (s && onScreen(s.b)) S[s.id] = s; }
    for (const s of Object.values(S)) for (const h of s.hands) h.p = handP(s.b, h.side, h.up, h.out);
    TIPS = {}; CNT = {};
    tapes(c, T, cam, S);
    const zOf = s => (s.z != null ? s.z : s.b.y);                                   // fix1: S6 Belgium in front (her jaw over France's top edge)
    for (const s of Object.values(S).sort((a, b) => zOf(a) - zOf(b))) drawBall(c, s, T, S);
    // effects in the world
    if (S.BE) { const fc = centre(S.BE.b); sparks(c, fc[0], fc[1], seg(T, HIT, HIT + .4), 14, 170, 3); shockRing(c, fc[0], fc[1], seg(T, HIT, HIT + .3), S.BE.b.r * 1.6); }
    if (S.ES && T >= REL && T < REL + .3) { const h = handOf(S.ES, 1); if (h) shockRing(c, h[0], h[1], seg(T, REL + .12, REL + .3), 90, '255,240,160', 8); }
    if (S.BR) { const b = S.BR.b; leaves(c, b.x, b.y, seg(T, DROP, DROP + .7), 330, 2); }
    if (S.GF) { const b = S.GF.b; leaves(c, b.x, b.y, seg(T, GF_IN, GF_IN + .5), 160, 7); }
    if (S.BR && T >= GOLD && T < GOLD + .8) { const b = S.BR.b, sc = cl(b.r / 140, .28, 1), y = b.y + 26 + 50 * sc; c.save(); rays(c, b.x, y, (1 - seg(T, GOLD + .3, GOLD + .8)) * ease.o(seg(T, GOLD, GOLD + .1)), T); c.restore(); sparks(c, b.x, y, seg(T, GOLD, GOLD + .5), 18, 260, 11); }
    chips(c, T, S);
    if (S.ES && T >= ES_T[1] && T < ES_T[1] + .5) { const b = S.ES.b, sc = cl(b.r / 140, .28, 1); sparks(c, b.x, b.y + 26 + 50 * sc, seg(T, ES_T[1], ES_T[1] + .45), 10, 150, 5, '255,255,255'); }
  }
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    const cam = camAt(T); if (window.TL) TL.cam(Math.max(1, cam.p / P_WIDE), { x: cam.cx / D, y: cam.cy });
    world(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const gl = T >= DROP && T < DROP + .12 ? 1 - (T - DROP) / .12 : 0;
    if (gl > 0) rgbSplit(c, ks, gl, cc => world(cc, T, ks, cam));
    c.setTransform(ks, 0, 0, ks, 0, 0);
    speedLines(c, sin(PI * seg(T, FLY5[0], FLY5[1])), T);
    darkVignette(c, T < DROP ? .85 * ease.io(seg(T, DARK[0], DARK[1])) : 0);
    if (T >= DROP && T < DROP + .22) { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (T - DROP) / .22)})`; c.fillRect(0, 0, 1080, 1920); }
    if (T >= GOLD && T < GOLD + .15) { c.fillStyle = `rgba(255,240,170,${.35 * (1 - (T - GOLD) / .15)})`; c.fillRect(0, 0, 1080, 1920); }
    title(c);
  }

  // ---------------------------------------------------------------- timeline meta (stop-list, must_see, viewer_check)
  const f3 = v => +v.toFixed(3);
  const tlMeta = () => {
    const actions = [
      // fix2 (stop-list p.4): the one-beat hits (a slap, a leap, a drop, a jaw-drop, a yank, a shout) are one-pose actions → simple (≥ 0.4 s);
      // the camera flight over the Atlantic and the loop's camera return are camera moves → effects (like the other flights); the tug at
      // frame 0 continues the loop's re-stretch (loopFrom)
      { start: 0, end: REL, name: 'ES_and_DE_tug_one_tape_across_FR_FR_squashed_eyes_roll_from_the_loop', loopFrom: BACK[0] },
      { start: REL, end: SB[1], name: 'tape_released_snaps_into_ES_case_FR_springs_back', simple: true },
      { start: ES_T[0], end: ES_T[1], name: 'ES_lays_the_tape_along_the_pyrenees_counter_0_to_623' },
      { start: ES_T[1], end: BASS, name: 'ES_proud_nose_up_623' },
      { start: BE_IN, end: BE_LAND, name: 'BE_jumps_in_on_her_land' },
      { start: BE_T[0], end: BE_T[1], name: 'BE_lays_the_tape_counter_0_to_620' },
      { start: BE_T[1], end: HIT, name: 'BE_620_lost_by_3_km_shouts_red_steam', simple: true },
      { start: DE_T[0], end: DE_T[1], name: 'DE_lays_the_tape_counter_0_to_451' },
      { start: DE_T[1], end: SNAP_END, name: 'DE_tape_runs_out_snaps_back_slaps_BE_face', simple: true },
      { start: LAUGH[0], end: LAUGH[1], name: 'ES_laughs' },
      { start: SASH, end: f3(SASH + .45), name: 'LONGEST_sash_slides_onto_ES', simple: true },
      { start: BOWS[0], end: f3(BOWS[1] + .55), name: 'ES_bows_twice' },
      { start: LOOKW, end: DARK[1], name: 'FR_sweats_glances_west_over_the_ocean' },
      { start: DROP, end: BR_T[0], name: 'BR_leaps_out_of_the_amapa_jungle', simple: true },
      { start: BR_T[0], end: BR_T[1], name: 'BR_lays_the_tape_from_french_guiana_counter_0_to_730' },
      { start: GOLD, end: FLY6[0], name: 'BR_victory_pose_730_gold' },
      { start: DROPS, end: JAWS, name: 'ES_drops_the_LONGEST_sash', simple: true },
      { start: JAWS, end: YANK6, name: 'BE_DE_jaws_drop_FR_shrugs_guiltily', simple: true },
      { start: YANK6, end: BACK[0], name: 'BR_yanks_the_tape_FR_and_GF_pulled', simple: true },
    ];
    const effects = [
      { start: REL, end: f3(REL + .3), name: 'punch_release' }, { start: SB[1], end: S2F, name: 'fly_to_pyrenees' }, { start: ES_T[1], end: f3(ES_T[1] + .3), name: 'step_623' },
      { start: BASS, end: f3(BASS + .3), name: 'shift_northeast_on_the_bass' }, { start: HIT, end: f3(HIT + .3), name: 'punch_shake_tape_slap' }, { start: SB[3], end: S4F, name: 'pull_out' },
      { start: DARK[0], end: DARK[1], name: 'darkening_slowdown' }, { start: DROP, end: f3(DROP + .22), name: 'drop_glitch_flash_punch' }, { start: GOLD, end: f3(GOLD + .3), name: 'gold_730_step_in' },
      { start: FLY6[0], end: FLY6[1], name: 'pull_out_whole_view' }, { start: YANK6, end: f3(YANK6 + .25), name: 'punch_yank' },
      { start: FLY5[0], end: FLY5[1], name: 'camera_flies_over_the_atlantic' }, { start: BACK[0], end: END, name: 'loop_camera_back_to_frame_0_BE_hops_off' },
    ];
    const mustSee = [
      { id: 'tape', from: 0, to: .85, name: 'the tape stretched across France', key: true }, { id: 'FR', from: 0, to: 1.3 }, { id: 'ES', from: 0, to: 1.3 }, { id: 'DE', from: 0, to: 1.3 },
      { id: 'ES', from: 1.6, to: 5.0 }, { id: 'count_ES', from: f3(ES_T[1]), to: 5.0, name: '623', key: true },
      { id: 'BE', from: 5.45, to: 9.2 }, { id: 'count_BE', from: BE_T[1], to: 8.9, name: '620', key: true }, { id: 'tape_DE', from: DE_T[1], to: f3(SNAP_END), name: 'the tape slaps Belgium', key: true },
      { id: 'sash', from: f3(SASH + .45), to: 12.9, name: 'LONGEST! sash on Spain', key: true }, { id: 'FR', from: 9.7, to: 12.9 },
      { id: 'BR', from: 13.3, to: 15.8 }, { id: 'tape_BR', from: 13.8, to: 15.8, key: true }, { id: 'count_BR', from: GOLD, to: 15.8, name: '730 gold', key: true },
      { id: 'sash', from: f3(DROPS), to: f3(DROPS + .3), name: 'Spain drops LONGEST!' },
      { id: 'ES', from: 16.25, to: 17.65 }, { id: 'BE', from: 16.25, to: 17.65 }, { id: 'DE', from: 16.25, to: 17.65 }, { id: 'FR', from: 16.25, to: 17.65 }, { id: 'BR', from: 16.25, to: 17.65 }, { id: 'GF', from: 16.25, to: 17.65 },
    ];
    return { end: END, cuts: [], scenes: SB.slice(1, -1).map(f3), firstEvent: 0, title: { present: true, required: true }, speech: SPEECH.map(s => ({ who: s.who, start: f3(s.start), end: f3(s.end) })),
      actions: actions.map(a => Object.assign(a, { start: f3(a.start), end: f3(a.end) })), effects: effects.map(a => Object.assign(a, { start: f3(a.start), end: f3(a.end) })), mustSee,
      beatGrid: { provisional: false, source: 'answer r2 (Claude in chat, from the track file)', bt: BT, first: .410, drop: DROP, bass: BASS } };
  };
  const arcInfo = () => { const g = geo(); return g.arcSrc; };
  return { draw, END, tlMeta, SB, BT, DROP, KEYS, STOPS, arcInfo };
})();
