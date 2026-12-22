// d2/ksa_scenes.js — saudi_argentina_2022_1 «Саудовская Аравия 2:1 Аргентина, ЧМ-2022», серия «Легендарные футбольные моменты».
// Stadium = d2/kg_scenes.js infrastructure (3D camera P3, bowl with fans, LED boards, pitch, nets), repainted as Lusail: warm gold light,
// a golden roof ring with a triangle «lantern» pattern, Argentina fans (sky blue / white) on one side, Saudi fans (green / white) on the other.
// World metres: x across, d along the pitch from ARGENTINA's goal line (its net toward −d), h up. KSA goal at d 105 (net toward +d).
// Riyadh (S4, S5 bottom) = a second world on the same camera code, x shifted by RX (sand, date palms + hammock, camel, calendar, Kingdom Centre,
// Al Faisaliah, a sand-coloured city). Heroes = FUF balls with picture faces (d2/face_sprites.js), props = d2/props_sprites.js (props_lib).
// Hero ids = the names of the task's СЦЕНА lines (tools/viewer_check.mjs matches «на чём» by id).
// Music: Hadal Ahbek — Issam Alnajjar from 0:00; beat n = 0.171 + 0.6308·n (music_lib/записи/hadal_ahbek_beats.json); DROP 9.002 = beat 14.
window.KSA = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = n => 0.171 + 0.6308 * n, END = B(28);
  // ids (task names)
  const MES = 'Месси', AGK = 'Аргентина-вратарь', SGK = 'Саудовская Аравия-вратарь', SHE = 'аш-Шехри', DAW = 'ад-Даусари', KING = 'король', HAM = 'гамак';
  // ---------- events (beat grid) ----------
  const NET0 = -.06, KICK0 = -.85, CRACK = B(1), SCF0 = B(1.5), S2 = B(2), REW1 = B(3), WHIS = B(3), KICK1 = B(4), NETP = KICK1 + .3, SC1 = B(5), FLOP = SC1 + .05,
    YAWN0 = B(6), YAWN1 = B(7), S3 = B(8), SHOT1 = B(9), NET1 = SHOT1 + .3, SC2 = B(10), DAW0 = B(10.5), SHOT2 = B(11), SLOW0 = 7.80, SLOW1 = 8.22, NET2 = B(13),
    SC3 = B(13.5), S4 = B(14), RING0 = B(15), RING1 = RING0 + .6, PROUD = B(16), WIDE0 = B(17), SIP = B(19), S5 = B(21), WIPE1 = S5 + .25, TROPHY = B(21.5),
    EYE = B(23), SALUTE = B(24), LOOP0 = B(26), FLIP = LOOP0 + .2;
  const SB = [0, S2, S3, S4, S5, END];
  const hookτ = T => T >= FLIP ? T - END : T;   // from the flip on the world is the hook's (τ < 0 = just before frame 0)
  const ob = (c, id, x, y, r, o) => { if (window.TL) TL.obj(c, id, x, y, r, o); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const breath = (t, s) => [1 + .02 * sin(t * 3.1 + s), 1 - .02 * sin(t * 3.1 + s)];

  // ---------- 3D camera + projection (kg_scenes) ----------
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
  function line3(c, pts) {
    let prev = null, pen = false;
    for (const p of pts) { const q = toCam(p[0], p[1], p[2] || 0);
      if (prev) { const ai = prev[2] > NEAR, bi = q[2] > NEAR;
        if (ai && bi) { if (!pen) c.moveTo(...scr(prev)); c.lineTo(...scr(q)); pen = true; }
        else if (ai !== bi) { const t = (NEAR - prev[2]) / (q[2] - prev[2]), m = [prev[0] + (q[0] - prev[0]) * t, prev[1] + (q[1] - prev[1]) * t, NEAR];
          if (ai) { if (!pen) c.moveTo(...scr(prev)); c.lineTo(...scr(m)); pen = false; } else { c.moveTo(...scr(m)); c.lineTo(...scr(q)); pen = true; } }
        else pen = false; }
      prev = q; } }
  const flatAt = (x, d, h = 0) => cl((CAM.e[2] - h) / Math.hypot(x - CAM.e[0], d - CAM.e[1], CAM.e[2] - h), .1, .85);

  // ---------- colours: Lusail, warm golden haze ----------
  const HZ = [240, 222, 182];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(x * sh, HZ[i], hz))).join(',')})`; };
  const PALK = { aBlue: '#6CACE4', aWhite: '#F7F7F7', sGreen: '#0B7A3E', sWhite: '#F4F4F0', qMar: '#8A1538', eye: '#FFFFFF', ink: '#141018',
    conc: '#B49A72', step: '#9C8462', wall: '#6B5434', under: '#E6C77E', fascia: '#D8A73C', fasciaD: '#A9781F' };
  const SHADES = [1.0, .84, .7, .58];
  const PAL = SHADES.map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .08); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- the match ball (props_lib football_1_ball) + soft shadows ----------
  function fball(c, x, y, r, rot, id = 'ball', trail = null) {
    if (trail && trail.length > 1) { c.save(); c.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) { const a = i / trail.length; c.strokeStyle = `rgba(255,250,230,${.5 * a})`; c.lineWidth = r * 1.4 * a; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke(); }
      c.restore(); }
    PSPR.draw(c, 'football_1_ball', x, y, 2.18 * r, { rot, id: id || undefined });
  }
  function shadow(c, x, y, rx, a = .4, fl = .3, col = '0,30,10') { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- sky: warm Qatar noon (the match began 13:00) ----------
  const SUN3 = (() => { const v = [.5, -.35, .78], l = Math.hypot(...v); return v.map(x => x / l); })();
  function sky(c, T, riyadh = false) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.4 * CAM.F, 0, hy);
    if (riyadh) { g.addColorStop(0, '#1F6FD0'); g.addColorStop(.6, '#5FA9EC'); g.addColorStop(1, '#E9DCC0'); }
    else { g.addColorStop(0, '#3D7FCB'); g.addColorStop(.55, '#86B9E2'); g.addColorStop(1, '#F4DDA8'); }
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    const [sx, sy, , sz] = P3(CAM.e[0] + SUN3[0] * 4000, CAM.e[1] + SUN3[1] * 4000, CAM.e[2] + SUN3[2] * 4000);
    if (sz > 0) { const R = Math.min(760, .45 * CAM.F), sg = c.createRadialGradient(sx, sy, 0, sx, sy, R); sg.addColorStop(0, 'rgba(255,253,235,1)'); sg.addColorStop(.12, 'rgba(255,238,180,.95)'); sg.addColorStop(.35, 'rgba(255,220,140,.3)'); sg.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = sg; c.fillRect(sx - R, sy - R, 2 * R, 2 * R); }
  }

  // ---------- the bowl (kg / seven_scenes): a rounder rectangle — Lusail is a round bowl ----------
  const DC = 52.5, A0 = 44, B0 = 64, RC = 30;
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
  const SUNH = (() => { const l = Math.hypot(SUN3[0], SUN3[1]); return [SUN3[0] / l, SUN3[1] / l]; })();
  // who sits where: x < 0 side = Argentina (sky blue / white), x > 0 side = Saudi Arabia (green / white), ends mixed, a few Qatar maroon
  const TEAM = i => { const p = BASE[i]; return p.x < -8 ? 1 : p.x > 8 ? 2 : (hash(i * 1.7) < .5 ? 1 : 2); };
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], lit = -(p.nx * SUNH[0] + p.nd * SUNH[1]), sh0 = lit > .5 ? 0 : lit > -.3 ? 1 : 2, fans = [], tm = TEAM(i);
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push(hash(id * 3.1) < .9 ? tm : 0); FP.push(hash(id * 13.7) * TAU); FF.push(hash(id * 5.3) < .06 ? 1 : 0);
        FS.push(Math.min(3, sh0 + (o > 12 ? 1 : 0))); fans.push(id); } }
    SEGS.push({ i, fans, sh: sh0, z: 0 }); }

  // fan mood: Argentina party after the penalty, Saudi party on 48' / 53', Argentina dead after
  function fanPhase(T) { const τ = hookτ(T);
    if (T >= S5 && T < FLIP) return 'argcup';
    if (τ < NET0) return 'tense'; if (τ < S2) return 'ksagoal'; if (τ < NETP) return 'tense'; if (τ < S3) return 'argjoy';
    if (τ < NET1) return 'tense'; if (τ < SHOT2) return 'ksagoal'; if (τ < NET2) return 'tense'; return 'ksagoal'; }
  function flagSAsmall(c, x, y, w, h) { c.fillStyle = '#006C35'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(x + w * .2, y + h * .3, w * .6, h * .12); c.fillRect(x + w * .22, y + h * .66, w * .56, h * .06); }
  function flagARsmall(c, x, y, w, h) { c.fillStyle = '#74ACDF'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#F6B40E'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .11, 0, TAU); c.fill(); }
  function fan(c, T, id, ph, vis) {
    const tm = FT[id], fp = FP[id], ar = tm === 1, sa = tm === 2;
    let bob = 0, arms = 0, dim = 0;
    if (ph === 'tense') bob = .1 * Math.max(0, sin(T * 9 + fp));
    else if (ph === 'ksagoal') { if (sa) { bob = .35 + 1.0 * Math.max(0, sin(T * 15 + fp)); arms = 3; } else if (ar) { bob = .05 * sin(T * 30 + fp); arms = 1; dim = .2; } else bob = .15 * Math.max(0, sin(T * 11 + fp)); }
    else if (ph === 'argjoy' || ph === 'argcup') { if (ar) { bob = .3 + .8 * Math.max(0, sin(T * 13 + fp)); arms = 3; } else bob = .1 * Math.max(0, sin(T * 9 + fp)); }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)], shirt = ar ? (fp < 3 ? P.aBlue : P.aWhite) : sa ? (fp < 3.6 ? P.sGreen : P.sWhite) : P.qMar;
    if (r < 1.8) { c.fillStyle = shirt; c.fillRect(x - r * 1.15, y - r, r * 2.3, r * 2.7); return; }
    c.fillStyle = shirt; c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    if (r < 5) { c.fillStyle = ar ? P.aBlue : sa ? P.sGreen : P.qMar; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (ar) { c.fillStyle = P.aWhite; c.fillRect(x - r * .9, y - r * .3, r * 1.8, r * .6); } else if (sa) { c.fillStyle = P.sWhite; c.fillRect(x - r * .5, y - r * .45, r, r * .2); } return; }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (ar) { c.fillStyle = P.aBlue; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = P.aWhite; c.fillRect(x - r, y - .33 * r, 2 * r, .66 * r); c.fillStyle = '#F6B40E'; c.beginPath(); c.arc(x, y, .12 * r, 0, TAU); c.fill(); }
    else if (sa) { c.fillStyle = P.sGreen; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = P.sWhite; c.fillRect(x - .55 * r, y - .62 * r, 1.1 * r, .16 * r); c.fillRect(x - .5 * r, y + .62 * r, r, .08 * r); }
    else { c.fillStyle = '#FFFFFF'; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = PALK.qMar; c.fillRect(x - .4 * r, y - r, 1.4 * r, 2 * r); }
    if (dim > 0) { c.fillStyle = `rgba(40,30,80,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .08 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .08 * r, .2 * r, 0, TAU); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .1 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .1 * r, .08 * r, 0, TAU); c.fill();
    if (arms === 3) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .5 * r, .12 * r, .17 * r, 0, 0, TAU); c.fill(); }
    if (arms) { c.strokeStyle = shirt; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));
        c.stroke(); } }
    if (FF[id] && tm) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.6, fw = r * 2.4, fh = r * 1.6;   // scarves / flags waved
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (ar ? flagARsmall : flagSAsmall)(c, 0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  function stands(c, T) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [];
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[Math.min(3, sg.sh + 1)][hq], P0 = PAL[sg.sh][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 22.2), at(i, TOPO, 22.2)], P.wall);
      if (fillPoly(c, [at(i, 6, 21.6), at(i + 1, 6, 21.6), at(i + 1, TOPO + .5, 22.3), at(i, TOPO + .5, 22.3)], P.under)) { c.strokeStyle = 'rgba(120,84,30,.45)'; c.lineWidth = 1.2; c.stroke(); }
      // the golden roof ring: two rows of triangles (the Lusail «lantern» facade), the lower ones darker
      const a = at(i, 6, 21.4), b = at(i + 1, 6, 21.4), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 21.4], top = 25.6;
      fillPoly(c, [a, b, [b[0], b[1], top], [a[0], a[1], top]], P0.fascia);
      fillPoly(c, [a, [m[0], m[1], top], b], P0.fasciaD);
      if (fillPoly(c, [[a[0], a[1], top], [m[0], m[1], 21.4 + (top - 21.4) * .45], [b[0], b[1], top]], P.fascia)) { c.strokeStyle = 'rgba(90,60,10,.5)'; c.lineWidth = 1; c.stroke(); } }
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[sg.sh][hq];
      const q = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], P.conc);
      if (!q) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      for (const id of sg.fans) fan(c, T, id, ph, vis); }
    const nF = ph === 'ksagoal' || ph === 'argcup' ? 22 : 5;   // camera flashes in the crowd
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }

  // ---------- the LED boards (one behind each goal): ARG x:y KSA · minute; «#3» / «#51» in S3; the rewind in S2 ----------
  const SCORE = [[-99, 1, 1, "53'"], [SCF0, 1, 2, "53'"], [S2, 'REW'], [REW1, 0, 0, "10'"], [SC1, 1, 0, "10'"], [S3, 1, 0, "48'"], [SC2, 1, 1, "48'"], [SC3, 1, 2, "53'"], [FLIP, 1, 1, "53'"]];
  const scoreAt = T => { let s = SCORE[0]; for (const e of SCORE) if (T >= e[0]) s = e; return s; };
  function ledText(c, txt, x, y, size, col, glow, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle';
    c.save(); c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(txt, x, y); c.restore();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(txt, x, y - size * .02);
  }
  function rollText(c, T, x, y, size, now, prev, tFlip, col, glow, w, h) {
    const u = seg(T, tFlip, tFlip + .1);
    c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip();
    if (u > 0 && u < 1 && prev !== now) { ledText(c, prev, x, y - h * u, size, col, glow); ledText(c, now, x, y + h * (1 - u), size, col, glow); }
    else ledText(c, u >= 1 || tFlip < -50 ? now : prev, x, y, size, col, glow + (prev !== now ? 40 * pulse(T - tFlip - .1, .02, .3) : 0));
    c.restore();
  }
  function boardFace(c, T) {   // board units: LED area 0..640 × 0..300
    const w = 640, h = 300, cx = w / 2, τ = hookτ(T);
    c.fillStyle = '#2A2418'; c.beginPath(); c.roundRect(-18, -18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#0B0905'; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(255,220,140,.16)'; c.fillRect(-10, -14, w + 20, 6);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0A0C14'); g.addColorStop(1, '#11151F'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const s = scoreAt(τ), i = SCORE.indexOf(s);
    const ty = 52, ranks = τ >= S3 && τ < S4;
    flagARsmall(c, 26, ty - 24, 66, 46); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(26, ty - 24, 66, 46);
    flagSAsmall(c, w - 92, ty - 24, 66, 46); c.strokeRect(w - 92, ty - 24, 66, 46);
    ledText(c, 'ARG', 104, ty, 50, '#FFE45C', 14, 'left'); ledText(c, 'KSA', w - 104, ty, 50, '#FFE45C', 14, 'right');
    if (ranks) { const bl = τ >= SC3 && τ < S4 ? (Math.floor((τ - SC3) * 8) % 2 ? .25 : 1) : 1;
      ledText(c, '#3', 104, ty + 50, 34, '#9FD3FF', 8, 'left'); c.globalAlpha = bl; ledText(c, '#51', w - 104, ty + 50, 34 * (1 + .25 * pulse(τ - SC3, .03, .3)), '#5CFF7A', 14 + 20 * (1 - bl), 'right'); c.globalAlpha = 1; }
    const sy = 150, SZ = 128;
    if (s[1] === 'REW') {   // the rewind: score and minute spin backwards fast, tracking lines
      const u = seg(τ, S2, REW1), k = Math.floor(u * 14), mins = ["53'", "48'", "40'", "31'", "22'", "15'", "10'"], sc = [[1, 2], [1, 1], [1, 0], [0, 0]];
      const S = sc[Math.min(3, Math.floor(u * 4))], m = mins[Math.min(6, Math.floor(u * 7))];
      ledText(c, String(S[0]), cx - 110, sy + (k % 2 ? 6 : -6), SZ, '#FFFFFF', 18); ledText(c, String(S[1]), cx + 110, sy + (k % 2 ? -6 : 6), SZ, '#FFFFFF', 18);
      c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(cx - 120, h - 68, 240, 58, 10); c.fill(); ledText(c, m, cx, h - 39, 46, '#5CFF7A', 12);
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < 4; j++) { const yy = ((u * 9 + j * .27) % 1) * h; c.fillRect(0, yy, w, 6); }
    } else {
      const pv0 = SCORE[Math.max(0, i - 1)], pv = pv0[1] === 'REW' ? s : pv0, fl = s[1] !== pv[1] || s[2] !== pv[2] ? s[0] : -99;
      rollText(c, τ, cx - 110, sy, SZ, String(s[1]), String(pv[1]), fl, '#FFFFFF', 18, SZ * .9, SZ * 1.24);
      rollText(c, τ, cx + 110, sy, SZ, String(s[2]), String(pv[2]), fl, '#FFFFFF', 18, SZ * .9, SZ * 1.24);
      const colon = .75 + .25 * sin(T * 6); c.fillStyle = `rgba(255,255,255,${colon})`; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
      c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(cx - 120, h - 68, 240, 58, 10); c.fill();
      rollText(c, τ, cx, h - 39, 46, s[3], pv[3], s[3] !== pv[3] ? s[0] : -99, '#5CFF7A', 12, 236, 58);
    }
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = 0; yy < h; yy += 6) c.fillRect(0, yy, w, 2); for (let xx = 0; xx < w; xx += 6) c.fillRect(xx, 0, 2, h);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(220, 0); c.lineTo(120, h); c.lineTo(-40, h); c.closePath(); c.fill();
    const fl = pulse(τ - s[0], .02, .35); if (fl > .02 && s[0] > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,180,${.35 * fl})`; c.fillRect(0, 0, w, h); }
    c.restore();
  }
  const TW = 1360, TH = 680, TEX = document.createElement('canvas'); TEX.width = TW; TEX.height = TH; const TXC = TEX.getContext('2d'); let texT = null;
  function boardTex(T) { if (texT === T) return; texT = T; TXC.setTransform(1, 0, 0, 1, 0, 0); TXC.clearRect(0, 0, TW, TH); TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC, T); }
  // board A behind Argentina's goal (seen looking −d: world +x = screen left), board B behind the KSA goal (seen looking +d)
  const BOARDS = [{ X: -15, D: -21.5, HC: 17.5, s: -1 }, { X: 15, D: 126.5, HC: 17.5, s: 1 }], BW = 22, BK = BW / 640;
  let BBOX = null;
  const bW = (bd, u, v) => [bd.X + bd.s * (u - 320) * BK, bd.D, bd.HC + (150 - v) * BK];
  function boardDraw(c, T, bd) {
    if (bd.s < 0 ? CAM.e[1] - bd.D < .5 : bd.D - CAM.e[1] < .5) return;
    for (const px of [-6, 6]) fillPoly(c, [[bd.X + px - .45, bd.D, 5.0], [bd.X + px + .45, bd.D, 5.0], [bd.X + px + .45, bd.D, bd.HC - 5.5], [bd.X + px - .45, bd.D, bd.HC - 5.5]], '#4A3E2A');
    boardTex(T);
    const NX = 12, NY = 6;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const u0 = -20 + 680 * i / NX, u1 = -20 + 680 * (i + 1) / NX, v0 = -20 + 340 * j / NY, v1 = -20 + 340 * (j + 1) / NY;
      const C = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toCam(...bW(bd, u, v)));
      if (C.some(p => p[2] < NEAR)) continue;
      const S = C.map(scr), mx = (S[0][0] + S[1][0] + S[2][0] + S[3][0]) / 4, my = (S[0][1] + S[1][1] + S[2][1] + S[3][1]) / 4;
      if (Math.max(...S.map(p => p[0])) < -50 || Math.min(...S.map(p => p[0])) > 1130 || Math.max(...S.map(p => p[1])) < -50 || Math.min(...S.map(p => p[1])) > 1970) continue;
      c.save(); c.beginPath(); S.forEach(([x, y], n) => { const dx = x - mx, dy = y - my, L = Math.hypot(dx, dy) || 1; const X = x + dx / L * .9, Y = y + dy / L * .9; n ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.clip();
      const sw = (u1 - u0) * 2, sh = (v1 - v0) * 2, sx0 = (u0 + 20) * 2, sy0 = (v0 + 20) * 2;
      const a = (S[1][0] - S[0][0]) / sw, b = (S[1][1] - S[0][1]) / sw, cc = (S[3][0] - S[0][0]) / sh, d = (S[3][1] - S[0][1]) / sh;
      c.transform(a, b, cc, d, S[0][0] - a * sx0 - cc * sy0, S[0][1] - b * sx0 - d * sy0);
      const X0 = Math.max(0, sx0 - 3), Y0 = Math.max(0, sy0 - 3), W0 = Math.min(sw + 6, TW - X0), H0 = Math.min(sh + 6, TH - Y0);
      c.drawImage(TEX, X0, Y0, W0, H0, X0, Y0, W0, H0);
      c.restore(); }
    const L4 = [[0, 0], [640, 0], [640, 300], [0, 300]].map(([u, v]) => toCam(...bW(bd, u, v)));
    if (L4.every(p => p[2] > NEAR)) { const S = L4.map(scr), b4 = [Math.min(...S.map(p => p[0])), Math.min(...S.map(p => p[1])), Math.max(...S.map(p => p[0])), Math.max(...S.map(p => p[1]))];
      if (b4[2] > 0 && b4[0] < 1080 && b4[3] > 0 && b4[1] < 1920) { BBOX = [b4[0] - 20, b4[1] - 20, b4[2] + 20, b4[3] + 20]; bx(c, 'board', ...b4); if (window.TL) TL.text(c, 'ARG ' + JSON.stringify(scoreAt(hookτ(T)).slice(1)) + ' KSA', ...b4); } }
  }

  // ---------- pitch, hoardings ----------
  const PITCHG = [[-40, -6], [40, -6], [40, 111], [-40, 111]];
  function pitch(c) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#2E8F3E');
    fillPoly(c, [[-34, 0, 0], [34, 0, 0], [34, 105, 0], [-34, 105, 0]], '#33A045');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#3DB250');
    fillPoly(c, [[-38.5, -4, 0], [38.5, -4, 0], [38.5, 109, 0], [-38.5, 109, 0]], 'rgba(255,214,120,.08)');   // warm sunlight on the grass
    c.beginPath(); const W2 = 34, w = .13;
    const LQ = (x0, d0, x1, d1) => { const L = Math.hypot(x1 - x0, d1 - d0) || 1, nx = -(d1 - d0) / L * w / 2, nd = (x1 - x0) / L * w / 2; addPoly(c, [[x0 + nx, d0 + nd, .02], [x1 + nx, d1 + nd, .02], [x1 - nx, d1 - nd, .02], [x0 - nx, d0 - nd, .02]]); };
    const PL = pts => { for (let i = 1; i < pts.length; i++) LQ(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); };
    const arc = (cx, cd, R, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + R * cos(a), cd + R * sin(a)]); } PL(p); };
    PL([[-W2, 0], [W2, 0]]); PL([[-W2, 105], [W2, 105]]); PL([[-W2, 0], [-W2, 105]]); PL([[W2, 0], [W2, 105]]); PL([[-W2, 52.5], [W2, 52.5]]);
    PL([[-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]]); PL([[-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]]);
    PL([[-20.16, 105], [-20.16, 88.5], [20.16, 88.5], [20.16, 105]]); PL([[-9.16, 105], [-9.16, 99.5], [9.16, 99.5], [9.16, 105]]);
    arc(0, 52.5, 9.15, 0, TAU, 48); arc(0, 11, 9.15, .6446, PI - .6446, 16); arc(0, 94, 9.15, PI + .6446, TAU - .6446, 16);
    for (const D of [11, 52.5, 94]) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([.2 * cos(a), D + .2 * sin(a), .02]); } addPoly(c, p); }
    c.fillStyle = 'rgba(255,255,255,.93)'; c.fill();
    if (window.TL) TL.ground('land', PITCHG);
  }
  function hoardings(c, T) {   // LED hoardings: maroon / gold, a running light
    const cols = ['#8A1538', '#E2B23C', '#13151C', '#F4EFE2', '#0B7A3E'], list = [];
    for (let i = 0; i < NSEG; i++) { const a = at(i, -3.5, .5), b = at(i + 1, -3.5, .5); list.push([toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)[2], i]); }
    list.sort((p, q) => q[0] - p[0]);
    const run = Math.floor(T * 6) % 5;
    for (const [z, i] of list) { if (z < -8) continue;
      if (fillPoly(c, [at(i, -3.5, 0), at(i + 1, -3.5, 0), at(i + 1, -3.5, 1.0), at(i, -3.5, 1.0)], cols[(i + run) % 5])) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); } }
  }

  // ---------- goals: Argentina's at d 0 (net toward −d), Saudi Arabia's at d 105 ----------
  const GW = 6.2, GH = 4.3, RD = 2.0, RH = 3.8, ND = 3.2;
  function bulge(T, t0, x, h, amp = 1) { const u = T - t0; return u >= 0 && u < 1.2 ? { x, h, a: amp * (.55 + .45 * exp(-u * 2.5) * cos(u * 10)) * Math.min(1, u / .05) * (1 - seg(u, .8, 1.2)) } : null; }
  const CORN2 = [-2.7, -2.0, 3.15];   // 53' — al-Dawsari's curler into the far top corner (the hook's net)
  const LOW1 = [4.8, -2.6, .6];      // 48' — al-Shehri's low shot by the post
  const PEN = [4.0, 107.6, 1.0];     // 10' — Messi's penalty (KSA net)
  function netA(T) { const τ = hookτ(T); return bulge(τ, NET0, CORN2[0], CORN2[2], 1.25) || bulge(τ, NET1, LOW1[0], LOW1[2]) || bulge(τ, NET2, CORN2[0], CORN2[2], 1.1) || { a: 0, x: 0, h: 1 }; }
  function netB(T) { return bulge(hookτ(T), NETP, PEN[0], PEN[2]) || { a: 0, x: 0, h: 1 }; }
  function tube(c, a, b, rad) {
    const A = toCam(...a), Bq = toCam(...b); let p = A, q = Bq;
    if (p[2] < NEAR && q[2] < NEAR) return;
    if (p[2] < NEAR) { const t = (NEAR - p[2]) / (q[2] - p[2]); p = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]; }
    if (q[2] < NEAR) { const t = (NEAR - q[2]) / (p[2] - q[2]); q = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, NEAR]; }
    const [x0, y0] = scr(p), [x1, y1] = scr(q), w0 = rad * CAM.F / p[2], w1 = rad * CAM.F / q[2], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (const [col, k, add] of [[INK, 1, 3], ['#F7F7F4', 1, 0]]) { c.fillStyle = col; c.beginPath();
      c.moveTo(x0 + nx * (w0 * k + add), y0 + ny * (w0 * k + add)); c.lineTo(x1 + nx * (w1 * k + add), y1 + ny * (w1 * k + add)); c.lineTo(x1 - nx * (w1 * k + add), y1 - ny * (w1 * k + add)); c.lineTo(x0 - nx * (w0 * k + add), y0 - ny * (w0 * k + add)); c.closePath(); c.fill();
      c.beginPath(); c.arc(x0, y0, w0 + add, 0, TAU); c.arc(x1, y1, w1 + add, 0, TAU); c.fill(); }
  }
  function goalItems(c, items, d0, dir, bu) {
    const NP = (x, dd, h) => { if (!bu.a) return [x, d0 + dir * dd, h]; const q = exp(-((x - bu.x) ** 2 / 2.4 + (h - bu.h) ** 2 / 1.0)); return [x, d0 + dir * (dd + 1.5 * bu.a * q), h]; };
    const topH = dd => dd <= RD ? lerp(GH, RH, dd / RD) : lerp(RH, 0, (dd - RD) / (ND - RD));
    const SURF = {
      back: [(u, v) => NP(lerp(-GW, GW, u), lerp(RD, ND, v), lerp(RH, 0, v)), [0, (RD + ND) / 2, 1.8], 28, 9],
      roof: [(u, v) => NP(lerp(-GW, GW, u), lerp(0, RD, v), lerp(GH, RH, v)), [0, RD / 2, 4.0], 28, 6],
      sideL: [(u, v) => NP(-GW, u * ND, v * topH(u * ND)), [-GW, 1.6, 1.8], 9, 9],
      sideR: [(u, v) => NP(GW, u * ND, v * topH(u * ND)), [GW, 1.6, 1.8], 9, 9] };
    for (const k in SURF) { const [surf, ref, nu, nv] = SURF[k], rp = [ref[0], d0 + dir * ref[1], ref[2]];
      items.push({ z: toCam(...rp)[2], f: () => { const zz = Math.max(.6, toCam(...rp)[2]), s = CAM.F / zz, NU = s < 16 ? Math.ceil(nu / 2) : nu, NV = s < 16 ? Math.ceil(nv / 2) : nv;
        c.beginPath(); addPoly(c, [surf(0, 0), surf(1, 0), surf(1, 1), surf(0, 1)]); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
        c.strokeStyle = 'rgba(250,252,255,.72)'; c.lineWidth = cl(.035 * s, .8, 5); c.beginPath();
        for (let i = 0; i <= NU; i++) { const p = []; for (let j = 0; j <= NV; j++) p.push(surf(i / NU, j / NV)); line3(c, p); }
        for (let j = 0; j <= NV; j++) { const p = []; for (let i = 0; i <= NU * 2; i++) p.push(surf(i / (NU * 2), j / NV)); line3(c, p); }
        c.stroke(); } }); }
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.6)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH], .14) });
    const field = dir * (CAM.e[1] - d0) < 0, cxb = field ? 0 : cl(CAM.e[0], -GW, GW); items.push({ z: toCam(cxb, d0, GH)[2] - .2, f: () => tube(c, [-GW, d0, GH], [GW, d0, GH], .14) });
  }

  // ---------- flags on the balls ----------
  // Argentina: sky blue / white / sky blue, the golden Sun of May in the centre (its face = the ball's face over it)
  function sunOfMay(c, x, y, R) {
    c.save(); c.fillStyle = '#F6B40E'; c.strokeStyle = '#85340A'; c.lineWidth = R * .05;
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, wavy = i % 2; c.beginPath();
      if (!wavy) { c.moveTo(x + cos(a - .07) * R * .5, y + sin(a - .07) * R * .5); c.lineTo(x + cos(a) * R, y + sin(a) * R); c.lineTo(x + cos(a + .07) * R * .5, y + sin(a + .07) * R * .5); }
      else { const p = []; for (let k = 0; k <= 6; k++) { const rr = lerp(.5, .9, k / 6) * R, da = .05 * sin(k * 2.2); p.push([x + cos(a + da) * rr, y + sin(a + da) * rr]); }
        c.moveTo(x + cos(a - .05) * R * .5, y + sin(a - .05) * R * .5); for (const q of p) c.lineTo(q[0], q[1]); c.lineTo(x + cos(a + .05) * R * .5, y + sin(a + .05) * R * .5); }
      c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(x, y, R * .52, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  const arFlag = (c, r) => { c.fillStyle = '#74ACDF'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-r, -.33 * r, 2 * r, .66 * r); sunOfMay(c, -.64 * r, .02 * r, .2 * r); };   // the ball is «turned»: the sun sits on the white band to the side, clear of the eyes
  // Saudi Arabia: green, the white shahada (calligraphy, FRA.shahada) above, the white sword under it, the point toward the hoist (left)
  const saFlag = (c, r) => { c.fillStyle = '#006C35'; c.fillRect(-r, -r, 2 * r, 2 * r);
    FRA.shahada(c, 0, -.55 * r, 1.15 * r, 1.45 * r);
    c.save(); c.translate(.62 * r, .74 * r); c.scale(-1, 1); FRA.sword(c, 1.24 * r, { flat: '#FFFFFF' }); c.restore(); };

  // ---------- heroes: radii (world m) ----------
  const RM = 1.4, RAK = 1.26, RSK = 1.35, RSH = 1.25, RDW = 1.5, RKG = 1.35, RBALL = .48;
  const glSpread = k => ({ L: [-1.2 - .2 * k, -.3 - .45 * k, -.6 - 1.2 * k, 1 + .1 * k], R: [1.2 + .2 * k, -.3 - .45 * k, .6 + 1.2 * k, 1 + .1 * k] });   // gloves stay attached at the sides (owner r3)
  const glReady = t => ({ L: [-1.25, -.25 + .12 * sin(t * 9), -.5 + .3 * sin(t * 9)], R: [1.25, -.25 + .12 * sin(t * 9 + 1), .5 + .3 * sin(t * 9 + 1)] });
  const glFlop = t => ({ L: [-1.35, .35 + .03 * sin(t * 3), -1.4], R: [1.35, .35 - .03 * sin(t * 3), 1.4] });
  const glRun = (t, f, a = 1) => { const s = sin(t * f); return { L: [-1.28 - .08 * s, .05 + .45 * a * s, -.5 - 1.1 * a * s, 1 + .16 * a * s], R: [1.28 - .08 * s, .05 - .45 * a * s, .5 - 1.1 * a * s, 1 - .16 * a * s] }; };
  const runD = u => u < .2 ? u * u / .4 : u - .1;
  // the curler (53'): a bent 3D path from al-Dawsari's foot into the far top corner; u 0…1
  const C2P0 = [9.2, 18.5, RBALL], C2P1 = [-8.5, 8.5, 5.2], C2P2 = CORN2;
  const bez = (u, a, b, d) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * (1 - u) * u * b[i] + u * u * d[i]);
  const hookU = τ => seg(τ, KICK0, NET0);   // the hook: the curl lands in the net just before frame 0 (frame 0 = the ball in the bulging net)
  const s3U = T => T < SLOW0 ? .82 * ease.i(0) + .82 * seg(T, SHOT2, SLOW0) : T < SLOW1 ? .82 + .1 * seg(T, SLOW0, SLOW1) : .92 + .08 * seg(T, SLOW1, NET2);

  // ---------- heroes: states ----------
  function stMES(T) {   // Messi: cocky → bored, yawns → shock → (S5) the cup, the sly side-glance
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 0);
    const o = { id: MES, R: RM, t, flagDraw: arFlag, sx: bsx, sy: bsy, rot: 0, air: 0, medal: 1, armband: 1, world: 'L' };
    let X = -1.4, D = 3.6;
    if (τ < S2) {   // HOOK: on the goal line beside the far post, the ball flies over his head into the net; jaw drops, the «36» medal cracks
      X = -2.9 + .15 * sin(τ * 2); D = 2.4;
      const jolt = pulse(τ - NET0, .03, .3); o.sy *= 1 + .1 * jolt; o.sx *= 1 - .06 * jolt; o.air = .35 * jolt;
      o.crack = τ >= CRACK ? 1 : 0; o.medalShake = pulse(τ - CRACK, .02, .2);
      if (τ < NET0 - .05) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_O', target: 'ball', pupil: .8 });
      else Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'shock_1_mouth', target: 'cam', pupil: lerp(1, .4, ease.o(seg(τ, NET0, NET0 + .15))), jolt: jolt, shake: τ > NET0 + .1 ? 1 : 0 });
      if (τ >= CRACK) o.eyes = 'eyes_white_wide';
    } else if (τ < S3) {   // S2: the penalty (lazy short run), no celebration — flops on the grass and yawns
      X = .4; D = 92.0;
      if (τ < WHIS) { Object.assign(o, { emo: 'smirk', v: 1, look: [.1, -.1] }); o.rot = .05 * sin(t * 4); o.air = .08 * abs(sin(t * 5)); }
      else if (τ < KICK1) { const u = seg(τ, WHIS + .05, KICK1); X = lerp(.4, -.35, u); D = lerp(92.0, 93.15, u); o.air = .18 * abs(sin(u * PI * 3)); o.rot = -.1;
        Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_2_mouth', target: 'ball' }); }
      else if (τ < FLOP) { X = -.35; D = 93.15; const k = pulse(τ - KICK1, .03, .15); o.rot = .3 * k; o.sy *= 1 + .08 * k;
        Object.assign(o, { eyes: 'idle_half', mouth: 'talk_rest', target: 'goal' }); o.eyesHalf = 1; }
      else {   // fix1: alive all the time — rolls onto his back (face up) for the yawn, rolls back to the side; the medal swings, spins and is tossed
        const f = ease.o(seg(τ, FLOP, FLOP + .3)), bk = ease.io(seg(τ, FLOP + .12, YAWN0 + .05)) * (1 - ease.io(seg(τ, YAWN1 - .05, YAWN1 + .45))), rk = .14 * sin(t * 4.2) * f;
        D = 93.15; o.rot = -.45 * f + .38 * bk + rk; X = -.35 - RM * (.38 * bk + rk) * .6;   // on the back = lying flat, face up; rolling = the ball moves the way it turns (screen-right = −x)
        const br = .04 * sin(t * 6.3) * f; o.sx *= 1 + .2 * f - br; o.sy *= 1 - .22 * f + br; o.lie = f; o.armband = 1; o.pitch = -.42 * bk + .06 * sin(t * 3.7); o.yaw = .22 * sin(t * 3.1);
        o.medalSpin = 1.3 * sin((τ - FLOP) * 4.6); o.medalToss = abs(sin((τ - FLOP) * PI / .63)) * (1 - .6 * bk); o.medalSwing = 1;   // twists on the ribbon («36» stays readable), tossed on the beat
        if (τ < YAWN0) Object.assign(o, { eyes: 'idle_half', mouth: 'talk_ajar' });
        else if (τ < YAWN1) { const y = seg(τ, YAWN0, YAWN1), op = sin(PI * y); Object.assign(o, { eyes: op > .2 ? 'idle_closed' : 'idle_half', mouth: op > .55 ? 'shock_2_mouth' : op > .2 ? 'talk_O' : 'talk_ajar' }); o.sy *= 1 + .14 * op; o.sx *= 1 - .07 * op; }
        else Object.assign(o, { eyes: Math.floor(τ * 1.3) % 3 === 0 ? 'idle_closed' : 'idle_half', mouth: 'smirk_1_mouth' }); }
    } else if (τ < S4) {   // S3: dozing in his half near the box; the 48' goal wakes him — eyes pop; 53' — horror
      X = 5.2; D = 8.5;
      if (τ < NET1) { const f = 1; o.sx *= 1 + .2 * f; o.sy *= 1 - .22 * f; o.rot = -.45 + .03 * sin(t * 2); o.lie = 1;
        Object.assign(o, { eyes: Math.floor(τ * 1.5) % 2 ? 'idle_closed' : 'idle_half', mouth: 'talk_ajar' }); }
      else { const up = ease.o(seg(τ, NET1, NET1 + .25)); o.sx *= 1 + .2 * (1 - up); o.sy *= 1 - .22 * (1 - up); o.rot = -.45 * (1 - up); o.air = .9 * sin(PI * seg(τ, NET1, NET1 + .4)); o.lie = 1 - up;
        if (τ < NET2) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'shock_2_mouth', target: 'ball', pupil: .5, jolt: pulse(τ - NET1, .03, .25), shake: 1 });
        else Object.assign(o, { emo: 'horror', v: 1, look: [-.2, -.25], fear: .7, shake: 1 }); }
    } else {   // S5: the World Cup over his head, confetti; then the sly side-glance down at the hammock (bottom half)
      X = 0; D = 52.5; o.medal = 0; o.trophy = ease.o(seg(T, S5, TROPHY)); const hop = Math.max(0, sin((T - S5) * 6.5)); o.air = .35 * hop; o.sy *= 1 + .05 * hop; o.sx *= 1 - .04 * hop;
      if (T < EYE) Object.assign(o, { emo: 'laugh', v: 1, look: [0, -.3] });
      else if (T < SALUTE + .3) Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'smirk_3_mouth', gaze: [.75, .95], pupil: .9 });
      else Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'smirk_1_mouth', gaze: [.55, .9], pupil: .85 });
      o.air = T >= EYE ? .1 * abs(sin(t * 3)) : o.air;
    }
    return Object.assign(o, { X, D });
  }
  function stAGK(T) {   // Argentina's keeper — only in his goal on the Saudi goals
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 1.3);
    const o = { id: AGK, R: RAK, t, flagDraw: arFlag, sx: bsx, sy: bsy, rot: 0, air: 0, world: 'L', gl: glReady(t) };
    let X = .6, D = 1.3;
    if (τ < S2) {   // HOOK: dives at the ball too late — flies past it (right → left) on the right of the frame, whole, then lies on the grass
      D = 4.6; const u = seg(τ, -.35, .3); X = lerp(1.7, .35, ease.o(u)); o.air = 1.1 * sin(PI * u); o.rot = .9 * ease.o(u); const dv = u > 0 && u < 1 ? sin(PI * u) : 0;
      if (u >= 1) { o.sx *= 1.16; o.sy *= .84; o.rot = .9 + .03 * sin(t * 3); }
      o.gl = dv > 0 ? glSpread(.3 * dv) : u >= 1 ? glFlop(t) : glReady(t);
      Object.assign(o, u < 1 ? { eyes: 'eyes_white_wide', mouth: 'talk_I', target: 'ball', pupil: .7 } : { emo: 'cry', v: 1, look: [-.4, -.1] });
    } else if (τ >= S3 && τ < S4) {
      X = .5; D = 1.3;
      if (τ < SHOT1 + .05) { X = .5 + .5 * sin(τ * 4); Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_M2', target: 'ball' }); o.gl = glReady(t); }
      else if (τ < NET1 + .5) { const u = seg(τ, SHOT1 + .05, NET1 + .25); X = lerp(.5, 2.6, ease.o(u)); o.air = .7 * sin(PI * u); o.rot = .6 * ease.o(u); o.gl = glSpread(sin(PI * u));   // dives late, to the wrong side
        Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_I', target: 'ball', pupil: .7 }); if (u >= 1) { o.sx *= 1.15; o.sy *= .85; } }
      else if (τ < SHOT2) { const u = seg(τ, NET1 + .5, SHOT2 - .1); X = lerp(2.6, .3, ease.io(u)); o.rot = lerp(.6, 0, ease.io(u)); if (u > 0 && u < 1) o.air = .25 * abs(sin(t * 10));
        Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'anger_1_mouth', target: 'ball' }); o.gl = glReady(t); o.sweat = 1; }
      else { const u = seg(τ, SHOT2 + .35, NET2 - .05); X = lerp(.3, 3.0, ease.o(u)); o.air = 1.0 * sin(PI * u); o.rot = .9 * ease.o(u); D = 1.3 - .8 * u;   // the wrong way again, into his own net
        o.gl = u > 0 && u < 1 ? glSpread(sin(PI * u)) : u >= 1 ? glFlop(t) : glReady(t); o.sweat = 1;
        if (u >= 1) { o.sx *= 1.16; o.sy *= .84; Object.assign(o, { emo: 'cry', v: 2, look: [-.3, -.1] }); }
        else Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'horror_2_mouth', target: 'ball', pupil: .6 }); }
    } else o.off = true;
    return Object.assign(o, { X, D });
  }
  function stSGK(T) {   // Saudi keeper — only the penalty: sways, dives the wrong way
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 2.2);
    const o = { id: SGK, R: RSK, t, flagDraw: saFlag, sx: bsx, sy: bsy, rot: 0, air: 0, world: 'L' };
    let X = 0, D = 104.0;
    if (τ >= S2 && τ < S3) {
      if (τ < KICK1 - .12) { X = .7 * sin(τ * 5.5); o.air = .15 * abs(sin(t * 7)); o.gl = { L: [-1.5, -.6 + .2 * sin(t * 11), -.9], R: [1.5, -.6 - .2 * sin(t * 11), .9] };
        Object.assign(o, τ < WHIS ? { eyes: 'eyes_white_angry', mouth: 'anger_2_mouth', target: MES } : { eyes: 'eyes_white_wide', mouth: 'talk_M', target: 'ball', pupil: 1.1 }); }
      else { const u = seg(τ, KICK1 - .12, KICK1 + .4); X = lerp(.7 * sin((KICK1 - .12) * 5.5), -3.4, ease.o(u)); o.air = 1.2 * sin(PI * u); o.rot = -.95 * ease.o(u); o.gl = u < 1 ? glSpread(sin(PI * u)) : glFlop(t);
        if (u >= 1) { o.sx *= 1.16; o.sy *= .84; o.rot = -.95; }
        Object.assign(o, τ < NETP + .1 ? { eyes: 'eyes_white_wide', mouth: 'shock_3_mouth', target: 'ball', pupil: .6 } : { emo: 'anger', v: 2, look: [.5, -.1] }); }
    } else o.off = true;
    return Object.assign(o, { X, D });
  }
  function stSHE(T) {   // al-Shehri — fast, light, boots: dribbles in, scores low, runs off celebrating
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 3.1);
    const o = { id: SHE, R: RSH, t, flagDraw: saFlag, sx: bsx, sy: bsy, rot: 0, air: 0, boots: 1, world: 'L' };
    let X = -9, D = 22;
    if (τ >= S3 && τ < DAW0 + .3) {
      if (τ < SHOT1) { const u = seg(τ, S3, SHOT1); X = lerp(-11, -5.0, u); D = lerp(23, 11.5, u); o.air = .3 * abs(sin(t * 12)); o.rot = .1 + .08 * sin(t * 12); o.sx *= 1 + .05 * sin(t * 24); o.sy *= 1 - .05 * sin(t * 24);
        Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'smirk_2_mouth', target: 'ball' }); }
      else if (τ < NET1 + .1) { X = -5.0; D = 11.5; const k = pulse(τ - SHOT1, .03, .15); o.rot = -.4 * k; o.sx *= 1 + .1 * k;
        Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_FV', target: 'ball', pupil: 1.1 }); }
      else { const u = seg(τ, NET1 + .1, DAW0 + .3); X = lerp(-5.0, -17, ease.i(u)); D = lerp(11.5, 15, u); o.air = .6 * abs(sin(t * 9)); o.rot = -.15 * sin(t * 9);   // runs off left, jumping
        Object.assign(o, { emo: 'laugh', v: 2, look: [-.3, -.2] }); }
    } else o.off = true;
    return Object.assign(o, { X, D });
  }
  // al-Dawsari: Lusail (hook, S3) and Riyadh (S4, S5 bottom: in the hammock with tea)
  const RX = 1000;   // Riyadh world offset (x)
  const HAMP = { x: RX + .3, d: 7.0, h: .95, R: .32 };   // the hammock's lowest part (world): bottom h, half-height R
  const SIPA = 11.05;   // fix1: the first sip (the wide hammock frame), SIP = the second
  // fix1: the hammock swings visibly in the wide frame (WIDE0 … S5): extra sideways swing of the bed + rider (m), 0 outside — S4 start and S5 as before
  const hamX = T => .22 * seg(T, WIDE0, WIDE0 + .35) * (1 - seg(T, S5 - .45, S5)) * sin(T * 1.6);
  function stDAW(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 4.4);
    const o = { id: DAW, R: RDW, t, flagDraw: saFlag, sx: bsx, sy: bsy, rot: 0, air: 0, world: 'L' };
    let X = 6.5, D = 17.5;
    if (τ < S2) {   // HOOK: far behind, he has just shot (τ −0.8) and now leaps, celebrating
      if (τ < KICK0) { const u = seg(τ, -1.3, KICK0); X = lerp(12, C2P0[0] + .7, u); D = lerp(21, C2P0[1] + .9, u); o.air = .25 * abs(sin(t * 11)); Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'talk_M', target: 'ball' }); }
      else if (τ < NET0) { X = C2P0[0] + .7; D = C2P0[1] + .9; const k = pulse(τ - KICK0, .03, .15); o.rot = -.35 * k; Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_O', target: 'ball', pupil: 1.1 }); }
      else { X = C2P0[0] + .7 - 1.5 * seg(τ, NET0, S2); D = C2P0[1] + .9; o.air = 1.2 * abs(sin((τ - NET0) * 6.5)); Object.assign(o, { emo: 'laugh', v: 3, look: [-.2, -.3] }); }
    } else if (τ >= S3 && τ < S4) {
      if (τ < DAW0) o.off = true;
      else if (τ < SHOT2) { const u = seg(τ, DAW0, SHOT2); X = lerp(15, C2P0[0] + .7, ease.o(u)); D = lerp(24, C2P0[1] + .9, ease.o(u)); o.air = .25 * abs(sin(t * 11)); o.rot = .1 * sin(t * 11);
        Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'talk_M', target: 'ball' }); }
      else if (τ < NET2) { X = C2P0[0] + .7; D = C2P0[1] + .9; const k = pulse(τ - SHOT2, .03, .18); o.rot = -.4 * k + .1 * seg(τ, SHOT2 + .2, NET2); o.sx *= 1 + .1 * k;
        Object.assign(o, { eyes: 'eyes_white_wide', mouth: τ < SLOW0 ? 'talk_FV' : 'talk_U', target: 'ball', pupil: 1.15 }); }
      else { X = C2P0[0] + .7 - 2.2 * ease.o(seg(τ, NET2, S4)); D = C2P0[1] + .9 - 1.5 * seg(τ, NET2, S4); o.air = 1.3 * abs(sin((τ - NET2) * 6.5)); Object.assign(o, { emo: 'laugh', v: 1, look: [-.25, -.3] }); }
    } else if (T >= S4 && T < FLIP) {   // RIYADH: lies in the hammock, tea; sips on beat 19; salutes the cup in S5
      o.world = 'R'; X = HAMP.x; D = HAMP.d; o.onHam = 1; o.cup = 1;
      const sway = sin(t * 1.6), hx = hamX(T); X += .12 * sway + hx; o.rot = -.22 + .05 * sway + .5 * hx; o.sx *= 1.1; o.sy *= .9;
      o.H = HAMP.h + 2 * HAMP.R;   // bottom of the ball on the hammock
      const sp = seg(T, SIP, SIP + .63), spA = seg(T, SIPA, SIPA + .7), sipK = Math.max(sin(PI * sp), sin(PI * spA));   // fix1: a first sip at 11.05 s
      o.sipNear = T >= SIPA && T < SIPA + .7 ? 1 : 0;
      if (T >= SIPA && T < SIPA + .7) Object.assign(o,spA > .2 && spA < .85 ? { eyes: 'idle_closed', mouth: 'talk_U' } : { emo: 'smile', v: 1, look: [.2, -.15] });
      else if (T < SIP) Object.assign(o, { emo: 'smile', v: 1, look: [.15, -.1] });
      else if (T < SIP + .63) Object.assign(o, { eyes: 'idle_closed', mouth: 'talk_U' });
      else if (T < SALUTE) Object.assign(o, { emo: 'smirk', v: 2, look: [.2, -.05] });
      else Object.assign(o, { emo: 'laugh', v: 1, look: [-.1, -.35] });
      o.sip = sipK; o.salute = T >= S5 ? ease.o(seg(T, SALUTE - .1, SALUTE + .25)) * (1 - seg(T, SALUTE + 1.2, SALUTE + 1.6)) : 0;
      if (T >= EYE && T < SALUTE) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_2_mouth', gaze: [-.6, -.9] });
    } else o.off = true;
    return Object.assign(o, { X, D });
  }
  const KINGP = { x: RX - 5.85, d: 4.9 };
  function stKING(T) {   // the King — a short moment in S4: hops to the calendar, circles the day (red marker), proud
    const t = T, [bsx, bsy] = breath(t, 5.5);
    const o = { id: KING, R: RKG, t, flagDraw: saFlag, sx: bsx, sy: bsy, rot: 0, air: 0, crown: 1, marker: 1, world: 'R' };
    let X = KINGP.x, D = KINGP.d;
    if (T >= S4 && T < S5) {
      const inU = seg(T, S4, RING0 - .05); X = lerp(KINGP.x - 3.0, KINGP.x, ease.o(inU)); if (inU < 1) o.air = .45 * abs(sin(inU * PI * 2));
      if (T < RING0) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_3_mouth', target: 'cal' });
      else if (T < RING1) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_rest', target: 'marker', pupil: 1.1 });
      else { const p = pulse(T - PROUD, .05, .3); o.air = .5 * p; o.sy *= 1 + .08 * p; Object.assign(o, { emo: 'laugh', v: 2, look: [.25, -.3] }); }
      o.mk = T < RING0 ? 0 : T < RING1 ? seg(T, RING0, RING1) : 1;   // the ring 0…1
    } else o.off = true;
    return Object.assign(o, { X, D });
  }

  // ---------- the match ball ----------
  const flight = (T, t0, t1, a, b, hPk) => { const u = seg(T, t0, t1); return { X: lerp(a[0], b[0], u), D: lerp(a[1], b[1], u), H: lerp(a[2], b[2], u) + 4 * hPk * u * (1 - u), u }; };
  function ballAt(T) {
    const τ = hookτ(T);
    if (τ < S2) {   // HOOK: the curler
      if (τ < KICK0) return { X: C2P0[0], D: C2P0[1], H: RBALL, rot: 0, off: τ < -1.3 };
      if (τ < NET0) { const u = cl(hookU(τ), 0, 1), p = bez(u, C2P0, C2P1, C2P2); return { X: p[0], D: p[1], H: p[2], rot: τ * 18, air: true, curl: 1 }; }
      const bu = bulge(τ, NET0, CORN2[0], CORN2[2], 1.25), a = bu ? bu.a : 0, dr = ease.i(seg(τ, NET0 + .35, NET0 + .8));   // rides the bulge at us, then drops into the net
      return { X: CORN2[0], D: lerp(-2.2 - 1.5 * a + RBALL, -1.4, dr), H: lerp(CORN2[2], RBALL, dr) + .3 * abs(sin(dr * 6)) * dr * (1 - dr), rot: τ * 3, hook: 1 };
    }
    if (τ < S3) {   // the penalty
      if (τ < KICK1) return { X: 0, D: 94, H: RBALL, rot: 0 };
      if (τ < NETP) return { ...flight(τ, KICK1, NETP, [0, 94, RBALL], PEN, .3), rot: τ * 16, air: true };
      const u = ease.o(seg(τ, NETP, NETP + .5)); return { X: PEN[0], D: lerp(PEN[1], 106.8, u), H: lerp(PEN[2], RBALL, u * u), rot: τ * 2 };
    }
    if (τ < S4) {
      if (τ < SHOT1) { const S = stSHE(T); return { X: S.X + .9, D: S.D - 1.9 - .35 * abs(sin(τ * 6)), H: RBALL, rot: -S.D / RBALL }; }
      if (τ < NET1) return { ...flight(τ, SHOT1, NET1, [-4.1, 9.6, RBALL], LOW1, .05), rot: τ * 20, air: true };
      if (τ < SHOT2 - .6) { const u = ease.o(seg(τ, NET1, NET1 + .5)); return { X: LOW1[0], D: lerp(LOW1[1], -2.0, u), H: RBALL, rot: τ * 2 }; }
      if (τ < SHOT2) { const Dw = stDAW(T); return { X: Dw.X - 1.0, D: Dw.D - 1.6, H: RBALL, rot: -Dw.D / RBALL, off: Dw.off }; }
      if (τ < NET2) { const p = bez(s3U(τ), C2P0, C2P1, C2P2); return { X: p[0], D: p[1], H: p[2], rot: τ * 18, air: true, curl: 1 }; }
      const u = ease.o(seg(τ, NET2, NET2 + .55)); return { X: CORN2[0], D: lerp(CORN2[1] - .8, -1.6, u), H: lerp(CORN2[2], RBALL, u * u) + .4 * abs(sin(u * 7)) * (1 - u), rot: τ * 3 };
    }
    return { off: true };
  }

  // ---------- RIYADH (S4, S5 bottom) ----------
  const RGROUND = [[RX - 400, -60], [RX + 400, -60], [RX + 400, 900], [RX - 400, 900]];
  // buildings as world billboards (a plane at distance d), drawn from P3 so they move with the camera
  function bldPath(c, pts, d) { c.beginPath(); pts.forEach(([x, h], i) => { const [sx, sy] = P3(x, d, h); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.closePath(); }
  function kingdomCentre(c, T) {   // 302 m: a tapering ellipse-plan tower; the top third an open inverted parabola with the sky bridge
    const X0 = RX + 20, Dd = 215, W = 33, Hh = 302, HO = 205;   // the opening starts at HO
    const prof = h => W * (1 - .12 * h / Hh);   // half-width at height h
    const outer = []; for (let k = 0; k <= 20; k++) { const h = Hh * k / 20; outer.push([X0 - prof(h), h]); }
    // the top of each arm: the parabola meets the outer edge at the top
    const right = outer.map(([x, h]) => [2 * X0 - x, h]).reverse();
    // the whole silhouette with the hole (evenodd)
    c.save();
    bldPath(c, [...outer, ...right], Dd);
    const hole = []; for (let k = 0; k <= 24; k++) { const u = k / 24, xx = lerp(-1, 1, u), hw = prof(Hh) * .78; hole.push([X0 + xx * hw, Hh - (Hh - HO) * (1 - xx * xx) * 1.02]); }
    hole.forEach(([x, h], i) => { const [sx, sy] = P3(x, Dd, h + 3); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.closePath();
    const [gx0] = P3(X0 - W, Dd, 0), [gx1] = P3(X0 + W, Dd, 0), [, gyT] = P3(X0, Dd, Hh), [, gyB] = P3(X0, Dd, 0);
    const g = c.createLinearGradient(gx0, 0, gx1, 0); g.addColorStop(0, '#E3EEF6'); g.addColorStop(.38, '#9FB9CE'); g.addColorStop(.5, '#6F8DA6'); g.addColorStop(.62, '#4F6A84'); g.addColorStop(1, '#33475C');
    c.fillStyle = g; c.fill('evenodd');
    c.clip('evenodd');
    // glass: window rows, a moving sun reflection, a darker right half (the other face of the ellipse)
    c.strokeStyle = 'rgba(30,50,70,.35)'; c.lineWidth = Math.max(1, (gyB - gyT) / 300);
    for (let k = 1; k < 60; k++) { const h = Hh * k / 60, [ax, ay] = P3(X0 - W, Dd, h), [bx2, by] = P3(X0 + W, Dd, h); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx2, by); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.18)'; for (let k = -10; k <= 10; k++) { const [ax, ay] = P3(X0 + k * W / 11, Dd, 0), [bx2, by] = P3(X0 + k * W / 11 * .88, Dd, Hh); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx2, by); c.stroke(); }
    const rf = .5 + .5 * sin(T * .7), [rx0, ry0] = P3(X0 - W * .6, Dd, Hh * (.2 + .3 * rf)), [rx1, ry1] = P3(X0 - W * .1, Dd, Hh * (.55 + .3 * rf));
    const rg = c.createLinearGradient(rx0, ry0, rx1, ry1); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(.5, 'rgba(255,252,235,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(-500, -500, 2100, 3000);
    c.restore();
    // the sky bridge across the opening (≈ 300 m up in the real one; drawn a little lower, inside the arch)
    const span = (Hh - HO) * 1.02, bh = HO + (Hh - HO) * .62, hwB = Math.sqrt(cl((bh - (Hh - span)) / span)) * prof(Hh) * .78;
    bldPath(c, [[X0 - hwB - 2, bh - 3], [X0 + hwB + 2, bh - 3], [X0 + hwB + 2, bh + 3], [X0 - hwB - 2, bh + 3]], Dd); c.fillStyle = '#5C7891'; c.fill(); c.strokeStyle = '#22303E'; c.lineWidth = 2; c.stroke();
    // outline
    c.save(); bldPath(c, [...outer, ...right], Dd); c.strokeStyle = '#1E2A36'; c.lineWidth = Math.max(2, (gyB - gyT) / 260); c.stroke(); c.restore();
    c.save(); c.beginPath(); hole.forEach(([x, h], i) => { const [sx, sy] = P3(x, Dd, h + 3); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.strokeStyle = '#1E2A36'; c.lineWidth = Math.max(2, (gyB - gyT) / 260); c.stroke(); c.restore();
    const [kx0, ky0] = P3(X0 - W, Dd, 0), [kx1] = P3(X0 + W, Dd, 0), [, ky1] = P3(X0, Dd, Hh); bx(c, 'kingdom_centre', kx0, ky1, kx1, ky0);
  }
  function faisaliah(c, T) {   // 267 m: a slim pyramid of four legs, the golden ball near the top, a spire
    const X0 = RX - 95, Dd = 330, W = 26, Hh = 240;
    const L = [[X0 - W, 0], [X0 - W * .12, Hh * .86], [X0 + W * .12, Hh * .86], [X0 + W, 0]];
    bldPath(c, L, Dd); const [gx0] = P3(X0 - W, Dd, 0), [gx1] = P3(X0 + W, Dd, 0), g = c.createLinearGradient(gx0, 0, gx1, 0);
    g.addColorStop(0, '#D7E3EA'); g.addColorStop(.48, '#8FA7B8'); g.addColorStop(.52, '#5E7486'); g.addColorStop(1, '#3E5162'); c.fillStyle = g; c.fill(); c.strokeStyle = '#1E2A36'; c.lineWidth = 2; c.stroke();
    c.save(); bldPath(c, L, Dd); c.clip(); c.strokeStyle = 'rgba(30,45,60,.35)'; c.lineWidth = 1.2;
    for (let k = 1; k < 34; k++) { const h = Hh * .86 * k / 34, w = W * (1 - .88 * k / 34), [ax, ay] = P3(X0 - w, Dd, h), [bx2, by] = P3(X0 + w, Dd, h); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx2, by); c.stroke(); } c.restore();
    const [sx, sy, s] = P3(X0, Dd, Hh * .9), R = 9.5 * s;   // the golden globe
    const gg = c.createRadialGradient(sx - R * .35, sy - R * .35, R * .1, sx, sy, R); gg.addColorStop(0, '#FFF4C2'); gg.addColorStop(.45, '#E8B53A'); gg.addColorStop(1, '#8A5A0E');
    c.fillStyle = gg; c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill(); c.strokeStyle = '#4A300A'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#6E7F8C'; c.lineWidth = Math.max(2, 1.6 * s); c.beginPath(); c.moveTo(...P3(X0, Dd, Hh * .94)); c.lineTo(...P3(X0, Dd, Hh * 1.11)); c.stroke();
  }
  const CITY = Array.from({ length: 70 }, (_, i) => ({ x: RX - 520 + i * 15 + 8 * hash(i * 2.1), w: 6 + 9 * hash(i * 4.3), h: 8 + 34 * hash(i * 7.7) * hash(i * 1.3 + 2), d: 300 + 140 * hash(i * 5.9), dome: hash(i * 9.3) < .12 }));
  function city(c, T) {   // sand-coloured blocks with windows and shadowed sides, far behind the dune
    const list = CITY.slice().sort((a, b) => b.d - a.d);
    for (const b of list) { const [ax, ay] = P3(b.x - b.w, b.d, 0), [bx2] = P3(b.x + b.w, b.d, 0), [, ty] = P3(b.x, b.d, b.h), [sx2] = P3(b.x + b.w + b.w * .4, b.d + 6, 0);
      if (bx2 < -50 || ax > 1130) continue;
      const hz = cl((b.d - 300) / 140) * .35;
      c.fillStyle = mixc('#D9B98A', 1, hz); c.fillRect(ax, ty, bx2 - ax, ay - ty);
      c.fillStyle = mixc('#A88458', 1, hz); c.fillRect(bx2, ty + 2, sx2 - bx2, ay - ty - 2);
      c.fillStyle = `rgba(70,60,50,${.45 - hz})`; const ww = Math.max(1.5, (bx2 - ax) / 7); for (let yy = ty + 4; yy < ay - 4; yy += ww * 2.2) for (let xx = ax + ww; xx < bx2 - ww; xx += ww * 2) c.fillRect(xx, yy, ww * .8, ww);
      if (b.dome) { c.fillStyle = mixc('#E6CC9C', 1, hz); c.beginPath(); c.arc((ax + bx2) / 2, ty, (bx2 - ax) * .35, PI, TAU); c.fill(); } }
  }
  function sandWorld(c, T) {   // the near dune (ripples, light and shadow) — the ground the heroes stand on
    const pts = []; for (let k = 0; k <= 40; k++) { const x = RX - 60 + k * 3; pts.push([x, 26, 1.2 + .9 * sin(k * .5) + .5 * sin(k * 1.7)]); }
    fillPoly(c, [[RX - 400, 90, 0], [RX + 400, 90, 0], [RX + 400, -60, 0], [RX - 400, -60, 0]], '#E4C48F');
    c.beginPath(); const q = addPoly(c, [[RX - 400, 230, 0], [RX + 400, 230, 0], [RX + 400, 26, 0], [RX - 400, 26, 0]]); if (q) { const g = c.createLinearGradient(0, Math.min(...q.map(p => p[1])), 0, Math.max(...q.map(p => p[1]))); g.addColorStop(0, '#E9D2A6'); g.addColorStop(1, '#DDBB82'); c.fillStyle = g; c.fill(); }
    fillPoly(c, [[RX - 400, 26, 0], [RX + 400, 26, 0], [RX + 400, -60, 0], [RX - 400, -60, 0]], '#E2BE84');
    c.strokeStyle = 'rgba(160,110,50,.35)'; c.lineWidth = 2.5;   // wind ripples
    for (let k = 0; k < 26; k++) { const d = -6 + k * 1.3, p = []; for (let j = 0; j <= 30; j++) { const x = RX - 30 + j * 2; p.push([x, d + .35 * sin(j * .8 + k * 1.3 + T * .2), .01]); } c.beginPath(); line3(c, p); c.stroke(); }
    // drifting sand wisps (background life)
    c.fillStyle = 'rgba(255,240,210,.35)'; for (let k = 0; k < 14; k++) { const u = (T * .25 + k / 14) % 1, [x, y, s, Z] = P3(RX - 25 + 50 * u, 2 + 20 * hash(k * 3.3), .2 + .4 * hash(k)); if (Z < 1) continue; c.beginPath(); c.ellipse(x, y, 1.4 * s, .12 * s, 0, 0, TAU); c.fill(); }
    if (window.TL) TL.ground('land', RGROUND);
  }
  // heat shimmer over the horizon
  function shimmer(c, T) { const [, hy] = P3(CAM.e[0], CAM.e[1] + 300, 0); c.fillStyle = 'rgba(255,244,220,.22)'; for (let k = 0; k < 6; k++) { const y = hy - 6 - k * 5 + 2 * sin(T * 3 + k); c.fillRect(-20, y, 1120, 2); } }
  const PALMS = [{ x: RX - 3.1, d: 7.3, h: 7.4, sw: 0 }, { x: RX + 3.7, d: 7.6, h: 7.0, sw: 1.7 }, { x: RX - 9.5, d: 14, h: 8.4, sw: 3.1 }, { x: RX + 11, d: 16, h: 8.0, sw: 4.6 }];
  function palm(c, T, p) {   // props saudi_holiday_date_palm, base on the sand; the crown sways (the picture bends a little)
    const [x, y, s, Z] = P3(p.x, p.d, 0); if (Z < 1) return; const w = p.h * .78 * s, sway = .03 * sin(T * 1.3 + p.sw);
    shadow(c, x + .6 * s, y, 1.6 * s, .35, flatAt(p.x, p.d), '90,60,20');
    PSPR.draw(c, 'saudi_holiday_date_palm', x, y, w, { ax: .48, ay: .985, rot: sway });
    return [x, y, s];
  }
  function hammock(c, T, D, lipY = null) {   // props saudi_holiday_hammock between the two near palms (its ropes at the trunks); lipY → only the front lip below lipY (over the rider)
    const [x0, y0] = P3(PALMS[0].x + .1, PALMS[0].d, 3.6), [x1, y1] = P3(PALMS[1].x - .1, PALMS[1].d, 3.5), w = (x1 - x0) * 1.08, sw = D ? .1 * sin(T * 1.6) : 0;
    const hx = D ? hamX(T) : 0, cx = (x0 + x1) / 2 + hx * P3(HAMP.x, HAMP.d, HAMP.h)[2];   // fix1: the bed swings sideways with the rider
    c.save(); if (lipY != null) { c.beginPath(); c.rect(-200, lipY, 1480, 3000); c.clip(); }
    PSPR.draw(c, 'saudi_holiday_hammock', cx, (y0 + y1) / 2 - 8 + 2 * abs(hx) * P3(HAMP.x, HAMP.d, HAMP.h)[2] * .15, w, { ax: .5, ay: .12, sy: .62, rot: sw * .1 - .12 * hx, id: lipY == null ? HAM : undefined });
    c.restore();
    if (lipY == null && window.TL) TL.place(c, HAM, { x: HAMP.x, d: HAMP.d, h: HAMP.h, R: HAMP.R });
  }
  // camel: the picture + a chewing jaw (the muzzle piece moves), blinks, the tail swings
  const CAMP = { x: RX + 1.3, d: 4.9, w: 1.4 };   // final 21.12: in FRONT of the right palm (was x +4.6, d 8.0 — behind the trunk, cut by the edge), beside the hammock, same size on screen
  function camel(c, T) {
    const X = CAMP.x, Dd = CAMP.d, [x, y, s, Z] = P3(X, Dd, 0); if (Z < 1) return; const w = CAMP.w * s, im = PSPR.IMG.saudi_holiday_camel, h = w * im.height / im.width;
    shadow(c, x, y, 1.3 * s, .4, flatAt(X, Dd), '90,60,20');
    const L = x - w * .5, Tp = y - h * .985, br = 1 + .01 * sin(T * 2.4);
    c.save(); c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0);   // face left, to the hammock
    c.translate(L, Tp + h); c.scale(1, br); c.translate(-L, -(Tp + h));
    // body without the tail and the lower muzzle (evenodd: the jaw box is cut out of the body box)
    const JX = L + w * .8, JY = Tp + h * .2, JW = w * .2, JH = h * .085;
    c.save(); c.beginPath(); c.rect(L + w * .1, Tp, w * .9, h); c.rect(L, Tp + h * .7, w * .1, h * .3); c.rect(JX, JY, JW, JH); c.clip('evenodd'); c.drawImage(im, L, Tp, w, h); c.restore();
    // tail swings round its root
    { const a = .25 * sin(T * 2.6); c.save(); c.translate(L + w * .1, Tp + h * .42); c.rotate(a); c.translate(-(L + w * .1), -(Tp + h * .42)); c.beginPath(); c.rect(L - w * .02, Tp + h * .4, w * .13, h * .3); c.clip(); c.drawImage(im, L, Tp, w, h); c.restore(); }
    // the jaw: the lower muzzle moves down / sideways (chewing); fix1: bigger in the wide frame
    { const big = 1 + 1.6 * seg(T, WIDE0, WIDE0 + .3) * (1 - seg(T, S5 - .3, S5)), ch = sin(T * 7.5), jx = w * .012 * big * sin(T * 3.7), jy = h * .012 * big * Math.max(0, ch); c.save(); c.beginPath(); c.rect(JX, JY, JW, JH); c.clip(); c.drawImage(im, L + jx, Tp + jy, w, h); c.restore(); }
    // blink: the eyelid closes over the eye
    { const bl = (T * .45 + .3) % 1, k = bl < .05 ? sin(PI * bl / .05) : 0; if (k > .05) { c.fillStyle = '#C89A5E'; c.strokeStyle = '#4A2E12'; c.lineWidth = .006 * w; const ex = L + w * .752, ey = Tp + h * .13, er = w * .045;
      c.beginPath(); c.ellipse(ex, ey - er * (1 - k), er * 1.1, er * k, 0, 0, TAU); c.fill(); c.stroke(); } }
    c.restore();
    ob(c, 'camel', x, y - h * .5, h * .5);
    if (window.TL) TL.place(c, 'верблюд', { x: X, d: Dd, h: 0, R: h / s / 2 });
  }
  // the calendar nailed to the left palm's trunk; the baked red ring of the picture is painted over — the King draws his own
  const CALP = { x: RX - 3.75, d: 6.0, h: 1.15, w: 2.3 };
  function easel(c) {   // the wooden stand on the sand: two front legs from the calendar's bottom corners, a back leg, a ledge
    const leg = (a, b, wd) => { const [x0, y0, s0] = P3(...a), [x1, y1, s1] = P3(...b); c.lineCap = 'round';
      c.strokeStyle = '#3A220C'; c.lineWidth = wd * (s0 + s1) / 2 + 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = '#A8713A'; c.lineWidth = wd * (s0 + s1) / 2; c.stroke(); c.strokeStyle = 'rgba(255,220,160,.45)'; c.lineWidth = wd * (s0 + s1) / 6; c.stroke(); };
    const { x, d, h } = CALP;
    for (const [ax, gx] of [[-.85, -1.05], [.85, 1.05]]) { const [sx, sy, s] = P3(x + gx, d + .1, 0); shadow(c, sx, sy, .35 * s, .35, .3, '90,60,20'); }
    leg([x, d + .05, h + 2.3], [x, d + .9, 0], .09);
    leg([x - .85, d, h + .1], [x - 1.05, d + .1, 0], .1); leg([x + .85, d, h + .1], [x + 1.05, d + .1, 0], .1);
    leg([x - 1.1, d - .05, h], [x + 1.1, d - .05, h], .12);   // the ledge the calendar stands on
  }
  function calendar(c, T) {
    const [x, y, s, Z] = P3(CALP.x, CALP.d, CALP.h); if (Z < 1) return null; const w = CALP.w * s, im = PSPR.IMG.saudi_holiday_calendar, h = w * im.height / im.width, sw = .006 * sin(T * 1.1);
    easel(c);
    c.save(); c.translate(x, y - h * .5); c.rotate(sw); c.translate(-w / 2, -h / 2);
    c.drawImage(im, 0, 0, w, h);
    // cover the baked ring (cell centre ≈ .585, .585 of the picture), redraw a plain day cell
    const cxR = w * .585, cyR = h * .588, rr = w * .095;
    c.fillStyle = '#F1E9D6'; c.beginPath(); c.arc(cxR, cyR, rr * 1.18, 0, TAU); c.fill();
    c.fillStyle = '#DCD3BE'; c.strokeStyle = '#8B7E64'; c.lineWidth = w * .006; c.beginPath(); c.roundRect(cxR - w * .052, cyR - w * .05, w * .104, w * .1, w * .008); c.fill(); c.stroke();
    const m = c.getTransform();
    c.restore();
    bx(c, 'calendar', x - w / 2, y - h, x + w / 2, y);
    return { m, cxR, cyR, rr, w, h };
  }
  function ringOnCal(c, K, cal, k) {   // the red marker ring, drawn 0 → 1 (a hand-drawn loop with a small overshoot)
    if (!cal || k <= 0) return null; c.save(); c.setTransform(cal.m);
    const a0 = -2.2, N = 40, pts = []; for (let i = 0; i <= N * k; i++) { const u = i / N, a = a0 + u * TAU * 1.08, rr = cal.rr * (1 + .08 * sin(u * 9)); pts.push([cal.cxR + cos(a) * rr * 1.1, cal.cyR + sin(a) * rr]); }
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#D0141E'; c.lineWidth = cal.w * .022; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    const tip = pts[pts.length - 1]; const m = c.getTransform(); c.restore();
    return [m.a * tip[0] + m.c * tip[1] + m.e, m.b * tip[0] + m.d * tip[1] + m.f];
  }
  function marker(c, x, y, r, a, L = r * .9) {   // the red marker: tip at (x, y), body along angle a (held end pressed to the King's side)
    c.save(); c.translate(x, y); c.rotate(a); const W = r * .16;
    c.fillStyle = '#C8141C'; c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .03); c.beginPath(); c.roundRect(-W / 2, -L, W, L * .82, W * .3); c.fill(); c.stroke();
    c.fillStyle = '#F2F2F2'; c.fillRect(-W / 2 + 1, -L * .6, W - 2, L * .12);
    c.fillStyle = '#2A2A2A'; c.beginPath(); c.moveTo(-W * .4, -L * .18); c.lineTo(W * .4, -L * .18); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E0101A'; c.beginPath(); c.arc(0, -L * .02, W * .14, 0, TAU); c.fill(); c.restore(); }

  // ---------- camera ----------
  function poseOf(k, T) {
    const L = typeof k.L === 'function' ? k.L(T) : k.L; const [px, pd, ph, ax, ad, ah, F, roll = 0] = L, dx = ax - px, dd = ad - pd, dh = ah - ph;
    return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
  const C0 = [-2.6, -6.2, 2.0, -2.6, 6, 3.58, 1050, 0];        // HOOK: low, behind Argentina's net — the ball in the bulging net at us (≈ ⅓ width), Messi centre-low, keeper diving right
  const C0B = [-2.55, -6.05, 1.98, -2.55, 6, 3.5, 1075, 0];
  const CREW = [-3.5, 78, 6.0, 4, 126, 15, 900, 0];             // S2 start: from the penalty spot up at board B (the rewind)
  const CPEN = [-4.2, 86.4, 3.4, 1.9, 104, 1.4, 1000, 0];      // side-behind (left): Messi big right, the keeper flies left, the ball goes right
  const CPEN2 = [-4.0, 87.4, 3.3, 1.9, 104, 1.4, 1080, 0];      // push in to the kick
  const CLIE = T => [-2.1 + .35 * sin(T * 2.6), 99.5, 2.4 + .08 * sin(T * 2.9), -.5, 93.15, 1.75, 960, 0];    // fix1: from the goal side, close: Messi lying ≈ 45–65 % width at the centre, board 1:0 above him
  const CLIE2 = T => [-1.4 + .35 * sin(T * 2.6),97.9, 2.25 + .08 * sin(T * 2.9), -.5, 93.15, 1.7, 1060, 0];   // slow push-in all through the lie (linear — the frame never freezes)
  const sheCam = T => { const S = stSHE(T); return [S.X - 1.5, S.D + 8, 3.4, lerp(S.X, 0, .5), S.D - 9, 1.2, 880, 0]; };
  const CNET1 = [3.2, 13.5, 3.4, 1.2, -1, 1.8, 900, 0];         // after 48': the goal, keeper down, Messi waking in front
  const dawCam = T => { const Dw = stDAW(T); return [Dw.X + 3.2, Dw.D + 8.5, 3.4, lerp(Dw.X, 0, .7), 0, 1.8, 860, 0]; };
  const curlCam = T => { const b = ballAt(T), sl = ease.io(seg(T, SLOW0 - .2, SLOW1)); return [lerp(b.X + 6, -1, .35 + .2 * sl), lerp(b.D + 10, 7, .4 + .25 * sl), lerp(4, 3.2, sl), lerp(b.X, CORN2[0], .4), b.D - 4, lerp(b.H, 2.6, .5), lerp(860, 1000, sl), 0]; };
  const CBRDA = [6.2, 14.0, 2.6, -6, -21.5, 14, 800, 0];        // 53' end: up at board A over the net, Messi in horror bottom
  const CBRDA2 = [6.1, 13.6, 2.6, -6, -21.5, 14.2, 820, 0];
  // Riyadh
  const RCAL = [RX - 4.1, -.9, 2.4, RX - 4.8, 6.5, 2.0, 930, 0];   // king + calendar on its stand
  const RCAL2 = [RX - 4.1, -.1, 2.4, RX - 4.8, 6.5, 2.1, 960, 0];
  const RWIDE = [RX + .9, -1.6, 1.3, RX + 2.3, 40, 10.0, 1000, 0];   // the main Riyadh frame: hammock + camel, Kingdom Centre ≈ 60 % of the frame height
  const RHAM = [RX + 1.4, 0, 1.4, RX + 2.0, 40, 9.2, 1120, 0];    // slow push-in on the hammock (camel at the right); fix1: linear, a bit deeper — the frame never stands
  // S5: top = Lusail (Messi with the cup at the centre circle), bottom = Riyadh hammock
  // looking across the pitch (along −x) — no score board in the frame
  const T_CUP0 = [5.6, 52.5, 3.8, 0, 52.5, 3.2, 900, 0], T_CUP = [6.4, 52.5, 2.6, 0, 52.5, 3.4, 760, 0], T_CUP2 = [6.0, 52.5, 2.6, 0, 52.5, 3.35, 780, 0];
  const B_HAM = [RX + .4, -.5, 1.7, RX + .4, 40, 4.6, 930, 0], B_HAM2 = [RX + .2, .2, 1.7, RX + .1, 40, 4.4, 960, 0];
  const CWHIP = [-5, -14, 5, -1.2, 6, 1.8, 700, 0];               // the loop: whip round behind Argentina's goal
  const CAMK = [
    { t: 0, L: C0 }, { t: S2 - .001, L: C0B, e: 'lin' },
    { t: S2, L: CREW }, { t: REW1, L: CPEN, e: 'o' }, { t: KICK1, L: CPEN2, e: 'io' }, { t: NETP + .1, L: CPEN2 },
    { t: FLOP, L: CLIE, e: 'lin' }, { t: S3 - .001, L: CLIE2, e: 'lin' },
    { t: S3, L: sheCam }, { t: NET1, L: sheCam, e: 'lin' }, { t: NET1 + .35, L: CNET1, e: 'o' }, { t: DAW0 - .05, L: CNET1 },
    { t: DAW0 + .3, L: dawCam, e: 'o' }, { t: SHOT2, L: dawCam, e: 'lin' }, { t: SHOT2 + .3, L: curlCam, e: 'io' }, { t: NET2, L: curlCam, e: 'lin' },
    { t: NET2 + .35, L: CBRDA, e: 'o' }, { t: S4 - .001, L: CBRDA2, e: 'lin' } ];
  const RIYK = [ { t: S4, L: RCAL }, { t: PROUD, L: RCAL2, e: 'lin' }, { t: WIDE0, L: RWIDE, e: 'io' }, { t: S5 - .001, L: RHAM, e: 'lin' } ];
  const TOPK = [ { t: S5, L: T_CUP0 }, { t: S5 + .9, L: T_CUP, e: 'o' }, { t: LOOP0, L: T_CUP2, e: 'lin' }, { t: FLIP, L: CWHIP, e: 'i' }, { t: END, L: C0, e: 'o' } ];
  const BOTK = [ { t: S5, L: B_HAM }, { t: LOOP0, L: B_HAM2, e: 'lin' } ];
  function interp(ks, T) {
    if (T <= ks[0].t) return poseOf(ks[0], T);
    for (let i = 1; i < ks.length; i++) if (T <= ks[i].t) { const a = ks[i - 1], b = ks[i], s = seg(T, a.t, b.t), u = b.e === 'lin' ? s : ease[b.e || 'io'](s);
      const p = poseOf(a, T), q = poseOf(b, T); let dp = q.psi - p.psi; dp = ((dp % 360) + 540) % 360 - 180;
      return { e: p.e.map((v, j) => lerp(v, q.e[j], u)), psi: p.psi + dp * u, th: lerp(p.th, q.th, u), F: Math.exp(lerp(Math.log(p.F), Math.log(q.F), u)), roll: lerp(p.roll, q.roll, u) }; }
    return poseOf(ks[ks.length - 1], T);
  }
  // shakes and zoom kicks
  function camFx(T) { let sx = 0, sy = 0; const τ = hookτ(T);
    for (const [t0, a, d] of [[NET0, 22, .32], [KICK1, 8, .2], [NETP, 12, .28], [NET1, 14, .3], [NET2, 22, .36], [S4, 10, .25], [RING1, 5, .2], [TROPHY, 7, .25]]) { const u = (t0 === NET0 ? τ : T) - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    const z = 1 + .06 * pulse(τ - NET0, .03, .14) + .04 * pulse(T - NETP, .03, .12) + .05 * pulse(T - NET1, .03, .14) + .07 * pulse(T - NET2, .03, .16) + .03 * pulse(T - SC3, .03, .12) + .04 * pulse(T - RING1, .03, .15);
    return { sx, sy, z: Math.max(1, z) }; }

  // ---------- heroes: drawing ----------
  function place(o) {
    if (o.off) return;
    const R = o.R, h0 = o.H != null ? o.H : 0, hC = h0 + R + (o.air || 0);
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, h0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r, r, Z, gx, gy, s, flat: flatAt(o.X, o.D, h0), h0 });
  }
  const POS = {};
  function gazeOf(H, T) {
    if (H.gaze) return H.gaze;
    let tx, ty; const tg = H.target;
    if (!tg) return null;
    if (tg === 'cam') return [0, 0];
    if (POS[tg]) [tx, ty] = POS[tg]; else return [0, 0];
    const cx = H.x, cy = H.y - H.r * (H.sy || 1);
    const sc = FSPR.saccade(T, H.R * 3);
    const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (1.4 * H.r));
    return [cl(dx / d * m + sc[0] * .5, -1, 1), cl(dy / d * m + sc[1] * .5, -1, 1)];
  }
  function sweatFx(c, H, T) {
    const r = H.r, cx = H.x, cy = H.y - r * H.sy;
    PSPR.draw(c, 'effects_emotion_sweat', cx - .98 * r, cy - .8 * r + .05 * r * sin(T * 6), .8 * r, { rot: -.25, flip: true, id: 'sweat' });
  }
  function medalFx(c, H, T, cx, cy, r) {   // the gold medal (props football_2_medal) on the neck, a big «36»; it cracks in the hook
    const k = H.medalShake || 0, mx = cx + .05 * r + 6 * k * sin(T * 80), my = cy + .78 * r - .3 * r * (H.medalToss || 0), w = .62 * r;
    // fix1 (S2 lying): the medal swings on its ribbon and spins (x squash = cos of the spin), lazily tossed up on every beat
    const sw = H.medalSwing ? .3 * sin(T * 3.3) : .05 * sin(T * 2), cs = H.medalSpin != null ? cos(H.medalSpin) : 1, ws = Math.max(.12, abs(cs));
    c.save(); c.translate(mx, my - (H.medalSwing ? .5 * PSPR.h('football_2_medal', w) : 0)); if (H.medalSwing) c.rotate(sw); c.scale(ws, 1); c.translate(-mx, -my + (H.medalSwing ? .5 * PSPR.h('football_2_medal', w) : 0));   // swing round the ribbon top
    PSPR.draw(c, 'football_2_medal', mx, my, w, { rot: H.medalSwing ? 0 : sw, id: 'medal', holder: MES });
    const fy = my + PSPR.h('football_2_medal', w) * .2, fs = Math.round(w * .3);
    if (cs < 0) { c.restore(); return; }   // the back of the medal: no number
    c.font = `900 ${fs}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = fs * .16; c.strokeStyle = '#4A2A00'; c.strokeText('36', mx, fy); c.fillStyle = '#FFF6D0'; c.fillText('36', mx, fy);
    if (window.TL) TL.text(c, '36', mx - fs * .7, fy - fs * .5, mx + fs * .7, fy + fs * .5);
    if (H.crack) {   // the crack runs through the 36
      const u = seg(T, CRACK, CRACK + .12); c.strokeStyle = '#1A0E00'; c.lineWidth = Math.max(2.5, w * .035); c.lineCap = 'round'; c.lineJoin = 'round';
      const P = [[-.28, -.42], [-.06, -.12], [-.16, .05], [.08, .22], [-.02, .38], [.18, .5]].map(([a, b]) => [mx + a * w, fy + b * w * .9]), n = Math.max(2, Math.round(P.length * u));
      c.beginPath(); P.slice(0, n).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      if (u >= 1) { c.beginPath(); c.moveTo(P[2][0], P[2][1]); c.lineTo(P[2][0] + .14 * w, P[2][1] - .05 * w); c.moveTo(P[3][0], P[3][1]); c.lineTo(P[3][0] - .16 * w, P[3][1] + .1 * w); c.stroke(); }
      ob(c, 'crack', mx, fy, w * .3); }
    c.restore();
  }
  function steamTea(c, x, y, r, T) {   // the tea's steam: soft rising wisps
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const u = (T * .9 + i / 3) % 1, a = (1 - u) * .7; c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = r * (.07 + .05 * u); c.beginPath();
      for (let k = 0; k <= 8; k++) { const v = k / 8, yy = y - r * (.1 + .9 * u) * v - r * .9 * u, xx = x + (i - 1) * r * .12 + r * .08 * sin(v * 6 + T * 4 + i); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
    c.restore(); ob(c, 'steam', x, y - r * .5, r * .3); }
  function drawHero(c, H, T) {
    if (H.off || H.Z < .8) return;
    if (!H.onHam) shadow(c, H.gx, H.gy, H.r * 1.1, .42 * cl(1 - H.air / 3), H.flat * .9, H.world === 'R' ? '90,60,20' : '0,30,10');
    const r = H.r, b = { id: H.id, x: H.x, y: H.y, r, sx: H.sx, sy: H.sy, rot: H.rot, air: 0, t: T, flagDraw: H.flagDraw, shadow: 0, fear: H.fear || 0, faceOff: null };
    if (H.boots) { const st = sin(T * 12) * (H.air > .05 ? 1 : .3); PSPR.draw(c, 'football_2_boots', H.x - .05 * r, H.y + .05 * r, 1.0 * r, { rot: .12 * st, ay: .75, id: 'boots', holder: H.id }); }
    const shake = H.shake ? [3 * sin(T * 90), 3 * cos(T * 77)] : null; if (shake) { b.x += shake[0]; b.y += shake[1]; }
    const gz = gazeOf(H, T), look = H.look || (gz ? [gz[0] * .55, gz[1] * .4] : [0, 0]);
    let eyes = H.eyes, mouth = H.mouth, emo = H.emo || 'calm', v = H.v || 1;
    if (eyes && eyes.startsWith('eyes_white_') && !H.jolt) { const bl = FSPR.blink(T, H.R * 7, { noLook: true }); if (bl.eyes !== 'idle_open') eyes = bl.eyes; }
    const o = { look, eyes, mouth, gaze: gz || [0, 0], pupil: H.pupil ?? 1, jolt: H.jolt || 0, eyeY: H.eyeY, pitch: H.pitch, yaw: H.yaw };
    if (!eyes) delete o.eyes; if (!mouth) delete o.mouth;
    FSPR.ball(c, b, emo, v, o);
    const cx = b.x, cy = b.y - r * H.sy;
    if (H.gl) for (const [n, k] of [['football_1_gloves_L', 'L'], ['football_1_gloves_R', 'R']]) { const [gx, gy, ga, gs = 1] = H.gl[k];
      PSPR.draw(c, n, cx + gx * r, cy + gy * r, .78 * r * gs, { rot: ga * .6, id: k === 'R' ? 'gloves' : undefined, holder: H.id }); }
    if (H.armband) PSPR.draw(c, 'football_2_armband', cx - .9 * r, cy + .3 * r, .6 * r, { rot: -.5, id: 'armband', holder: H.id });
    if (H.medal) medalFx(c, H, T, cx, cy, r);
    if (H.crown) PSPR.draw(c, 'hats_1_crown', cx + .04 * r, cy - .95 * r + .03 * r * sin(T * 5), 1.05 * r, { ay: .8, rot: .06 * sin(T * 2.2), id: 'crown', holder: H.id });
    if (H.trophy > 0) { const k = H.trophy, tw = .8 * r, tx = cx + .02 * r, ty = cy - .9 * r - 1.6 * r * (1 - k);   // the World Cup lands and stands on top of his head, rocking with the hops
      c.save(); c.globalAlpha = cl(k * 3); PSPR.draw(c, 'football_1_trophy', tx, ty, tw, { ay: .97, rot: .1 * sin(T * 6.5), id: 'trophy', holder: H.id }); c.restore();
      const sp = (T * 1.7) % 1; if (sp < .18) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,170,${.8 * sin(PI * sp / .18)})`; const sx2 = tx + tw * .18, sy2 = ty - tw * 1.1; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? .04 * tw : .16 * tw; c.lineTo(sx2 + cos(a) * rr, sy2 + sin(a) * rr); } c.fill(); c.restore(); } }
    if (H.cup) {   // the tea cup (props food_props_tea_cup) at his side; lifted to the mouth on the sip, raised high on the salute
      const sp = H.sip || 0, sa = H.salute || 0, nr = H.sipNear ? 1 : 0, ux = cx + lerp(lerp(.98, .35 - .2 * nr, sp), 1.05, sa) * r, uy = cy + lerp(lerp(.28, .28 - .06 * nr, sp), -.85, sa) * r, w = .72 * r;   // fix1: the first sip comes right to the mouth
      PSPR.draw(c, 'food_props_tea_cup', ux, uy, w, { rot: -.5 * sp + .35 * sa + .04 * sin(T * 2), id: 'tea', holder: H.id });
      if (sp < .5) steamTea(c, ux - .06 * w, uy - .3 * w, w, T); }
    if (H.marker) {   // held end pressed to the King's right side; the tip on the calendar ring while drawing, else pointing up
      const base = [cx + .93 * r, cy + .12 * r], tip = H.tip || [base[0] + .25 * r, base[1] - .75 * r], L = Math.hypot(tip[0] - base[0], tip[1] - base[1]) + .08 * r;
      marker(c, tip[0], tip[1], r, Math.atan2(base[0] - tip[0], -(base[1] - tip[1])), Math.max(.7 * r, L)); ob(c, 'marker', (tip[0] + base[0]) / 2, (tip[1] + base[1]) / 2, .45 * r, { holder: H.id }); }
    if (H.sweat) sweatFx(c, H, T);
    POS[H.id] = [cx, cy];
  }

  // ---------- effects ----------
  function flash(c, T) { const τ = hookτ(T), a = .12 * pulse(τ - NET0, .02, .1) + .25 * pulse(T - NETP, .02, .1) + .3 * pulse(T - NET1, .02, .1) + .2 * pulse(T - SC3, .02, .1) + .35 * pulse(T - TROPHY, .02, .12); if (a < .01) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const W = c.canvas.width, H = c.canvas.height; c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,246,215,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
  function glitch(c, T) { const u = T - NET2; if (u < 0 || u > .08) return; const k = 1 - u / .08, cv = c.canvas, ks = cv.width / 1080;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 * k; c.drawImage(cv, 22 * ks * k, 0); c.globalAlpha = .35 * k; c.drawImage(cv, -18 * ks * k, 6 * ks * k);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const y = H * hash(i * 9.1 + Math.floor(u * 120)), hh = H * (.01 + .03 * hash(i * 3.3)); c.drawImage(cv, 0, y, W, hh, (hash(i * 5.7) - .5) * 80 * ks * k, y, W, hh); }
    c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${.55 * k})`; c.fillRect(0, 0, W, H); c.restore(); }
  // the smear of a whip-pan: the frame dragged sideways (drop 9.0, loop)
  function smear(c, T) { let k = 0, dir = 1;
    if (T >= S4 - .06 && T < S4 + .2) { k = T < S4 ? seg(T, S4 - .06, S4) : 1 - seg(T, S4, S4 + .2); dir = -1; }
    if (T >= LOOP0 && T < FLIP + .2) { k = T < FLIP ? seg(T, LOOP0 + .05, FLIP) : 1 - seg(T, FLIP, FLIP + .2); }
    if (k <= .01) return; const cv = c.canvas, ks = cv.width / 1080;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 1; i <= 6; i++) { c.globalAlpha = .22 * k; c.drawImage(cv, dir * i * 26 * ks * k, 0); } c.restore(); }
  // the rewind (S2 start): tracking lines, a slight blue-grey wash
  function rewindFx(c, T) { if (T < S2 || T >= REW1) return; const u = seg(T, S2, REW1), k = sin(PI * u);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const W = c.canvas.width, H = c.canvas.height;
    c.fillStyle = `rgba(40,60,90,${.18 * k})`; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const y = ((u * 3.3 + i * .21) % 1) * H; c.fillStyle = `rgba(255,255,255,${.25 * k})`; c.fillRect(0, y, W, H * .006); c.drawImage(c.canvas, 0, y, W, H * .02, 30 * k * (W / 1080), y, W, H * .02); }
    c.restore(); }
  function impact(c, T, x, y, t0, R0) {
    const u = seg(T, t0 - .02, t0 + .2); if (u <= 0 || u >= 1) return; const a = Math.min(1, 2.5 * sin(PI * u)), R = R0 * (1 + .6 * u);
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + .3, r0 = R * .6, r1 = R * (1 + .25 * (i % 2)); c.strokeStyle = INK; c.lineWidth = Math.max(5, R * .1); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(2.5, R * .05); c.stroke(); }
    c.restore(); }
  // confetti (props football_2_confetti) round the cup in S5
  const CONF = Array.from({ length: 26 }, (_, i) => ({ x: (hash(i * 3.7) - .5) * 9, d: 49 + hash(i * 5.1) * 9, h0: 3 + 4 * hash(i * 7.3), v: .8 + .8 * hash(i * 1.3), ph: hash(i * 9.1) * TAU, sz: 1.0 + .9 * hash(i * 2.9), t0: TROPHY - .1 + .6 * hash(i * 4.4) }));
  function confetti(c, T) {
    if (T < TROPHY - .1 || T >= FLIP) return; let tagged = false;
    for (const p of CONF) { const u = T - p.t0; if (u < 0) continue; const h = p.h0 + 1.5 * (1 - exp(-u * 4)) - .9 * p.v * ((u * .8) % 4); if (h < -1) continue;
      const [x, y, s, Z] = P3(p.x + .6 * sin(T * 2 + p.ph), p.d, h); if (Z < 1) continue;
      PSPR.draw(c, 'football_2_confetti', x, y, p.sz * s, { rot: T * 2 + p.ph, alpha: cl(u * 6), id: tagged || x < 40 || x > 1040 || y < 40 || y > 1880 ? undefined : (tagged = true, 'confetti') }); }
  }

  // ---------- the frame ----------
  function drawBall(c, T, b) {
    const [x, y, s] = P3(b.X, b.D, b.H), r = RBALL * s, [gx, gy] = P3(b.X, b.D, 0);
    shadow(c, gx, gy, Math.max(RBALL * s, 4) * 1.3, .4 * cl(1 - b.H / 8), flatAt(b.X, b.D));
    let trail = null;
    if (b.air) { trail = []; for (let i = 6; i >= 0; i--) { const bb = ballAt(Math.max(0, T - i * .03)); if (!bb.air || bb.off) continue; const p = P3(bb.X, bb.D, bb.H); if (p[3] > NEAR) trail.push([p[0], p[1]]); } }
    fball(c, x, y, r, b.rot, 'ball', trail);
    POS.ball = [x, y];
  }
  function placeTL(c, H) { if (!H.off && window.TL) TL.place(c, H.id, { x: H.X, d: H.D, h: (H.H || 0) + (H.air || 0), R: H.R * (H.sy || 1) }); }
  function lusail(c, T, heroes) {
    sky(c, T); stands(c, T); BBOX = null; for (const bd of BOARDS) boardDraw(c, T, bd); pitch(c); hoardings(c, T);
    const b = ballAt(T);
    heroes.forEach(place);
    for (const H of heroes) if (!H.off) POS[H.id] = [H.x, H.y - H.r * H.sy];
    if (!b.off) { const [x, y] = P3(b.X, b.D, b.H); POS.ball = [x, y]; }
    { const τ = hookτ(T); const [x, y] = P3(0, τ < S3 ? 106 : -1, 2.2); POS.goal = [x, y]; }
    const items = [];
    for (const H of heroes) if (!H.off) items.push({ z: H.Z, f: () => { drawHero(c, H, T); placeTL(c, H); } });
    if (!b.off) items.push({ z: toCam(b.X, b.D, b.H)[2], f: () => drawBall(c, T, b) });
    goalItems(c, items, 0, -1, netA(T)); goalItems(c, items, 105, 1, netB(T));
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    const τ = hookτ(T);
    for (const [t0, p] of [[NET0, CORN2], [KICK1, [0, 94, RBALL]], [NETP, PEN], [SHOT1, [-4.1, 9.6, RBALL]], [NET1, LOW1], [SHOT2, C2P0], [NET2, CORN2]]) { const tt = t0 === NET0 ? τ : T; if (tt < t0 - .03 || tt > t0 + .22) continue; const [x, y, s, Z] = P3(...p); if (Z > NEAR) impact(c, tt, x, y, t0, Math.max(40, 1.4 * s)); }
    confetti(c, T);
  }
  function riyadh(c, T, heroes) {
    sky(c, T, true); faisaliah(c, T); kingdomCentre(c, T); city(c, T); shimmer(c, T); sandWorld(c, T);
    heroes.forEach(place);
    for (const H of heroes) if (!H.off) POS[H.id] = [H.x, H.y - H.r * H.sy];
    const items = [];
    for (const p of PALMS.slice(2)) items.push({ z: toCam(p.x, p.d, 2)[2], f: () => palm(c, T, p) });
    items.push({ z: toCam(PALMS[0].x, PALMS[0].d, 2)[2], f: () => { palm(c, T, PALMS[0]); palm(c, T, PALMS[1]); const cal = calendar(c, T); POS.cal = cal ? [P3(CALP.x, CALP.d, CALP.h)[0], P3(CALP.x, CALP.d, CALP.h)[1]] : null;
      const K = heroes.find(h => h.id === KING); if (K && !K.off) { const tip = ringOnCal(c, K, cal, K.mk); K.tip = tip && K.mk < 1 ? tip : null; if (tip) POS.marker = tip; }
      const Dw = heroes.find(h => h.id === DAW); hammock(c, T, Dw && !Dw.off); } });
    items.push({ z: toCam(CAMP.x, CAMP.d, 1)[2], f: () => camel(c, T) });
    for (const H of heroes) if (!H.off) items.push({ z: H.Z - (H.onHam ? .6 : 0) - (H.id === KING ? .8 : 0), f: () => { drawHero(c, H, T); placeTL(c, H); if (H.onHam) hammock(c, T, true, H.y - .3 * H.r); } });
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
  }
  // which world, which camera
  function worldAt(c, T, which, ks) {
    if (which === 'L') { const heroes = [stMES(T), stAGK(T), stSGK(T), stSHE(T), stDAW(T)].filter(h => h.world === 'L'); lusail(c, T, heroes); }
    else { const heroes = [stDAW(T), stKING(T)].filter(h => h.world === 'R' && !h.off); riyadh(c, T, heroes); }
  }
  // S5 split: the wipe line (y of the boundary, top = Lusail)
  function splitY(T) {
    if (T < S5 || T >= FLIP) return null;
    const a = ease.o(seg(T, S5, WIPE1)), close = ease.i(seg(T, LOOP0, FLIP));
    return lerp(1920, 1000, a) + (1920 - 1000) * close;
  }
  function drawWorld(c, T, which, pose, ks, fx, clipY, dy = 0) {
    setCam(pose); if (window.TL) TL.setProject(P3);
    c.save();
    if (clipY) { c.beginPath(); c.rect(-200, clipY[0], 1480, clipY[1] - clipY[0]); c.clip(); }
    c.translate(540 + fx.sx, 960 + fx.sy + dy); c.rotate((pose.roll || 0) * D2R); c.scale(fx.z, fx.z); c.translate(-540, -960);
    worldAt(c, T, which, ks);
    c.restore();
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#E9D4A6'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const fx = camFx(T); if (window.TL) TL.cam(fx.z);
    if (T < S4) drawWorld(c, T, 'L', interp(CAMK, T), ks, fx);
    else if (T < S5) drawWorld(c, T, 'R', interp(RIYK, T), ks, fx);
    else { const sy = splitY(T);
      if (sy == null) drawWorld(c, T, 'L', interp(TOPK, T), ks, fx);
      else {   // each world's frame centre sits in the middle of its half (the boundary slides, the halves follow)
        const pT = interp(TOPK, T), pB = interp(BOTK, T);
        drawWorld(c, T, 'L', pT, ks, fx, [-200, sy], (sy - 1920) / 2);
        if (sy < 1920) { drawWorld(c, T, 'R', pB, ks, fx, [sy, 2200], sy / 2);
          c.fillStyle = '#F4E3B4'; c.fillRect(-10, sy - 7, 1100, 14); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, sy - 7); c.lineTo(1100, sy - 7); c.moveTo(-10, sy + 7); c.lineTo(1100, sy + 7); c.stroke(); } } }
    c.setTransform(ks, 0, 0, ks, 0, 0);
    flash(c, T);
    const g = c.createRadialGradient(540, 960, 720, 540, 960, 1260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,24,6,.24)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    rewindFx(c, T); smear(c, T); glitch(c, T);
  }

  // open mouths = screams / laughs / the yawn / the sip (stop-list p.10)
  const SPEECH = [{ who: MES, start: 0, end: S2 }, { who: MES, start: YAWN0, end: YAWN1 }, { who: MES, start: NET1, end: S4 }, { who: MES, start: S5, end: EYE },
    { who: AGK, start: 0, end: S2 }, { who: AGK, start: SHOT1, end: S4 }, { who: SGK, start: KICK1 - .12, end: S3 }, { who: SHE, start: SHOT1, end: S4 },
    { who: DAW, start: 0, end: S2 }, { who: DAW, start: SHOT2, end: S4 }, { who: DAW, start: SIPA, end: SIPA + .7 }, { who: DAW, start: SIP, end: SIP + .7 }, { who: DAW, start: SALUTE, end: FLIP },
    { who: KING, start: PROUD, end: S5 }];
  const tlMeta = () => ({ end: END, wide: false, cuts: [S2, S3, S4, S5], scenes: [S2, S3, S4, S5], firstEvent: 0, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: .8, name: 'curler_in_net_at_camera_drops' }, { start: CRACK, end: CRACK + .4, name: 'medal_36_cracks', simple: true }, { start: S2, end: REW1, name: 'board_rewind_to_10min' },
      { start: WHIS, end: NETP, name: 'messi_penalty_keeper_wrong_way' }, { start: FLOP, end: YAWN1, name: 'messi_flops_and_yawns' }, { start: S3, end: NET1, name: 'shehri_low_goal_48' },
      { start: DAW0, end: NET2, name: 'dawsari_curler_53' }, { start: SLOW0, end: SLOW1, name: 'slowdown' }, { start: S4, end: RING0, name: 'whip_to_riyadh_king_in' }, { start: RING0, end: RING1, name: 'king_circles_the_day' },
      { start: WIDE0, end: S5, name: 'hammock_tea_camel' }, { start: SIPA, end: SIPA + .7, name: 'sip_1', simple: true }, { start: SIP, end: SIP + .63, name: 'sip', simple: true }, { start: S5, end: EYE, name: 'messi_cup_confetti' }, { start: EYE, end: LOOP0, name: 'side_glance_salute' },
      { start: LOOP0, end: END, name: 'loop_into_net' }],
    effects: [{ start: NET2, end: NET2 + .08, name: 'glitch' }, { start: S4 - .06, end: S4 + .2, name: 'whip_smear' }, { start: S2, end: REW1, name: 'rewind' }, { start: LOOP0, end: FLIP + .2, name: 'loop_whip' }],
    mustSee: [{ id: 'ball', from: 0, to: .4 }, { id: MES, from: 0, to: S2 }, { id: 'board', from: SCF0 + .1, to: S2, inFrame: true }, { id: 'medal', from: CRACK, to: S2 },
      { id: 'board', from: S2, to: REW1, inFrame: true }, { id: SGK, from: KICK1, to: NETP }, { id: MES, from: FLOP, to: S3 }, { id: 'medal', from: FLOP + .3, to: S3 }, { id: 'board', from: FLOP + .3, to: S3, inFrame: true },
      { id: SHE, from: S3, to: SHOT1 }, { id: 'ball', from: SHOT1, to: NET1 }, { id: DAW, from: DAW0 + .3, to: SHOT2 + .2 }, { id: 'ball', from: SHOT2, to: NET2 }, { id: 'board', from: SC3 + .1, to: S4, inFrame: true },
      { id: KING, from: RING0, to: RING1 }, { id: 'calendar', from: RING0, to: RING1, inFrame: true }, { id: DAW, from: WIDE0 + .3, to: S5 }, { id: 'tea', from: WIDE0 + .3, to: S5 }, { id: 'kingdom_centre', from: WIDE0 + .4, to: S5, inFrame: false },
      { id: MES, from: S5 + .3, to: LOOP0 }, { id: 'trophy', from: TROPHY, to: LOOP0 }, { id: DAW, from: S5 + .3, to: LOOP0 }] });
  return { draw, END, B, SB, tlMeta, ballAt, P3, ev: { NET0, CRACK, SCF0, S2, REW1, WHIS, KICK1, NETP, SC1, FLOP, YAWN0, YAWN1, S3, SHOT1, NET1, SC2, DAW0, SHOT2, SLOW0, SLOW1, NET2, SC3, S4, RING0, RING1, PROUD, WIDE0, SIP, S5, TROPHY, EYE, SALUTE, LOOP0, FLIP },
    IDS: { MES, AGK, SGK, SHE, DAW, KING } };
})();
