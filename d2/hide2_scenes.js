// d2/hide2_scenes.js — flags_hiding_remake_2 «COUNTRIES HIDING IN FLAGS» (remake of the old Part 5 on the d2 engine of remake 1, d2/hide_scenes.js),
// STORYBOARD_flags_hiding_remake_2.md. 4 pairs on the MONTAGEM ZORA (Super Slowed) grid (video 0 = track 0:10.011, the drop 0:10.961 = 0.950 s):
// SLOVENIA→RUSSIA (hook, toss) · SUDAN→YEMEN (hat) · LIECHTENSTEIN→HAITI (shades) · CHILE→POLAND (finale, pole). Owner 19.12: Slovenia instead of
// Slovakia and Liechtenstein instead of Croatia (an honest round glass shows three EQUAL bands only if it spans the whole flag height:
// out/flags_hiding_remake_2/geom/lens_geometry_sheet*.png).
// The lens mechanics are remake 1's: the glass redraws the very same layer (background + waving flags) magnified about its centre — honest by construction.
// New (task): on the match — glitch flash ≤ 0.08 s, camera push +5 % in 0.15 s and back, the «= B» stamp on the beat; finale — the background dims 0.3 s
// before the match, then the flash and a +6 % push over 1 s onto the balls. HIDE2.draw(c, T, ks).
window.HIDE2 = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const ss5 = x => x * x * x * (x * (6 * x - 15) + 10);
  const eoc = x => 1 - (1 - x) ** 3;
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const qb = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]];

  // ================= beat grid: music_lib/MONTAGEM ZORA (Super Slowed) - WUYS.mp3, low-band (30–150 Hz) kicks 12.21 … 34.70 s of the track:
  // period 0.62483 s (96.03 BPM), bar downbeats 12.210 + 4k·BEAT; the drop (bass in after the 10.3–10.5 gap) = the grid beat 10.961 → video 0.950
  const BEAT = .62483, B0 = .3252;                     // beats of the video: B0 + k·BEAT (video 0 = track 10.011)
  const gb = k => B0 + k * BEAT;
  const PST = [0, gb(7), gb(15), gb(23)], PEN = [gb(7), gb(15), gb(23), gb(31)];
  const TM = [gb(1), gb(9), gb(17), gb(25)];           // the match: the lens stops, flag B fills the glass, «= B» stamp (the drop for the hook)
  const TP = [gb(3), gb(11), gb(19), gb(27)];          // the pop: B jumps out with the cloth (bar downbeats = the strongest kicks)
  const END = gb(31) - .05;                            // 19.645: ends 3 frames @60 before the slide settles (the loop is not a double frame)
  const TRD = .25;
  const pStart = n => PST[n], LEN = n => PEN[n] - PST[n], POPL = n => TP[n] - PST[n], LL = n => TM[n] - PST[n];
  let KS = 1;

  // ================= flags in their own units =================
  const bands = (W, rows) => c => { let y = 0; for (const [col, h] of rows) { c.fillStyle = col; c.fillRect(0, y - .002, W, h + .004); y += h; } };
  const starPath = (c, x, y, r, n, ri) => { c.beginPath(); for (let k = 0; k < 2 * n; k++) { const a = -PI / 2 + k * PI / n, rr = k % 2 ? r * ri : r; c.lineTo(x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };
  // Slovenia 1:2 (12 × 6): white / blue / red; the arms in the upper hoist (blue shield with a red border, white Triglav, two wavy lines, three yellow stars)
  const slPlain = bands(12, [['#FFFFFF', 2], ['#005CE5', 2], ['#ED1C24', 2]]);
  const slShield = c => { c.beginPath(); c.moveTo(2.2, .95); c.lineTo(4.2, .95); c.lineTo(4.2, 2.6); c.quadraticCurveTo(4.2, 3.3, 3.2, 3.6); c.quadraticCurveTo(2.2, 3.3, 2.2, 2.6); c.closePath(); };
  const slArms = c => { c.save(); slShield(c); c.fillStyle = '#005CE5'; c.fill(); c.clip();
    c.fillStyle = '#FFFFFF'; c.beginPath(); for (const [x, y] of [[2.2, 3.1], [2.75, 2.35], [3, 2.6], [3.2, 1.95], [3.4, 2.6], [3.65, 2.35], [4.2, 3.1]]) c.lineTo(x, y); c.closePath(); c.fill();
    c.strokeStyle = '#005CE5'; c.lineWidth = .07; for (const y of [2.95, 3.18]) { c.beginPath(); c.moveTo(2.3, y); for (let k = 0; k < 4; k++) c.quadraticCurveTo(2.3 + k * .45 + .225, y - .12 * (k % 2 ? -1 : 1), 2.3 + (k + 1) * .45, y); c.stroke(); }
    c.restore(); slShield(c); c.strokeStyle = '#ED1C24'; c.lineWidth = .12; c.stroke();
    c.fillStyle = '#FFDD00'; for (const [x, y] of [[2.75, 1.25], [3.65, 1.25], [3.2, 1.6]]) { starPath(c, x, y, .15, 6, .5); c.fill(); } };
  // Sudan 1:2 (12 × 6): red / white / black, the green triangle at the hoist to x 4
  const sdPlain = bands(12, [['#D21034', 2], ['#FFFFFF', 2], ['#000000', 2]]);
  const sdTri = c => { c.fillStyle = '#007229'; c.beginPath(); c.moveTo(-.002, -.002); c.lineTo(4, 3); c.lineTo(-.002, 6.002); c.closePath(); c.fill(); };
  // Liechtenstein 3:5 (5 × 3): blue over red, the golden princely crown in the upper hoist
  const liPlain = bands(5, [['#002B7F', 1.5], ['#CE1126', 1.5]]);
  const liCrown = c => { c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(.62, .98); c.quadraticCurveTo(.7, .48, 1.05, .4); c.quadraticCurveTo(1.4, .48, 1.48, .98); c.closePath(); c.fillStyle = '#1a1a1a'; c.fill(); c.strokeStyle = '#3a2a08'; c.lineWidth = .02; c.stroke();
    c.strokeStyle = '#FFD83D'; c.lineWidth = .07; c.beginPath(); c.moveTo(.66, .98); c.quadraticCurveTo(.72, .55, .86, .47); c.moveTo(1.05, .98); c.lineTo(1.05, .38); c.moveTo(1.44, .98); c.quadraticCurveTo(1.38, .55, 1.24, .47); c.stroke();
    c.fillStyle = '#FFD83D'; c.beginPath(); c.roundRect(.6, .94, .9, .17, .03); c.fill(); c.strokeStyle = '#3a2a08'; c.lineWidth = .02; c.stroke();
    [.72, .9, 1.05, 1.2, 1.38].forEach((x, k) => { c.fillStyle = k % 2 ? '#CE1126' : '#2a7bd0'; c.beginPath(); c.arc(x, 1.025, .035, 0, TAU); c.fill(); });
    c.fillStyle = '#FFD83D'; c.beginPath(); c.arc(1.05, .32, .06, 0, TAU); c.fill(); c.strokeStyle = '#FFD83D'; c.lineWidth = .04; c.beginPath(); c.moveTo(1.05, .16); c.lineTo(1.05, .28); c.moveTo(.99, .22); c.lineTo(1.11, .22); c.stroke();
    c.restore(); };
  // Chile 2:3 (3 × 2): blue canton 1 × 1 with a white star, white over red
  const clPlain = bands(3, [['#FFFFFF', 1], ['#D52B1E', 1]]);
  const clCanton = c => { c.fillStyle = '#0039A6'; c.fillRect(-.002, -.002, 1.002, 1.002); c.fillStyle = '#FFFFFF'; starPath(c, .5, .52, .26, 5, .382); c.fill(); };
  const FL = {
    slovenia: { W: 12, H: 6, name: 'SLOVENIA', draw: c => { slPlain(c); slArms(c); }, plain: slPlain },
    russia: { W: 3, H: 2, name: 'RUSSIA', draw: bands(3, [['#FFFFFF', 2 / 3], ['#0039A6', 2 / 3], ['#D52B1E', 2 / 3]]) },
    sudan: { W: 12, H: 6, name: 'SUDAN', draw: c => { sdPlain(c); sdTri(c); }, plain: sdPlain },
    yemen: { W: 9, H: 6, name: 'YEMEN', draw: bands(9, [['#CE1126', 2], ['#FFFFFF', 2], ['#000000', 2]]) },
    liechtenstein: { W: 5, H: 3, name: 'LIECHTENSTEIN', draw: c => { liPlain(c); liCrown(c); }, plain: liPlain },
    haiti: { W: 5, H: 3, name: 'HAITI', draw: bands(5, [['#00209F', 1.5], ['#D21034', 1.5]]) },
    chile: { W: 3, H: 2, name: 'CHILE', draw: c => { clPlain(c); clCanton(c); }, plain: clPlain },
    poland: { W: 16, H: 10, name: 'POLAND', draw: bands(16, [['#FFFFFF', 5], ['#DC143C', 5]]) },
  };

  // ================= layout (1080 × 1920) =================
  const FT = 372, G = 1735, R = 210, AX = 265, BX = 815, CAMC = [540, 1000], RIM = 24;
  // crop = [cx, cy, r] in flag units (the honest region shown in the glass); RR = the glass radius on screen (m = RR / r·pu);
  // three-band B: r = H/2 − 3 px (the glass spans the whole flag height → equal bands); two-band B: centred on the border.
  // emblem clearance (rim incl., at the stop): SL 39 px from the arms · SD 36 px from the triangle · LI 115 px from the crown · CL 61 px from the canton
  const PAIRS = [
    { a: 'slovenia', b: 'russia', A: 'SL', B: 'RU', crop: [8.5, 3, 2.96], W: 900, x0: 90, RR: 255, hd: 2.3, piece: [{ x: 5.0, y: -.5, w: 7.6, h: 7 }], end: 'toss', hue: 214, nameX: .16, three: true },
    { a: 'sudan', b: 'yemen', A: 'SD', B: 'YE', crop: [8.2, 3, 2.96], W: 900, x0: 90, RR: 255, hd: 2.3, piece: 'all', keep: 'sd', end: 'hat', hue: 4, nameX: .16, three: true },
    { a: 'liechtenstein', b: 'haiti', A: 'LI', B: 'HT', crop: [3.55, 1.5, 1.0], W: 900, x0: 90, RR: 230, hd: 2.3, piece: [{ x: 2.1, y: -.4, w: 3.5, h: 3.8 }], end: 'shades', hue: 262, nameX: .5 },
    { a: 'chile', b: 'poland', A: 'CL', B: 'PL', crop: [2.15, 1, .72], W: 900, x0: 90, RR: 240, hd: 2.3, piece: 'all', keep: 'cl', end: 'pole', hue: 336, nameX: .62 },
  ].map(p => { const f = FL[p.a], pu = p.W / f.W, H = f.H * pu;
    const tgt = [p.x0 + p.crop[0] * pu, FT + p.crop[1] * pu], cr = p.crop[2] * pu;
    const rects = p.piece === 'all' ? [{ x: -.6, y: -.6, w: f.W + 1.2, h: f.H + 1.2 }] : p.piece;
    return { ...p, pu, H, tgt, cr, m: p.RR / cr, rects }; });

  // ================= the lens SEARCHES (remake 1 fix4 mechanics): starts over the emblem / other bands, one short «doubt», then glides to a soft stop
  const LPATH = [
    { S: [372, 585], C1: [452, 640], C2: [560, 597], E: [640, 597], th: .40, TD: .45 },    // SL: over the arms (Triglav enlarged) → right along the blue band
    { S: [300, 690], C1: [330, 590], C2: [470, 597], E: [590, 597], th: .32, TD: .52 },    // SD: over the green triangle → up to the middle → right
    { S: [345, 560], C1: [430, 600], C2: [520, 642], E: [625, 642], th: .30, TD: .52 },    // LI: over the crown → down to the blue/red border → right
    { S: [300, 580], C1: [420, 620], C2: [520, 672], E: [625, 672], th: .30, TD: .52 },    // CL: over the canton and the star → down to the white/red border → right
  ];
  const LA = n => n === 0 ? -.36 : -.25;   // start (pair-local s; the hook's lens starts on the loop slide)
  const LPROF = [];
  function buildLens(p, n) {
    const q = LPATH[n], pts = [], NB = 240;
    for (let i = 0; i <= NB; i++) { const u = i / NB, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
      pts.push([a * q.S[0] + b * q.C1[0] + c * q.C2[0] + d * q.E[0], a * q.S[1] + b * q.C1[1] + c * q.C2[1] + d * q.E[1]]); }
    for (let i = 1; i <= 80; i++) { const u = i / 80; pts.push([lerp(q.E[0], p.tgt[0], u), lerp(q.E[1], p.tgt[1], u)]); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const t0 = LA(n), t1 = LL(n), D = t1 - t0, DT = 1 / 1200, W = [0];
    const w = t => { const x = (t - t0) / D, ramp = n === 0 ? .35 + .65 * ss5(seg(t - t0, 0, .12)) : ss5(seg(t - t0, 0, .12)),
      dip = 1 - .85 * exp(-((((t - t0) - q.th * D) / .075) ** 2)), stop = t > t1 - q.TD ? .5 + .5 * cos(PI * (t - (t1 - q.TD)) / q.TD) : 1; return x < 0 ? 0 : ramp * dip * stop; };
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
  PAIRS.forEach((p, n) => { const f = FL[p.a]; p.torn = tornPts(p.rects, Math.min(f.W, f.H) * .035, n + 7);
    const r = p.rects[0], x0 = Math.max(0, r.x), y0 = Math.max(0, r.y), x1 = Math.min(f.W, r.x + r.w), y1 = Math.min(f.H, r.y + r.h);
    p.pbox = { x0, y0, x1, y1 }; p.pc = [p.x0 + (x0 + x1) / 2 * p.pu, FT + (y0 + y1) / 2 * p.pu]; p.pw = (x1 - x0) * p.pu; p.ph = (y1 - y0) * p.pu; });
  const tracePts = (c, pts) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };

  // ================= textures (cached; 2 px per world px × ks) =================
  const TEX = {};
  const mkCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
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
  function pieceTex(p) {
    const key = `piece|${p.a}|${KS}`; if (TEX[key]) return TEX[key];
    const f = FL[p.a], S = 2 * KS, b = p.pbox, cv = mkCanvas(p.pw * S, p.ph * S), c = cv.getContext('2d'), k = p.pu * S;
    c.save(); c.scale(k, k); c.translate(-b.x0, -b.y0); tracePts(c, p.torn); c.clip(); (p.keep ? f.plain : f.draw)(c); c.restore();
    c.save(); c.scale(k, k); c.translate(-b.x0, -b.y0); tracePts(c, p.torn); c.restore(); c.lineWidth = 7 * S; c.strokeStyle = 'rgba(26,20,40,.9)'; c.lineJoin = 'round'; c.stroke();
    c.lineWidth = 6 * S; c.strokeRect(0, 0, cv.width, cv.height);
    return (TEX[key] = cv);
  }
  // emblems that stay behind / fly: 'sd' = Sudan's green triangle, 'cl' = Chile's canton (outlined)
  function emblemTex(kind) {
    const key = `em|${kind}|${KS}`; if (TEX[key]) return TEX[key];
    const p = PAIRS[kind === 'sd' ? 1 : 3], S = 2 * KS, k = p.pu * S;
    const box = kind === 'sd' ? [-.05, -.05, 4.15, 6.1] : [-.02, -.02, 1.04, 1.04];
    const pad = 6 * S, cv = mkCanvas(box[2] * k + 2 * pad, box[3] * k + 2 * pad), c = cv.getContext('2d');
    const art = cc => { cc.save(); cc.translate(pad, pad); cc.scale(k, k); cc.translate(-box[0], -box[1]); kind === 'sd' ? sdTri(cc) : clCanton(cc); cc.restore(); };
    const sil = mkCanvas(cv.width, cv.height), sc = sil.getContext('2d'); art(sc); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = INK; sc.fillRect(0, 0, sil.width, sil.height);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.drawImage(sil, cos(a) * 4.5 * S, sin(a) * 4.5 * S); }
    art(c);
    return (TEX[key] = { cv, box, pad: pad / S, k: p.pu });
  }
  function drawEmblem(c, kind, x, y, sc = 1, rot = 0, cxU = 0, cyU = 0) {
    const e = emblemTex(kind), S = 2 * KS, w = e.cv.width / S, h = e.cv.height / S;
    const ax = e.pad + (cxU - e.box[0]) * e.k, ay = e.pad + (cyU - e.box[1]) * e.k;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.drawImage(e.cv, -ax, -ay, w, h); c.restore();
  }

  // ================= waving cloth (remake 1) =================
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
    let n = 3; for (let k = 0; k < 4; k++) if (T < PEN[k]) { n = k; break; }
    const s = T - pStart(n), L = LEN(n), o = { n, s, k: 0, next: null };
    if (s >= L - TRD) { o.k = sm(s, L - TRD, L); o.next = { n: (n + 1) % 4, s: s - L }; }
    return o;
  }
  // ================= camera: screen = (world − C)·z + S =================
  // match: +5 % in 0.15 s (easeOutCubic) about the lens, back in 0.45 s; finale: from the pop +6 % over 1.0 s onto the balls; the slide returns to 1
  const FINP = [540, 1480];
  function camAt(T) {
    const st = stateAt(T), n = st.n, s = st.s, L = LEN(n), q = s - LL(n);
    let z = 1, C = CAMC, S = CAMC, punch = 0;
    if (q >= 0 && q < .6) { punch = q < .15 ? eoc(q / .15) : 1 - ease.io(seg(q, .15, .6)); z = 1 + .05 * punch; C = S = PAIRS[n].tgt; }
    if (n === 3 && s >= POPL(3)) { z = 1 + .06 * ease.io(seg(s, POPL(3), POPL(3) + 1.0)); C = S = FINP; }
    if (s >= L - TRD) { const k = ease.io(seg(s, L - TRD, L)); z = lerp(z, 1, k); C = [lerp(C[0], CAMC[0], k), lerp(C[1], CAMC[1], k)]; S = [lerp(S[0], CAMC[0], k), lerp(S[1], CAMC[1], k)]; }
    return { z, C, S, punch };
  }

  // ================= background (remake 1 fix3: light neon studio in the pair's hue, glows, rays, floor, motes) =================
  const NEON = { slovenia: ['#3c6bff', '#ff2a3a'], russia: ['#3c6bff', '#ff2a3a'], sudan: ['#2aff8a', '#ff2a3a'], yemen: ['#ff2a3a', '#ffffff'],
    liechtenstein: ['#3c6bff', '#ffd83d'], haiti: ['#3c6bff', '#ff2a3a'], chile: ['#3c6bff', '#ff2a3a'], poland: ['#ff2a4a', '#ffffff'] };
  const BH = [[214, 4], [356, 1], [262, 5], [330, 2]];
  const BASE = n => { const [h, d] = BH[n]; return [`hsl(${h},54%,${52 + d}%)`, `hsl(${h - 6},52%,${38 + d}%)`, `hsl(${h - 10},50%,${29 + d}%)`]; };
  const FLOOR = n => { const [h, d] = BH[n]; return [`hsl(${h - 12},50%,${39 + d}%)`, `hsl(${h - 14},50%,${26 + d}%)`]; }, GK = 2.1, RK = 1.7;
  const rgba = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16 & 255},${v >> 8 & 255},${v & 255},${a})`; };
  function glow(c, x, y, r, col, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, Math.min(1, a))); g.addColorStop(.45, rgba(col, Math.min(1, a) * .35)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  const MOTES = Array.from({ length: 60 }, (_, i) => ({ x: hash(70 + i), vx: hash(140 + i) * 28 - 14, y: hash(210 + i), vy: 8 + 22 * hash(280 + i), r: (1.5 + 3.5 * hash(350 + i)) * 3, a: .3 + .7 * hash(420 + i) }));
  function background(c, n, T, al = 1) {
    if (al <= 0) return; const p = PAIRS[n], a = NEON[p.a], b = NEON[p.b], ca = a[0], FCY = FT + p.H / 2;
    const beatK = exp(-(((T - B0) % BEAT + BEAT) % BEAT) / BEAT * 5);
    c.save(); c.globalAlpha = al;
    c.save(); c.translate(540, .42 * 1920); c.scale(1, 1920 / 1080); const bg = c.createRadialGradient(0, 0, 0, 0, 0, .8 * 1080);
    const BS = BASE(n); bg.addColorStop(0, BS[0]); bg.addColorStop(.55, BS[1]); bg.addColorStop(1, BS[2]); c.fillStyle = bg; c.fillRect(-1000, -1000, 2100, 2100); c.restore();
    c.globalCompositeOperation = 'screen';
    glow(c, 540, FCY, 900, ca, GK * (.32 + .1 * beatK));
    glow(c, 850, G - 365, 800, b[0], GK * (.3 + .1 * beatK));
    c.save(); c.translate(540, FCY); c.rotate(T * .1); const L = 1900, ra = RK * (.13 + .05 * beatK);
    const rg = [ca, b[0]].map(col => { const g = c.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, rgba(col, ra)); g.addColorStop(.6, rgba(col, ra * .4)); g.addColorStop(1, rgba(col, 0)); return g; });
    for (let i = 0; i < 18; i++) { const a0 = i * TAU / 18; c.fillStyle = rg[i % 2]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, a0, a0 + .09); c.closePath(); c.fill(); }
    c.restore();
    c.globalCompositeOperation = 'source-over';
    const fg = c.createLinearGradient(0, G - 40, 0, 1920); const FS = FLOOR(n); fg.addColorStop(0, FS[0]); fg.addColorStop(1, FS[1]); c.fillStyle = fg; c.fillRect(-400, G - 30, 1880, 1100);
    c.globalAlpha = al * .6; c.fillStyle = b[0]; c.fillRect(-400, G - 32, 1880, 4); c.globalAlpha = al;
    c.globalCompositeOperation = 'screen';
    glow(c, 540, G, 650, b[0], GK * .22);
    c.strokeStyle = rgba(ca, .16); c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(540, G - 30); c.lineTo(540 + (i - 4) * 420, 2100 + (G - 1765)); c.stroke(); }
    for (const m of MOTES) { const x = ((m.x * 1080 + T * m.vx) % 1080 + 1080) % 1080, y = ((m.y * 1920 - T * m.vy) % 1920 + 1920) % 1920; glow(c, x, y, m.r, '#ffffff', .35 * m.a); }
    c.restore();
    // finale: the background dims 0.3 s before the match, lifts with the flash
    if (n === 3) { const d = al * .3 * sm(T, TM[3] - .3, TM[3]) * (1 - sm(T, TM[3] + .04, TM[3] + .4)); if (d > 0) { c.fillStyle = `rgba(12,4,30,${d})`; c.fillRect(-500, -500, 2080, 2920); } }
  }

  // ================= the flag A layer (also redrawn magnified inside the glass) =================
  // the cloth calms down while the glass settles on a three-band pair (the glass spans the whole flag height: the wave must not lift the edge into it)
  const ampAt = (n, s) => s >= POPL(n) ? 5 + 9 * sm(s, POPL(n), POPL(n) + .5) : PAIRS[n].three ? lerp(5, 1.2, sm(s, LL(n) - .5, LL(n) - .1)) : 5;
  function flagLayer(c, n, s, T, dx) {
    const p = PAIRS[n], P = POPL(n);
    const px = p.x0 - 16 + dx; c.fillStyle = '#E8E2F0'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(px - 6, FT - 44, 13, G - 30 - (FT - 44), 5); c.fill(); c.stroke();
    c.fillStyle = '#F2C23A'; c.beginPath(); c.arc(px, FT - 48, 14, 0, TAU); c.fill(); c.stroke();
    const kind = s < P ? 'full' : p.keep ? 'none' : 'hole';
    if (kind === 'none') return;
    drawWave(c, flagTex(p, kind), p.x0 + dx, FT, p.W, p.H, { amp: ampAt(n, s), t: T, pin: true, shadow: true });
  }
  function under(c, T, st) {
    background(c, st.n, T, 1);
    if (st.next) background(c, st.next.n, T, st.k);
    flagLayer(c, st.n, st.s, T, -1080 * st.k);
    if (st.next) flagLayer(c, st.next.n, st.next.s, T, 1080 * (1 - st.k));
  }

  // ================= the magnifier (remake 1) =================
  function lens(c, T, st, n, s, dx) {
    const p = PAIRS[n], aw = lensAway(n, s); if (aw >= 1) return;
    const L0 = lensAt(p, n, s), sc = 1 - ease.io(aw), L = [L0[0] + dx, L0[1] - 60 * aw], RR = p.RR * sc;
    if (RR < 2) return;
    c.save(); c.globalAlpha = 1 - aw * aw;
    const hx = cos(p.hd), hy = sin(p.hd), h0 = RR + RIM * sc - 4, h1 = h0 + 210 * sc;
    c.save(); c.shadowColor = 'rgba(20,0,40,.35)'; c.shadowBlur = 22 * KS; c.shadowOffsetY = 14 * KS;
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 46 * sc; c.beginPath(); c.moveTo(L[0] + hx * h0, L[1] + hy * h0); c.lineTo(L[0] + hx * h1, L[1] + hy * h1); c.stroke(); c.restore();
    c.lineCap = 'round'; c.strokeStyle = '#8A4B16'; c.lineWidth = 32 * sc; c.beginPath(); c.moveTo(L[0] + hx * (h0 + 40 * sc), L[1] + hy * (h0 + 40 * sc)); c.lineTo(L[0] + hx * h1, L[1] + hy * h1); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,.45)'; c.lineWidth = 7 * sc; c.beginPath(); c.moveTo(L[0] + hx * (h0 + 50 * sc) - hy * 7 * sc, L[1] + hy * (h0 + 50 * sc) + hx * 7 * sc - 4 * sc); c.lineTo(L[0] + hx * (h1 - 10 * sc) - hy * 7 * sc, L[1] + hy * (h1 - 10 * sc) + hx * 7 * sc - 4 * sc); c.stroke();
    c.strokeStyle = '#E3B33C'; c.lineWidth = 36 * sc; c.lineCap = 'butt'; c.beginPath(); c.moveTo(L[0] + hx * h0, L[1] + hy * h0); c.lineTo(L[0] + hx * (h0 + 40 * sc), L[1] + hy * (h0 + 40 * sc)); c.stroke();
    c.save(); c.shadowColor = 'rgba(20,0,40,.35)'; c.shadowBlur = 26 * KS; c.shadowOffsetY = 16 * KS; c.fillStyle = '#E3B33C'; c.beginPath(); c.arc(L[0], L[1], RR + RIM * sc, 0, TAU); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(L[0], L[1], RR, 0, TAU); c.clip();
    c.translate(L[0], L[1]); c.scale(p.m, p.m); c.translate(-L[0], -L[1]);
    under(c, T, st);
    c.restore();
    const ig = c.createRadialGradient(L[0], L[1], RR * .8, L[0], L[1], RR); ig.addColorStop(0, 'rgba(0,10,40,0)'); ig.addColorStop(1, 'rgba(0,10,40,.28)');
    c.fillStyle = ig; c.beginPath(); c.arc(L[0], L[1], RR, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6 * sc; c.beginPath(); c.arc(L[0], L[1], RR - 9 * sc, PI * 1.08, PI * 1.38); c.stroke();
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
  const ownMouth = (kind) => (c, r, b) => { if (kind !== 'oSmallP' && kind !== 'oWideP') return; const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .41 * r;
    c.save(); c.beginPath(); kind === 'oSmallP' ? c.ellipse(x0, y0, .06 * r, .08 * r, 0, 0, TAU) : c.ellipse(x0, y0, .11 * r, .06 * r, 0, 0, TAU);
    c.fillStyle = '#4A0E1C'; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  // sunglasses (ball units, the rotation remake's shape): k 0..1 = slide down from above the head onto the eyes; push = a small lift on the beat
  const shadesOn = (k, push) => (c, r) => { if (k <= .01) return;
    c.save(); c.globalAlpha *= Math.min(1, k * 1.6); c.translate(0, -1.3 * r * (1 - k) - .07 * r * push);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    c.beginPath(); c.moveTo(-.55 * r, -.2 * r); c.lineTo(-.8 * r, -.26 * r); c.moveTo(.55 * r, -.2 * r); c.lineTo(.8 * r, -.26 * r); c.stroke();
    c.beginPath(); c.moveTo(-.07 * r, -.16 * r); c.quadraticCurveTo(0, -.22 * r, .07 * r, -.16 * r); c.stroke();
    for (const cx of [-.3, .3]) { c.fillStyle = '#141018'; c.beginPath(); c.roundRect((cx - .25) * r, -.32 * r, .5 * r, .34 * r, .12 * r); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo((cx - .16) * r, -.26 * r); c.lineTo((cx - .03) * r, -.26 * r); c.lineTo((cx - .15) * r, -.07 * r); c.closePath(); c.fill(); }
    if (window.TL) TL.obj(c, 'shades', 0, -.15 * r, .6 * r); c.restore(); };
  const blink = (T, s) => { const u = (T + 1.1 + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };   // +1.1: nobody blinks on frame 0
  // the window of the flag on the ball: centre x in flag units (the emblem goes to the left cheek, the eyes stay clear)
  const BWIN = { slovenia: 5.6, sudan: 4.3, liechtenstein: 2.3 };
  const ballFlag = code => (c, r) => { const f = FL[code], w = Math.min(f.W, f.H * 1.25), k = 2.1 * r / f.H; c.save(); c.scale(k, k); c.translate(-(BWIN[code] ?? w / 2), -f.H / 2); f.draw(c); c.restore(); };
  function base(id, code, x, T, seed) { const br = .016 * sin(T * 2.6 + seed * 1.9);
    return { id, x, y: G, r: R, t: T, sx: 1 - br, sy: 1 + br, rot: 0, air: 0, spin: 0, flagDraw: ballFlag(code), look: [0, 0], brow: 'sly', lid: blink(T, seed), wide: 0, mouth: 'tightT', inside: [], props: [], over: [] }; }
  const top = b => b.y - b.air - 2 * b.r * b.sy;
  const lookAt = (b, px, py) => { const cx = b.x, cy = b.y - b.air - b.r * b.sy; b.look = [cl((px - cx) / 260, -1, 1), cl((py - cy) / 260, -1, 1)]; };
  function drawBall(c, b) { b.props.push(ownMouth(b.mouth)); FUF.ball(c, b); }
  const HANDC = { russia: '#0039A6', yemen: '#CE1126', haiti: '#00209F', poland: '#DC143C' };
  function drawHand(c, x, y, r, col, a, sd = 1, id) { c.save(); c.globalAlpha *= a;
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(3, .2 * r);
    c.beginPath(); c.arc(x - sd * .62 * r, y - .55 * r, .42 * r, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - .3 * r, y - .32 * r, .3 * r, .2 * r, -.6, 0, TAU); c.fill();
    if (window.TL) TL.obj(c, id || 'hand', x, y, r); c.restore(); }
  const textW = (s, size) => { const c = TW.getContext('2d'); c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; return c.measureText(s).width; };
  const TW = document.createElement('canvas');
  function label(c, name, x, y, dx = 0, size = 52, o = {}) { const hw = textW(name, size) * (o.scale || 1) / 2 + 8; /* 100: room for the +5 % push */ const xx = cl(x, 100 + hw + dx, 925 - hw + dx); ART.txt(c, name, xx, y, { size, stroke: size * .19, ...o }); }

  // ================= the pair: balls, the stolen cloth, the «= B» stamp, the endings =================
  function actors(c, n, s, T, dx) {
    const p = PAIRS[n], P = POPL(n), M = LL(n), Lw = lensAt(p, n, s), L = [Lw[0] + dx, Lw[1]];
    const A = base(p.A, p.a, AX + dx, T, n);
    lookAt(A, L[0], L[1]);
    if (s < M) A.mouth = ['tightT', 'pressP', 'tightT', 'pressP'][n];
    // the match: A's eyes widen, it leans to the glass
    if (s >= M && s < P) { Object.assign(A, { brow: 'up', wide: .45 + .3 * pulse(s - M, .03, .2), mouth: 'oSmallP' }); A.rot += .05 * sm(s, M, M + .2); A.sy += .06 * pulse(s - M, .03, .12); }
    if (s >= P && s < P + .64) { const u = s - P, hop = sin(PI * seg(u, 0, .4)); Object.assign(A, { brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'oWideP' }); A.look = [.7, -.4];
      A.air += 60 * hop; A.sy += .07 * hop - .08 * pulse(u - .4, .03, .1); A.sx -= .05 * hop; A.over.push(shakeLines(pulse(u, .03, .3), T)); }
    let B = null;
    const bx = (n === 3 ? 790 : BX) + dx;
    if (s >= P) { B = base(p.B, p.b, bx, T, n + 5); const u = seg(s, P, P + .5), e = ease.io(u);
      const q = qb([L[0], L[1] + .3 * R], [(L[0] + bx) / 2 + 40, Math.min(L[1] - 260, 430)], [bx, G], e), land = pulse(s - P - .5, .03, .12);
      B.x = q[0]; B.y = q[1]; B.r = R * lerp(.3, 1, Math.min(1, u * 1.6)); B.rot = -.6 * (1 - u); B.sx += .08 * land; B.sy -= .1 * land;
      Object.assign(B, { brow: 'up', wide: .3, mouth: 'smileT', look: [-.8, -.2] }); }
    const E = { A, B, piece: null, behind: false, objs: [], after: [], stampUp: 0 };
    if (B) { const pk = s < P + .05 ? 0 : ease.back(seg(s, P + .05, P + .72)), scC = Math.min(2.1 * R / p.pw, 250 / p.ph);
      E.piece = { k: pk, sc: lerp(1, scC, Math.min(1, pk)), rot: -.06 * Math.min(1, pk), raise: 0 }; }
    ENDINGS[p.end](E, p, n, s, T, dx, P);
    // ---- draw ----
    for (const f of E.objs) f(c);
    drawBall(c, A);
    const pieceDraw = () => { if (!E.piece || E.piece.k <= .003 || !B) return; const pr = E.piece;
      const ph = p.ph * pr.sc, anchor = pr.at || [B.x, top(B) - .1 * B.r - ph / 2 - (pr.raise || 0)], kk = Math.min(1, pr.k);
      const x = lerp(p.pc[0] + dx, anchor[0], kk), y = Math.max(lerp(p.pc[1], anchor[1], kk) - sin(PI * kk) * 130, 280 + ph / 2);
      E.pieceTop = y - ph / 2; const rot = pr.rot + (pr.flutter ?? .07 * sin(T * 8) * kk);
      E.pxf = { x, y, rot, w: p.pw * pr.sc, h: ph };
      c.save(); c.translate(x, y); c.rotate(rot);
      drawWave(c, pieceTex(p), -p.pw * pr.sc / 2, -ph / 2, p.pw * pr.sc, ph, { amp: (pr.amp ?? 9) * kk, t: T, speed: 7, freq: 5, shadow: true });
      if (window.TL) TL.obj(c, 'piece', 0, 0, Math.max(p.pw * pr.sc, ph) / 2); c.restore(); };
    if (E.behind) pieceDraw();
    if (B) drawBall(c, B);
    if (!E.behind) pieceDraw();
    // the thief holds the cloth with small round hands (remake 1): 'over' = on the crown; or explicit world points
    if (B && E.pxf && E.piece && E.piece.k > .003) {
      const hs = E.hands || [{ at: 'over' }], a0 = seg(s, P + .6, P + .76);
      for (const h of hs) { const hr = .14 * B.r, a = a0 * (h.a ?? 1); if (a <= .01) continue;
        const pts = h.at === 'over' ? [-1, 1].map(sd => [B.x + sd * .3 * B.r, top(B) + .015 * B.r]) : h.world;
        pts.forEach(([wx, wy], i) => drawHand(c, wx, wy, hr, HANDC[p.b], a, wx < B.x ? -1 : 1, `hand_${p.b}_${i}`)); }
    }
    for (const f of E.after) f(c);
    // the flag's name over the flag
    { const aA = n === 3 ? 1 - seg(s, P, P + .3) : 1;   // finale: the flag's name fades before the push-in (it would go under the title)
      if (aA > .01) { c.save(); c.globalAlpha *= aA; label(c, FL[p.a].name, p.x0 + dx + p.W * p.nameX, FT - 44, dx, 54); c.restore(); } }
    // «= B»: stamped under the glass on the match (the beat), at the pop it flies up over B and stays as B's caption
    if (s >= M) {
      const k = seg(s, M, M + .14), al = Math.min(1, k * 3), bump = .07 * sin(PI * seg(s, M + .14, M + .3));
      const hx = cos(p.hd), hy = sin(p.hd), hEnd = p.tgt[1] + hy * (p.RR + RIM + 214), y0 = Math.max(hEnd, FT + p.H) + 92, x0 = p.tgt[0] + dx;
      let x = x0, y = y0, size = 92, rot = -.07 * (1 - eoc(k)), scale = lerp(1.55, 1, eoc(k)) + bump, a2 = al;
      // at the pop the stamp blinks out under the glass (0.12 s) and re-stamps over B once it has landed (never over the flying ball's face)
      if (s >= P) { const back = seg(s, P + .5, P + .64); a2 = back > 0 ? Math.min(1, back * 2) : 1 - seg(s, P, P + .12);
        if (back > 0) { x = B.x; y = Math.min(top(B) - 46, (E.pieceTop ?? 9999) - 36) - E.stampUp; size = 62; scale = lerp(1.35, 1, eoc(back)); rot = 0; } }
      if (a2 > .01) { c.save(); c.globalAlpha *= a2; label(c, '= ' + FL[p.b].name, x, y, dx, size, { rot, scale }); c.restore(); }
      if (window.TL && al > .9 && !B) TL.box(c, 'stamp', x - textW('= ' + FL[p.b].name, size) / 2, y - size * .55, x + textW('= ' + FL[p.b].name, size) / 2, y + size * .45);
    }
  }

  const ENDINGS = {
    // 1 SLOVENIA → RUSSIA (hook): Russia tears out the fly part (the arms stay); Slovenia stares, lost, at the hole, then glares;
    // Russia proudly tosses the piece up on every beat and catches it
    toss(E, p, n, s, T, dx, P) {
      const { A, B } = E, u = s - P;
      if (u >= .64) { const lost = u < 1.55;
        Object.assign(A, lost ? { brow: 'worried', wide: .2, lid: .15, look: [.75, -.95], mouth: 'wavyP' } : { brow: 'angry', browK: 1.15, wide: 0, lid: .1, mouth: 'flatP' });
        A.rot += lost ? -.12 * sm(u, .64, 1.0) : -.12 + .12 * sm(u, 1.55, 1.8);
        if (!lost && B) { lookAt(A, B.x, top(B)); A.inside.push(angryTop(sm(u, 1.55, 1.8))); A.x += 2 * sin(T * 70); } }
      if (!B) return;
      if (u >= .62) { const k = (u - .62) / BEAT, ph = k - Math.floor(k), up = u < 2.1 ? sin(PI * Math.min(1, ph / .8)) : 0, caught = ph >= .8 && u < 2.1 ? pulse((ph - .8) * BEAT, .03, .1) : 0;
        E.piece.raise = 240 * up; E.piece.rot = u < 2.1 ? TAU * ease.io(Math.min(1, ph / .8)) : 0; E.piece.flutter = .04 * sin(T * 8);
        B.air += 16 * up; B.sx += .1 * caught; B.sy -= .1 * caught - .03 * up;
        Object.assign(B, { brow: 'sly', wide: 0, lid: .35, mouth: 'smugP' }); B.look = [-.05, -.95 * up - .2 * (1 - up)];
      }
    },
    // 2 SUDAN → YEMEN: Yemen takes ALL the stripes (worn as a cape); the green triangle stays hanging, wobbles, falls onto Yemen's head like a hat (apex up)
    hat(E, p, n, s, T, dx, P) {
      const { A, B } = E, u = s - P, FALL = .9, LAND = 1.75, HS = .45, st = [p.x0 + dx + 4 / 3 * p.pu, FT + 3 * p.pu];
      if (u >= .64 && u < LAND) { Object.assign(A, { brow: 'worried', wide: .5, lid: 0, mouth: 'wavyP' }); A.look = [-.2, -1]; }
      if (u >= LAND) { Object.assign(A, { brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'oWideP', look: [.8, -.4] }); A.x += 4 * sin(T * 90); A.inside.push(fearTop(sm(u, LAND, LAND + .2))); A.over.push(shakeLines(1, T)); A.air += 40 * sin(PI * seg(u, LAND, LAND + .32)); }
      if (!B) return;   // before the pop the triangle is part of the flag (under the lens, magnified in the glass)
      // the cape: from over the head to behind the back (remake 1 sunhat)
      const capeK = sm(u, .35, .75);
      if (capeK > 0) { E.behind = capeK > .5; E.piece.at = [lerp(B.x, B.x + .62 * R, capeK), lerp(top(B) - 150, B.y - B.air - 1.25 * R, capeK)]; E.piece.sc = lerp(E.piece.sc, Math.min(1.7 * R / p.pw, 220 / p.ph), capeK); E.piece.rot = lerp(-.06, -.28, capeK); E.piece.flutter = .08 * sin(T * 7) * capeK; E.piece.amp = 12;
        if (capeK > .5) { const cy = B.y - B.air - R * B.sy; E.hands = [{ world: [[B.x + .7 * R, cy - .72 * R], [B.x + .9 * R, cy - .42 * R]], a: seg(capeK, .5, .8) }]; }
        else E.hands = [{ at: 'over', a: 1 - seg(capeK, .2, .5) }]; }
      const sq = pulse(u - LAND, .03, .14); B.sx += .14 * sq; B.sy -= .14 * sq;
      const head = [B.x - 8, top(B) - 4 / 3 * p.pu * HS + 12];
      let tri;
      if (u < FALL) { const w = seg(u, .3, FALL); tri = [st[0] + 6 * sin(u * 40) * w, st[1], 1, .1 * sin(u * 30) * w]; }
      else if (u < LAND) { const v = seg(u, FALL, LAND), q = qb(st, [(st[0] + head[0]) / 2, Math.min(st[1], head[1]) - 160], head, ease.i(v) * .6 + ease.io(v) * .4); tri = [q[0], q[1], lerp(1, HS, v), -PI / 2 * v - PI * sin(PI * v)]; }
      else tri = [head[0], head[1] + 8 * sq, HS, -PI / 2 + .08 * sin((u - LAND) * 5)];
      B.mouth = u < FALL ? 'smileT' : u < LAND ? 'oSmallP' : 'hmP';
      if (u >= FALL && u < LAND) { Object.assign(B, { brow: 'up', wide: .3, lid: 0 }); lookAt(B, tri[0], tri[1]); }
      if (u >= LAND) { const sl = sin((u - LAND) * 6) > 0; Object.assign(B, { brow: 'sly', lid: .32, wide: 0, look: [sl ? -.35 : .35, -1] }); }
      if (u >= FALL && A.mouth === 'wavyP') A.look = [cl((tri[0] - A.x) / 260, -1, 1), -1];
      E.stampUp = u >= LAND - .1 ? 150 * sm(u, LAND - .1, LAND + .1) : 0;
      E.after.push(c => { drawEmblem(c, 'sd', tri[0], tri[1], tri[2], tri[3], 4 / 3, 3); if (window.TL) TL.obj(c, 'triangle', tri[0], tri[1], 2.2 * p.pu * tri[2]); });
    },
    // 3 LIECHTENSTEIN → HAITI: Haiti runs off with the fly part (the crown stays); Liechtenstein is in shock (trembling), then glares;
    // Haiti — suddenly rich — puts on sunglasses and smugly pushes them up on the beats
    shades(E, p, n, s, T, dx, P) {
      const { A, B } = E, u = s - P;
      if (u >= .64) { const shock = u < 1.45;
        Object.assign(A, shock ? { brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'oWideP', look: [.85, -.3] } : { brow: 'angry', browK: 1.2, wide: .1, lid: 0, mouth: 'flatP' });
        if (shock) { A.x += 3 * sin(T * 85); A.over.push(shakeLines(.8, T)); A.inside.push(fearTop(.6)); }
        else { if (B) lookAt(A, B.x, top(B)); A.inside.push(angryTop(sm(u, 1.45, 1.7))); A.sy += .05 * pulse(u - 1.45, .03, .15); } }
      if (!B) return;
      const on = sm(u, .75, 1.15), push = sin(PI * seg(u, 1.25, 1.45)) + sin(PI * seg(u, 1.87, 2.07));
      if (u >= .75) { Object.assign(B, { brow: 'sly', wide: 0, lid: .3, mouth: u < 1.15 ? 'smileT' : 'smugP', look: [-.35, -.1] }); B.rot += -.07 * on; B.over.push(shadesOn(on, push));
        B.air += 10 * abs(sin(PI * (u - .75) / BEAT)) * on; }
    },
    // 4 CHILE → POLAND (finale): Poland jumps out with the WHOLE cloth, only the blue canton with the star stays on the pole; Chile stares at the canton,
    // then turns to Poland; Poland smiles innocently, sways and hides the cloth behind its back
    pole(E, p, n, s, T, dx, P) {
      const { A, B } = E, u = s - P, TURN = 1.3;
      E.objs.push(c => { if (u < 0) return; drawEmblem(c, 'cl', p.x0 + dx, FT + 1.5 * sin(T * 2.2), 1, .02 * sin(T * 2.2), 0, 0); if (window.TL) TL.obj(c, 'canton', p.x0 + dx + .5 * p.pu, FT + .5 * p.pu, .5 * p.pu); });
      if (u >= .64) { const toP = sm(u, TURN, TURN + .2);
        Object.assign(A, { brow: u < TURN ? 'worried' : 'angry', browK: 1.1, wide: u < TURN ? .35 : 0, lid: u < TURN ? 0 : .3, mouth: u < TURN ? 'wavyP' : 'flatP' });
        A.look = [lerp(-.55, .95, toP), lerp(-1, -.15, toP)]; A.rot += lerp(-.1, .07, toP);
        if (u >= TURN + .5) { const bl = ((u - TURN - .5) % .5) < .07; if (bl) A.lid = 1; } }
      if (!B) return;
      const hide = sm(u, .4, .8), sway = sin((u - .4) * 5);
      if (hide > 0) { E.behind = hide > .5; E.piece.at = [lerp(B.x, B.x + .55 * R, hide), lerp(top(B) - 150, B.y - B.air - 1.15 * R, hide)]; E.piece.sc = lerp(E.piece.sc, Math.min(1.6 * R / p.pw, 200 / p.ph), hide); E.piece.rot = lerp(-.06, .22, hide); E.piece.flutter = .05 * sin(T * 6) * hide;
        E.hands = hide > .5 ? [{ world: [[B.x + .78 * R, B.y - B.air - R * B.sy - .62 * R]], a: seg(hide, .5, .8) }] : [{ at: 'over', a: 1 - seg(hide, .2, .5) }]; }
      if (u >= .8) { Object.assign(B, { brow: 'up', browK: .8, wide: .15, lid: .1, mouth: u < 1.5 ? 'smileT' : 'tightT', look: [.35 * sway, -.95] }); B.rot += .06 * sway; }
      E.stampUp = 0;
    },
  };
  let c0 = null;   // the current context (for TL marks from inside the endings)

  // ================= title (remake 1) =================
  function title(c, ks) {
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    ART.txt(c, 'COUNTRIES HIDING', 540, 134, { size: 64, stroke: 13 });
    ART.txt(c, 'IN FLAGS', 492, 216, { size: 64, stroke: 13 });
    c.save(); c.translate(722, 210); c.rotate(-.25); c.scale(.52, .52); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(36, 36); c.lineTo(78, 78); c.stroke(); c.strokeStyle = '#8A4B16'; c.lineWidth = 18; c.stroke();
    c.fillStyle = 'rgba(170,220,255,.7)'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#E3B33C'; c.lineWidth = 11; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-16, -16, 13, 7, -.8, 0, TAU); c.fill(); c.restore();
    if (window.TL) TL.overlay(c, 'magnifier', 692, 180, 770, 256);
    c.restore();
  }

  // ================= glitch flash on the match (rotation remake): shifted slices, colour split, a white flash; ≤ 0.08 s =================
  let GL = null;
  function glitch(c, u, n) {
    const W = c.canvas.width, H = c.canvas.height; if (!GL || GL.width !== W) GL = mkCanvas(W, H); const g = GL.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const a = 1 - u;
    for (let i = 0; i < 9; i++) { const y0 = Math.floor(hash(n * 19 + i * 7 + Math.floor(u * 4)) * H), h = Math.floor((.02 + .05 * hash(i * 3 + n)) * H), off = (hash(i * 11 + n * 5 + Math.floor(u * 4)) - .5) * .09 * W * a;
      c.drawImage(GL, 0, y0, W, h, off, y0, W, h); }
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .35 * a; c.drawImage(GL, .012 * W * a, 0); c.globalAlpha = .45 * a; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
    c.restore();
  }

  // ================= frame =================
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6); KS = ks; c0 = c;
    const st = stateAt(T), cam = camAt(T), z = cam.z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.save(); c.translate(cam.S[0], cam.S[1]); c.scale(z, z); c.translate(-cam.C[0], -cam.C[1]);
    under(c, T, st);
    lens(c, T, st, st.n, st.s, -1080 * st.k);
    if (st.next) lens(c, T, st, st.next.n, st.next.s, 1080 * (1 - st.k));
    for (const [n, s, dx] of [[st.n, st.s, -1080 * st.k], ...(st.next ? [[st.next.n, st.next.s, 1080 * (1 - st.k)]] : [])]) { const k = seg(s, POPL(n), POPL(n) + .3); if (k > 0 && k < 1) { const p = PAIRS[n], L = lensAt(p, n, s);
      c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#FFFFFF'; c.lineWidth = 22 * (1 - k) + 2; c.beginPath(); c.arc(L[0] + dx, L[1], p.RR * (1 + .9 * ease.o(k)), 0, TAU); c.stroke(); c.restore(); } }
    actors(c, st.n, st.s, T, -1080 * st.k);
    if (st.next) actors(c, st.next.n, st.next.s, T, 1080 * (1 - st.k));
    c.restore();
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.22)');
    c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    title(c, ks);
    const gu = (T - TM[st.n]) / .08; if (!st.next && gu >= 0 && gu < 1) glitch(c, gu, st.n);
  }

  const tlMeta = () => {
    const scenes = [1, 2, 3].map(n => +pStart(n).toFixed(3)), actions = [], effects = [];
    PAIRS.forEach((p, n) => { const t0 = pStart(n), P = POPL(n);
      actions.push({ start: +Math.max(0, t0 + LA(n)).toFixed(3), end: +TM[n].toFixed(3), name: `lens_${p.a}` });
      effects.push({ start: +TM[n].toFixed(3), end: +(TM[n] + .08).toFixed(3), name: `glitch_${n + 1}` });
      effects.push({ start: +TM[n].toFixed(3), end: +(TM[n] + .15).toFixed(3), name: `push_${n + 1}` });
      effects.push({ start: +(t0 + P - .05).toFixed(3), end: +(t0 + P + .75).toFixed(3), name: `pop_${n + 1}` });
      effects.push({ start: +(t0 + LEN(n) - TRD).toFixed(3), end: +(t0 + LEN(n)).toFixed(3), name: n < 3 ? `slide_${n + 1}` : 'slide_loop' }); });
    const a = (n, x, y, name) => actions.push({ start: +(TP[n] + x).toFixed(3), end: +(TP[n] + y).toFixed(3), name });
    a(0, .62, 2.1, 'russia_tosses'); a(0, .64, 1.55, 'slovenia_stares_hole'); actions.push({ start: +(TP[1] + .35).toFixed(3), end: +(TP[1] + .75).toFixed(3), name: 'yemen_cape', simple: true }); a(1, .9, 1.75, 'triangle_falls_hat');
    actions.push({ start: +(TP[2] + .75).toFixed(3), end: +(TP[2] + 1.15).toFixed(3), name: 'shades_on', simple: true }); a(2, .64, 1.45, 'liechtenstein_shock'); actions.push({ start: +(TP[3] + .4).toFixed(3), end: +(TP[3] + .8).toFixed(3), name: 'poland_hides_cloth', simple: true }); a(3, .64, 1.5, 'chile_stares_canton'); a(3, 0, 1.0, 'camera_push_6pct');
    effects.push({ start: +(TM[3] - .3).toFixed(3), end: +TM[3].toFixed(3), name: 'finale_dim' });
    const mustSee = PAIRS.map((p, n) => ({ id: 'glass', from: +(TM[n] + .02).toFixed(3), to: +(TP[n] - .02).toFixed(3), name: `glass ${FL[p.b].name}`, key: true }))
      .concat(PAIRS.map((p, n) => ({ id: 'stamp', from: +(TM[n] + .15).toFixed(3), to: +(TP[n] - .02).toFixed(3), name: `= ${FL[p.b].name}` })));
    return { end: +END.toFixed(4), cuts: [], scenes, firstEvent: +TM[0].toFixed(3), title: { present: true, required: true }, speech: [], actions, effects, mustSee };
  };
  return { draw, END, tlMeta, BEAT, B0, gb, PST, TM, TP, PAIRS, FL, lensAt, lensAway, stateAt, camAt, pStart, LEN, POPL, LL, LA, TRD, CAMC };
})();
