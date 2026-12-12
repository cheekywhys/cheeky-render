// d2/hide_scenes.js — flags_hiding_remake_1 «COUNTRIES HIDING IN FLAGS 🔍» (remake of the old Part 4 on our engine), STORYBOARD_flags_hiding_remake_1.md.
// 5 pairs on the MONTAGEM BATCHI grid (owner's recording, video 0 = track 0:23.5 = the drop): MAURITIUS→UKRAINE (hook) · YEMEN→INDONESIA ·
// AUSTRALIA→UK · PHILIPPINES→HAITI · SINGAPORE→MONACO (finale, + INDONESIA). Crops / pieces / endings from the old Remotion code
// (CheekyWhys/remotion/src/flagszoom/FlagsHide4.tsx PART4_HIDE; flags from flags.tsx).
// The magnifier is honest by construction: the glass redraws the very same layer (background + waving flags) magnified about its centre.
// HIDE.draw(c, T, ks) draws the frame at T s (ks = output width / 1080).
window.HIDE = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const ss5 = x => x * x * x * (x * (6 * x - 15) + 10);
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const qb = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]];

  // ================= beat grid (fix4: MONTAGEM TOMADA (SLOWED) BASS BOOSTED ECHO, owner from track 0:09; tools/beat_grid.py + low-band fit
  // on music_lib/записи/tomada_rec.m4a from recording 10.0 s: 98.25 BPM, first kick 0.112 s) =================
  const BEAT = .6107, B0 = .112;                       // beats of the video: B0 + k·BEAT (k = 0 … 33)
  // fix4: the lens searches from the far edge → the hook got ONE more beat (7, pop on Д3: travel + ≥0.7 s of flag B in the glass do not fit before Д2)
  const PS = [0, 6, 12, 18, 24], PL = [6, 6, 6, 6, 7], PB = [2, 2, 2, 2, 2];   // fix5: hook 7→6 (cut the «?» tail), finale 8→7 (the tug one beat shorter)   // pair start beat, length in beats, pop beat inside the pair
  const SHIFT = [BEAT, 0, 0, 0, 0];                    // the hook's ending runs one beat later than in fix3 (its pop moved from Д2 to Д3)
  const END = B0 + 31 * BEAT;                          // 19.044
  const TRD = .25;
  const pStart = n => B0 + PS[n] * BEAT, LEN = n => PL[n] * BEAT, POPL = n => PB[n] * BEAT;
  const POPT = [0, 1, 2, 3, 4].map(n => +(pStart(n) + POPL(n)).toFixed(4));
  let KS = 1;

  // ================= flags in their own units =================
  const bands = (W, rows) => c => { let y = 0; for (const [col, h] of rows) { c.fillStyle = col; c.fillRect(0, y - .002, W, h + .004); y += h; } };
  const starPath = (c, x, y, r, n, ri) => { c.beginPath(); for (let k = 0; k < 2 * n; k++) { const a = -PI / 2 + k * PI / n, rr = k % 2 ? r * ri : r; c.lineTo(x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };
  const ukDraw = c => {
    c.save(); c.beginPath(); c.rect(0, 0, 60, 30); c.clip();
    c.fillStyle = '#012169'; c.fillRect(0, 0, 60, 30); c.lineCap = 'butt';
    const diag = () => { c.beginPath(); c.moveTo(-3, -1.5); c.lineTo(63, 31.5); c.moveTo(63, -1.5); c.lineTo(-3, 31.5); c.stroke(); };
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; diag();
    c.save(); c.beginPath(); for (const t of [[[30, 15], [60, 15], [60, 30]], [[30, 15], [30, 30], [0, 30]], [[30, 15], [0, 15], [0, 0]], [[30, 15], [30, 0], [60, 0]]]) { c.moveTo(...t[0]); c.lineTo(...t[1]); c.lineTo(...t[2]); c.closePath(); }
    c.clip(); c.strokeStyle = '#C8102E'; c.lineWidth = 4; diag(); c.restore();
    c.fillStyle = '#FFFFFF'; c.fillRect(25, 0, 10, 30); c.fillRect(0, 10, 60, 10);
    c.fillStyle = '#C8102E'; c.fillRect(27, 0, 6, 30); c.fillRect(0, 12, 60, 6);
    c.restore();
  };
  const auDraw = c => {
    c.fillStyle = '#012169'; c.fillRect(0, 0, 60, 30);
    c.save(); c.scale(.5, .5); ukDraw(c); c.restore();
    c.fillStyle = '#FFFFFF'; starPath(c, 15, 22.5, 4.5, 7, .444); c.fill();
    for (const [x, y] of [[45, 25], [45, 5.2], [37.5, 12.6], [51.8, 11.1]]) { starPath(c, x, y, 2.14, 7, .444); c.fill(); }
    starPath(c, 48.8, 16.3, 1.25, 5, .4); c.fill();
  };
  const phPlain = bands(20, [['#0038A8', 5], ['#CE1126', 5]]);
  const phEmblem = c => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(0, 0); c.lineTo(5 * Math.sqrt(3), 5); c.lineTo(0, 10); c.closePath(); c.fill();
    c.fillStyle = '#FCD116'; for (const [x, y] of [[1.05, 1.35], [1.05, 8.65], [7.35, 5]]) { starPath(c, x, y, .55, 5, .38); c.fill(); } };
  const SUN_C = [2.9, 5];
  const phSun = (c, cx = SUN_C[0], cy = SUN_C[1]) => { c.fillStyle = '#FCD116';
    for (let k = 0; k < 8; k++) { const a = k * PI / 4; for (const [da, len, w] of [[0, 1.85, .16], [.2, 1.5, .09], [-.2, 1.5, .09]]) { const b = a + da, P = (r, o) => [cx + cos(b) * r - sin(b) * o, cy + sin(b) * r + cos(b) * o];
      c.beginPath(); c.moveTo(...P(.8, -w)); c.lineTo(...P(len, 0)); c.lineTo(...P(.8, w)); c.closePath(); c.fill(); } }
    c.beginPath(); c.arc(cx, cy, .95, 0, TAU); c.fill(); };
  const sgPlain = bands(18, [['#EF3340', 6], ['#FFFFFF', 6]]);
  const SG_C = [4.9, 3];
  const sgEmblem = c => { c.save(); c.beginPath(); c.arc(4.1, 3, 2.25, 0, TAU); c.clip(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.rect(1, 0, 7, 7); c.arc(4.95, 3, 2.0, 0, TAU, true); c.fill('evenodd'); c.restore();
    c.fillStyle = '#FFFFFF'; for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * 2 * PI / 5; starPath(c, 5.45 + cos(a), 3.05 + sin(a), .36, 5, .38); c.fill(); } };
  const FL = {
    mauritius: { W: 9, H: 6, name: 'MAURITIUS', draw: bands(9, [['#EA2839', 1.5], ['#1A206D', 1.5], ['#FFD500', 1.5], ['#00A551', 1.5]]) },
    ukraine: { W: 3, H: 2, name: 'UKRAINE', draw: bands(3, [['#0057B7', 1], ['#FFD700', 1]]) },
    yemen: { W: 9, H: 6, name: 'YEMEN', draw: bands(9, [['#CE1126', 2], ['#FFFFFF', 2], ['#000000', 2]]) },
    indonesia: { W: 3, H: 2, name: 'INDONESIA', draw: bands(3, [['#CE1126', 1], ['#FFFFFF', 1]]) },
    australia: { W: 60, H: 30, name: 'AUSTRALIA', draw: auDraw },
    uk: { W: 60, H: 30, name: 'UK', draw: ukDraw },
    philippines: { W: 20, H: 10, name: 'PHILIPPINES', draw: c => { phPlain(c); phEmblem(c); phSun(c); }, plain: phPlain },
    haiti: { W: 5, H: 3, name: 'HAITI', draw: bands(5, [['#00209F', 1.5], ['#D21034', 1.5]]) },
    singapore: { W: 18, H: 12, name: 'SINGAPORE', draw: c => { sgPlain(c); sgEmblem(c); }, plain: sgPlain },
    monaco: { W: 5, H: 4, name: 'MONACO', draw: bands(5, [['#CE1126', 2], ['#FFFFFF', 2]]) },
  };

  // ================= layout (1080 × 1920) =================
  const FT = 372, G = 1735, R = 210, AX = 265, BX = 815, CAMC = [540, 1000], RIM = 24;
  // the 5 pairs: crop = [cx, cy, r] in flag units (PART4_HIDE sq()), piece rects (flag units; outer edges pushed past the flag so only the inner edge is torn),
  // from = where the lens starts relative to the target (screen px), hd = handle direction, hue = background
  const PAIRS = [
    { a: 'mauritius', b: 'ukraine', A: 'MU', B: 'UA', crop: [4.5, 3, 1.35], W: 900, x0: 110, RR: 230, from: [-45, 0], hd: .85, piece: [{ x: -.4, y: 1.5, w: 9.8, h: 3 }], end: 'scatter', hue: 152, nameX: .8 },
    { a: 'yemen', b: 'indonesia', A: 'YE', B: 'ID', crop: [6.5, 2, 1.85], W: 900, x0: 110, RR: 230, from: [-120, 0], hd: 2.3, piece: [{ x: -.4, y: -.4, w: 9.8, h: 4.4 }], end: 'spin', hue: 6, nameX: .2 },
    { a: 'australia', b: 'uk', A: 'AU', B: 'UK', crop: [22, 7, 6.6], W: 960, x0: 70, RR: 152, from: [-100, 0], hd: .85, piece: [{ x: -2, y: -2, w: 32, h: 17 }], end: 'trophy', hue: 248, nameX: .8 },
    { a: 'philippines', b: 'haiti', A: 'PH', B: 'HT', crop: [15.7, 5, 4.1], W: 900, x0: 110, RR: 205, from: [-110, 0], hd: 2.3, piece: 'all', keep: true, end: 'sunhat', hue: 44, nameX: .25 },
    { a: 'singapore', b: 'monaco', A: 'SG', B: 'MC', crop: [13.4, 6, 4.0], W: 900, x0: 110, RR: 230, from: [-120, 0], hd: 2.3, piece: 'all', keep: true, end: 'hug', hue: 336, nameX: .25 },
  ].map(p => { const f = FL[p.a], pu = p.W / f.W, H = f.H * pu;
    const tgt = [p.x0 + p.crop[0] * pu, FT + p.crop[1] * pu], cr = p.crop[2] * pu;
    const rects = p.piece === 'all' ? [{ x: -.6, y: -.6, w: f.W + 1.2, h: f.H + 1.2 }] : p.piece;
    return { ...p, pu, H, tgt, cr, m: p.RR / cr, rects }; });

  // ================= the lens SEARCHES (fix4): starts at the FAR edge of flag A (over the emblem / the other bands), travels > 55 % of the flag width,
  // one short «doubt» slow-down on the way, then reaches the zone where flag B alone fills the glass and glides along it to a soft landing.
  // path = cubic Bézier S→E (arrives tangent to the zone) + straight E→target; time→distance from a speed profile:
  // ramp-in 0.12 s · dip to ~12 % around th · cosine stop over the last TD s (zero speed AND zero acceleration at the end — no jerk)
  const LPATH = [
    { S: [330, 845], C1: [560, 890], C2: [790, 672], E: [690, 672], th: .40, TD: .50 },   // MU: top-right over red → doubts over red/blue → down to the blue/yellow border → left to the middle
    { S: [325, 765], C1: [340, 680], C2: [380, 572], E: [480, 572], th: .32, TD: .58 },    // YE: bottom-left over white/black → up to the red/white border → right
    { S: [200, 835], C1: [200, 680], C2: [185, 486], E: [250, 486], th: .36, TD: .55 },    // AU: bottom-left over the Commonwealth star → up into the canton → right to the UK
    { S: [300, 548], C1: [420, 540], C2: [570, 597], E: [690, 597], th: .28, TD: .58 },    // PH: over the sun and the triangle → along the blue/red border → right
    { S: [300, 515], C1: [410, 500], C2: [490, 672], E: [620, 672], th: .32, TD: .50 },    // SG: over the crescent and stars → down to the red/white border → right
  ];
  const LA = n => n === 0 ? -.36 : -.25, LL = n => n === 0 ? .95 : 1.0;   // start (pair-local s; before 0 = on the slide-in; the hook from the loop slide) and landing
  const LPROF = [];
  function buildLens(p, n) {
    const q = LPATH[n], pts = [], NB = 240;
    for (let i = 0; i <= NB; i++) { const u = i / NB, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
      pts.push([a * q.S[0] + b * q.C1[0] + c * q.C2[0] + d * q.E[0], a * q.S[1] + b * q.C1[1] + c * q.C2[1] + d * q.E[1]]); }
    for (let i = 1; i <= 80; i++) { const u = i / 80; pts.push([lerp(q.E[0], p.tgt[0], u), lerp(q.E[1], p.tgt[1], u)]); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const t0 = LA(n), t1 = LL(n), D = t1 - t0, DT = 1 / 1200, W = [0];
    const w = t => { const x = (t - t0) / D, ramp = n === 0 ? .35 + .65 * ss5(seg(t - t0, 0, .12)) : ss5(seg(t - t0, 0, .12)),
      dip = 1 - .88 * exp(-((((t - t0) - q.th * D) / .075) ** 2)), stop = t > t1 - q.TD ? .5 + .5 * cos(PI * (t - (t1 - q.TD)) / q.TD) : 1; return x < 0 ? 0 : ramp * dip * stop; };
    const NS = Math.ceil(D / DT); for (let i = 1; i <= NS; i++) W.push(W[i - 1] + (w(t0 + (i - .5) * DT)) * DT);
    LPROF[n] = { pts, cum, len: cum[cum.length - 1], t0, t1, DT, W, A: cum[cum.length - 1] / W[NS] };
  }
  function lensAt(p, n, s) { const L = LPROF[n];
    if (s <= L.t0) return [...L.pts[0]]; if (s >= L.t1) return [p.tgt[0], p.tgt[1]];
    const fi = (s - L.t0) / L.DT, i0 = Math.floor(fi), d = L.A * lerp(L.W[i0], L.W[Math.min(i0 + 1, L.W.length - 1)], fi - i0);
    let lo = 0, hi = L.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L.cum[m] <= d) lo = m; else hi = m; }
    const k = (d - L.cum[lo]) / Math.max(1e-9, L.cum[hi] - L.cum[lo]);
    return [lerp(L.pts[lo][0], L.pts[hi][0], k), lerp(L.pts[lo][1], L.pts[hi][1], k)]; }
  PAIRS.forEach(buildLens);
  const lensAway = (n, s) => seg(s, POPL(n), POPL(n) + .4);

  // ================= torn outline of the piece (flag units) =================
  function tornPts(rects, amp, seed) {
    const r = rects[0], pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], out = []; let k = 0;
    for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / (amp * 3))), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      for (let j = 0; j < n; j++) { const u = j / n, off = j === 0 ? 0 : (hash(seed * 31 + k++) - .5) * 2 * amp; out.push([a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off]); } }
    return out; }
  PAIRS.forEach((p, n) => { const f = FL[p.a]; p.torn = tornPts(p.rects, Math.min(f.W, f.H) * .035, n + 3);
    const r = p.rects[0], x0 = Math.max(0, r.x), y0 = Math.max(0, r.y), x1 = Math.min(f.W, r.x + r.w), y1 = Math.min(f.H, r.y + r.h);
    p.pbox = { x0, y0, x1, y1 }; p.pc = [p.x0 + (x0 + x1) / 2 * p.pu, FT + (y0 + y1) / 2 * p.pu]; p.pw = (x1 - x0) * p.pu; p.ph = (y1 - y0) * p.pu; });
  const tracePts = (c, pts) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };

  // ================= textures (cached; 2 px per world px × ks) =================
  const TEX = {};
  const mkCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  // flag A on its pole: kind 'full' | 'hole' (piece torn out) | 'none' (all the cloth taken)
  function flagTex(p, kind) {
    const key = `${p.a}|${kind}|${KS}`; if (TEX[key]) return TEX[key];
    const f = FL[p.a], S = 2 * KS, cv = mkCanvas(p.W * S, p.H * S), c = cv.getContext('2d'), k = p.pu * S;
    if (kind !== 'none') {
      c.save(); c.scale(k, k); f.draw(c); c.restore();
      c.lineWidth = 6 * S; c.strokeStyle = 'rgba(26,20,40,.85)'; c.strokeRect(0, 0, cv.width, cv.height);
      if (kind === 'hole') { c.save(); c.scale(k, k); c.globalCompositeOperation = 'destination-out'; tracePts(c, p.torn); c.fill(); c.restore();
        c.save(); c.scale(k, k); tracePts(c, p.torn); c.restore(); c.lineWidth = 5 * S; c.strokeStyle = 'rgba(26,20,40,.8)'; c.lineJoin = 'round'; c.stroke(); }
    }
    return (TEX[key] = cv);
  }
  // the torn piece on its own (keep pairs: the plain cloth — the emblem stays behind)
  function pieceTex(p) {
    const key = `piece|${p.a}|${KS}`; if (TEX[key]) return TEX[key];
    const f = FL[p.a], S = 2 * KS, b = p.pbox, cv = mkCanvas(p.pw * S, p.ph * S), c = cv.getContext('2d'), k = p.pu * S;
    c.save(); c.scale(k, k); c.translate(-b.x0, -b.y0); tracePts(c, p.torn); c.clip(); (p.keep ? f.plain : f.draw)(c); c.restore();
    c.save(); c.scale(k, k); c.translate(-b.x0, -b.y0); tracePts(c, p.torn); c.restore(); c.lineWidth = 7 * S; c.strokeStyle = 'rgba(26,20,40,.9)'; c.lineJoin = 'round'; c.stroke();
    c.lineWidth = 6 * S; c.strokeRect(0, 0, cv.width, cv.height);
    return (TEX[key] = cv);
  }
  // an emblem that stays / flies (outlined): 'ph' = triangle + stars, 'sun', 'sg' = crescent + stars. Returns { cv, ox, oy, w, h } in flag units of its pair
  function emblemTex(kind) {
    const key = `em|${kind}|${KS}`; if (TEX[key]) return TEX[key];
    const p = PAIRS[kind === 'sg' ? 4 : 3], S = 2 * KS, k = p.pu * S;
    const box = kind === 'ph' ? [-.3, -.3, 9.3, 10.6] : kind === 'sun' ? [SUN_C[0] - 2.1, SUN_C[1] - 2.1, 4.2, 4.2] : [1.5, .4, 5.7, 5.4];
    const pad = 6 * S, cv = mkCanvas(box[2] * k + 2 * pad, box[3] * k + 2 * pad), c = cv.getContext('2d');
    const art = cc => { cc.save(); cc.translate(pad, pad); cc.scale(k, k); cc.translate(-box[0], -box[1]); kind === 'ph' ? phEmblem(cc) : kind === 'sun' ? phSun(cc) : sgEmblem(cc); cc.restore(); };
    const sil = mkCanvas(cv.width, cv.height), sc = sil.getContext('2d'); art(sc); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = INK; sc.fillRect(0, 0, sil.width, sil.height);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.drawImage(sil, cos(a) * 4.5 * S, sin(a) * 4.5 * S); }
    art(c);
    return (TEX[key] = { cv, box, pad: pad / S, k: p.pu });   // world size = box·pu + 2·pad
  }
  function drawEmblem(c, kind, x, y, sc = 1, rot = 0, cxU, cyU) {   // (cxU, cyU) = the emblem point placed at world (x, y)
    const e = emblemTex(kind), S = 2 * KS, w = e.cv.width / S, h = e.cv.height / S;
    const ax = e.pad + (cxU - e.box[0]) * e.k, ay = e.pad + (cyU - e.box[1]) * e.k;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.drawImage(e.cv, -ax, -ay, w, h); c.restore();
  }

  // ================= waving cloth: vertical strips of a texture, shaded folds (one scratch canvas) =================
  let SCR = null;
  function drawWave(c, tex, x, y, w, h, o) {
    const S = 2 * KS, amp = o.amp, pad = amp + 4, W2 = Math.ceil(w * S), H2 = Math.ceil((h + 2 * pad) * S);
    if (!SCR || SCR.width < W2 || SCR.height < H2) { SCR = mkCanvas(Math.max(W2, SCR ? SCR.width : 0), Math.max(H2, SCR ? SCR.height : 0)); }
    const s = SCR.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W2 + 2, H2 + 2);
    const N = Math.max(10, Math.round(w / 6)), sw = tex.width / N, dw = W2 / N, ph = u => o.t * (o.speed || 3.2) - u * (o.freq || 7);
    const dyf = u => (o.pin ? amp * sin(ph(u)) * Math.pow(u, .7) : amp * sin(ph(u)));
    for (let i = 0; i < N; i++) { const u = (i + .5) / N; s.drawImage(tex, i * sw, 0, Math.min(sw + 1, tex.width - i * sw), tex.height, i * dw, (pad + dyf(u)) * S, dw + 1, h * S); }
    s.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, v = cos(ph(u)) * (o.pin ? Math.pow(u, .7) : 1); s.fillStyle = v > 0 ? `rgba(255,255,255,${.16 * v})` : `rgba(10,0,30,${.2 * -v})`; s.fillRect(i * dw, 0, dw + 1, H2); }
    s.globalCompositeOperation = 'source-over';
    c.save();
    if (o.shadow) { const m = c.getTransform(), z = Math.hypot(m.a, m.b); c.shadowColor = 'rgba(20,0,40,.38)'; c.shadowBlur = 26 * z; c.shadowOffsetY = 16 * z; c.shadowOffsetX = 6 * z; }
    c.drawImage(SCR, 0, 0, W2, H2, x, y - pad, w, h + 2 * pad); c.restore();
  }

  // ================= which pair is on screen =================
  function stateAt(T) {
    let n = 4; for (let k = 0; k < 5; k++) if (T < pStart(k) + LEN(k)) { n = k; break; }
    const s = T - pStart(n), L = LEN(n), o = { n, s, k: 0, next: null };
    if (s >= L - TRD) { o.k = sm(s, L - TRD, L); o.next = { n: (n + 1) % 5, s: n === 4 ? s - L - B0 : s - L }; }
    return o;
  }
  // ================= camera =================
  // screen = (world − C)·z + S. Every pair: soft push-in on the pop (+6 %, 0.6 s, centre CAMC), pull-out with the transition.
  // fix1 finale: from Д4 to Д5 the camera goes DOWN to the tug (the empty pole only at the top edge, the tug in the middle of the frame).
  // fix4: with the start of the tug the camera pushes in DOWN (×1.3, 0.6 s, ease in-out): the floor line G goes to screen 1350, the twins fill the middle
  const CAM_FIN = { z: 1.3, C: [540, G], S: [540, 1250] }, FIN_A = 5 * BEAT - .1, FIN_B = FIN_A + .6;
  function camAt(T) {
    const st = stateAt(T), P = POPL(st.n), s = st.s, L = LEN(st.n);
    let z = 1, C = CAMC, S = CAMC;
    if (s >= P) { z = 1 + .06 * sm(s, P, P + .6);
      if (st.n === 4) { const k = sm(s, FIN_A, FIN_B); z = lerp(z, CAM_FIN.z, k); C = [lerp(CAMC[0], CAM_FIN.C[0], k), lerp(CAMC[1], CAM_FIN.C[1], k)]; S = [lerp(CAMC[0], CAM_FIN.S[0], k), lerp(CAMC[1], CAM_FIN.S[1], k)]; } }
    if (s >= L - TRD) { const k = ease.io(seg(s, L - TRD, L)); z = lerp(z, 1, k); C = [lerp(C[0], CAMC[0], k), lerp(C[1], CAMC[1], k)]; S = [lerp(S[0], CAMC[0], k), lerp(S[1], CAMC[1], k)]; }
    return { z, C, S };
  }
  const camZ = T => camAt(T).z;

  // ================= background (fix2): the old Part 4 background 1:1 (FlagsHide4.tsx Background + Vignette), only lighter and more saturated =================
  // base radial gradient → Glow at the flag (colour of A) and at ball B (colour of B) pulsing on the beat → Rays from behind the flag in the pair's colours →
  // floor gradient + coloured floor line + floor glow + 9 perspective lines → 60 motes; screen blend as in the SVG
  const NEON = { mauritius: ['#ff2a3a', '#2aff8a'], ukraine: ['#2a7bff', '#ffd500'], yemen: ['#ff2a3a', '#ffffff'], indonesia: ['#ff2020', '#ffffff'],
    australia: ['#3c6bff', '#ffffff'], uk: ['#2a4bff', '#ff2a3a'], philippines: ['#3c6bff', '#ff2a3a'], haiti: ['#3c6bff', '#ff2a3a'], singapore: ['#ff2a3a', '#ffffff'], monaco: ['#ff2a4a', '#ffffff'] };
  // lift: the old stops #1c1232 / #0a0814 / #020104 and floor #151128 → #05040a, the same hue, lighter and more saturated
  // fix3: the base hue leans to the pair (MU/UA turquoise-blue, YE/ID and SG/MC red-pink, AU/UK and PH/HT blue); dL keeps the brightness
  const BH = [[208, 4], [326, 1], [232, 5], [232, 5], [326, 1]];
  const BASE = n => { const [h, d] = BH[n]; return [`hsl(${h},54%,${52 + d}%)`, `hsl(${h - 6},52%,${38 + d}%)`, `hsl(${h - 10},50%,${29 + d}%)`]; };
  const FLOOR = n => { const [h, d] = BH[n]; return [`hsl(${h - 12},50%,${39 + d}%)`, `hsl(${h - 14},50%,${26 + d}%)`]; }, GK = 2.1, RK = 1.7, CA = { mauritius: '#22c8ff' };   // GK/RK: the old glow / ray strength ×
  const rgba = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16 & 255},${v >> 8 & 255},${v & 255},${a})`; };
  function glow(c, x, y, r, col, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, Math.min(1, a))); g.addColorStop(.45, rgba(col, Math.min(1, a) * .35)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  const MOTES = Array.from({ length: 60 }, (_, i) => ({ x: hash(70 + i), vx: hash(140 + i) * 28 - 14, y: hash(210 + i), vy: 8 + 22 * hash(280 + i), r: (1.5 + 3.5 * hash(350 + i)) * 3, a: .3 + .7 * hash(420 + i) }));
  function background(c, n, T, al = 1) {
    if (al <= 0) return; const p = PAIRS[n], a = NEON[p.a], b = NEON[p.b], ca = CA[p.a] || (a[0] === '#ffffff' ? '#ff2a3a' : a[0]), FCY = FT + p.H / 2;
    const beatK = exp(-(((T - B0) % BEAT + BEAT) % BEAT) / BEAT * 5);
    c.save(); c.globalAlpha = al;
    // base: radialGradient cx 50 % cy 42 % r 80 % of the frame
    c.save(); c.translate(540, .42 * 1920); c.scale(1, 1920 / 1080); const bg = c.createRadialGradient(0, 0, 0, 0, 0, .8 * 1080);
    const BS = BASE(n); bg.addColorStop(0, BS[0]); bg.addColorStop(.55, BS[1]); bg.addColorStop(1, BS[2]); c.fillStyle = bg; c.fillRect(-1000, -1000, 2100, 2100); c.restore();
    c.globalCompositeOperation = 'screen';
    glow(c, 540, FCY, 900, ca, GK * (.32 + .1 * beatK));
    glow(c, 850, G - 365, 800, b[0], GK * (.3 + .1 * beatK));
    // rays: 18 wedges (0.09 rad) from behind the flag, alternating the two colours, turning slowly
    c.save(); c.translate(540, FCY); c.rotate(T * .1); const L = 1900, ra = RK * (.13 + .05 * beatK);
    const rg = [ca, b[0]].map(col => { const g = c.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, rgba(col, ra)); g.addColorStop(.6, rgba(col, ra * .4)); g.addColorStop(1, rgba(col, 0)); return g; });
    for (let i = 0; i < 18; i++) { const a0 = i * TAU / 18; c.fillStyle = rg[i % 2]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, a0, a0 + .09); c.closePath(); c.fill(); }
    c.restore();
    c.globalCompositeOperation = 'source-over';
    // floor
    const fg = c.createLinearGradient(0, G - 40, 0, 1920); const FS = FLOOR(n); fg.addColorStop(0, FS[0]); fg.addColorStop(1, FS[1]); c.fillStyle = fg; c.fillRect(-400, G - 30, 1880, 1100);
    c.globalAlpha = al * .6; c.fillStyle = b[0]; c.fillRect(-400, G - 32, 1880, 4); c.globalAlpha = al;
    c.globalCompositeOperation = 'screen';
    glow(c, 540, G, 650, b[0], GK * .22);
    c.strokeStyle = rgba(ca, .16); c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(540, G - 30); c.lineTo(540 + (i - 4) * 420, 2100 + (G - 1765)); c.stroke(); }
    // motes: 60 soft white specks drifting up
    for (const m of MOTES) { const x = ((m.x * 1080 + T * m.vx) % 1080 + 1080) % 1080, y = ((m.y * 1920 - T * m.vy) % 1920 + 1920) % 1920; glow(c, x, y, m.r, '#ffffff', .35 * m.a); }
    c.restore();
  }

  // ================= the flag A layer (also redrawn magnified inside the glass) =================
  const ampAt = (n, s) => s < POPL(n) ? 5 : 5 + 9 * sm(s, POPL(n), POPL(n) + .5);
  // scatter (pair 1): the strips left of Mauritius panic and run off — red to the left, green to the right
  const S2 = 2 * BEAT;
  const stripsAt = s => ({ eyes: ease.back(seg(s, S2, S2 + .18)), shake: s < 1.45 ? seg(s, S2, S2 + .1) : 0,
    top: -1300 * ease.i(seg(s, 1.45, 2.75)), bot: 1300 * ease.i(seg(s, 1.6, 2.9)), hopT: s > 1.45 ? abs(sin((s - 1.45) * 15)) * 24 : 0, hopB: s > 1.6 ? abs(sin((s - 1.6) * 15)) * 24 : 0 });
  function flagLayer(c, n, s0, T, dx) {
    const p = PAIRS[n], P = POPL(n), s = s0 - SHIFT[n];   // the pole / wave use pop-relative times; the scatter strips run on the shifted clock
    // the pole
    const px = p.x0 - 16 + dx; c.fillStyle = '#E8E2F0'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(px - 6, FT - 44, 13, G - 30 - (FT - 44), 5); c.fill(); c.stroke();
    c.fillStyle = '#F2C23A'; c.beginPath(); c.arc(px, FT - 48, 14, 0, TAU); c.fill(); c.stroke();
    const kind = s0 < P ? 'full' : p.keep ? 'none' : 'hole';
    if (kind === 'none') return;
    const tex = flagTex(p, kind), o = { amp: ampAt(n, s0), t: T, pin: true, shadow: true };
    if (p.end === 'scatter' && s >= S2) {
      const st = stripsAt(s), mid = FT + 3 * p.pu, sh = k => 6 * sin(T * 60 + k) * st.shake;
      for (const w of ['top', 'bot']) { const ox = (w === 'top' ? st.top : st.bot) + sh(w === 'top' ? 0 : 2), oy = -(w === 'top' ? st.hopT : st.hopB);
        c.save(); c.beginPath(); w === 'top' ? c.rect(-1500, -500, 4000, mid + 500) : c.rect(-1500, mid, 4000, 2000); c.clip();
        drawWave(c, tex, p.x0 + dx + ox, FT + oy, p.W, p.H, o); c.restore();
        // eyes on the running strips
        if (st.eyes > .01) { const cy = w === 'top' ? FT + .75 * p.pu : FT + 5.25 * p.pu, cx = p.x0 + p.W / 2 + dx + ox, lk = w === 'top' ? (s < 1.45 ? sin(s * 30) : -1) : (s < 1.6 ? sin(s * 30 + 1) : 1);
          for (const ex of [-46, 46]) { c.save(); c.translate(cx + ex, cy + oy); c.scale(st.eyes, st.eyes); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 30, 36, 0, 0, TAU); c.fill(); c.stroke();
            c.fillStyle = INK; c.beginPath(); c.arc(lk * 12, -2, 13, 0, TAU); c.fill(); c.restore(); }
          if (window.TL) TL.obj(c, w === 'top' ? 'strip_red' : 'strip_green', cx, cy + oy, 110); }
      }
      return;
    }
    drawWave(c, tex, p.x0 + dx, FT, p.W, p.H, o);
  }
  function under(c, T, st) {
    background(c, st.n, T, 1);
    if (st.next) background(c, st.next.n, T, st.k);
    flagLayer(c, st.n, st.s, T, -1080 * st.k);
    if (st.next) flagLayer(c, st.next.n, st.next.s, T, 1080 * (1 - st.k));
  }

  // ================= the magnifier =================
  function lens(c, T, st, n, s, dx) {
    const p = PAIRS[n], aw = lensAway(n, s); if (aw >= 1) return;
    const L0 = lensAt(p, n, s), sc = 1 - ease.io(aw), L = [L0[0] + dx, L0[1] - 60 * aw], RR = p.RR * sc;
    if (RR < 2) return;
    c.save(); c.globalAlpha = 1 - aw * aw;
    // handle + soft shadow under the whole magnifier
    const hx = cos(p.hd), hy = sin(p.hd), h0 = RR + RIM * sc - 4, h1 = h0 + 210 * sc;
    c.save(); c.shadowColor = 'rgba(20,0,40,.35)'; c.shadowBlur = 22 * KS; c.shadowOffsetY = 14 * KS;
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 46 * sc; c.beginPath(); c.moveTo(L[0] + hx * h0, L[1] + hy * h0); c.lineTo(L[0] + hx * h1, L[1] + hy * h1); c.stroke(); c.restore();
    c.lineCap = 'round'; c.strokeStyle = '#8A4B16'; c.lineWidth = 32 * sc; c.beginPath(); c.moveTo(L[0] + hx * (h0 + 40 * sc), L[1] + hy * (h0 + 40 * sc)); c.lineTo(L[0] + hx * h1, L[1] + hy * h1); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,.45)'; c.lineWidth = 7 * sc; c.beginPath(); c.moveTo(L[0] + hx * (h0 + 50 * sc) - hy * 7 * sc, L[1] + hy * (h0 + 50 * sc) + hx * 7 * sc - 4 * sc); c.lineTo(L[0] + hx * (h1 - 10 * sc) - hy * 7 * sc, L[1] + hy * (h1 - 10 * sc) + hx * 7 * sc - 4 * sc); c.stroke();
    c.strokeStyle = '#E3B33C'; c.lineWidth = 36 * sc; c.lineCap = 'butt'; c.beginPath(); c.moveTo(L[0] + hx * h0, L[1] + hy * h0); c.lineTo(L[0] + hx * (h0 + 40 * sc), L[1] + hy * (h0 + 40 * sc)); c.stroke();
    c.save(); c.shadowColor = 'rgba(20,0,40,.35)'; c.shadowBlur = 26 * KS; c.shadowOffsetY = 16 * KS; c.fillStyle = '#E3B33C'; c.beginPath(); c.arc(L[0], L[1], RR + RIM * sc, 0, TAU); c.fill(); c.restore();
    // the glass: the same layer, magnified ×m about the lens centre
    c.save(); c.beginPath(); c.arc(L[0], L[1], RR, 0, TAU); c.clip();
    c.translate(L[0], L[1]); c.scale(p.m, p.m); c.translate(-L[0], -L[1]);
    under(c, T, st);
    c.restore();
    // glass edge: a soft inner shade (no blobs inside — nothing may look like a part of the flag)
    const ig = c.createRadialGradient(L[0], L[1], RR * .8, L[0], L[1], RR); ig.addColorStop(0, 'rgba(0,10,40,0)'); ig.addColorStop(1, 'rgba(0,10,40,.28)');
    c.fillStyle = ig; c.beginPath(); c.arc(L[0], L[1], RR, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6 * sc; c.beginPath(); c.arc(L[0], L[1], RR - 9 * sc, PI * 1.08, PI * 1.38); c.stroke();
    // the gold rim
    const rg = c.createLinearGradient(L[0] - RR, L[1] - RR, L[0] + RR, L[1] + RR); rg.addColorStop(0, '#FFE58A'); rg.addColorStop(.5, '#E3A92A'); rg.addColorStop(1, '#A8701A');
    c.strokeStyle = rg; c.lineWidth = RIM * sc; c.beginPath(); c.arc(L[0], L[1], RR + RIM * sc / 2, 0, TAU); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(L[0], L[1], RR + RIM * sc, 0, TAU); c.stroke(); c.beginPath(); c.arc(L[0], L[1], RR, 0, TAU); c.stroke();
    if (window.TL && aw <= 0) TL.box(c, 'glass', L[0] - RR, L[1] - RR, L[0] + RR, L[1] + RR);
    c.restore();
  }

  // ================= balls =================
  const shakeLines = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd > 0 ? -.5 + i * .3 : PI + .5 - i * .3, j = .02 * r * sin(T * 40 + i), r0 = 1.1 * r + j; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * (r0 + .16 * r), sin(a) * (r0 + .16 * r)); c.stroke(); } c.restore(); };
  const angryTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.05 * r); g.addColorStop(0, `rgba(235,30,20,${.55 * k})`); g.addColorStop(1, 'rgba(235,30,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .95 * r); };
  const fearTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.1 * r); g.addColorStop(0, `rgba(80,50,120,${.75 * k})`); g.addColorStop(1, 'rgba(80,50,120,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .9 * r); };
  const blushK = k => (c, r) => { if (k <= 0) return; c.fillStyle = `rgba(255,90,120,${.45 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .5 * r, .14 * r, .13 * r, .075 * r, 0, 0, TAU); c.fill(); } };
  const ownMouth = (kind) => (c, r, b) => { if (kind !== 'oSmallP' && kind !== 'oWideP') return; const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .41 * r;
    c.save(); c.beginPath(); kind === 'oSmallP' ? c.ellipse(x0, y0, .06 * r, .08 * r, 0, 0, TAU) : c.ellipse(x0, y0, .11 * r, .06 * r, 0, 0, TAU);
    c.fillStyle = '#4A0E1C'; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  // a tear rolling down the right cheek (u 0..1)
  const tear = (u, T) => (c, r) => { if (u <= 0 || u >= 1) return; const x = .36 * r, y = (.02 + .5 * u) * r, s = .085 * r;
    c.save(); c.globalAlpha *= 1 - seg(u, .85, 1); c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .022 * r;
    c.beginPath(); c.moveTo(x, y - s * 1.3); c.quadraticCurveTo(x + s, y + s * .2, x, y + s * .8); c.quadraticCurveTo(x - s, y + s * .2, x, y - s * 1.3); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - s * .3, y - s * .05, s * .18, s * .28, -.3, 0, TAU); c.fill();
    if (window.TL) TL.obj(c, 'tear', x, y, s * 1.2); c.restore(); };
  const blink = (T, s) => { const u = (T + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };
  const ballFlag = code => (c, r) => { const f = FL[code], w = Math.min(f.W, f.H * 1.25), k = 2.1 * r / f.H; c.save(); c.scale(k, k); c.translate(code === 'uk' ? -f.W / 2 : -w / 2, -f.H / 2); f.draw(c); c.restore(); };
  function base(id, code, x, T, seed) { const br = .016 * sin(T * 2.6 + seed * 1.9);
    return { id, x, y: G, r: R, t: T, sx: 1 - br, sy: 1 + br, rot: 0, air: 0, spin: 0, flagDraw: ballFlag(code), look: [0, 0], brow: 'sly', lid: blink(T, seed), wide: 0, mouth: 'tightT', inside: [], props: [], over: [] }; }
  const top = b => b.y - b.air - 2 * b.r * b.sy;
  const lookAt = (b, px, py) => { const cx = b.x, cy = b.y - b.air - b.r * b.sy; b.look = [cl((px - cx) / 260, -1, 1), cl((py - cy) / 260, -1, 1)]; };
  function drawBall(c, b) {
    b.props.push(ownMouth(b.mouth));
    if (!b.spin) { FUF.ball(c, b); return; }
    // spin about the centre (FUF.ball rotates about its base point): own shadow, then the ball drawn around (0, 0)
    c.save(); c.globalAlpha *= cl(1 - b.air / (b.r * 3)); const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * .95); g.addColorStop(0, 'rgba(5,0,15,.5)'); g.addColorStop(1, 'rgba(5,0,15,0)');
    c.fillStyle = g; c.translate(b.x, b.y); c.scale(1, .2); c.beginPath(); c.arc(0, 0, b.r * .95, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(b.x, b.y - b.air - b.r); c.rotate(b.spin); FUF.ball(c, { ...b, x: 0, y: b.r, air: 0, shadow: 0 }); c.restore();
  }
  const HANDC = { ukraine: '#0057B7', indonesia: '#E8202E', uk: '#1F3A93', haiti: '#1E3FB0', monaco: '#E8202E' };
  function drawHand(c, x, y, r, col, a, sd = 1, id) { c.save(); c.globalAlpha *= a;
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(3, .2 * r);
    c.beginPath(); c.arc(x - sd * .62 * r, y - .55 * r, .42 * r, 0, TAU); c.fill(); c.stroke();   // a little thumb over the edge: it grips
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - .3 * r, y - .32 * r, .3 * r, .2 * r, -.6, 0, TAU); c.fill();
    if (window.TL) TL.obj(c, id || 'hand', x, y, r); c.restore(); }
  function label(c, name, x, y, dx = 0, size = 52) { c.save(); c.font = `900 ${size}px \"Arial Black\", Arial, sans-serif`; const hw = c.measureText(name).width / 2 + 8; c.restore(); const xx = cl(x, 70 + hw + dx, 925 - hw + dx); ART.txt(c, name, xx, y, { size, stroke: 10 }); }

  // ================= the pair: balls, the stolen piece, the endings =================
  function actors(c, n, s, T, dx) {
    const p = PAIRS[n], P = POPL(n), Lw = lensAt(p, n, s), L = [Lw[0] + dx, Lw[1]];
    const A = base(p.A, p.a, AX + dx, T, n);
    lookAt(A, L[0], L[1]);
    // before the pop: watches the lens; on the stop the eyes widen
    if (s >= LL(n) && s < P) Object.assign(A, { brow: 'up', wide: .35 });
    if (s >= P && s < P + .64) { const u = s - P, hop = sin(PI * seg(u, 0, .4)); Object.assign(A, { brow: 'up', wide: 1, lid: 0, dots: true }); A.look = [.7, -.4];
      A.air += 60 * hop; A.sy += .07 * hop - .08 * pulse(u - .4, .03, .1); A.sx -= .05 * hop; A.over.push(shakeLines(pulse(u, .03, .3), T)); }
    let B = null;
    if (s >= P) { B = base(p.B, p.b, BX + dx, T, n + 5); const u = seg(s, P, P + .5), e = ease.io(u);
      const q = qb([L[0], L[1] + .3 * R], [(L[0] + BX + dx) / 2 + 40, Math.min(L[1] - 260, 430)], [BX + dx, G], e), land = pulse(s - P - .5, .03, .12);
      B.x = q[0]; B.y = q[1]; B.r = R * lerp(.3, 1, Math.min(1, u * 1.6)); B.rot = -.6 * (1 - u); B.sx += .08 * land; B.sy -= .1 * land;
      Object.assign(B, { brow: 'up', wide: .3, mouth: 'smileT', look: [-.8, -.2] }); }
    const E = { A, B, extra: null, piece: null, behind: false, objs: [], withA: [], after: [], labelB: B ? 1 : 0, labelUp: 0, labels: null };
    // the piece flies from its place in the flag to over B's head
    if (B) { const pk = s < P + .05 ? 0 : ease.back(seg(s, P + .05, P + .72)), scC = Math.min(2.1 * R / p.pw, 250 / p.ph);
      E.piece = { k: pk, sc: lerp(1, scC, Math.min(1, pk)), rot: -.06 * Math.min(1, pk), lift: 26 + .5 * 250 };   // anchor resolved after the ending moved B
    }
    ENDINGS[p.end](E, p, n, s - SHIFT[n], T, dx, P - SHIFT[n]);
    // ---- draw ----
    for (const f of E.objs) f(c);           // hanging emblems / flying pieces behind the balls
    const drawA = () => { drawBall(c, A); for (const f of E.withA) f(c); };   // + things at A's depth (Singapore's crescent in the finale)
    if (!E.aFront) drawA();
    const pieceDraw = () => { if (!E.piece || E.piece.k <= .003 || !B) return; const pr = E.piece, carrier = E.carrier || B;
      const ph = p.ph * pr.sc, anchor = pr.at || [carrier.x, top(carrier) - .1 * carrier.r - ph / 2 - (pr.raise || 0)], kk = Math.min(1, pr.k);
      const x = lerp(p.pc[0] + dx, anchor[0], kk), y = Math.max(lerp(p.pc[1], anchor[1], kk) - sin(PI * kk) * 130, 280 + ph / 2);
      E.pieceTop = y - ph / 2; const rot = pr.rot + (pr.flutter ?? .07 * sin(T * 8) * kk);
      E.pxf = { x, y, rot, w: p.pw * pr.sc * (pr.sx || 1), h: ph };
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(pr.sx || 1, 1);
      drawWave(c, pieceTex(p), -p.pw * pr.sc / 2, -ph / 2, p.pw * pr.sc, ph, { amp: (pr.amp ?? 9) * kk, t: T, speed: 7, freq: 5, shadow: true });
      if (window.TL) TL.obj(c, 'piece', 0, 0, Math.max(p.pw * pr.sc, ph) / 2); c.restore(); };
    if (E.behind) pieceDraw();
    if (B) drawBall(c, B);
    if (E.extra) drawBall(c, E.extra);
    if (!E.behind) pieceDraw();
    if (E.aFront) drawA();                  // fix4 finale: Singapore stands on the floor in FRONT, lower left
    // fix1: the thief holds the cloth with small round hands (only ball B, only while it holds the cloth); hosts have no hands
    if (B && E.pxf && E.piece && E.piece.k > .003) {
      const hs = E.hands || [{ b: E.carrier || B, at: 'over' }], X = E.pxf, cr = cos(X.rot), sr = sin(X.rot), a0 = E.handA ?? seg(s, P + .6, P + .76);
      for (const h of hs) { const b = h.b, hr = .14 * b.r, a = a0 * (h.a ?? 1); if (a <= .01) continue;
        const pts = h.at === 'over' ? [] : h.pts;
        // 'over': the hands sit on the crown and hold the cloth's lower edge (fix3: at the very top of the head, not at the far corners)
        if (h.at === 'over') h.world = [-1, 1].map(sd => [b.x + sd * .3 * b.r, top(b) + .055 * b.r - .04 * b.r]);
        let hi = 0; for (const [lx, ly] of (h.world ? [] : pts)) drawHand(c, X.x + lx * cr - ly * sr, X.y + lx * sr + ly * cr, hr, HANDC[h.code || p.b], a, lx < 0 ? -1 : 1, `hand_${h.code || p.b}_${hi++}`);
        for (const [wx, wy] of (h.world || [])) drawHand(c, wx, wy, hr, HANDC[h.code || p.b], a, h.at === 'over' && wx < b.x ? -1 : 1, `hand_${h.code || p.b}_${hi++}`); }
    }
    for (const f of E.after) f(c);
    // names: flag A over its flag; B over its ball (over the piece when it carries it)
    { const aA = n === 4 ? 1 - seg(s, S4, S4 + .25) : 1;   // finale: the flag name fades before the camera goes down (it would leave the frame)
      if (aA > .01) { c.save(); c.globalAlpha *= aA; label(c, FL[p.a].name, p.x0 + dx + p.W * p.nameX, FT - 44, dx, 54); c.restore(); } }
    if (E.labels) for (const [nm, x, y, a, sz] of E.labels) { if (a <= .01) continue; c.save(); c.globalAlpha *= a; label(c, nm, x, y, dx, sz); c.restore(); }
    else if (B && s > P + .3) { const a = seg(s, P + .3, P + .5), y = Math.min(top(B) - 44, (E.pieceTop ?? 9999) - 34) - E.labelUp; c.save(); c.globalAlpha *= a; label(c, FL[p.b].name, B.x, y, dx); c.restore(); }
  }

  const S3 = 3 * BEAT, S4 = 4 * BEAT, S5 = 5 * BEAT;
  const ENDINGS = {
    // 1 MAURITIUS → UKRAINE (hook): the strips left of Mauritius run off in panic; Mauritius stares at the empty pole; Ukraine beams
    scatter(E, p, n, s, T, dx, P) {
      const { A, B } = E;
      if (s < P) A.mouth = 'tightT'; else if (s < S2) A.mouth = 'oSmallP';
      if (s >= S2) {
        const lost = s >= 2.4;
        A.mouth = lost ? 'hmP' : 'wavyP'; Object.assign(A, lost ? { brow: 'worried', wide: .25, lid: 0, look: [-.65, -1] } : { brow: 'up', wide: .6, lid: 0, look: s < 1.95 ? [-1, -.5] : [1, -.5] });
        if (!lost) { A.x += 3 * sin(T * 80); A.over.push(shakeLines(.7, T)); }
        A.rot += -.1 * sm(s, 2.4, 2.75);
        if (s >= 2.1) E.after.push(c => { const k = ease.back(seg(s, 2.1, 2.35)); if (k <= 0) return; ART.txt(c, '?', A.x - 30, top(A) - 70 - 8 * sin(T * 4), { size: 120, stroke: 14, scale: k, rot: -.15 }); if (window.TL) TL.obj(c, 'qmark', A.x - 30, top(A) - 75, 50 * k); });
      }
      if (B) {
        const proud = sm(s, S3, S3 + .3);
        B.mouth = s < S3 ? 'smileT' : 'smugP'; if (s >= S3) Object.assign(B, { brow: 'sly', wide: 0, lid: .38, look: s < 2.4 ? [-1, -.1] : [0, 0] });
        B.rot += -.06 * proud; B.sy += .04 * proud;
        if (s >= S2) { const u = ((s - S2) / BEAT) % 1, hp = sin(PI * Math.min(1, u / .55)); B.air += 26 * hp; B.sx -= .03 * hp; B.sy += .04 * hp; }
        if (s >= S3) E.objs.push(c => { const cx = B.x, cy = B.y - B.air - B.r; c.save(); c.globalAlpha *= proud * (.85 + .15 * sin(T * 8)); const g = c.createRadialGradient(cx, cy, B.r * .6, cx, cy, B.r * 2.1); g.addColorStop(0, 'rgba(255,225,60,.75)'); g.addColorStop(1, 'rgba(255,225,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, B.r * 2.1, 0, TAU); c.fill(); c.restore(); });
      }
    },
    // 2 YEMEN → INDONESIA: Yemen left in black, «in mourning», a tear; Indonesia spins with joy, the cloth over its head
    spin(E, p, n, s, T, dx, P) {
      const { A, B } = E;
      A.mouth = s < P ? 'pressP' : s < S3 ? 'oSmallP' : s < 2.85 ? 'wavyP' : 'flatP';
      if (s >= S3) { const d = sm(s, S3, S3 + .45);
        Object.assign(A, { brow: 'worried', browK: 1.2, wide: 0, lid: .22, look: s < 2.85 ? [lerp(.7, .25, d), lerp(-.3, .85, d)] : [.9, -.2] });
        A.sx += .05 * d; A.sy -= .07 * d; A.rot += .07 * d;
        A.over.push(tear(seg(s, 2.0, 3.25), T)); A.over.push(tear(seg(s, 2.9, 3.78), T)); }
      if (B) { const sp = seg(s, S3, S3 + 1.5);
        if (s >= S3) { B.spin = -TAU * 2 * ease.io(sp); B.air += 34 * sin(PI * sp); E.carrier = { ...B, spin: 0 };
          if (s < S3 + 1.5) Object.assign(B, { happy: 1, mouth: 'sideTongueP', brow: 'up', look: [0, 0] }); else Object.assign(B, { mouth: 'smileT', brow: 'sly', lid: .3, look: [-1, 0] }); }
      }
    },
    // 3 AUSTRALIA → UK: Australia hops up and down, outraged; the UK smirks and parades the canton over its head like a trophy
    trophy(E, p, n, s, T, dx, P) {
      const { A, B } = E;
      A.mouth = s < P ? 'tightT' : s < S3 ? 'oSmallP' : 'flatP';
      if (s >= S3) { Object.assign(A, { brow: 'angry', browK: 1.25, wide: .15, lid: 0, dots: false }); A.inside.push(angryTop(sm(s, S3, S3 + .3))); A.x += 3 * sin(T * 70);
        if (B) lookAt(A, B.x, top(B) - 120);
        for (const k of [3, 4, 5]) { const u = seg(s, k * BEAT, k * BEAT + .42); if (u > 0 && u < 1) { const h = sin(PI * u); A.air += 78 * h; A.sy += .06 * h; A.sx -= .04 * h; } A.sx += .12 * pulse(s - k * BEAT - .42, .03, .1); A.sy -= .12 * pulse(s - k * BEAT - .42, .03, .1); } }
      if (B) { B.mouth = s < S3 ? 'smileT' : 'smugP';
        if (s >= S3) { const w = sm(s, S3, S3 + .3); Object.assign(B, { brow: 'sly', wide: 0, lid: .38, look: s < 2.9 ? [-1, -.2] : [0, 0] });
          B.x += 30 * sin((s - S3) * PI / BEAT) * w; B.rot += -.06 * w + .05 * sin((s - S3) * PI / BEAT) * w;
          E.piece.raise = 0; E.piece.flutter = .14 * sin((s - S3) * PI / BEAT) * w + .05 * sin(T * 8); }
      }
    },
    // 4 PHILIPPINES → HAITI: Haiti wears the cloth as a cape; the sun of the triangle wobbles, falls and lands on Haiti's head as a hat
    sunhat(E, p, n, s, T, dx, P) {
      const { A, B } = E, FALL = 2.3, LAND = 3.15, st = [p.x0 + dx + SUN_C[0] * p.pu, FT + SUN_C[1] * p.pu];
      A.mouth = s < P ? 'pressP' : s < S3 ? 'oSmallP' : s < LAND ? 'wavyP' : 'oWideP';
      if (s >= S3 && s < LAND) { Object.assign(A, { brow: 'worried', wide: .5, lid: 0 }); }
      if (s >= LAND) { Object.assign(A, { brow: 'up', wide: 1, lid: 0, dots: true, look: [.8, -.5] }); A.x += 4 * sin(T * 90); A.inside.push(fearTop(sm(s, LAND, LAND + .2))); A.over.push(shakeLines(1, T)); A.air += 40 * sin(PI * seg(s, LAND, LAND + .32)); }
      // the hanging triangle (stays where it was) and the sun
      if (s >= P) E.objs.push(c => drawEmblem(c, 'ph', p.x0 + dx, FT + 1.5 * sin(T * 2.2), 1, 0, 0, 0));
      if (B) {
        const capeK = sm(s, S3, S3 + .4); B.mouth = s < FALL ? 'smileT' : 'hmP';
        if (capeK > 0) { E.behind = capeK > .5; E.piece.at = [lerp(B.x, B.x + .62 * R, capeK), lerp(top(B) - 150, B.y - B.air - 1.25 * R, capeK)]; E.piece.sc = lerp(E.piece.sc, Math.min(1.7 * R / p.pw, 220 / p.ph), capeK); E.piece.rot = lerp(-.06, -.28, capeK); E.piece.flutter = .08 * sin(T * 7) * capeK; E.piece.amp = 12;
          // hands: over the head → at the cape's top corner behind the neck (they never touch the sun)
          if (capeK > .5) { const cy = B.y - B.air - R * B.sy; E.hands = [{ b: B, world: [[B.x + .7 * R, cy - .72 * R], [B.x + .9 * R, cy - .42 * R]], a: seg(capeK, .5, .8) }]; }
          else E.hands = [{ b: B, at: 'over', a: 1 - seg(capeK, .2, .5) }]; }
        const sq = pulse(s - LAND, .03, .14); B.sx += .14 * sq; B.sy -= .14 * sq;
        const head = [B.x - 6, top(B) - 36];
        let sun;
        if (s < FALL) { const w = seg(s, S3, FALL); sun = [st[0] + 5 * sin(s * 40) * w, st[1], 1, .14 * sin(s * 30) * w]; }
        else if (s < LAND) { const u = seg(s, FALL, LAND); const q = qb(st, [(st[0] + head[0]) / 2, Math.min(st[1], head[1]) - 160], head, ease.i(u) * .6 + ease.io(u) * .4); sun = [q[0], q[1], lerp(1, 1.15, u), 4.2 * u]; }
        else sun = [head[0], head[1] + 8 * sq, 1.15, .1 * sin((s - LAND) * 4)];
        if (s >= S3 && s < LAND) { Object.assign(B, { brow: 'up', wide: .2, lid: 0 }); lookAt(B, sun[0], sun[1]); }
        if (s >= LAND) { const sl = sin((s - LAND) * 6) > 0; Object.assign(B, { brow: 'sly', lid: .32, wide: 0, look: [sl ? -.35 : .35, -1] }); }
        E.labelUp = s >= LAND - .1 ? 150 * sm(s, LAND - .1, LAND + .1) : 0;
        E.after.push(c => { drawEmblem(c, 'sun', sun[0], sun[1], sun[2], sun[3], SUN_C[0], SUN_C[1]); if (window.TL) TL.obj(c, 'sun', sun[0], sun[1], 1.85 * p.pu * sun[2]); });
      } else E.objs.push(c => drawEmblem(c, 'sun', st[0], st[1], 1, 0, SUN_C[0], SUN_C[1]));
    },
    // 5 SINGAPORE → MONACO (finale): Singapore jumps, catches its crescent and stars and hugs them, offended; INDONESIA flies in —
    // Monaco and Indonesia, the twins, pull the cloth each its way on the beats
    hug(E, p, n, s, T, dx, P) {
      // fix1: the camera goes down to the tug; Monaco and Indonesia are big (RM) in the middle; Singapore steps back to the upper left (smaller, face open)
      // fix4: at the end camera ×1.3 → twins R 154 = 200 on screen, centres at screen x ≈ 310 / 725 (Indonesia's face < 950); Singapore r 95 = 123 on screen
      // (≈ 60 % of Monaco) STANDS ON THE FLOOR in front, lower left (its base at world G + 105 = screen ≈ 1487), face open
      const { A, B } = E, CATCH = 2.55, RS = 152, RM = 154, RB = 95, SGX = 262, SGF = 238, MX = 363, IX = 682;
      const st = [p.x0 + dx + SG_C[0] * p.pu, FT + SG_C[1] * p.pu];
      // Singapore: jump → catch → hug (crescent at its side) → hop to the front-left on the floor
      const jm = seg(s, S3, 2.85), sh = sm(s, S3, 2.85), bk = sm(s, S4, S4 + 1.1);
      A.x = lerp(lerp(AX, 178, sh), SGX, bk) + dx; A.r = lerp(lerp(R, RS, sh), RB, bk); A.y = G + SGF * bk; A.air += 250 * sin(PI * jm) + 150 * sin(PI * seg(s, S4, S4 + 1.1));
      E.aFront = bk > .5;
      A.mouth = s < P ? 'tightT' : s < S3 ? 'oSmallP' : s < CATCH ? 'oWideP' : 'puffP';
      const hold = () => [A.x + lerp(.98, .9, bk) * A.r, A.y - A.air - A.r * A.sy + lerp(.12, .45, bk) * A.r];
      if (s >= S3 && s < CATCH) { Object.assign(A, { brow: 'up', wide: .6, lid: 0 }); A.look = [.6, -1]; }
      if (s >= CATCH) { const hk = sm(s, CATCH, CATCH + .15); A.sx -= .06 * hk - .1 * pulse(s - CATCH, .03, .12); A.sy += .05 * hk - .1 * pulse(s - CATCH, .03, .12);
        Object.assign(A, { brow: 'worried', browK: 1.1, wide: 0, lid: .25, look: s < 3.9 ? [1, -.15] : [.9, .45] }); if (bk > 0) Object.assign(A, { lid: .25 * (1 - bk), wide: .2 * bk }); A.inside.push(blushK(.7)); }
      if (s >= P) E.withA.push(c => { let x, y, k, r; const kk = .62 * A.r / RS;
        if (s < S3 - .2) { x = st[0]; y = st[1] + 1.5 * sin(T * 2.2); k = 1; r = 0; }
        else if (s < CATCH) { const u = ease.io(seg(s, S3 - .2, CATCH)), h = hold(); const q = qb(st, [(st[0] + h[0]) / 2 + 60, Math.min(st[1], h[1]) - 120], h, u); x = q[0]; y = q[1]; k = lerp(1, kk, u); r = -.5 * u + .6 * sin(PI * u); }
        else { const h = hold(); x = h[0]; y = h[1]; k = kk; r = -.5 + .06 * sin(s * 5); }
        drawEmblem(c, 'sg', x, y, k, r, SG_C[0], SG_C[1]); if (window.TL) TL.obj(c, 'crescent', x, y, 2.6 * p.pu * k); });
      if (!B) return;
      // Monaco moves to the middle-left and grows; Indonesia jumps in from the right; tug of war on the beats
      const sh2 = sm(s, S4, S4 + .6), on = sm(s, S5, S5 + .15);
      const wave = sin(PI * (s - S5) / (BEAT / 2)), jerk = on * Math.sign(wave) * Math.pow(abs(wave), .45), spread = 14 * abs(jerk);
      B.x = lerp(B.x, MX + dx, sh2) - spread * on + 8 * jerk; B.r = lerp(B.r, RM, sh2);
      B.mouth = s < S4 ? 'smugP' : 'flatP';
      if (s < S4) Object.assign(B, { brow: 'sly', lid: .3, look: [-1, -.1] });
      else { Object.assign(B, { brow: 'angry', browK: 1.1, wide: 0, lid: .1, look: [1, -.1] }); B.inside.push(angryTop(on)); B.rot += -on * (.04 + .05 * Math.max(0, -jerk)); B.jit = [2 * sin(T * 70) * on, 0]; }
      let I = null;
      if (s >= S4) { I = base('ID2', 'indonesia', 0, T, 11); const u = seg(s, S4, S5 - .05);
        I.x = lerp(1340, IX, ease.o(u)) + dx + spread * on + 8 * jerk; I.r = RM; I.air = 220 * sin(PI * u); I.rot = .5 * (1 - u) + on * (.04 + .05 * Math.max(0, jerk));
        const ld = pulse(s - S5 + .05, .03, .12); I.sx += .12 * ld; I.sy -= .12 * ld;
        Object.assign(I, { mouth: 'pressP', brow: s < S5 ? 'up' : 'angry', browK: 1.1, wide: s < S5 ? .4 : 0, look: [-1, -.1], jit: [2 * sin(T * 75 + 1) * on, 0] }); I.inside.push(angryTop(on));
        E.extra = I; }
      if (s >= S4 + .2 && I) {   // the cloth goes from over Monaco's head to between the twins, just over their heads; each pulls it with both hands
        const k = sm(s, S4 + .2, S5), gl = [B.x, top(B) - 30], gr = [I.x, top(I) - 30], w = gr[0] - gl[0];
        E.piece.at = [lerp(B.x, (gl[0] + gr[0]) / 2, k), lerp(top(B) - 150, (gl[1] + gr[1]) / 2, k)];
        const sc = lerp(E.piece.sc, 120 / p.ph, k); E.piece.sc = sc; E.piece.sx = lerp(1, Math.max(60, w + .7 * RM) / (p.pw * sc), k);
        E.piece.rot = .03 * jerk; E.piece.flutter = 0; E.piece.amp = 6 + 8 * abs(jerk);
        if (k > .5) { E.behind = true;
          const W = Math.max(60, w + .7 * RM), h = 120, pull = 10 * abs(jerk), ends = sd => [[sd * (W / 2 - .12 * RM) + sd * pull, -.22 * h], [sd * (W / 2 - .2 * RM) + sd * pull, .3 * h]];
          E.hands = [{ b: B, pts: ends(-1), a: seg(k, .5, .75) }, { b: I, code: 'indonesia', pts: ends(1), a: seg(k, .5, .75) }]; }
        else E.hands = [{ b: B, at: 'over', a: 1 - seg(k, .25, .5) }];
      }
      const la = seg(s, P + .3, P + .5), lb = I ? seg(s, S5 + .05, S5 + .3) : 0, ly = Math.min(top(B), I ? top(I) : 9e9) - 120;
      const yM = top(B) - 24 - p.ph * E.piece.sc - 40;
      E.labels = [['MONACO', lerp(B.x, B.x + 50, sh2), s < S4 ? yM : lerp(yM, ly, sh2), la, 46]];
      if (I) E.labels.push(['INDONESIA', I.x, ly, lb, 46]);
    },
  };

  // ================= title =================
  function title(c, ks) {
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    ART.txt(c, 'COUNTRIES HIDING', 540, 134, { size: 64, stroke: 13 });
    ART.txt(c, 'IN FLAGS', 492, 216, { size: 64, stroke: 13 });
    c.save(); c.translate(722, 210); c.rotate(-.25); c.scale(.52, .52); c.lineCap = 'round';   // magnifier (vector — no emoji font in the cloud)
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(36, 36); c.lineTo(78, 78); c.stroke(); c.strokeStyle = '#8A4B16'; c.lineWidth = 18; c.stroke();
    c.fillStyle = 'rgba(170,220,255,.7)'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#E3B33C'; c.lineWidth = 11; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-16, -16, 13, 7, -.8, 0, TAU); c.fill(); c.restore();
    if (window.TL) TL.overlay(c, 'magnifier', 692, 180, 770, 256);
    c.restore();
  }

  // ================= frame =================
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6); KS = ks;
    const st = stateAt(T), cam = camAt(T), z = cam.z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.save(); c.translate(cam.S[0], cam.S[1]); c.scale(z, z); c.translate(-cam.C[0], -cam.C[1]);
    under(c, T, st);
    lens(c, T, st, st.n, st.s, -1080 * st.k);
    if (st.next) lens(c, T, st, st.next.n, st.next.s, 1080 * (1 - st.k));
    // the flash ring on the pop
    for (const [n, s, dx] of [[st.n, st.s, -1080 * st.k], ...(st.next ? [[st.next.n, st.next.s, 1080 * (1 - st.k)]] : [])]) { const k = seg(s, POPL(n), POPL(n) + .3); if (k > 0 && k < 1) { const p = PAIRS[n], L = lensAt(p, n, s);
      c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#FFFFFF'; c.lineWidth = 22 * (1 - k) + 2; c.beginPath(); c.arc(L[0] + dx, L[1], p.RR * (1 + .9 * ease.o(k)), 0, TAU); c.stroke(); c.restore(); } }
    actors(c, st.n, st.s, T, -1080 * st.k);
    if (st.next) actors(c, st.next.n, st.next.s, T, 1080 * (1 - st.k));
    c.restore();
  
    // the old Vignette (stops .55 → 1 of an r 75 % ellipse), lighter: .5 → .22
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.22)');
    c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    title(c, ks);
  }

  const tlMeta = () => {
    // fix5: + the finale's camera push-down (a camera move to a new framing = the tug, its own meaning piece) is a scene boundary (CHANNEL_RULES §0 п.3)
    const scenes = [...[1, 2, 3, 4].map(n => +pStart(n).toFixed(3)), +(pStart(4) + FIN_A).toFixed(3)], actions = [], effects = [];
    PAIRS.forEach((p, n) => { const t0 = pStart(n), P = POPL(n);
      actions.push({ start: +Math.max(0, t0 + LA(n)).toFixed(3), end: +(t0 + LL(n)).toFixed(3), name: `lens_${p.a}` });
      effects.push({ start: +(t0 + P - .05).toFixed(3), end: +(t0 + P + .75).toFixed(3), name: `pop_${n + 1}` });
      if (n < 4) effects.push({ start: +(t0 + LEN(n) - TRD).toFixed(3), end: +(t0 + LEN(n)).toFixed(3), name: `slide_${n + 1}` }); });
    const a = (n, x, y, name) => actions.push({ start: +(pStart(n) + x).toFixed(3), end: +(pStart(n) + y).toFixed(3), name });
    a(0, 1.45 + SHIFT[0], 2.9 + SHIFT[0], 'strips_run'); a(1, S3, S3 + 1.5, 'indonesia_spin'); a(1, 2.0, 3.25, 'yemen_tear'); a(2, S3, 3.55, 'uk_trophy'); a(3, 2.3, 3.15, 'sun_falls');
    a(4, S3 - .2, 2.55, 'crescent_catch'); a(4, S5, LEN(4) - TRD, 'tug_of_war');
    effects.push({ start: +(END - TRD).toFixed(3), end: +END.toFixed(3), name: 'slide_loop' });
    // fix4: the hook's first event = the lens's «doubt» stop over the red/blue border (the pop is on Д3 = 1.33 s, see SHIFT)
    const doubt = n => +(pStart(n) + LA(n) + LPATH[n].th * (LL(n) - LA(n))).toFixed(3);
    PAIRS.forEach((p, n) => effects.push({ start: Math.max(0, +(doubt(n) - .1).toFixed(3)), end: +(doubt(n) + .1).toFixed(3), name: `lens_doubt_${n + 1}` }));
    return { end: +END.toFixed(4), cuts: [], scenes, firstEvent: doubt(0), title: { present: true, required: true }, speech: [], actions, effects,
      mustSee: PAIRS.map((p, n) => ({ id: 'glass', from: +(pStart(n) + LL(n)).toFixed(3), to: +(pStart(n) + POPL(n) - .02).toFixed(3) })) };
  };
  return { draw, END, tlMeta, BEAT, B0, PS, PL, PB, POPT, PAIRS, FL, lensAt, lensAway, stateAt, camZ, camAt, pStart, LEN, POPL, LA, LL, TRD, CAMC };
})();
