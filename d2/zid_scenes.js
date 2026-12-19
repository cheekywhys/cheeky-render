// d2/zid_scenes.js — zidane_2006_1 «Финал ЧМ-2006: удар головой на 110-й» (Италия — Франция), серия «Легендарные футбольные моменты».
// The 3D stadium of d2/ps_scenes.js (camera keys, projection P3, the bowl with fans, the giant screen on masts), but a SUNSET evening:
// orange-pink sky, floodlights already on, long shadows on the grass, a BLUE running track round the pitch, stands in blue-white-red (France)
// and green-white-red (Italy). World metres: x across (right +), d along the pitch, h up. The sun is low in the west (−x): shadows run toward +x.
// Music grid: the owner's revenge_beats.json as is (B(n) = 0.4885·n; pause 8.21–9.49; DROP 9.49 = the headbutt; A(k) = 9.49 + 0.4885·k; END 17.10).
// Mouths (stop-list p.10, all different at any moment): FR tightT / pressP / flatP; IT ohP (chatter, speech windows) / smirkT / smugP / gaspP / wavyP / roarT;
//   REF puffP / hmP / pressP. Open mouths only inside SPEECH windows (Italy's chatter, the gasp, the roar with the cup).
window.ZDS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  // the owner's grid (tasks: revenge_beats.json as is): beats from 0.0 every 0.4885 s up to 7.816, the pause 8.21–9.49, the drop 9.49 and beats after it
  const BEAT = .4885, DROP = 9.49, B = n => BEAT * n, A = k => DROP + BEAT * k, END = 17.1;
  const SB = [0, B(6), B(16), A(3), A(9), A(12), END];   // scene 2 splits at B(12) (tlMeta.scenes): the walk-away | the taunt answered by the freeze
  // events
  const SHRUGS = [.1, 1.05, 2.0], SHRUGL = .8, UNHOOK = SB[1] + .05, WALK0 = B(7), WALK1 = B(13), TAUNT = B(9), TAUNT1 = B(12), ARC0 = WALK1, FREEZE = B(16),
    TURN0 = 8.6, TURN1 = 9.05, HIT = DROP, SL0 = HIT - .1, SL1 = HIT + .8, RATE = .25,
    RUNIN1 = A(4), HEAD1 = A(6), CARDUP = A(7), LIFT = SB[5], PUSHB = A(13), FLIP = A(14) + .07, WH0 = FLIP + .18;   // «5 : 3 (pen.)» stays whole on the board for ≥ 1.0 s
  const act = T => T < SL0 ? T : T < SL1 ? SL0 + (T - SL0) * RATE : T - (SL1 - SL0) * (1 - RATE);   // the slow motion on the headbutt (0.9 s of wall time = 0.225 s of action)
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };
  const breath = (t, s) => [1 + .018 * sin(t * 3.1 + s), 1 - .018 * sin(t * 3.1 + s)];
  const hookτ = T => T >= WH0 ? T - END : T;   // the end whips back into the hook: the hook's world from WH0

  // ---------- 3D camera + projection (as ps_scenes.js) ----------
  let CAM = { e: [0, -10, 5], F: 1000, th: 0, f: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1] };
  function setCam(p) { const ps = p.psi * D2R, th = p.th * D2R, sp = sin(ps), cp = cos(ps), st = sin(th), ct = cos(th);
    CAM = { e: p.e, F: p.F, th, f: [sp * ct, cp * ct, st], r: [cp, -sp, 0], u: [-sp * st, -cp * st, ct] }; }
  const toCam = (x, d, h) => { const vx = x - CAM.e[0], vd = d - CAM.e[1], vh = h - CAM.e[2], { f, r, u } = CAM;
    return [vx * r[0] + vd * r[1], vx * u[0] + vd * u[1] + vh * u[2], vx * f[0] + vd * f[1] + vh * f[2]]; };
  const NEAR = .3;
  const P3 = (x, d, h = 0) => { const [X, Y, Z] = toCam(x, d, h), z = Math.max(Z, .05), s = CAM.F / z; return [540 + X * s, 960 - Y * s, s, Z]; };
  const scr = p => [540 + p[0] * CAM.F / p[2], 960 - p[1] * CAM.F / p[2]];
  function clipCam(pts) { const cp = pts.map(p => toCam(p[0], p[1], p[2] || 0)), out = [];
    for (let i = 0; i < cp.length; i++) { const a = cp[i], b = cp[(i + 1) % cp.length], ai = a[2] > NEAR, bi = b[2] > NEAR;
      if (ai) out.push(a);
      if (ai !== bi) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); } }
    return out.length >= 3 ? out.map(scr) : null; }
  function addPoly(c, pts) { const q = clipCam(pts); if (!q) return null; q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); return q; }
  function fillPoly(c, pts, col) { c.beginPath(); const q = addPoly(c, pts); if (q) { c.fillStyle = col; c.fill(); } return q; }
  const flatAt = (x, d, h = 0) => cl((CAM.e[2] - h) / Math.hypot(x - CAM.e[0], d - CAM.e[1], CAM.e[2] - h), .1, .85);

  // sunset colours: lit (east, faces the sun) warm, the west in shade cool; distance fades into a dusky violet haze
  const HZ = [150, 108, 140];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const TINT = [[1.0, .9, .78], [.9, .8, .72], [.62, .6, .74], [.5, .5, .64]];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(Math.min(255, x * TINT[sh][i] * 1.05), HZ[i], hz))).join(',')})`; };
  const PALK = { iG: '#009246', iR: '#CE2B37', iA: '#3D8FE8', fB: '#1E3FA8', fR: '#ED2939', fN: '#1C2A66', wht: '#F4F1EA', eye: '#FFFFFF', ink: '#141018',
    conc: '#8C8494', wall: '#3E3A4E', under: '#4A4660', fascia: '#EDE6E0' };
  const PAL = [0, 1, 2, 3].map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .07); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- flags on the balls ----------
  const V3 = (c, cols, x, y, w, h) => { for (let i = 0; i < 3; i++) { c.fillStyle = cols[i]; c.fillRect(x + i * w / 3 - (i ? .5 : 0), y, w / 3 + 1, h); } };
  const FRC = ['#1E3FA8', '#FFFFFF', '#ED2939'], ITC = ['#009246', '#FFFFFF', '#CE2B37'];
  // the stripes follow the face only a little (≤ .26 r): all three colours always show — never a white-red ball (Poland/Monaco)
  const triFlag = (cols, lim) => (c, r, b) => { const sh = cl((b && !b.noFace ? b.faceX || 0 : 0) * .9, -lim, lim) * r; V3(c, cols, -1.25 * r + sh, -r, 2.5 * r, 2 * r);
    if (sh > 0) { c.fillStyle = cols[0]; c.fillRect(-r, -r, sh + .3 * r - .25 * r, 2 * r); } if (sh < 0) { c.fillStyle = cols[2]; c.fillRect(r + sh - .05 * r, -r, -sh + .3 * r, 2 * r); } };
  const frFlag = triFlag(FRC, 0), itFlag = triFlag(ITC, .1);   // France: the tricolour never slides — the blue third always shows
  function arFlagRaw(c, x, y, w, h) {
    if (window.FUA && FUA.FLAG && FUA.FLAG.AR) return FUA.FLAG.AR(c, x, y, w, h, { ball: true });
    c.fillStyle = '#74ACDF'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + h / 3, w, h / 3);
    c.fillStyle = '#F6B40E'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .09, 0, TAU); c.fill(); }
  const arFlag = (c, r, b) => { const sh = (b && !b.noFace ? b.faceX || 0 : 0) * r * .9; arFlagRaw(c, -1.6 * r - .66 * r + sh, -r, 3.2 * r, 2 * r); };   // the Sun of May beside the face (left cheek), never between the eyes

  function shadowBlob(c, x, y, rx, a = .4, fl = .3) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(30,10,40,${a})`); g.addColorStop(1, 'rgba(30,10,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
  // a long sunset shadow on the ground: a capsule from the feet away from the sun
  const SUN = [.92, .39];
  function longShadow(c, X, D, rad, L = 5.5, a = .34) {
    const nx = -SUN[1], nd = SUN[0], pts = [];
    for (let k = 0; k <= 8; k++) { const an = PI / 2 + k / 8 * PI, ca = cos(an), sa = sin(an); pts.push([X + (ca * SUN[0] + sa * nx) * rad * .55, D + (ca * SUN[1] + sa * nd) * rad * .55, .03]); }
    for (let k = 0; k <= 8; k++) { const an = -PI / 2 + k / 8 * PI, ca = cos(an), sa = sin(an), w = rad * .42; pts.push([X + SUN[0] * L + (ca * SUN[0] * .6 + sa * nx) * w, D + SUN[1] * L + (ca * SUN[1] * .6 + sa * nd) * w, .03]); }
    fillPoly(c, pts, `rgba(40,20,70,${a})`); }

  // ---------- sunset sky: violet top, pink, orange glow at the horizon; thin warm clouds; the low sun in the west ----------
  const CLOUDS = Array.from({ length: 9 }, (_, i) => [hash(i * 3.1) * 360, 6 + 22 * hash(i * 7.7), 8 + 14 * hash(i * 5.3)]);
  function sky(c, T) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.6 * CAM.F, 0, hy);
    g.addColorStop(0, '#2A1E5C'); g.addColorStop(.35, '#6B3A86'); g.addColorStop(.62, '#D25D86'); g.addColorStop(.84, '#FF9A5A'); g.addColorStop(1, '#FFD08A');
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    const Dd = 3000;
    { const az = Math.atan2(-SUN[0], -SUN[1]), e = 7 * D2R, [x, y, s, z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z > 0) { const R = .03 * CAM.F, gg = c.createRadialGradient(x, y, 0, x, y, R * 9); gg.addColorStop(0, 'rgba(255,240,200,.95)'); gg.addColorStop(.12, 'rgba(255,210,140,.75)'); gg.addColorStop(1, 'rgba(255,160,90,0)');
        c.fillStyle = gg; c.fillRect(x - R * 9, y - R * 9, R * 18, R * 18); c.fillStyle = '#FFF3D6'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } }
    for (const [az0, el, w] of CLOUDS) { const az = az0 * D2R, e = el * D2R, [x, y, , z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z <= 0 || x < -600 || x > 1680 || y < -200 || y > 2100) continue; const W = w * .02 * CAM.F, H = W * .09;
      c.fillStyle = `rgba(255,${150 + el * 2 | 0},${130 + el * 3 | 0},.45)`; c.beginPath(); c.ellipse(x, y, W, H, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,225,180,.35)'; c.beginPath(); c.ellipse(x - W * .2, y + H * .45, W * .7, H * .45, 0, 0, TAU); c.fill(); }
  }

  // ---------- the stadium bowl (as ps_scenes.js), fans in two colours ----------
  const DC = 52.5, A0 = 42, B0 = 63, RC = 14;
  const BASE = (() => { const dense = [];
    for (const [cx, cd, a0] of [[A0 - RC, DC + B0 - RC, 0], [-(A0 - RC), DC + B0 - RC, 90], [-(A0 - RC), DC - B0 + RC, 180], [A0 - RC, DC - B0 + RC, 270]])
      for (let k = 0; k <= 12; k++) { const a = (a0 + k * 7.5) * D2R; dense.push([cx + RC * cos(a), cd + RC * sin(a), cos(a), sin(a)]); }
    const N = dense.length, L = [0]; for (let i = 1; i <= N; i++) { const a = dense[i - 1], b = dense[i % N]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = L[N], n = Math.round(tot / 5), out = [];
    for (let k = 0; k < n; k++) { const s = k / n * tot; let i = 0; while (L[i + 1] < s) i++; const a = dense[i], b = dense[(i + 1) % N], u = (s - L[i]) / ((L[i + 1] - L[i]) || 1);
      const nx = lerp(a[2], b[2], u), nd = lerp(a[3], b[3], u), nl = Math.hypot(nx, nd) || 1; out.push({ x: lerp(a[0], b[0], u), d: lerp(a[1], b[1], u), nx: nx / nl, nd: nd / nl }); }
    return out; })();
  const NSEG = BASE.length;
  const at = (i, o, h) => { const p = BASE[((i % NSEG) + NSEG) % NSEG]; return [p.x + o * p.nx, p.d + o * p.nd, h]; };
  const ROWS = 25, rowO = k => .5 + .9 * k, rowH = k => .7 + .45 * rowO(k), TOPO = 23, TOPH = .7 + .45 * 23;
  // Italy's end = the south end (d < 45) + the west side toward it; France = the north end + the east side
  const ITSEG = p => p.d < 45 || (p.x < 0 && p.d < 80);
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], it = ITSEG(p), fans = [];
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push((it ? hash(id * 3.1) < .88 : hash(id * 3.1) < .12) ? 1 : 0); FP.push(hash(id * 13.7) * TAU); FF.push(hash(id * 5.3) < .06 ? 1 : 0);
        FS.push(Math.min(3, (p.x < -8 ? 2 : 0) + (hash(i * 7.7) < .3 ? 1 : 0))); fans.push(id); } }
    SEGS.push({ i, fans, z: 0 }); }

  function fanPhase(T) {
    const τ = hookτ(T);
    if (τ < FREEZE) return 'tense'; if (τ < HIT) return 'hush'; if (τ < SB[3]) return 'ah'; if (τ < SB[5]) return 'red'; return 'erupt';
  }
  const miniTri = (c, cols, x, y, w, h) => V3(c, cols, x, y, w, h);
  function fan(c, T, id, ph, vis) {
    const it = FT[id], fp = FP[id];
    let bob = 0, arms = 0, dim = 0, mouthO = 0;
    if (ph === 'tense') { bob = .3 * Math.max(0, sin(T * 9.9 + fp)) * (it ? 1 : .5); arms = fp < 1.6 ? 3 : 0; }
    else if (ph === 'hush') { bob = .02 * sin(T * 30 + fp); dim = .32; arms = fp < 2.2 ? 2 : 0; }
    else if (ph === 'ah') { bob = .15; arms = 1; mouthO = 1; }
    else if (ph === 'red') { if (it) { bob = .3 * Math.max(0, sin(T * 12 + fp)); arms = 3; mouthO = 1; } else { bob = 0; arms = 1; dim = .28; } }
    else { if (it) { bob = .4 + 1.1 * Math.max(0, sin((T - LIFT) * 15 + fp)); arms = 3; mouthO = 1; } else { bob = 0; arms = 2; dim = .3; } }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)];
    if (r < 1.8) { c.fillStyle = it ? (fp < 2.1 ? P.iG : fp < 4.2 ? P.iA : P.iR) : (fp < 2.1 ? P.fB : fp < 4.2 ? P.wht : P.fR); c.fillRect(x - r * 1.15, y - r, r * 2.3, r * 2.7); return; }
    c.fillStyle = it ? P.iA : P.fN; c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    if (r < 5) { c.fillStyle = it ? P.iG : P.fB; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = it ? P.iR : P.fR; c.fillRect(x + r * .33, y - r, r * .67, r * 2); c.fillStyle = P.wht; c.fillRect(x - r * .33, y - r * .8, r * .66, r * 1.6); return; }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    miniTri(c, it ? [P.iG, P.wht, P.iR] : [P.fB, P.wht, P.fR], x - r, y - r, 2 * r, 2 * r);
    if (dim > 0) { c.fillStyle = `rgba(30,15,60,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .02 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .02 * r, .2 * r, 0, TAU); c.fill();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(.8, .04 * r); c.stroke();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .04 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .04 * r, .08 * r, 0, TAU); c.fill();
    if (mouthO) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .45 * r, .14 * r, .2 * r, 0, 0, TAU); c.fill(); }
    if (arms) { c.strokeStyle = it ? '#E8E8E8' : '#F2F2F2'; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);   // hands on the head
        else if (arms === 2) c.lineTo(x + sg * r * .25, y + r * .02);                                       // hands at the mouth
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));                           // arms up
        c.stroke(); } }
    if (FF[id] && (ph === 'tense' || (ph === 'erupt' && it) || (ph === 'red' && it))) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.6, fw = r * 2.4, fh = r * 1.6;
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); miniTri(c, it ? ITC : FRC, 0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  const LAMPS = []; for (let i = 0; i < NSEG; i += 6) LAMPS.push(i);
  function stands(c, T) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [];
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), sh = BASE[i].x < -8 ? 2 : 0, P = PAL[sh + 1][hq], P0 = PAL[sh][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 21.2), at(i, TOPO, 21.2)], P.wall);
      if (fillPoly(c, [at(i, 8, 20.6), at(i + 1, 8, 20.6), at(i + 1, TOPO + .5, 21.3), at(i, TOPO + .5, 21.3)], P.under)) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.2; c.stroke(); }
      if (fillPoly(c, [at(i, 8, 20.4), at(i + 1, 8, 20.4), at(i + 1, 8, 23.3), at(i, 8, 23.3)], P0.fascia)) { c.strokeStyle = 'rgba(60,40,70,.4)'; c.lineWidth = 1; c.stroke(); } }
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), sh = BASE[i].x < -8 ? 2 : 0, P = PAL[sh][hq];
      const q = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], P.conc);
      if (!q) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      for (const id of sg.fans) fan(c, T, id, ph, vis); }
    const nF = ph === 'erupt' || ph === 'red' ? 20 : ph === 'hush' ? 1 : 5;   // camera flashes in the crowd
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.9)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }
  function lamps(c) {   // the floodlights are already on: bright panels, a softer glare than at night
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const i of LAMPS) { const [x0, d0] = at(i, 7.6, 0), [x1, d1] = at(i + 1, 7.6, 0);
      const pts = [[x0, d0, 22.2], [x1, d1, 22.2], [x1, d1, 23.6], [x0, d0, 23.6]];
      const [cx, cy, s, Z] = P3((x0 + x1) / 2, (d0 + d1) / 2, 22.9); if (Z < 2) continue;
      if (cx < -400 || cx > 1480 || cy < -400 || cy > 2320) continue;
      c.beginPath(); if (addPoly(c, pts)) { c.fillStyle = 'rgba(255,250,235,.95)'; c.fill(); }
      const R = Math.min(380, Math.max(30, 6 * s)), g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(255,245,225,.5)'); g.addColorStop(.3, 'rgba(255,220,180,.14)'); g.addColorStop(1, 'rgba(255,200,160,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
    c.restore();
  }

  // ---------- the giant screen over the north stand: «ITA 1 : 1 FRA · 110'» → «ITA 5 : 3 FRA (pen.)» → back ----------
  const scoreAt = T => (T >= SB[5] && T < WH0) ? (T < FLIP ? [5, 3, '(pen.)', -99] : [1, 1, "110'", FLIP]) : [1, 1, "110'", -99];
  function ledText(c, txt, x, y, size, col, glow, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle';
    c.save(); c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(txt, x, y); c.restore();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(txt, x, y - size * .02);
  }
  function digit(c, T, x, y, size, val, prevVal, tFlip, col) {
    const u = tFlip < -50 ? 1 : seg(T, tFlip, tFlip + .1);
    c.save(); c.beginPath(); { const y0 = Math.max(4, y - size * .62), y1 = Math.min(246, y + size * .62); c.rect(x - size * .45, y0, size * .9, y1 - y0); } c.clip();
    if (u > 0 && u < 1) { ledText(c, String(prevVal), x, y - size * 1.2 * u, size, col, 18); ledText(c, String(val), x, y + size * 1.2 * (1 - u), size, col, 18); }
    else ledText(c, String(u >= 1 ? val : prevVal), x, y, size, col, 18 + (tFlip > 0 ? 40 * pulse(T - tFlip - .1, .02, .3) : 0));
    c.restore();
  }
  function boardFace(c, T) {
    const x = 0, y = 0, w = 640, h = 250, cx = w / 2;
    c.fillStyle = '#1A1D26'; c.beginPath(); c.roundRect(x - 18, y - 18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#06070A'; c.lineWidth = 6; c.stroke();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#05070D'); g.addColorStop(1, '#0B0F18'); c.fillStyle = g; c.fillRect(x, y, w, h);
    const s = scoreAt(T), ty = y + 60;
    V3(c, ITC, x + 30, ty - 24, 66, 46); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(x + 30, ty - 24, 66, 46);
    V3(c, FRC, x + w - 96, ty - 24, 66, 46); c.strokeRect(x + w - 96, ty - 24, 66, 46);
    ledText(c, 'ITA', x + 106, ty, 48, '#FFE45C', 14, 'left'); ledText(c, 'FRA', x + w - 106, ty, 48, '#FFE45C', 14, 'right');
    const sy = y + 166, SZ = 172;
    digit(c, T, cx - 122, sy, SZ, s[0], 5, s[3], '#FFFFFF'); digit(c, T, cx + 122, sy, SZ, s[1], 3, s[3], '#FFFFFF');
    c.fillStyle = 'rgba(255,255,255,.9)'; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
    const pen = s[2] === '(pen.)', fs = pen ? 36 : 46; c.font = `900 ${fs}px "Arial Black"`; const tw = c.measureText(s[2]).width + 30;
    c.fillStyle = pen ? '#3A1420' : '#1B2A1E'; c.beginPath(); c.roundRect(cx - tw / 2, ty - 31, tw, 62, 10); c.fill();
    ledText(c, s[2], cx, ty, fs, pen ? '#FF9A6A' : '#5CFF7A', 12);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = y; yy < y + h; yy += 6) c.fillRect(x, yy, w, 2); for (let xx = x; xx < x + w; xx += 6) c.fillRect(xx, y, 2, h);
    c.restore();
  }
  const TEX = document.createElement('canvas'); TEX.width = 1360; TEX.height = 580; const TXC = TEX.getContext('2d'); let texT = null;
  function boardTex(T) { const key = scoreAt(T).join() + (abs(T - FLIP) < .5 ? T : ''); if (texT === key) return; texT = key; TXC.setTransform(1, 0, 0, 1, 0, 0); TXC.clearRect(0, 0, 1360, 580); TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC, T); }
  const FARB = { d: 125.5, s: -1, x: -6, w: 15, hc: 29.5 };
  const bW = (bd, u, v) => { const k = bd.w / 640; return [bd.x - bd.s * (u - 320) * k, bd.d, bd.hc + (125 - v) * k]; };
  function boardDraw(c, T, bd) {
    if ((CAM.e[1] - bd.d) * bd.s < .5) return;
    { const k = bd.w / 30, mw = .5 * k, top = bd.hc - 5.5 * k, dd = bd.d - .25 * bd.s;
      for (const px of [-8 * k, 8 * k]) { const X = bd.x + px; fillPoly(c, [[X - mw, dd, 5.0], [X + mw, dd, 5.0], [X + mw, dd, top], [X - mw, dd, top]], '#3A3446'); } }
    boardTex(T);
    const NX = 12, NY = 5;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const u0 = -20 + 680 * i / NX, u1 = -20 + 680 * (i + 1) / NX, v0 = -20 + 290 * j / NY, v1 = -20 + 290 * (j + 1) / NY;
      const C = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toCam(...bW(bd, u, v)));
      if (C.some(p => p[2] < NEAR)) continue;
      const S = C.map(scr), mx = (S[0][0] + S[1][0] + S[2][0] + S[3][0]) / 4, my = (S[0][1] + S[1][1] + S[2][1] + S[3][1]) / 4;
      if (Math.max(...S.map(p => p[0])) < -50 || Math.min(...S.map(p => p[0])) > 1130 || Math.max(...S.map(p => p[1])) < -50 || Math.min(...S.map(p => p[1])) > 1970) continue;
      c.save(); c.beginPath(); S.forEach(([x, y], n) => { const dx = x - mx, dy = y - my, L = Math.hypot(dx, dy) || 1; const X = x + dx / L * .9, Y = y + dy / L * .9; n ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.clip();
      const sw = (u1 - u0) * 2, sh = (v1 - v0) * 2, sx0 = (u0 + 20) * 2, sy0 = (v0 + 20) * 2;
      const a = (S[1][0] - S[0][0]) / sw, b = (S[1][1] - S[0][1]) / sw, cc = (S[3][0] - S[0][0]) / sh, d = (S[3][1] - S[0][1]) / sh;
      c.transform(a, b, cc, d, S[0][0] - a * sx0 - cc * sy0, S[0][1] - b * sx0 - d * sy0);
      c.drawImage(TEX, Math.max(0, sx0 - 3), Math.max(0, sy0 - 3), Math.min(sw + 6, 1360 - Math.max(0, sx0 - 3)), Math.min(sh + 6, 580 - Math.max(0, sy0 - 3)), Math.max(0, sx0 - 3), Math.max(0, sy0 - 3), Math.min(sw + 6, 1360 - Math.max(0, sx0 - 3)), Math.min(sh + 6, 580 - Math.max(0, sy0 - 3)));
      c.restore(); }
    const L4 = [[0, 0], [640, 0], [640, 250], [0, 250]].map(([u, v]) => toCam(...bW(bd, u, v)));
    if (L4.every(p => p[2] > NEAR)) { const S = L4.map(scr); bx(c, 'board', Math.min(...S.map(p => p[0])), Math.min(...S.map(p => p[1])), Math.max(...S.map(p => p[0])), Math.max(...S.map(p => p[1]))); }
  }

  // ---------- the pitch at sunset + the BLUE running track; the west stand's long shadow over the grass ----------
  const GX = 37, GD0 = -3, GD1 = 107.5;
  function pitch(c, T) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#2F5DB4');   // the blue track
    c.beginPath(); for (const o of [1.4, 2.6, 3.8]) { const ring = BASE.map(p => [p.x - p.nx * o, p.d - p.nd * o, .01]); for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * .05, nd = (b[0] - a[0]) / L * .05; addPoly(c, [[a[0] + nx, a[1] + nd, .01], [b[0] + nx, b[1] + nd, .01], [b[0] - nx, b[1] - nd, .01], [a[0] - nx, a[1] - nd, .01]]); } }
    c.fillStyle = 'rgba(235,240,255,.55)'; c.fill();
    fillPoly(c, [[-GX, GD0, 0], [GX, GD0, 0], [GX, GD1, 0], [-GX, GD1, 0]], '#4E9A3A');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#5AA842');
    c.beginPath(); const W2 = 34, w = .13;
    const LQ = (x0, d0, x1, d1) => { const L = Math.hypot(x1 - x0, d1 - d0) || 1, nx = -(d1 - d0) / L * w / 2, nd = (x1 - x0) / L * w / 2; addPoly(c, [[x0 + nx, d0 + nd, .02], [x1 + nx, d1 + nd, .02], [x1 - nx, d1 - nd, .02], [x0 - nx, d0 - nd, .02]]); };
    const PL = pts => { for (let i = 1; i < pts.length; i++) LQ(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); };
    const arc = (cx, cd, R, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + R * cos(a), cd + R * sin(a)]); } PL(p); };
    PL([[-W2, 0], [W2, 0]]); PL([[-W2, 105], [W2, 105]]); PL([[-W2, 0], [-W2, 105]]); PL([[W2, 0], [W2, 105]]); PL([[-W2, 52.5], [W2, 52.5]]);
    PL([[-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]]); PL([[-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]]);
    PL([[-20.16, 105], [-20.16, 88.5], [20.16, 88.5], [20.16, 105]]); PL([[-9.16, 105], [-9.16, 99.5], [9.16, 99.5], [9.16, 105]]);
    arc(0, 52.5, 9.15, 0, TAU, 48); arc(0, 94, 9.15, PI + .6446, TAU - .6446, 16);
    c.fillStyle = 'rgba(255,255,255,.88)'; c.fill();
    // the west stand's shadow: a long band over the west side of the pitch and the track (soft edge)
    for (const [o, a] of [[0, .16], [1.2, .1], [2.4, .07]]) { const ex = d => -31 + .06 * (d - 52) + o; fillPoly(c, [[-48, -15, .015], [ex(-15), -15, .015], [ex(130), 130, .015], [-48, 130, .015]], `rgba(40,30,90,${a})`); }
    // a warm sun glaze on the lit grass
    c.save(); c.globalCompositeOperation = 'soft-light'; fillPoly(c, [[-28, -3, .02], [GX, -3, .02], [GX, GD1, .02], [-28, GD1, .02]], 'rgba(255,170,90,.35)'); c.restore();
    // the tunnel mouth in the north-west corner of the bowl
    fillPoly(c, [[-31.0, 115.3, 0], [-28.2, 115.3, 0], [-28.2, 115.3, 2.6], [-31.0, 115.3, 2.6]], '#2A2236');
    fillPoly(c, [[-30.6, 115.28, 0], [-28.6, 115.28, 0], [-28.6, 115.28, 2.3], [-30.6, 115.28, 2.3]], '#140E1C');
    fillPoly(c, [[-31.3, 115.25, 2.6], [-27.9, 115.25, 2.6], [-27.9, 115.25, 3.0], [-31.3, 115.25, 3.0]], '#D8D0C8');
  }

  // ---------- goals (no nets bulging here: the ball is not in play) ----------
  function tube(c, a, b, rad) {
    const A = toCam(...a), Bq = toCam(...b); let p = A, q = Bq;
    if (p[2] < NEAR && q[2] < NEAR) return;
    if (p[2] < NEAR) { const t = (NEAR - p[2]) / (q[2] - p[2]); p = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]; }
    if (q[2] < NEAR) { const t = (NEAR - q[2]) / (p[2] - q[2]); q = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, NEAR]; }
    const [x0, y0] = scr(p), [x1, y1] = scr(q), w0 = rad * CAM.F / p[2], w1 = rad * CAM.F / q[2], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (const [col, add] of [[INK, 3], ['#F7F7F4', 0]]) { c.fillStyle = col; c.beginPath();
      c.moveTo(x0 + nx * (w0 + add), y0 + ny * (w0 + add)); c.lineTo(x1 + nx * (w1 + add), y1 + ny * (w1 + add)); c.lineTo(x1 - nx * (w1 + add), y1 - ny * (w1 + add)); c.lineTo(x0 - nx * (w0 + add), y0 - ny * (w0 + add)); c.closePath(); c.fill(); }
  }
  function goalItems(c, items, d0, dir) {
    const GW = 3.66, GH = 2.44, ND = 2.0;
    items.push({ z: toCam(0, d0 + dir * ND / 2, 1.2)[2] + .5, f: () => { c.save(); c.strokeStyle = 'rgba(250,250,255,.45)'; c.lineWidth = 1.2; c.beginPath();
      for (let i = 0; i <= 16; i++) { const x = lerp(-GW, GW, i / 16); addPoly(c, [[x, d0, GH], [x, d0 + dir * ND, 0], [x + .02, d0 + dir * ND, 0], [x + .02, d0, GH]]); }
      c.stroke(); c.restore(); } });
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.2)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH], .07) });
    items.push({ z: toCam(0, d0, GH)[2] - .2, f: () => tube(c, [-GW, d0, GH], [GW, d0, GH], .07) });
  }

  // ---------- the golden cup (a generic loving cup, NOT the World Cup trophy) and its pedestal ----------
  const CUPP = [-25.7, 111.4], PEDH = 1.05, CUPH = 1.35;
  function cupDraw(c, x, y, H, T, glow = 1) {   // y = the foot; H = height in px
    const k = H / 100;
    const gold = (x0, x1) => { const g = c.createLinearGradient(x + x0 * k, 0, x + x1 * k, 0); g.addColorStop(0, '#8A5A10'); g.addColorStop(.25, '#FFE68A'); g.addColorStop(.45, '#F2B632'); g.addColorStop(.8, '#B67A16'); g.addColorStop(1, '#6E4508'); return g; };
    if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const R = H * .9, gg = c.createRadialGradient(x, y - 60 * k, 0, x, y - 60 * k, R); gg.addColorStop(0, `rgba(255,210,110,${.35 * glow})`); gg.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = gg; c.fillRect(x - R, y - 60 * k - R, 2 * R, 2 * R); c.restore(); }
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.6 * k);
    // foot: two steps with a dark band
    c.fillStyle = gold(-26, 26); c.beginPath(); c.roundRect(x - 26 * k, y - 12 * k, 52 * k, 12 * k, 3 * k); c.fill(); c.stroke();
    c.fillStyle = '#2B6E4E'; c.beginPath(); c.roundRect(x - 20 * k, y - 22 * k, 40 * k, 10 * k, 2 * k); c.fill(); c.stroke();
    // stem with a knot
    c.fillStyle = gold(-8, 8); c.beginPath(); c.moveTo(x - 7 * k, y - 22 * k); c.lineTo(x - 5 * k, y - 40 * k); c.lineTo(x + 5 * k, y - 40 * k); c.lineTo(x + 7 * k, y - 22 * k); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = gold(-12, 12); c.beginPath(); c.ellipse(x, y - 42 * k, 12 * k, 6 * k, 0, 0, TAU); c.fill(); c.stroke();
    // handles
    c.lineWidth = Math.max(2, 6 * k); for (const s of [-1, 1]) { c.strokeStyle = INK; c.beginPath(); c.moveTo(x + s * 26 * k, y - 84 * k); c.bezierCurveTo(x + s * 50 * k, y - 92 * k, x + s * 50 * k, y - 58 * k, x + s * 20 * k, y - 56 * k); c.lineWidth = Math.max(3, 9 * k); c.stroke(); c.strokeStyle = '#E8A92A'; c.lineWidth = Math.max(1.5, 5 * k); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.6 * k);
    // bowl
    c.fillStyle = gold(-34, 34); c.beginPath(); c.moveTo(x - 34 * k, y - 96 * k); c.quadraticCurveTo(x - 32 * k, y - 52 * k, x - 6 * k, y - 46 * k); c.lineTo(x + 6 * k, y - 46 * k); c.quadraticCurveTo(x + 32 * k, y - 52 * k, x + 34 * k, y - 96 * k); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7A4C0C'; c.beginPath(); c.ellipse(x, y - 96 * k, 34 * k, 6 * k, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,240,.7)'; c.beginPath(); c.ellipse(x - 16 * k, y - 76 * k, 4 * k, 14 * k, .15, 0, TAU); c.fill();
    // glints
    for (let i = 0; i < 3; i++) { const ph = (T * 1.6 + i * .37) % 1, a = sin(PI * ph); if (a < .05) continue; const gx = x + [-20, 14, 26][i] * k, gy = y - [80, 60, 92][i] * k; glint(c, gx, gy, (10 + 8 * i) * k * a, T * 2 + i); }
  }
  function glint(c, x, y, R, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot * .3); c.fillStyle = '#FFFBE6'; c.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? R * .16 : R, a = i / 8 * TAU; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
  function pedestalItem(c, items, T, withCup) {
    const [X, D] = CUPP, w = .55;
    items.push({ z: toCam(X, D, .6)[2], f: () => {
      const faces = [[[X - w, D - w, 0], [X + w, D - w, 0], [X + w, D - w, PEDH], [X - w, D - w, PEDH]], [[X - w, D - w, 0], [X - w, D + w, 0], [X - w, D + w, PEDH], [X - w, D - w, PEDH]], [[X + w, D - w, 0], [X + w, D + w, 0], [X + w, D + w, PEDH], [X + w, D - w, PEDH]]];
      faces.forEach((f, i) => { if (fillPoly(c, f, ['#1E2238', '#151829', '#262B46'][i])) { c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } });
      if (fillPoly(c, [[X - w - .05, D - w - .05, PEDH], [X + w + .05, D - w - .05, PEDH], [X + w + .05, D + w + .05, PEDH], [X - w - .05, D + w + .05, PEDH]], '#E8B640')) { c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
      fillPoly(c, [[X - w, D - w - .01, PEDH - .2], [X + w, D - w - .01, PEDH - .2], [X + w, D - w - .01, PEDH - .12], [X - w, D - w - .01, PEDH - .12]], '#C8962E');
      if (withCup) { const [x, y, s] = P3(X, D, PEDH), H = CUPH * s; cupDraw(c, x, y, H, T); ob(c, 'cup', x, y - H * .55, H * .36); } } });
  }

  // ---------- characters ----------
  const GL = FUF.glove;
  const STAND = [[-.36, 1.2], [.36, 1.2]];
  function boot(c, x, y, a, r, s, col = '#16141C') { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(.05 * r * s, 0, .16 * r, .085 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .02 * r; c.stroke(); c.restore(); }
  const legsL = (feet, sock, shorts, bootCol) => (c, r) => {
    c.fillStyle = shorts; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.55 * r, .7 * r); c.lineTo(.55 * r, .7 * r); c.lineTo(.5 * r, 1.08 * r); c.lineTo(.06 * r, 1.08 * r); c.lineTo(0, .98 * r); c.lineTo(-.06 * r, 1.08 * r); c.lineTo(-.5 * r, 1.08 * r); c.closePath(); c.fill(); c.stroke();
    for (const [i, [fx, fy]] of feet.entries()) { const hx = (i ? .28 : -.28) * r, hy = .95 * r, x = fx * r, y = fy * r;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - .06 * r); c.stroke();
      c.strokeStyle = sock; c.lineWidth = .12 * r; c.stroke();
      boot(c, x, y, Math.atan2(y - hy, x - hx) - PI / 2, r, i ? 1 : -1, bootCol); }
  };
  function person(c, o) {
    const r = o.r, lift = (o.air || 0) + (o.lie ? 0 : .2 * r);
    const b = Object.assign({}, o, { air: lift, shadow: 0, rim: 'rgba(255,150,80,.42)' });
    b.under = [...(o.underPre || []), legsL(o.feet || STAND, o.sock, o.shorts, o.bootCol), ...(o.under || [])];
    // seen from the back the recorder skips the ball: the back's core counts. While the «10» is judged (S2) it goes under the ball, else over it
    const core = () => { if (o.noFace) { const p = toScr(o, 0, 0); ob(c, o.id, p[0], p[1], .6 * o.r); } };
    if (o.numRec) core(); FUF.ball(c, b); if (!o.numRec) core();   // seen from the back: the recorder skips faceless balls, the body still counts
  }
  function place(o, R) {
    const lift = o.lie ? 0 : .2 * R, air = o.airM || 0, hC = R + lift + air;
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, 0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r + lift * s + air * s, r, air: air * s, Z, gx, gy, R });
    if (o.face != null) { const a = o.face * D2R, [fx, , , fZ] = P3(o.X + sin(a), o.D + cos(a), hC);
      if (fZ - Z > .55) o.noFace = true; else o.faceX = cl((fx - cx) / s * .65, -.6, .6); }
  }
  // screen point of a local ball point (u, v in r units, v down from the centre)
  const toScr = (o, u, v) => { const ro = o.rot || 0, sx = o.sx || 1, sy = o.sy || 1, lx = u * o.r * sx, ly = (v * o.r - o.r) * sy + (1 - sy) * 0;
    return [o.x + cos(ro) * lx - sin(ro) * ly, o.y - o.air + sin(ro) * lx + cos(ro) * ly]; };
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  // the captain's armband on France's left arm (yellow, a «C»)
  const armband = (hx, hy) => (c, r) => { const sx = -.82 * r, sy = .22 * r, px = lerp(sx, hx * r, .32), py = lerp(sy, hy * r, .32), an = Math.atan2(hy * r - sy, hx * r - sx);
    c.save(); c.translate(px, py); c.rotate(an); c.fillStyle = '#F4C430'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.roundRect(-.08 * r, -.13 * r, .16 * r, .26 * r, .03 * r); c.fill(); c.stroke();
    c.rotate(-an); c.fillStyle = INK; c.font = `900 ${.13 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('C', 0, .005 * r); c.restore(); };
  const band = (col, dark, collar, y0 = .7) => (c, r, b) => { if (b && b.noFace) return; c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .1) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = col; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = dark; c.fillRect(-r, .92 * r, 2 * r, .1 * r); c.restore();
    c.strokeStyle = collar[0]; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.7 * r, y0 * r); c.quadraticCurveTo(0, (y0 - .1) * r, .7 * r, y0 * r); c.stroke();
    c.strokeStyle = collar[1]; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.68 * r, (y0 + .04) * r); c.quadraticCurveTo(0, (y0 - .06) * r, .68 * r, (y0 + .04) * r); c.stroke(); };
  const back = (col, num, numCol, numEdge, collar, id) => (c, r, b) => { if (!b || !b.noFace) return; const y0 = .28;
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .12) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = col; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-r, .9 * r, 2 * r, .12 * r); c.restore();
    c.strokeStyle = collar; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.95 * r, y0 * r); c.quadraticCurveTo(0, (y0 - .12) * r, .95 * r, y0 * r); c.stroke();
    c.font = `900 ${.7 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = numEdge; c.lineWidth = .09 * r; c.strokeText(num, 0, .62 * r); c.fillStyle = numCol; c.fillText(num, 0, .62 * r);
    if (b.numRec) ob(c, id, 0, .62 * r, .38 * r); };
  const frontNum = (num, col, edge, id) => (c, r, b) => { if (!b || b.noFace) return; const x = (b.faceX || 0) * r * .7;
    c.font = `900 ${.24 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = .045 * r; c.strokeText(num, x, .86 * r); c.fillStyle = col; c.fillText(num, x, .86 * r);
    ob(c, id, x, .86 * r, .14 * r); };
  const frBand = band('#1C2A66', 'rgba(0,0,0,.2)', ['#FFFFFF', '#ED2939']), frBack = back('#1C2A66', '10', '#FFFFFF', '#ED2939', '#FFFFFF', 'num10');
  const itBand = band('#3D8FE8', 'rgba(0,0,40,.15)', ['#FFFFFF', '#1A4FA0']), itBack = back('#3D8FE8', '23', '#FFFFFF', '#1A3F80', '#FFFFFF', 'num23'), itNum = frontNum('23', '#FFFFFF', '#1A3F80', 'num23');
  const refBand = band('#17171C', 'rgba(255,255,255,.08)', ['#FFFFFF', '#17171C']);
  const SLEEVE = { FR: '#1C2A66', IT: '#3D8FE8', REF: '#17171C' };
  const fearTint = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.2 * r); g.addColorStop(0, `rgba(70,60,110,${.8 * k})`); g.addColorStop(1, 'rgba(70,60,110,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.6 * r); };
  const angerTint = k => (c, r) => { if (k <= 0) return; const g = c.createRadialGradient(0, -.2 * r, .2 * r, 0, 0, r); g.addColorStop(0, `rgba(220,30,30,${.0})`); g.addColorStop(1, `rgba(200,20,30,${.45 * k})`); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const steam = (k, t) => (c, r) => { if (k <= 0) return; c.save(); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 1.8 + i * .5 + (s > 0 ? .25 : 0)) % 1; c.globalAlpha = k * sin(PI * u) * .8; c.fillStyle = '#F4F0F0';
    c.beginPath(); c.arc(s * (.75 + .2 * u) * r, (-.85 - .35 * u) * r, (.08 + .08 * u) * r, 0, TAU); c.fill(); } c.restore(); };
  const sweat = (k, t) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; const u = (t * 1.3) % 1, x = .62 * r, y = -.55 * r + .5 * r * u; c.save(); c.globalAlpha = k * (1 - u * .5); c.fillStyle = '#9FDcff'; c.strokeStyle = INK; c.lineWidth = .02 * r;
    c.beginPath(); c.moveTo(x, y - .1 * r); c.quadraticCurveTo(x + .07 * r, y + .02 * r, x, y + .06 * r); c.quadraticCurveTo(x - .07 * r, y + .02 * r, x, y - .1 * r); c.fill(); c.stroke(); c.restore(); };
  const talkLines = (k, t, side = 1) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; c.save(); c.strokeStyle = `rgba(20,16,24,${.8 * k})`; c.lineWidth = .035 * r; c.lineCap = 'round';
    const x0 = ((b.faceX || 0) * .7 + side * .42) * r, y0 = .4 * r, ph = (t * 7) % 1;
    for (let i = 0; i < 3; i++) { const a = (-.5 + i * .5) * .6, L = (.12 + .06 * sin(t * 20 + i)) * r; c.beginPath(); c.moveTo(x0 + side * cos(a) * .05 * r, y0 + sin(a) * .2 * r); c.lineTo(x0 + side * cos(a) * (.05 * r + L), y0 + sin(a) * (.2 * r + L * .8)); c.stroke(); }
    c.restore(); };
  const headset = (c, r) => { c.save(); c.strokeStyle = INK; c.lineWidth = .085 * r; c.beginPath(); c.arc(0, 0, r * 1.02, -PI * .97, -PI * .03); c.stroke(); c.strokeStyle = '#3A3A44'; c.lineWidth = .045 * r; c.stroke();
    c.fillStyle = '#22222A'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.ellipse(.98 * r, -.12 * r, .1 * r, .17 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#2A2A32'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(.95 * r, 0); c.quadraticCurveTo(.85 * r, .32 * r, .55 * r, .36 * r); c.stroke(); c.fillStyle = '#2A2A32'; c.beginPath(); c.arc(.53 * r, .36 * r, .04 * r, 0, TAU); c.fill(); c.restore(); };
  const whistle = (c, r, b) => { if (b && b.noFace) return; c.save(); c.strokeStyle = '#E8E8EE'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.42 * r, .62 * r); c.lineTo(.12 * r, .9 * r); c.lineTo(.4 * r, .62 * r); c.stroke();
    c.fillStyle = '#C9CDD6'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.roundRect(.04 * r, .86 * r, .2 * r, .1 * r, .04 * r); c.fill(); c.stroke(); c.restore(); };

  // ---------- positions (metres) ----------
  const RFR = 1.6, RIT = 1.5, RREF = 1.35;
  // 14.12 owner fix: everything close to the camera and close together. France walks only 2 m away (2–3 steps between them), the charge and the
  // fall run along the same line (NV), the referee comes in at France's side, the cup stands at the tunnel mouth.
  const IT0 = [-7.8, 90.0], FR0 = [-4.4, 90.0], FRF = [-2.67, 91.0];
  const NV = (() => { const dx = FRF[0] - IT0[0], dd = FRF[1] - IT0[1], L = Math.hypot(dx, dd); return [dx / L, dd / L]; })();
  const FRHIT = [IT0[0] + 3.0 * NV[0], IT0[1] + 3.0 * NV[1]], ITLIE = [IT0[0] - 3.1 * NV[0], IT0[1] - 3.1 * NV[1]], FRCARD = [FRHIT[0] - .35 * NV[0], FRHIT[1] - .35 * NV[1]];
  const REF0 = [2.94, 86.27], REF1 = [-2.01, 90.2];
  const PATH5 = [[-25.6, 107.4], [-26.1, 108.5]];
  const IT6 = [-5.1, 88.6];   // S6 on the hook camera (Italy right of the board column): the camera rhymes with frame 0 and the loop is one push-pull
  const walkFeet = (t, f = 7, a = .26) => [[-.36 + a * sin(t * f), 1.2 - .1 * Math.max(0, sin(t * f))], [.36 - a * sin(t * f), 1.2 - .1 * Math.max(0, -sin(t * f))]];
  const WIDE = [[-.7, 1.16], [.7, 1.16]];

  // the shirt yank: Italy tugs on every beat (a sharp pull, a slower give), from frame 0; τ keeps it seamless across the loop
  // hook v2 (owner 14.12): France tears away to the right; between beats she gains 1–2 steps (surge 0→1), ON the beat the shirt snaps her back
  // (surge 1→0 in .1 s, the jolt peaks on the beat). Italy digs in on her heels, leaning back. YO = the snap starts this far before the beat.
  // hook v3 (owner 14.12): a bigger swing (≈ half a ball), and a RUBBER-BAND snap: 1 → overshoot back (−.2) → rebound (+.15) → surge again
  const YO = .045, SNAP = .22, SURGE_M = .95;
  const hookU = τ => ((((τ + YO) % BEAT) + BEAT) % BEAT) / BEAT;
  const surge = τ => { const s = hookU(τ) * BEAT;
    if (s < .09) return lerp(1, -.2, ease.o(s / .09));                        // the yank: snapped back past rest
    if (s < .22) return lerp(-.2, .15, ease.io((s - .09) / .13)) + .05 * sin(PI * (s - .09) / .13);   // bounces off like on elastic
    const v = (s - .22) / (BEAT - .22); return lerp(.15, 1, ease.io(v)) + .05 * sin(PI * v * 2) ** 2; };   // two quick steps forward
  const jolt = τ => pulse(hookU(τ) * BEAT, .045, .12);   // 0 → 1 at the beat → decays: the yank
  const yank = τ => Math.max(surge(τ), jolt(τ));          // the shirt's tension: taut while she pulls away, taut on the snap
  function stFR(T) {
    const τ = hookτ(T), t = τ < SB[1] ? τ : T, a = act(τ), [bsx, bsy] = breath(t, 0);
    const o = { id: 'FR', t, flagDraw: frFlag, mid: [frBand, frBack], sock: '#ED2939', shorts: '#F4F4F2', bootCol: '#141414', lid: blink(t, 1), brow: 'flat', squint: .35 };
    let X = FR0[0], D = FR0[1], air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 110; const over = [], under = [], props = [], inside = [];
    const arm = (hx, hy, an, kind = 'fist') => { over.push(hand(-1, hx, hy, an, kind, { sleeve: SLEEVE.FR }), armband(hx, hy)); };
    if (τ < SB[1]) {   // S1 (hook v2): tears away to the right, leaning forward, feet spinning; on every beat the shirt snaps her back
      const p = surge(τ), j = jolt(τ);
      face = 95; X = FR0[0] + SURGE_M * p;   // rest = FR0 (scene 2 starts there); the gap opens to ~1.3 m at full surge
      rot = .3 * cl(p, 0, 1) - .22 * j + .04 * sin(t * 18);   // leans into the run, flung upright on the yank
      feet = walkFeet(t, 19, .46); air = 3 * abs(sin(t * 19)) * (1 - j);
      sx *= 1 + .05 * cl(p, 0, 1) - .12 * j; sy *= 1 - .05 * cl(p, 0, 1) + .12 * j;   // rubber: squashed on the snap, stretched on the run
      Object.assign(o, j > .35 ? { mouth: 'pressP', brow: 'angry', browK: 1.25, squint: .65, look: [-.6, -.1] }   // the yank: a furious glance back
        : { mouth: 'tightT', mouthK: 1.1, brow: 'angry', browK: .9, squint: .4, look: [.9, .05] });                // the effort: eyes on the way out
      const ph = t * 19;   // arms pump like a sprinter, the front hand claws forward
      arm(-.75 + .12 * sin(ph), -.6 + .12 * cos(ph), -1.5 + .3 * sin(ph));   // the back arm swings HIGH, the shirt wedge stays clear
      over.push(hand(1, 1.2 + .08 * sin(ph + PI), .15 - .12 * cos(ph) + .25 * j, .7, 'open', { sleeve: SLEEVE.FR }));
      inside.push(angerTint(.3 + .4 * j)); props.push(sweat(.8, t));
    } else if (τ < SB[2]) {   // S2: swats Italy's hand off, walks 2 m away (back: «10»), stands, stops dead on the pause
      o.numRec = true;
      const sw = seg(τ, UNHOOK, UNHOOK + .55), swat = sw > 0 && sw < 1 ? sin(PI * sw) : 0;
      const wu = ease.io(seg(τ, WALK0, WALK1)), walking = wu > 0 && wu < 1; X = lerp(FR0[0], FRF[0], wu); D = lerp(FR0[1], FRF[1], wu);
      face = lerp(110, 60, ease.io(seg(τ, UNHOOK, WALK0)));
      const frozen = τ >= FREEZE;
      if (walking) { feet = walkFeet(t, 6.5, .3); air = 6 * abs(sin(t * 6.5)); }
      if (frozen) { feet = [[-.48, 1.18], [.34, 1.02]]; sx = 1; sy = 1; }   // stopped mid-breath
      Object.assign(o, { mouth: frozen ? 'flatP' : 'pressP', brow: frozen ? 'flat' : 'angry', browK: .6, squint: frozen ? .2 : .45, wide: frozen ? .35 : 0, lid: frozen ? 0 : blink(t, 1), look: frozen ? [-.3, 0] : [.4, 0] });
      arm(lerp(-1.0, -1.35, swat), lerp(.45, -.15, swat), -.4 - 1.2 * swat, swat > .2 ? 'open' : 'fist');
      over.push(hand(1, 1.02, .52 + (walking ? .08 * sin(t * 6.5) : 0), .3, 'fist', { sleeve: SLEEVE.FR }));
    } else if (τ < SB[3]) {   // S3: frozen (face to the camera) → turns round to Italy → charges → the headbutt (slow) → stands, empty
      X = FRF[0]; D = FRF[1];
      const tu = ease.io(seg(a, TURN0, TURN1)); face = lerp(60, 259, tu);
      if (a < TURN0) { feet = [[-.48, 1.18], [.34, 1.02]]; sx = 1; sy = 1; }
      const ch = seg(a, TURN1, HIT), chE = ease.i(ch);   // the charge is seen from the front camera (Italy screen-right): lean right
      if (a >= TURN1) { X = lerp(FRF[0], FRHIT[0], chE); D = lerp(FRF[1], FRHIT[1], chE); feet = walkFeet(a, 16, .42); air = 10 * abs(sin(a * 16)) * (1 - ch); rot = .45 * chE; sy *= 1 - .1 * ch; sx *= 1 + .06 * ch; }
      if (a >= HIT) { const k = seg(a, HIT, HIT + .45), sq = pulse(a - HIT, .01, .05); X = lerp(FRHIT[0], FRCARD[0], ease.o(k)); D = lerp(FRHIT[1], FRCARD[1], ease.o(k)); rot = -.45 * (1 - ease.io(k)); sy = 1 - .1 * (1 - k) - .08 * sq; sx = 1 + .06 * (1 - k) + .08 * sq; feet = WIDE; air = 0; }
      const fury = a >= TURN1 - .15 && a < HIT + .3;
      Object.assign(o, { mouth: a < TURN0 ? 'flatP' : a < HIT + .35 ? 'tightT' : 'flatP', mouthK: fury ? 1.25 : 1, brow: a < TURN0 ? 'flat' : a < HIT + .35 ? 'angry' : 'flat', browK: fury ? 1.3 : .8,
        squint: a < TURN0 ? .2 : fury ? .6 : .3, wide: a < TURN0 ? .35 : 0, lid: a < TURN0 ? 0 : a > HIT + .35 ? .3 : blink(t, 1), look: a < TURN0 ? [-.2, 0] : a < TURN1 ? [.6, .2] : [-.6, .2] });
      if (fury) inside.push(angerTint(seg(a, TURN0, TURN1)));
      if (a >= TURN1 && a < HIT + .2) { arm(-1.25, .1, -.9); over.push(hand(1, 1.25, .1, .9, 'fist', { sleeve: SLEEVE.FR })); }
      else { arm(-1.02, .52, -.3); over.push(hand(1, 1.02, .52, .3, 'fist', { sleeve: SLEEVE.FR })); }
    } else if (τ < SB[4]) {   // S4: turns to the referee, looks up at the red card without any emotion
      [X, D] = FRCARD; face = lerp(250, 140, ease.io(seg(T, SB[3] + .1, RUNIN1 + .3)));
      Object.assign(o, { mouth: 'flatP', brow: 'flat', squint: .32, lid: .3, look: T > HEAD1 + .2 ? [-.5, -.85] : [-.6, -.1] });
      arm(-1.02, .55, -.3); over.push(hand(1, 1.02, .55, .3, 'fist', { sleeve: SLEEVE.FR }));
    } else if (τ < SB[5]) {   // S5: walks to the tunnel past the cup (cup on the left, he passes on the right), never looks at it
      const u = seg(T, SB[4], SB[5]); X = lerp(PATH5[0][0], PATH5[1][0], u); D = lerp(PATH5[0][1], PATH5[1][1], u); face = 336;
      feet = walkFeet(t, 5.5, .24); air = 4 * abs(sin(t * 5.5)); sy *= .97;
      Object.assign(o, { mouth: 'flatP', brow: 'flat', squint: .4, lid: .55, look: [.65, .1] });   // empty: half-lowered lids, flat mouth, no blush
      arm(-.98, .6 + .05 * sin(t * 5.5), -.2); over.push(hand(1, .98, .6 - .05 * sin(t * 5.5), .2, 'open', { sleeve: SLEEVE.FR }));
    } else return null;
    o.face = face; o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  const ITGRIP = [1.1, .5];   // hook v3: a short arm, the fist close to Italy — the shirt itself spans the gap (longer than the arm)
  const chatter = (t, k = 1) => ({ mouth: (t * 2.9) % 1 < .78 ? 'ohP' : 'smirkT', mouthK: .55 + 1.0 * k * abs(sin(t * 13)) });
  function stIT(T) {
    const τ = hookτ(T), t = τ < SB[1] ? τ : T, a = act(τ), [bsx, bsy] = breath(t, 2.3);
    const o = { id: 'IT', t, flagDraw: itFlag, mid: [itBand, itNum, itBack], sock: '#3D8FE8', shorts: '#F4F4F2', bootCol: '#141414', lid: blink(t, 4), brow: 'sly', squint: .3 };
    let X = IT0[0], D = IT0[1], air = 0, sx = bsx, sy = bsy, rot = 0, feet = WIDE, face = 120, lie = false; const over = [], under = [], props = [], inside = [];
    const sl = { sleeve: SLEEVE.IT };
    if (τ < SB[1]) {   // S1: grips the shirt and yanks it on every beat (leans back hard), mouth never stops
      const p = surge(τ), j = jolt(τ);   // heels dug in, leaning far back; dragged a little forward as France gains, hauls back on the beat
      rot = -.36 + .08 * p - .12 * j; X = IT0[0] + .1 * p - .08 * j; sx *= 1 + .06 * j; sy *= 1 - .05 * j;
      feet = [[.2, 1.18], [1.0, 1.0]];   // both legs braced forward (screen-right, toward France), heels in the grass
      Object.assign(o, chatter(t), { brow: 'sly', browK: 1.1, squint: .35, look: [.7, -.1] }); props.push(talkLines(1, t, 1));
      over.push(hand(-1, -1.0, .5, -.3, 'open', sl));   // the right hand (on the shirt) is drawn by clothDraw, over the fabric
    } else if (τ < SB[2]) {   // S2: lets go, throws one more line after him (smirk, a hand gesture), then the smug wait
      const rel = seg(τ, UNHOOK + .2, UNHOOK + .6), tk = τ >= TAUNT && τ < TAUNT1;
      face = tk ? 150 : 120;
      if (tk) { Object.assign(o, chatter(t, 1.1), { brow: 'up', browK: 1.2, squint: .3, look: [.6, -.2] }); props.push(talkLines(1, t, 1)); }
      else Object.assign(o, { mouth: τ < TAUNT ? 'smugP' : 'hmP', brow: 'sly', browK: 1.2, squint: τ >= FREEZE ? .45 : .35, look: [.8, 0] });
      over.push(hand(-1, -1.0, .5, -.3, 'fist', sl));
      if (tk) { const w = sin(t * 9); over.push(hand(1, 1.15 + .1 * w, .05 - .1 * w, .3 + .4 * w, 'palmUp', sl)); }
      else if (τ >= UNHOOK + .45) over.push(hand(1, 1.0, .55, .3, 'open', sl));
    } else if (τ < SB[3]) {   // S3: smug → sees him coming → hit: flies back, falls, holds the chest
      face = 70;
      if (a < HIT - .3) Object.assign(o, { mouth: 'smugP', brow: 'sly', browK: 1.1, squint: .45, look: [-.8, 0] });
      else if (a < HIT) Object.assign(o, { mouth: 'gaspP', mouthK: 1.1, brow: 'worried', browK: 1.2, wide: 1, squint: 0, look: [-.9, 0] });
      const u = seg(a, HIT, HIT + .55);
      if (a >= HIT) { X = lerp(IT0[0], ITLIE[0], ease.o(u)); D = lerp(IT0[1], ITLIE[1], ease.o(u)); air = 70 * sin(PI * Math.min(1, u * 1.05)); rot = -.5 * ease.o(u) + .2 * pulse(a - HIT - .55, .03, .1); sx *= 1 - .18 * pulse(a - HIT, .01, .06); feet = [[.2, .55], [.75, .35]];
        lie = u >= 1; if (lie) { rot = -.32; sy *= .93; feet = [[.55, .2], [.95, -.15]]; }
        Object.assign(o, { mouth: u < 1 ? 'gaspP' : 'wavyP', mouthK: u < 1 ? 1.1 : 1, brow: 'worried', browK: 1.3, wide: u < 1 ? 1 : .3, squint: u < 1 ? 0 : .5, lid: u < 1 ? 0 : .4, look: [0, -.4] });
        inside.push(fearTint(.3)); }
      if (a >= HIT - .3 && a < HIT) over.push(hand(-1, -.9, -.3, -.5, 'open', sl), hand(1, .9, -.3, .5, 'open', sl));
      else if (a >= HIT) over.push(hand(-1, -.35, .62, -.2, 'open', sl), hand(1, .3, .66, .2, 'open', sl));   // both hands on the chest
      else over.push(hand(-1, -1.0, .5, -.3, 'fist', sl), hand(1, 1.0, .5, .3, 'fist', sl));
    } else if (τ < SB[4]) {   // S4: still on the grass, holding the chest, peeks with one eye
      [X, D] = ITLIE; lie = true; rot = -.32; sy *= .93; feet = [[.55, .2], [.95, -.15]]; face = 170;
      Object.assign(o, { mouth: 'wavyP', brow: 'worried', browK: 1.2, squint: .4, lidL: 1, lidR: .25, look: [.6, -.3] });
      over.push(hand(-1, -.35, .62, -.2, 'open', sl), hand(1, .3, .66, .2, 'open', sl));
    } else if (τ < SB[5]) return null;
    else {   // S6: the same №23, back on his feet, lifts the cup over his head
      [X, D] = IT6; face = 180;
      const lu = ease.o(seg(T, LIFT, LIFT + .45)), hy = lerp(.35, -1.1, lu), jump = Math.max(0, sin((T - LIFT - .45) * 9)) * (T > LIFT + .45 ? 1 : 0);
      air = 14 * jump; sy *= 1 + .04 * lu;
      Object.assign(o, { mouth: 'roarT', mouthK: .9 + .2 * sin(t * 9), brow: 'up', browK: 1.2, squint: .2, happy: 1, look: [0, -.4] });
      over.push((c, r) => { const H = 1.05 * r, cy = (hy - .05) * r; cupDraw(c, 0, cy + .02 * r, H, T, .8); ob(c, 'cup', 0, cy - H * .55, H * .45); });
      over.push(hand(-1, -.5, hy - .62, -.3, 'fist', sl), hand(1, .5, hy - .62, .3, 'fist', sl));
    }
    o.face = face; o.lie = lie; o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  function stREF(T) {
    if (T < SB[3] || T >= SB[4]) return null;
    const t = T, [bsx, bsy] = breath(t, 5.1);
    const o = { id: 'REF', t, flagDraw: arFlag, mid: [refBand, whistle], sock: '#17171C', shorts: '#17171C', bootCol: '#0E0E12', lid: blink(t, 6), brow: 'flat', squint: .3 };
    let X, D, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 300; const over = [], props = [headset];
    const sl = { sleeve: SLEEVE.REF };
    const ru = ease.o(seg(T, SB[3], RUNIN1)); X = lerp(REF0[0], REF1[0], ru); D = lerp(REF0[1], REF1[1], ru);
    if (ru < 1) { feet = walkFeet(t, 14, .4); air = 16 * abs(sin(t * 14)); rot = .08; Object.assign(o, { mouth: 'puffP', brow: 'angry', browK: .7, squint: .4, look: [.8, 0] });
      over.push(hand(-1, -1.1, .3 + .25 * sin(t * 14), -.6, 'fist', sl), hand(1, 1.1, .3 - .25 * sin(t * 14), .6, 'fist', sl)); }
    else if (T < HEAD1) {   // a hand to the headset: they tell him from the touchline
      const hk = ease.o(seg(T, RUNIN1, RUNIN1 + .25)); face = 290;
      Object.assign(o, { mouth: 'hmP', brow: 'up', browK: 1, squint: .25, look: [.3, -.6] });
      over.push(hand(-1, -1.0, .55, -.3, 'fist', sl), hand(1, lerp(1.0, .98, hk), lerp(.5, -.12, hk), lerp(.3, -1.4, hk), 'open', sl));
    } else {   // the red card out of the pocket, held high in a proper grip: fingers wrapped round its lower edge, never over a face
      face = 285; Object.assign(o, { mouth: 'pressP', brow: 'angry', browK: 1.1, squint: .45, look: [.7, -.4] });
      const k = ease.o(seg(T, HEAD1, CARDUP)), hx = lerp(.95, .98, k), hy = lerp(.55, -.3, k), an = lerp(.3, -.25, k), sc = lerp(.45, 1, k);   // a normal short arm: the card ends just above the head
      over.push(hand(-1, -1.0, .55, -.3, 'fist', sl));
      over.push((c, r) => {
        const w = CARDW * sc * r, h = CARDH * sc * r, cx = hx * r - .3 * r, cy = hy * r - h / 2 + .08 * r;   // the card leans over the head, the short arm stays at the shoulder
        GL(c, .82 * r, .22 * r, hx * r, hy * r, .36 * r, an, 'grip', { sleeve: SLEEVE.REF });   // arm + a hand hidden under the card
        cardDraw(c, cx, cy, w, h, .06 * sin(T * 3) - .05);
        GL(c, 0, 0, hx * r, hy * r, .36 * r, an, 'grip', { noArm: true });   // the fist over the card's lower edge: it holds it
        if (T > CARDUP - .02 && T < CARDUP + .2) { const u = seg(T, CARDUP - .02, CARDUP + .18); c.save(); c.globalAlpha = sin(PI * u); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(4, w * .05); c.lineCap = 'round';
          for (let i = 0; i < 10; i++) { const a2 = i / 10 * TAU, r0 = Math.hypot(w, h) * .58, r1 = r0 * (1.15 + .25 * u); c.beginPath(); c.moveTo(cx + cos(a2) * r0, cy + sin(a2) * r0); c.lineTo(cx + cos(a2) * r1, cy + sin(a2) * r1); c.stroke(); } c.restore(); }
      });
    }
    o.face = face; o.under = []; o.over = over; o.props = props; o.inside = [];
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  // ---------- the red card (big, cartoon-size) ----------
  const CARDW = .74, CARDH = 1.04;   // in the referee's r units
  function cardDraw(c, x, y, w, h, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(-w / 2 + w * .05, -h / 2 + w * .05, w, h, w * .08); c.fill();
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#FF3B3B'); g.addColorStop(.5, '#E2141E'); g.addColorStop(1, '#A80A12');
    c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .08); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-w * .42, -h * .44); c.lineTo(-w * .1, -h * .44); c.lineTo(-w * .42, h * .1); c.closePath(); c.fill();
    c.restore(); ob(c, 'card', x, y, Math.min(w, h) / 2);
  }

  // ---------- the shirt pull: fabric stretched from France's back to Italy's fist ----------
  function clothDraw(c, T, FR, IT, part) {   // part 'cloth' = behind both balls (its base hides under France's body); 'arm' = Italy's arm + fist on top
    const τ = hookτ(T); if (τ >= UNHOOK + .45 || !FR || !IT) return;
    const rel = seg(τ, UNHOOK + .2, UNHOOK + .45), G0 = toScr(IT, ITGRIP[0], ITGRIP[1]);
    const fc = toScr(FR, 0, 0), fr = FR.r * (FR.sx || 1), pa = (a, k) => [fc[0] + cos(a) * fr * k, fc[1] + sin(a) * fr * k];
    const A1 = pa(PI * 1.1, .8), A2 = pa(PI * .78, .8), mid = [(A1[0] + A2[0]) / 2, (A1[1] + A2[1]) / 2];   // inside the silhouette: the body covers the base
    const G = [lerp(G0[0], mid[0], ease.o(rel)) + (rel > 0 ? 14 * sin(T * 50) * (1 - rel) : 0), lerp(G0[1], mid[1], ease.o(rel))];
    if (part === 'arm') {
      const S = toScr(IT, .82, .22); GL(c, S[0], S[1], rel < .5 ? G[0] : lerp(G0[0], S[0] + .25 * IT.r, rel), rel < .5 ? G[1] : lerp(G0[1], S[1] + .3 * IT.r, rel), .34 * IT.r, .2, rel < .5 ? 'fist' : 'open', { sleeve: SLEEVE.IT });
      return;
    }
    const tens = cl(yank(τ), 0, 1), dx = G[0] - mid[0], dy = G[1] - mid[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const w = .13 * IT.r * (1 - .3 * tens), g1 = [G[0] + nx * w, G[1] + ny * w], g2 = [G[0] - nx * w, G[1] - ny * w];
    const e1 = A1[0] * nx + A1[1] * ny > A2[0] * nx + A2[1] * ny ? A1 : A2, e2 = e1 === A1 ? A2 : A1;   // e1 on g1's side: no twist
    const sg = .1 * FR.r * (1 - tens), sag = (P, Q, s) => [lerp(P[0], Q[0], .5) + nx * s, lerp(P[1], Q[1], .5) + ny * s];
    const s1 = sag(e1, g1, -sg), s2 = sag(e2, g2, sg);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const band = new Path2D(); band.moveTo(...e1); band.quadraticCurveTo(...s1, ...g1); band.lineTo(...g2); band.quadraticCurveTo(...s2, ...e2); band.closePath();
    const gr = c.createLinearGradient(e1[0], e1[1], e2[0], e2[1]); gr.addColorStop(0, '#8FA8F5'); gr.addColorStop(.5, '#6F8EEB'); gr.addColorStop(1, '#4E6FD6');   // a LIGHT stretched blue, not the flag's navy
    c.fillStyle = gr; c.fill(band); c.strokeStyle = INK; c.lineWidth = Math.max(4, .055 * FR.r); c.stroke(band);
    c.save(); c.clip(band); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, .022 * FR.r);   // stress folds running to the fist
    for (const f of [.2, .45, .7]) { const p = [lerp(e1[0], e2[0], f), lerp(e1[1], e2[1], f)]; c.beginPath(); c.moveTo(...p); c.lineTo(lerp(p[0], G[0], .9), lerp(p[1], G[1], .9)); c.stroke(); }
    c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(3, .04 * FR.r); c.beginPath(); c.moveTo(...e2); c.quadraticCurveTo(...s2, ...g2); c.stroke();   // the white hem, stretched
    c.restore(); c.restore();
    { const E = pa(PI * .97, 1), lv = Math.hypot(G[0] - E[0], G[1] - E[1]); ob(c, 'shirt', (E[0] + G[0]) / 2, (E[1] + G[1]) / 2, Math.max(lv / 2, 1.2 * w)); }   // judged on the visible stretch in the gap
  }
  // ---------- hook v2: grass torn up by France's spinning boots (flies back-left), a puff at Italy's dug-in heels on each yank ----------
  function grassKick(c, T, FR, IT) {
    const τ = hookτ(T); if (τ >= SB[1] || !FR || !IT) return;
    const DT = .03, LIFE = .55, r = FR.r;
    c.save(); c.lineCap = 'round';
    for (let k = Math.floor((τ - LIFE) / DT); k <= Math.floor(τ / DT); k++) {
      const tb = k * DT, age = τ - tb; if (age < 0 || age > LIFE) continue;
      const h1 = hash(k * 1.37 + .5), h2 = hash(k * 2.91 + .2), h3 = hash(k * 4.13 + .7), side = k % 2 ? 1 : -1;
      const x0 = FR.gx + (side * .32 - .1) * r, y0 = FR.gy + .02 * r;
      const vx = -(1.3 + 1.4 * h1) * r, vy = -(1.6 + 1.3 * h2) * r, g = 6.5 * r;
      const x = x0 + vx * age, y = y0 + vy * age + .5 * g * age * age; if (y > y0 + .05 * r) continue;
      c.globalAlpha = 1 - (age / LIFE) ** 2;
      if (h3 < .7) { const L = (.07 + .06 * h1) * r, an = age * (9 + 8 * h2) + h3 * 6;   // a blade of grass, spinning
        c.strokeStyle = INK; c.lineWidth = .045 * r; c.beginPath(); c.moveTo(x - cos(an) * L, y - sin(an) * L); c.lineTo(x + cos(an) * L, y + sin(an) * L); c.stroke();
        c.strokeStyle = h1 < .5 ? '#5FC23A' : '#3E9A2A'; c.lineWidth = .028 * r; c.stroke(); }
      else { c.fillStyle = '#6B4524'; c.strokeStyle = INK; c.lineWidth = .015 * r; c.beginPath(); c.arc(x, y, (.035 + .03 * h1) * r, 0, TAU); c.fill(); c.stroke(); }   // a clod of earth
    }
    const j = jolt(τ); if (j > .05) {   // Italy's heels plough the turf on the yank
      const hx = IT.gx + .75 * IT.r, hy = IT.gy;
      for (let i = 0; i < 5; i++) { const a = PI + .4 + i * .35, d = (.15 + .25 * (1 - j)) * IT.r; c.globalAlpha = .7 * j; c.fillStyle = i % 2 ? '#C9B48A' : '#8C6A3E';
        c.beginPath(); c.arc(hx + cos(a) * d + .2 * IT.r, hy + sin(a) * d * .5, (.05 + .03 * i % 2) * IT.r, 0, TAU); c.fill(); } }
    c.restore();
  }

  // ---------- camera keys ----------  L: [px, pd, ph, ax, ad, ah, F, roll]
  function poseOf(k) { const [px, pd, ph, ax, ad, ah, F, roll = 0] = k.L, dx = ax - px, dd = ad - pd, dh = ah - ph;
    return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
  // 14.12 owner fix: lower and closer — doubles ≥ 480 px, singles ≥ 600 px, the action centred between the board's bottom and the frame's bottom
  // (keys solved on the screen targets with a small solver; see CODE_LOG 14.12)
  const C0 = [-5.6, 83.34, 3.2, -5.6, 92.61, 4.1, 810, 0];   // hook v3: high, looking down: less sky, the stands fill the back; centred on the tug, both balls inside the 5 % margin
  const Fk = (L, F) => [...L.slice(0, 6), F, 0];
  const S2a = [-13.32, 80.37, 1.4, -7.42, 88.32, 2.79, 2186, 0], S2b = [-17.99, 78.03, 1.4, -10.93, 85.05, 2.39, 3117, 0];
  const S3a = [7.06, 101.33, .9, -.21, 94.58, 2.6, 3000, 0], S3h = [4.36, 103.86, .9, -1.62, 95.94, 2.53, 3000, 0], S3e = [7.1, 101.89, .9, -.69, 95.76, 2.6, 3000, 0];
  const S4a = [-1.11, 98.82, 1.5, -3.79, 89.5, 3.93, 1480, 0], S4c = [.33, 96.87, 1.5, -4.44, 88.6, 4.48, 1400, 0];
  const S5k = [-28.6, 113.9, 1.5, -22.65, 105.86, 3.97, 1240, 0];   // from the tunnel mouth: the cup low-left in the foreground, France comes toward us on the right
  const S6k = [-6.4, 82.6, 2.9, -6.4, 92.0, 5.9, 1008, 0];   // the hook's angle, a little higher: the cup over Italy's head stays under the board
  const BRD = F => [-6.14, 84.5, 4.4, FARB.x, FARB.d, FARB.hc, F, 0];
  const CAMK = [
    { t: 0, L: C0 }, { t: SB[1] - .001, L: [-5.6, 83.34, 3.2, -5.6, 92.61, 4.05, 822, 0] },
    { t: SB[1], L: S2a }, { t: TAUNT1 - .001, L: Fk(S2a, 2300) },   // cut on B(12): the closer angle for the last words and the freeze
    { t: TAUNT1, L: S2b }, { t: SB[2] - .001, L: Fk(S2b, 3350) },
    { t: SB[2], L: S3a }, { t: HIT - .001, L: Fk(S3a, 3150) },   // freeze, turn and charge from the front; the CUT on the drop to the profile: both faces at the hit
    { t: HIT, L: [-4.96, 80.75, 1, -5.81, 90.39, 3.5, 1400, 0] },
    { t: SL1, L: [-7.3, 78.6, 1, -8.15, 88.24, 3.4, 1300, 0], e: 'lin' }, { t: SB[3] - .001, L: [-7.9, 76.9, 1, -8.75, 86.54, 3.3, 1520, 0], e: 'io' },
    { t: SB[3], L: S4a }, { t: HEAD1, L: Fk(S4a, 1520) }, { t: CARDUP, L: S4c, e: 'io' }, { t: SB[4] - .001, L: Fk(S4c, 1450) },
    { t: SB[4], L: S5k }, { t: SB[5] - .001, L: Fk(S5k, 1215), e: 'lin' },
    { t: SB[5], L: S6k }, { t: PUSHB, L: Fk(S6k, 1030) },
    { t: FLIP - .05, L: BRD(2900), e: 'io' }, { t: WH0, L: BRD(2980) },
    { t: END, L: C0, e: 'o' }];
  function camPose(T) {
    const ks = CAMK; if (T <= ks[0].t) return poseOf(ks[0]);
    for (let i = 1; i < ks.length; i++) if (T <= ks[i].t) { const a = ks[i - 1], b = ks[i], s = seg(T, a.t, b.t), u = b.e === 'lin' ? s : ease[b.e || 'io'](s);
      const p = poseOf(a), q = poseOf(b); let dp = q.psi - p.psi; dp = ((dp % 360) + 540) % 360 - 180;
      return { e: p.e.map((v, j) => lerp(v, q.e[j], u)), psi: p.psi + dp * u, th: lerp(p.th, q.th, u), F: Math.exp(lerp(Math.log(p.F), Math.log(q.F), u)), roll: lerp(p.roll, q.roll, u) }; }
    return poseOf(ks[ks.length - 1]);
  }
  function camAt(T) {
    const pose = camPose(T); let sx = 0, sy = 0;
    for (const [t0, a, d] of [[HIT, 26, .3], [CARDUP, 8, .18]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    const z = 1 + .07 * pulse(T - HIT, .02, .14);
    return { pose, sx, sy, z };
  }

  // ---------- effects ----------
  function flash(c, T, ks) { const a = .55 * pulse(T - HIT, .015, .09); if (a < .01) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,248,230,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function hush(c, T, ks) {   // the pause: cooler, darker edges, the stadium holds its breath
    const a = seg(T, FREEZE, FREEZE + .3) * (1 - seg(T, HIT - .03, HIT + .02)); if (a <= 0) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(30,20,70,${.16 * a})`; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 960, 420, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,0,25,${.5 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function slowmo(c, T, ks, hitP) {   // inside the slow motion: a shock ring from the contact point, speed lines, a cold tint
    if (T < HIT - .02 || T > SL1 + .1) return; const u = seg(T, HIT, SL1), fade = 1 - seg(T, SL1 - .15, SL1 + .1);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    c.fillStyle = `rgba(60,90,160,${.12 * fade})`; c.fillRect(0, 0, 1080, 1920);
    if (hitP) { const [x, y] = hitP; for (const [d, w] of [[0, 1], [.2, .6]]) { const v = seg(u, d, d + .6); if (v <= 0 || v >= 1) continue; const R = 120 + 800 * ease.o(v);
        c.globalAlpha = (1 - v) * fade * .9; c.strokeStyle = INK; c.lineWidth = 10 * w * (1 - v) + 3; c.beginPath(); c.ellipse(x, y, R, R * .8, 0, 0, TAU); c.stroke(); c.strokeStyle = '#FFF6D0'; c.lineWidth = 6 * w * (1 - v) + 2; c.stroke(); }
      c.globalAlpha = fade * (1 - seg(u, 0, .5)); c.lineCap = 'round';
      for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + .2, r0 = 330 + 40 * (i % 3), r1 = r0 + 140 + 90 * hash(i * 3.3); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = '#FFF3B0'; c.lineWidth = 4; c.stroke(); } }
    c.restore(); }
  // gold sparkles around the lifted cup
  const SPK = Array.from({ length: 90 }, (_, i) => ({ a: hash(i * 3.7) * TAU, r: .2 + hash(i * 5.1), v: .5 + hash(i * 7.3), ph: hash(i * 9.1), col: ['#FFE27A', '#FFF6C8', '#F2B632', '#FFFFFF'][i % 4] }));
  function sparkles(c, T, cx, cy, R) {
    const u = T - LIFT - .3; if (u < 0) return;
    for (const p of SPK) { const k = ((u * p.v * .7 + p.ph) % 1), x = cx + cos(p.a) * p.r * R * (1 + .6 * k), y = cy + sin(p.a) * p.r * R * .6 + k * R * 1.2, s = R * .05 * (1 - k) + 2;
      c.fillStyle = p.col; c.save(); c.translate(x, y); c.rotate(T * 4 + p.ph * 6); c.fillRect(-s, -s * .4, 2 * s, .8 * s); c.restore(); if (p.ph < .15) glint(c, x, y, s * 3, T + p.ph); }
  }

  // ---------- the frame ----------
  function world(c, T) {
    sky(c, T); stands(c, T); lamps(c);
    boardDraw(c, T, FARB);
    pitch(c, T);
    const τ = hookτ(T), FR = stFR(T), IT = stIT(T), REF = stREF(T);
    if (FR) place(FR, RFR); if (IT) place(IT, RIT); if (REF) place(REF, RREF);
    for (const P of [FR, IT, REF]) if (P) longShadow(c, P.X, P.D, P.R, P.lie ? 3.5 : 5.5);
    { const [X, D] = CUPP; longShadow(c, X, D, .9, 3.5, .3); }
    const items = [];
    for (const P of [FR, IT, REF]) if (P && P.Z > .8) items.push({ z: P.Z, f: () => person(c, P) });
    goalItems(c, items, 105, 1); goalItems(c, items, 0, -1);
    pedestalItem(c, items, T, !(T >= SB[5] && T < WH0));
    for (const [X, D] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) items.push({ z: toCam(X, D, 1)[2], f: () => { const [x0, y0, s] = P3(X, D, 0), [x1, y1] = P3(X, D, 1.6), [x2, y2] = P3(X + .7 * (1 + .2 * sin(T * 8)), D, 1.35), [x3, y3] = P3(X, D, 1.1);
      c.strokeStyle = '#EEE'; c.lineWidth = Math.max(1.5, .06 * s); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.fillStyle = '#FFD21F'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); } });
    grassKick(c, T, FR, IT); if (τ < UNHOOK + .45 && FR && IT) clothDraw(c, T, FR, IT, 'cloth');
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    if (τ < UNHOOK + .45 && FR && IT) clothDraw(c, T, FR, IT, 'arm');
    let hitP = null; if (FR && IT && T >= HIT - .05 && T < SL1 + .2) { const p = toScr(FR, 0, 0), q = toScr(IT, 0, 0); hitP = [lerp(p[0], q[0], .6), lerp(p[1], q[1], .6)]; }
    if (IT && T >= SB[5] && T < WH0) { const cp = toScr(IT, 0, -1.6); sparkles(c, T, cp[0], cp[1], IT.r * 1.3); }
    return { FR, IT, REF, hitP };
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6)); window.ZDS_T = T;
    const cam = camAt(T); setCam(cam.pose);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2A1E5C'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) TL.cam(cam.z);
    c.save(); c.translate(540 + cam.sx, 960 + cam.sy); c.rotate((cam.pose.roll || 0) * D2R); c.scale(cam.z, cam.z); c.translate(-540, -960);
    const W = world(c, T);
    c.restore();
    hush(c, T, ks); flash(c, T, ks);
    if (W.hitP) { const z = cam.z, p = [540 + cam.sx + (W.hitP[0] - 540) * z, 960 + cam.sy + (W.hitP[1] - 960) * z]; slowmo(c, T, ks, p); }
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,5,30,.3)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }

  const SPEECH = [{ who: 'IT', start: 0, end: SB[1] }, { who: 'IT', start: TAUNT, end: TAUNT1 }, { who: 'IT', start: HIT - .4, end: SL1 + .4 }, { who: 'IT', start: LIFT, end: WH0 }, { who: 'IT', start: WH0, end: END + 1 }];
  const tlMeta = () => ({ end: END, cuts: [SB[1], TAUNT1, SB[2], HIT, SB[3], SB[4], SB[5]], scenes: [SB[1], TAUNT1, SB[2], SB[3], SB[4], SB[5]], firstEvent: .1, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: SB[1], name: 'it_pulls_shirt' }, { start: 0, end: SB[1], name: 'fr_tears_away' }, { start: UNHOOK, end: WALK0 + .5, name: 'fr_unhooks' },
      { start: WALK0, end: WALK1, name: 'fr_walks_away' }, { start: TAUNT, end: TAUNT1, name: 'it_taunts' }, { start: FREEZE, end: TURN0 + .2, name: 'fr_freezes' },
      { start: TURN0, end: SL1, name: 'fr_turn_headbutt' }, { start: HIT, end: SB[3], name: 'it_falls' }, { start: SB[3], end: HEAD1, name: 'ref_runs_headset' }, { start: RUNIN1, end: HEAD1, name: 'ref_headset' },
      { start: HEAD1, end: SB[4], name: 'red_card' }, { start: SB[4], end: SB[5], name: 'fr_past_cup' }, { start: LIFT, end: WH0, name: 'it_lifts_cup' }],
    effects: [...Array.from({ length: 7 }, (_, n) => ({ start: Math.max(0, B(n) - YO), end: B(n) + .15, name: 'shirt_yank' })), { start: SL0, end: SL1, name: 'slow_motion' }, { start: HIT, end: HIT + .3, name: 'hit_flash_shake' },
      { start: HEAD1, end: CARDUP, name: 'cam_push_card' }, { start: PUSHB, end: WH0, name: 'cam_push_board' }, { start: WH0, end: END, name: 'whip_loop' }],
    mustSee: [{ id: 'FR', from: .2, to: SB[1] }, { id: 'IT', from: 0, to: SB[1] }, { id: 'board', from: 0, to: SB[1] - .3, inFrame: true }, { id: 'shirt', from: 0, to: SB[1] },
      { id: 'num10', from: WALK0 + .3, to: WALK1 }, { id: 'IT', from: TAUNT, to: TAUNT1 }, { id: 'FR', from: SB[2], to: SL1 }, { id: 'IT', from: SB[2], to: SB[3] },
      { id: 'REF', from: RUNIN1, to: HEAD1 }, { id: 'card', from: CARDUP, to: SB[4] }, { id: 'FR', from: CARDUP, to: SB[4] },
      { id: 'cup', from: SB[4] + .1, to: SB[5] }, { id: 'FR', from: SB[4] + .1, to: SB[5] }, { id: 'board', from: SB[5], to: FLIP, inFrame: true }, { id: 'IT', from: SB[5], to: PUSHB }] });
  return { draw, END, B, SB, HIT, tlMeta, camAt, stFR, stIT, stREF, P3 };
})();
