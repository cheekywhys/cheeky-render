// viewer_cases/kg/kg_tl_scenes.js — COPY of d2/kg_scenes.js for the viewer checks (viewer_check_2a, 20.12). The published scene is not touched.
// Changes vs the original, all report-only (no pixel changes — proved by frame hashes): TL.setProject(P3), TL.place for heroes / ball / confetti
// from the SAME variables the drawing uses, TL.ground(BASE) = the pitch polygon pitch() fills, the camera pose in TL.cam, holder of props, gloves_L / gloves_R.
// d2/kg_scenes.js — korea_germany_2018_1 «Корея 2:0 Германия, ЧМ-2018», серия «Легендарные футбольные моменты».
// Stadium = d2/seven_scenes.js infrastructure (a real 3D camera in one bowl: P3, stands with fans, LED board, pitch, nets), copied and changed:
// world metres x across (right +), d along the pitch from GERMANY's goal line (net toward −d), h up; one LED board in the corner behind
// Germany's goal. Heroes = FUF balls with picture faces (d2/face_sprites.js, faces_lib: live eyes eyes_white_* + pupils that follow the ball)
// and picture props (d2/props_sprites.js, props_lib). No hands, no other players: GER (keeper, gloves), KIM (×1.2), SON (captain's armband — he wore it in Kazan, boots), REF.
// Music: Kordhell — Murder In My Mind from 0:19.0; beat n = 0.168 + 0.4996·n (out/korea_germany_2018_1/sound/beats.json);
// bass gone 11.64 s (beat 23), bass back = the DROP 13.915 s (half beat 27.5) = Son's shot into the empty goal.
window.KG = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = n => 0.168 + 0.4996 * n, END = B(36);
  // events
  const JUMP0 = B(1), HEAD = B(2), NET1 = HEAD + .33, WH1 = B(4), VTRACE = WH1 + .05, VPOP = 2.75, VCHK = 2.6, GOALV = B(6), SC1 = B(7), S2 = B(8),
    S3A = B(17), TACK = B(18), PASS = B(19), LAND = B(22), S3B = B(23), SLOW0 = 13.095, KICK2 = 13.915, NET2 = KICK2 + .22, SC2 = B(28), JUMP = B(29),
    S4 = B(30), KNEE = B(31), OUT = B(32), RISE = B(33), FLIP = END - .18;
  const SB = [0, S2, S3A, S3B, S4, END];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pl = (c, id, x, d, h, R) => { if (window.TL && TL.place) TL.place(c, id, { x, d, h, R }); };   // world: x, d on the ground, h = height of the bottom, R = half-height
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const breath = (t, s) => [1 + .02 * sin(t * 3.1 + s), 1 - .02 * sin(t * 3.1 + s)];
  const hookτ = T => T >= FLIP ? T - END : T;   // the end whips back into the hook: from the flip on (the camera is on the board) the hook's world

  // ---------- 3D camera + projection (seven_scenes) ----------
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

  // colours: shade levels × haze levels. Fans: Germany (white shirts, black-red-gold) and Korea (the Red Devils, red shirts)
  const HZ = [198, 224, 242];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(x * sh, HZ[i], hz))).join(',')})`; };
  const PALK = { kShirt: '#E3122B', kWhite: '#F7F7F7', kBlue: '#0047A0', kRed: '#CD2E3A', dShirt: '#F2F2F2', dB: '#1A1A1A', dR: '#DD0000', dG: '#FFCE00', nShirt: '#3A7BD5', eye: '#FFFFFF', ink: '#141018',
    conc: '#A3A6AE', step: '#8C9099', wall: '#555A66', under: '#C4C8D0', fascia: '#F3F4F6' };
  const SHADES = [1.0, .84, .7, .58];
  const PAL = SHADES.map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .08); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- the ball (props_lib football_1_ball, spinning) + soft shadows ----------
  function fball(c, x, y, r, rot, id = 'ball', trail = null) {
    if (trail && trail.length > 1) { c.save(); c.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) { const a = i / trail.length; c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = r * 1.4 * a; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke(); }
      c.restore(); }
    PSPR.draw(c, 'football_1_ball', x, y, 2.18 * r, { rot, id: id || undefined });
  }
  function shadow(c, x, y, rx, a = .4, fl = .3) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,30,10,${a})`); g.addColorStop(1, 'rgba(0,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- sky (evening-blue Kazan summer), sun, clouds ----------
  const SUN3 = (() => { const v = [-.55, .2, .8], l = Math.hypot(...v); return v.map(x => x / l); })();
  const CLOUD = Array.from({ length: 12 }, (_, i) => [i * 30 + 20 * hash(i * 3.3), 8 + 24 * hash(i * 7.1), .06 + .05 * hash(i * 1.9)]);
  function sky(c, T) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.4 * CAM.F, 0, hy);
    g.addColorStop(0, '#1C4FB8'); g.addColorStop(.55, '#4C9BEA'); g.addColorStop(1, '#F3DDB8');
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    const [sx, sy, , sz] = P3(CAM.e[0] + SUN3[0] * 4000, CAM.e[1] + SUN3[1] * 4000, CAM.e[2] + SUN3[2] * 4000);
    if (sz > 0) { const R = Math.min(700, .42 * CAM.F), sg = c.createRadialGradient(sx, sy, 0, sx, sy, R); sg.addColorStop(0, 'rgba(255,252,230,1)'); sg.addColorStop(.12, 'rgba(255,240,190,.95)'); sg.addColorStop(.35, 'rgba(255,226,150,.3)'); sg.addColorStop(1, 'rgba(255,226,150,0)');
      c.fillStyle = sg; c.fillRect(sx - R, sy - R, 2 * R, 2 * R); }
    for (const [az0, el, an] of CLOUD) { const az = (az0 + T * .6) * D2R, e = el * D2R, Dd = 3000, [x, y, s, z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z <= 0) continue; const S = an * Dd * s;
      for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? 'rgba(255,244,236,.92)' : 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + (k - 2) * S * .42, y - (k % 2) * S * .18 - (k === 2 ? S * .2 : 0), S * (.38 + .1 * (k % 3)), S * (.24 + .06 * (k % 2)), 0, 0, TAU); c.fill(); } }
  }

  // ---------- the stadium bowl (seven_scenes): rounded rectangle around the pitch; 25 rows of fans; the roof ring ----------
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
  const SUNH = (() => { const l = Math.hypot(SUN3[0], SUN3[1]); return [SUN3[0] / l, SUN3[1] / l]; })();
  // who sits where: 0 neutral (Russian public, blue), 1 Germany, 2 Korea — blocks round the bowl
  const TEAM = i => { const k = i % 12; return k < 4 ? 1 : k < 8 ? 2 : (hash(i * 1.7) < .5 ? 0 : (k % 2 ? 1 : 2)); };
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], lit = -(p.nx * SUNH[0] + p.nd * SUNH[1]), sh0 = lit > .5 ? 0 : lit > -.3 ? 1 : 2, fans = [], tm = TEAM(i);
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push(hash(id * 3.1) < .85 ? tm : 0); FP.push(hash(id * 13.7) * TAU); FF.push(hash(id * 5.3) < .05 ? 1 : 0);
        FS.push(Math.min(3, sh0 + (o > 12 ? 1 : 0))); fans.push(id); } }
    SEGS.push({ i, fans, sh: sh0, z: 0 }); }

  // fan mood by time: KR party on the goals, DE hope while the keeper attacks, DE despair after
  function fanPhase(T) { const τ = hookτ(T);
    if (τ < NET1) return 'tense'; if (τ < WH1) return 'krgoal'; if (τ < GOALV) return 'freeze'; if (τ < S2) return 'krgoal';
    if (τ < TACK) return 'dehope'; if (τ < KICK2) return 'shock'; if (τ < S4) return 'krgoal'; return 'decry'; }
  function flagKRsmall(c, x, y, w, h) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); const r = h * .25, cx = x + w / 2, cy = y + h / 2; c.fillStyle = PALK.kRed; c.beginPath(); c.arc(cx, cy, r, PI, TAU); c.fill(); c.fillStyle = PALK.kBlue; c.beginPath(); c.arc(cx, cy, r, 0, PI); c.fill();
    c.fillStyle = '#111'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.fillRect(cx + sx * w * .33 - w * .06, cy + sy * h * .3 - h * .08, w * .12, h * .16); }
  function flagDE(c, x, y, w, h) { c.fillStyle = '#141414'; c.fillRect(x, y, w, h / 3); c.fillStyle = '#DD0000'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#FFCE00'; c.fillRect(x, y + 2 * h / 3, w, h / 3 + .5); }
  function fan(c, T, id, ph, vis) {
    const tm = FT[id], fp = FP[id], de = tm === 1, kr = tm === 2;
    let bob = 0, arms = 0, tear = 0, dim = 0;
    if (ph === 'tense') bob = .1 * Math.max(0, sin(T * 9 + fp));
    else if (ph === 'krgoal') { if (kr) { bob = .35 + 1.0 * Math.max(0, sin(T * 15 + fp)); arms = 3; } else if (de) { bob = .05 * sin(T * 30 + fp); arms = 1; dim = .18; } else bob = .15 * Math.max(0, sin(T * 11 + fp)); }
    else if (ph === 'freeze') { bob = .05 * sin(T * 40 + fp); dim = .15; arms = de ? 1 : 0; }
    else if (ph === 'dehope') { if (de) { bob = .25 + .5 * Math.max(0, sin(T * 13 + fp)); arms = 3; } else bob = .1 * Math.max(0, sin(T * 9 + fp)); }
    else if (ph === 'shock') { if (de) { bob = .08 * sin(T * 30 + fp); arms = 1; } else { bob = .3 + .6 * Math.max(0, sin(T * 14 + fp)); arms = kr ? 3 : 0; } }
    else if (ph === 'decry') { if (de) { bob = .1 * abs(sin(T * 7 + fp)); tear = 1; dim = .15; arms = 2; } else if (kr) { bob = .35 + 1.0 * Math.max(0, sin(T * 15 + fp)); arms = 3; } }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)], shirt = de ? P.dShirt : kr ? P.kShirt : P.nShirt;
    if (r < 1.8) { c.fillStyle = de ? (fp < 1.6 ? P.dR : P.dShirt) : kr ? (fp < .9 ? P.kWhite : P.kShirt) : P.nShirt; c.fillRect(x - r * 1.15, y - r, r * 2.3, r * 2.7); return; }
    c.fillStyle = shirt; c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    if (r < 5) { c.fillStyle = de ? P.dR : kr ? P.kWhite : '#E9C9A6'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (kr) { c.fillStyle = P.kRed; c.fillRect(x - r * .4, y - r * .4, r * .8, r * .4); c.fillStyle = P.kBlue; c.fillRect(x - r * .4, y, r * .8, r * .4); } return; }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (de) { c.fillStyle = P.dB; c.fillRect(x - r, y - r, 2 * r, .7 * r); c.fillStyle = P.dR; c.fillRect(x - r, y - .33 * r, 2 * r, .7 * r); c.fillStyle = P.dG; c.fillRect(x - r, y + .34 * r, 2 * r, .7 * r); }
    else if (kr) { c.fillStyle = P.kWhite; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = P.kRed; c.beginPath(); c.arc(x, y - .35 * r, .3 * r, PI, TAU); c.fill(); c.fillStyle = P.kBlue; c.beginPath(); c.arc(x, y - .35 * r, .3 * r, 0, PI); c.fill(); }
    else { c.fillStyle = '#FFFFFF'; c.fillRect(x - r, y - r, 2 * r, .7 * r); c.fillStyle = '#1C57C8'; c.fillRect(x - r, y - .33 * r, 2 * r, .7 * r); c.fillStyle = '#D52B1E'; c.fillRect(x - r, y + .34 * r, 2 * r, .7 * r); }
    if (dim > 0) { c.fillStyle = `rgba(40,30,80,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .08 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .08 * r, .2 * r, 0, TAU); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .1 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .1 * r, .08 * r, 0, TAU); c.fill();
    if (arms === 3 && kr) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .5 * r, .14 * r, .2 * r, 0, 0, TAU); c.fill(); }
    if (tear) { c.strokeStyle = 'rgba(120,200,255,.95)'; c.lineWidth = r * .16; c.lineCap = 'round'; for (const sg of [-1, 1]) { const L = r * (.5 + .4 * ((T * 3 + fp) % 1)); c.beginPath(); c.moveTo(x + sg * .32 * r, y + .24 * r); c.lineTo(x + sg * .36 * r, y + .24 * r + L); c.stroke(); } }
    if (arms) { c.strokeStyle = shirt; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);
        else if (arms === 2) c.lineTo(x + sg * r * .25, y + r * .02);
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));
        c.stroke(); } }
    if (FF[id] && tm && (ph !== 'freeze')) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.6, fw = r * 2.4, fh = r * 1.6;
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (de ? flagDE : flagKRsmall)(c, 0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  function stands(c, T) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [];
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[Math.min(3, sg.sh + 1)][hq], P0 = PAL[sg.sh][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 21.2), at(i, TOPO, 21.2)], P.wall);
      if (fillPoly(c, [at(i, 8, 20.6), at(i + 1, 8, 20.6), at(i + 1, TOPO + .5, 21.3), at(i, TOPO + .5, 21.3)], P.under)) { c.strokeStyle = 'rgba(70,74,84,.45)'; c.lineWidth = 1.2; c.stroke(); }
      if (fillPoly(c, [at(i, 8, 20.4), at(i + 1, 8, 20.4), at(i + 1, 8, 23.3), at(i, 8, 23.3)], P0.fascia)) { c.strokeStyle = 'rgba(60,64,74,.3)'; c.lineWidth = 1; c.stroke(); } }
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[sg.sh][hq];
      const q = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], P.conc);
      if (!q) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      for (const id of sg.fans) fan(c, T, id, ph, vis); }
    const nF = ph === 'krgoal' ? 22 : 5;
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }

  // ---------- the LED board in the corner behind Germany's goal: GER x:y KOR · minute; «GERMANY OUT» at the end, then back to the hook ----------
  const SCORE = [[-99, 0, 0, "90+2'"], [SC1, 0, 1, "90+2'"], [S2, 0, 1, "90+5'"], [S3A, 0, 1, "90+6'"], [SC2, 0, 2, "90+6'"], [OUT, 'OUT'], [FLIP, 0, 0, "90+2'"]];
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
  function drawX(c, x, y, s) { c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = '#3A0006'; c.lineWidth = s * .42; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, s); c.moveTo(s, -s); c.lineTo(-s, s); c.stroke();
    c.strokeStyle = '#FF1E2D'; c.lineWidth = s * .28; c.stroke(); c.restore(); }
  function boardFace(c, T) {   // board units: LED area 0..640 × 0..300
    const w = 640, h = 300, cx = w / 2;
    c.fillStyle = '#23262E'; c.beginPath(); c.roundRect(-18, -18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#0B0C10'; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-10, -14, w + 20, 6);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0A0C14'); g.addColorStop(1, '#11151F'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const s = scoreAt(T), i = SCORE.indexOf(s), prev = SCORE[Math.max(0, i - 1)];
    if (T >= VCHK && T < SC1) {   // the VAR check on the board itself: «VAR CHECK…» blinks, then «GOAL ✓»
      if (T < GOALV) { const on = Math.floor((T - VCHK) * 7) % 2 === 0 ? 1 : .35; c.globalAlpha = on;
        ledText(c, 'VAR', cx, 95, 120, '#FFE45C', 22); ledText(c, 'CHECK…', cx, 215, 84, '#FFFFFF', 14); c.globalAlpha = 1; }
      else { const u = ease.o(seg(T, GOALV, GOALV + .12)); c.save(); c.translate(cx, h / 2); c.scale(.7 + .3 * u, .7 + .3 * u); c.translate(-cx, -h / 2);
        ledText(c, 'GOAL', cx - 60, 150, 128, '#5CFF7A', 26);
        c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#5CFF7A'; c.lineWidth = 26; c.shadowColor = '#5CFF7A'; c.shadowBlur = 20;
        c.beginPath(); c.moveTo(cx + 175, 150); c.lineTo(cx + 210, 195); c.lineTo(cx + 280, 95); c.stroke(); c.restore(); }
    } else if (s[1] === 'OUT') {   // «GERMANY OUT» + the German flag crossed out
      const u = ease.o(seg(T, OUT, OUT + .12));
      c.save(); c.translate(cx, h / 2); c.scale(.6 + .4 * u, .6 + .4 * u); c.translate(-cx, -h / 2); c.globalAlpha = u;
      ledText(c, 'GERMANY', cx, 70, 86, '#FFFFFF', 16); ledText(c, 'OUT', cx - 80, 200, 110, '#FF3B3B', 22);
      flagDE(c, cx + 60, 148, 150, 100); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(cx + 60, 148, 150, 100);
      drawX(c, cx + 135, 198, 44 * (.6 + .4 * ease.o(seg(T, OUT + .1, OUT + .3))));
      c.restore();
    } else {
      const ty = 52; flagDE(c, 26, ty - 24, 66, 46); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(26, ty - 24, 66, 46);
      flagKRsmall(c, w - 92, ty - 24, 66, 46); c.strokeRect(w - 92, ty - 24, 66, 46);
      ledText(c, 'GER', 104, ty, 50, '#FFE45C', 14, 'left'); ledText(c, 'KOR', w - 104, ty, 50, '#FFE45C', 14, 'right');
      const pv = prev[1] === 'OUT' ? [0, '0', '0', "90+6'"] : prev, fl = prev[1] === 'OUT' || s[1] !== pv[1] || s[2] !== pv[2] ? s[0] : -99;
      const sy = 150, SZ = 128;
      rollText(c, T, cx - 110, sy, SZ, String(s[1]), String(pv[1]), fl, '#FFFFFF', 18, SZ * .9, SZ * 1.24);
      rollText(c, T, cx + 110, sy, SZ, String(s[2]), String(pv[2]), fl, '#FFFFFF', 18, SZ * .9, SZ * 1.24);
      const colon = .75 + .25 * sin(T * 6); c.fillStyle = `rgba(255,255,255,${colon})`; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
      c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(cx - 120, h - 68, 240, 58, 10); c.fill();
      rollText(c, T, cx, h - 39, 46, s[3], pv[3], s[3] !== pv[3] ? s[0] : -99, '#5CFF7A', 12, 236, 58);
    }
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = 0; yy < h; yy += 6) c.fillRect(0, yy, w, 2); for (let xx = 0; xx < w; xx += 6) c.fillRect(xx, 0, 2, h);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(220, 0); c.lineTo(120, h); c.lineTo(-40, h); c.closePath(); c.fill();
    const fl = pulse(T - s[0], .02, .35); if (fl > .02 && s[0] > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,180,${.35 * fl})`; c.fillRect(0, 0, w, h); }
    c.restore();
  }
  const TW = 1360, TH = 680, TEX = document.createElement('canvas'); TEX.width = TW; TEX.height = TH; const TXC = TEX.getContext('2d'); let texT = null;
  function boardTex(T) { if (texT === T) return; texT = T; TXC.setTransform(1, 0, 0, 1, 0, 0); TXC.clearRect(0, 0, TW, TH); TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC, T); }
  const BW = 22, BHC = 16.5, BK = BW / 640, BX = -15, BD = -19.5;   // the board: 22 m wide, centre 16.5 m up, in the corner behind Germany's goal (x −15)
  let BBOX = null;   // the board's screen box this frame (confetti keeps out of it)
  const bW = (u, v) => [BX - (u - 320) * BK, BD, BHC + (150 - v) * BK];   // seen from the pitch (looking −d) world +x is screen-left
  function boardDraw(c, T) {
    if (CAM.e[1] - BD < .5) return;
    for (const px of [-6, 6]) fillPoly(c, [[BX + px - .45, BD - .25, 5.0], [BX + px + .45, BD - .25, 5.0], [BX + px + .45, BD - .25, BHC - 5.5], [BX + px - .45, BD - .25, BHC - 5.5]], '#3A3E48');
    boardTex(T);
    const NX = 12, NY = 6;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const u0 = -20 + 680 * i / NX, u1 = -20 + 680 * (i + 1) / NX, v0 = -20 + 340 * j / NY, v1 = -20 + 340 * (j + 1) / NY;
      const C = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toCam(...bW(u, v)));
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
    const L4 = [[0, 0], [640, 0], [640, 300], [0, 300]].map(([u, v]) => toCam(...bW(u, v)));
    BBOX = null; if (L4.every(p => p[2] > NEAR)) { const S = L4.map(scr); BBOX = [Math.min(...S.map(p => p[0])) - 20, Math.min(...S.map(p => p[1])) - 20, Math.max(...S.map(p => p[0])) + 20, Math.max(...S.map(p => p[1])) + 20]; bx(c, 'board', Math.min(...S.map(p => p[0])), Math.min(...S.map(p => p[1])), Math.max(...S.map(p => p[0])), Math.max(...S.map(p => p[1]))); }
  }

  // ---------- pitch, hoardings ----------
  function pitch(c) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#1C9445'); if (window.TL && TL.ground) TL.ground('land', BASE.map(p => [p.x, p.d]));
    fillPoly(c, [[-34, 0, 0], [34, 0, 0], [34, 105, 0], [-34, 105, 0]], '#1F9E49');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#28B053');
    fillPoly(c, [[-38.5, -4, 0], [-26, -4, 0], [-26, 109, 0], [-38.5, 109, 0]], 'rgba(0,35,20,.2)');
    c.beginPath(); const W2 = 34, w = .13;
    const LQ = (x0, d0, x1, d1) => { const L = Math.hypot(x1 - x0, d1 - d0) || 1, nx = -(d1 - d0) / L * w / 2, nd = (x1 - x0) / L * w / 2; addPoly(c, [[x0 + nx, d0 + nd, .02], [x1 + nx, d1 + nd, .02], [x1 - nx, d1 - nd, .02], [x0 - nx, d0 - nd, .02]]); };
    const PL = pts => { for (let i = 1; i < pts.length; i++) LQ(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); };
    const arc = (cx, cd, R, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + R * cos(a), cd + R * sin(a)]); } PL(p); };
    PL([[-W2, 0], [W2, 0]]); PL([[-W2, 105], [W2, 105]]); PL([[-W2, 0], [-W2, 105]]); PL([[W2, 0], [W2, 105]]); PL([[-W2, 52.5], [W2, 52.5]]);
    PL([[-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]]); PL([[-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]]);
    PL([[-20.16, 105], [-20.16, 88.5], [20.16, 88.5], [20.16, 105]]); PL([[-9.16, 105], [-9.16, 99.5], [9.16, 99.5], [9.16, 105]]);
    arc(0, 52.5, 9.15, 0, TAU, 48); arc(0, 11, 9.15, .6446, PI - .6446, 16); arc(0, 94, 9.15, PI + .6446, TAU - .6446, 16);
    arc(34, 0, 1, PI / 2, PI, 6); arc(-34, 0, 1, 0, PI / 2, 6);
    for (const D of [11, 52.5, 94]) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([.2 * cos(a), D + .2 * sin(a), .02]); } addPoly(c, p); }
    c.fillStyle = 'rgba(255,255,255,.93)'; c.fill();
  }
  function hoardings(c) {
    const cols = ['#0B2E6B', '#F4F4F4', '#C8102E', '#11161F', '#F2B705'], list = [];
    for (let i = 0; i < NSEG; i++) { const a = at(i, -3.5, .5), b = at(i + 1, -3.5, .5); list.push([toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)[2], i]); }
    list.sort((p, q) => q[0] - p[0]);
    for (const [z, i] of list) { if (z < -8) continue;
      if (fillPoly(c, [at(i, -3.5, 0), at(i + 1, -3.5, 0), at(i + 1, -3.5, 1.0), at(i, -3.5, 1.0)], cols[i % 5])) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); } }
  }

  // ---------- goals (cartoon size for the big balls): Germany's at d 0 (net toward −d), Korea's at d 105 ----------
  const GW = 6.2, GH = 4.3, RD = 2.0, RH = 3.8, ND = 3.2;
  function bulge(T, t0, x, h) { const u = T - t0; return u >= 0 && u < 1.2 ? { x, h, a: (.55 + .45 * exp(-u * 2.5) * cos(u * 10)) * Math.min(1, u / .05) * (1 - seg(u, .8, 1.2)) } : null; }
  function netBulge(T) { const τ = hookτ(T); return bulge(τ, NET1, 3.6, 2.6) || bulge(τ, NET2, .9, 1.4) || { a: 0, x: 0, h: 1 }; }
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
    const NP = (x, dd, h) => { if (!bu.a) return [x, d0 + dir * dd, h]; const q = exp(-((x - bu.x) ** 2 / 2.4 + (h - bu.h) ** 2 / 1.0)); return [x, d0 + dir * (dd + 1.3 * bu.a * q), h]; };
    const topH = dd => dd <= RD ? lerp(GH, RH, dd / RD) : lerp(RH, 0, (dd - RD) / (ND - RD));
    const SURF = {
      back: [(u, v) => NP(lerp(-GW, GW, u), lerp(RD, ND, v), lerp(RH, 0, v)), [0, (RD + ND) / 2, 1.8], 28, 9],
      roof: [(u, v) => NP(lerp(-GW, GW, u), lerp(0, RD, v), lerp(GH, RH, v)), [0, RD / 2, 4.0], 28, 6],
      sideL: [(u, v) => NP(-GW, u * ND, v * topH(u * ND)), [-GW, 1.6, 1.8], 9, 9],
      sideR: [(u, v) => NP(GW, u * ND, v * topH(u * ND)), [GW, 1.6, 1.8], 9, 9] };
    for (const k in SURF) { const [surf, ref, nu, nv] = SURF[k], rp = [ref[0], d0 + dir * ref[1], ref[2]];
      items.push({ z: toCam(...rp)[2], f: () => { const zz = Math.max(.6, toCam(...rp)[2]), s = CAM.F / zz, NU = s < 16 ? Math.ceil(nu / 2) : nu, NV = s < 16 ? Math.ceil(nv / 2) : nv;
        c.beginPath(); addPoly(c, [surf(0, 0), surf(1, 0), surf(1, 1), surf(0, 1)]); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
        c.strokeStyle = 'rgba(250,252,255,.66)'; c.lineWidth = cl(.035 * s, .8, 3.2); c.beginPath();
        for (let i = 0; i <= NU; i++) { const p = []; for (let j = 0; j <= NV; j++) p.push(surf(i / NU, j / NV)); line3(c, p); }
        for (let j = 0; j <= NV; j++) { const p = []; for (let i = 0; i <= NU * 2; i++) p.push(surf(i / (NU * 2), j / NV)); line3(c, p); }
        c.stroke(); } }); }
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.6)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH], .14) });
    const field = dir * (CAM.e[1] - d0) < 0, cxb = field ? 0 : cl(CAM.e[0], -GW, GW); items.push({ z: toCam(cxb, d0, GH)[2] - .2, f: () => tube(c, [-GW, d0, GH], [GW, d0, GH], .14) });
  }

  // ---------- heroes: flags ----------
  const deFlag = (c, r) => { c.fillStyle = '#141414'; c.fillRect(-r, -r, 2 * r, .7 * r); c.fillStyle = '#DD0000'; c.fillRect(-r, -.33 * r, 2 * r, .7 * r); c.fillStyle = '#FFCE00'; c.fillRect(-r, .34 * r, 2 * r, .7 * r); };
  // South Korea: white field, the taegeuk (red over blue, the S-line on the flag's diagonal) and the 4 trigrams on the diagonals
  // (☰ upper left, ☵ upper right, ☲ lower left, ☷ lower right) — the real flag scaled to the forehead (taegeuk r .26·R at y −.52·R), the face below it
  function taegeuk(c, x, y, R) { const a = Math.atan2(2, 3);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(0, 0, R, PI, TAU); c.fill();
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(0, 0, R, 0, PI); c.fill();
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(-R / 2, 0, R / 2, 0, PI); c.fill();
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(R / 2, 0, R / 2, PI, TAU); c.fill();
    c.restore(); }
  function trigram(c, x, y, s, rot, bars) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#111111'; const bw = s, bh = s / 6, gap = s / 12;
    bars.forEach((solid, i) => { const yy = (i - 1) * (bh + gap) - bh / 2; if (solid) c.fillRect(-bw / 2, yy, bw, bh); else { c.fillRect(-bw / 2, yy, bw * .46, bh); c.fillRect(bw * .04, yy, bw * .46, bh); } });
    c.restore(); }
  const krFlag = (c, r) => { c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, 2 * r);
    const cx = 0, cy = -.52 * r, R = .26 * r, a = Math.atan2(2, 3), d = 1.72 * R, s = R * 1.0;
    taegeuk(c, cx, cy, R);
    for (const [dir, bars] of [[PI + a, [1, 1, 1]], [a, [0, 0, 0]], [-a, [0, 1, 0]], [PI - a, [1, 0, 1]]]) trigram(c, cx + cos(dir) * d, cy + sin(dir) * d, s, dir + PI / 2, bars); };
  const refFlag = (c, r) => { c.fillStyle = '#F4F4F4'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#16161C'; for (let i = -4; i <= 4; i += 2) c.fillRect((i - .5) * .24 * r, -r, .24 * r, 2 * r); };

  // ---------- heroes: states (world metres) ----------
  const RG = 1.55, RK = 1.5, RS = 1.25, RR = 1.15, RBALL = .48;
  const GOALP = [.4, 1.4];
  const runD = (u) => u < .2 ? u * u / .4 : u - .1;   // ease-in then steady (a run that does not brake)
  // the keeper's gloves: arms swinging in turn on the run (fore/back: up/down, tilt, nearer = bigger)
  const glRun = (t, f, a = 1) => { const s = sin(t * f); return { L: [-1.28 - .08 * s, .05 + .45 * a * s, -.5 - 1.1 * a * s, 1 + .16 * a * s], R: [1.28 - .08 * s, .05 - .45 * a * s, .5 - 1.1 * a * s, 1 - .16 * a * s] }; };
  const glHang = (t) => { const s = sin(t * 3.1); return { L: [-1.02, 1.0 + .04 * s, -4.9 + .12 * s, .95], R: [1.02, 1.0 - .04 * s, 4.9 + .12 * s, .95] }; };
  const glSpread = k => ({ L: [-1.3 - .9 * k, -.3 - .55 * k, -.6 - 1.4 * k, 1 + .1 * k], R: [1.3 + .9 * k, -.3 - .55 * k, .6 + 1.4 * k, 1 + .1 * k] });
  function stGER(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 0);
    const o = { id: 'GER', R: RG, t, flagDraw: deFlag, sx: bsx, sy: bsy, rot: 0, air: 0, sweat: 0, steam: 0, tears: 0, gl: { L: [-1.2, .15, -.3], R: [1.2, .15, .3] } };
    let X = GOALP[0], D = GOALP[1];
    if (τ < S2) {   // S1: in goal, sweating; the header beats him; «offside!» smirk while the VAR is drawn; GOAL ✓ → eyes pop
      X = GOALP[0] + .35 * sin(τ * 3.4) * (1 - seg(τ, HEAD - .3, HEAD));
      const u = seg(τ, HEAD - .08, HEAD + .4); X += 1.7 * ease.o(u); o.air = .5 * sin(PI * u); o.rot = .45 * sin(PI * u); const dive = u > 0 && u < 1 ? sin(PI * u) : 0;
      if (τ > HEAD + .4) X = lerp(GOALP[0] + 1.7, GOALP[0] + .6, ease.io(seg(τ, WH1, WH1 + .6)));
      o.sweat = τ < NET1 ? 1 : 0;
      if (τ < NET1) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_I', target: 'ball', pupil: .8, gl: dive > 0 ? glSpread(dive) : { L: [-1.25, -.25 + .12 * sin(t * 9), -.5 + .3 * sin(t * 9)], R: [1.25, -.25 + .12 * sin(t * 9 + 1), .5 + .3 * sin(t * 9 + 1)] } });
      else if (τ < WH1) Object.assign(o, { emo: 'horror', v: 1, look: [-.6, .2], gl: { L: [-1.2, -.7, -.9], R: [1.2, -.7, .9] }, fear: .6, glShake: 1 });
      else if (τ < WH1 + .3) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_M', target: 'REF' });
      else if (τ < GOALV) { const w = sin((τ - WH1) * 14); Object.assign(o, { emo: 'smirk', v: 2, look: [.5, -.1], gl: { L: [-1.2, .2, -.3], R: [1.15 + .1 * w, -.75, .4 * w] } }); o.rot = .06 * sin(t * 5); }
      else { Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'shock_1_mouth', target: 'cam', pupil: lerp(1, .38, ease.o(seg(τ, GOALV, GOALV + .15))), jolt: pulse(τ - GOALV, .03, .25) * 2,
        gl: { L: [-1.35, -.9, -1.1], R: [1.35, -.9, 1.1] }, shake: 1, glShake: 1 }); }
    } else if (τ < TACK) {   // S2: leaves the goal, runs into attack with the ball at his feet, cocky
      const u = seg(τ, S2, TACK); D = GOALP[1] + 43.2 * runD(u) / .9; X = GOALP[0] + .8 * sin(u * PI);
      o.air = .3 * abs(sin(t * 8.5)); o.rot = .1 * sin(t * 8.5); o.sx *= 1 + .05 * sin(t * 17); o.sy *= 1 - .05 * sin(t * 17);
      o.gl = glRun(t, 8.5);
      if (τ < 6.2) Object.assign(o, { emo: 'smirk', v: 3, look: [0, -.2] });
      else if (τ < 7.6) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_1_mouth', target: 'SON' });
      else Object.assign(o, { emo: 'laugh', v: 1, look: [.1, -.3] });
    } else if (τ < S4) {   // S3: the ball is taken, he spins; chases, steam from the ears; the goal → horror
      const sp = seg(τ, TACK, TACK + .75); D = GOALP[1] + 43.2; X = GOALP[0] - 1.4 * ease.o(seg(τ, TACK, TACK + .35));   // knocked aside by Kim's hit
      o.rot = .45 * sin(sp * PI * 3) * (1 - sp); o.sx *= 1 + .08 * sin(PI * sp); o.sy *= 1 - .08 * sin(PI * sp);
      const ch = seg(τ, TACK + .9, S4 - .1), w = 1 - Math.pow(1 - ch, 1.6);
      if (ch > 0) { D = lerp(GOALP[1] + 43.2, 15.2, w); X = lerp(GOALP[0] - 1.4, .6, w); o.air = .28 * abs(sin(t * 10)) * (1 - seg(τ, S4 - .5, S4)); o.rot = .12 * sin(t * 10) - .1; o.steam = 1; }
      if (τ < TACK + .9) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'shock_3_mouth', gazeSpin: τ - TACK, pupil: .7, gl: glSpread(.3 * sin(PI * sp)), glShake: 1 });
      else if (τ < KICK2 + .05) { Object.assign(o, { eyes: 'eyes_white_angry', mouth: Math.floor(τ * 2.8) % 2 ? 'anger_2_mouth' : 'talk_I', target: 'SON', fearOff: 1 }); o.anger = .5; o.gl = glRun(t, 10, ch > 0 ? 1 : .3); o.glShake = .6; }
      else { Object.assign(o, { emo: 'horror', v: 2, look: [0, -.2], fear: .8, gl: { L: [-1.2, -.8, -1], R: [1.2, -.8, 1] }, glShake: 1 }); o.steam = 1 - seg(τ, KICK2, KICK2 + .6); }
    } else {   // S4: the final whistle → on his knees, a fountain of tears; push-in
      D = 15.2; X = .6; const k = ease.o(seg(τ, KNEE, KNEE + .25)); o.sy *= 1 - .18 * k; o.sx *= 1 + .1 * k; o.air = -.25 * k;
      const sob = sin(t * 9); o.sx *= 1 + .03 * sob; o.sy *= 1 - .03 * sob;
      o.tears = ease.o(seg(τ, S4 + .05, S4 + .2));
      if (τ < KNEE) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'horror_3_mouth', target: 'REF', pupil: .45, gl: { L: [-1.25, -.3, -.6], R: [1.25, -.3, .6] }, glShake: 1 });
      else { Object.assign(o, { emo: 'cry', v: τ < OUT + .3 ? 1 : 2, look: [0, -.15] }); o.gl = glHang(t); }
    }
    return Object.assign(o, { X, D });
  }
  const KTX = [4.6, 46.0], KHIT = [2.6, 44.4];   // the tackle: Kim waits beside the keeper's run, then hits him from the side
  function stKIM(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 1.3);
    const o = { id: 'KIM', R: RK, t, flagDraw: krFlag, eyeY: .2, sx: bsx, sy: bsy, rot: 0, air: 0 };
    let X, D;
    if (τ < S2) {   // S1: runs in, leaps, heads the corner in; celebrates; worried at the VAR; GOAL ✓ → jumps
      const u = seg(τ, -.9, JUMP0); X = lerp(-7.6, -2.0, ease.o(u)); D = lerp(8.6, 5.0, ease.o(u));
      const cel = seg(τ, 1.62, WH1 + .4); if (cel > 0) { X = lerp(-2.0, -6.0, ease.io(cel)); D = lerp(5.0, 3.4, ease.io(cel)); }
      const j = seg(τ, JUMP0, 1.62); o.air = 1.25 * sin(PI * j); if (j > 0 && j < 1) { o.sx *= .92; o.sy *= 1.1; }
      const hit = pulse(τ - HEAD, .02, .1); o.sx *= 1 + .14 * hit; o.sy *= 1 - .16 * hit;
      if (τ < JUMP0) { o.air = .25 * abs(sin(t * 9)); o.rot = -.12; }
      if (τ < NET1) Object.assign(o, { eyes: 'eyes_white_wide', mouth: τ < HEAD - .15 ? 'talk_M' : 'talk_O', target: 'ball', pupil: .9 });
      else if (τ < WH1) { Object.assign(o, { emo: 'laugh', v: 1, look: [.3, -.2] }); o.air = .7 * abs(sin((τ - NET1) * 7)); }
      else if (τ < GOALV) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_U', target: 'VAR' });
      else { Object.assign(o, { emo: 'laugh', v: 3, look: [-.2, -.3] }); o.air = .9 * abs(sin((τ - GOALV) * 6.5)); }
    } else if (τ < TACK) {   // S2: presses toward the running keeper
      const u = seg(τ, 5.6, TACK - .25); X = lerp(4.2, KTX[0], ease.io(u)); D = lerp(56, KTX[1], ease.io(u));
      if (u > 0 && u < 1) o.air = .22 * abs(sin(t * 9));
      if (τ < 6.6) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_rest', target: 'ball' });
      else Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'smirk_3_mouth', target: 'ball' });
    } else if (τ < S4) {   // S3: the tackle, the long pass; runs after Son; jumps on him and laughs
      const lu = seg(τ, TACK - .25, TACK); X = lerp(KTX[0], KHIT[0], ease.o(lu)); D = lerp(KTX[1], KHIT[1], ease.o(lu));
      const hit = pulse(τ - TACK, .02, .12); o.sx *= 1 + .15 * hit; o.sy *= 1 - .15 * hit;
      const kick = pulse(τ - PASS, .03, .15); o.rot = -.35 * kick; o.sy *= 1 + .08 * kick;
      const r = seg(τ, PASS + .5, JUMP - .25), w = r * r * (3 - 2 * r);
      if (r > 0) { X = lerp(KHIT[0], -7.5, ease.o(r)); D = lerp(KHIT[1], 9.5, w);   // his own lane beside Son (never behind him in the chase shot)
 o.air = .25 * abs(sin(t * 10)); o.rot = .08 * sin(t * 10); }
      const jp = seg(τ, JUMP - .25, JUMP + .2);
      if (jp > 0) { const S = stSON(T); X = lerp(-7.5, S.X - .2, ease.o(jp)); D = lerp(9.5, S.D + .15, ease.o(jp)); o.air = lerp(.3, 2 * RS * S.sy - .45, jp) + 1.4 * sin(PI * jp); o.onSon = jp >= 1;
        if (jp >= 1) { const b = sin((τ - JUMP - .2) * 11); o.air += .12 * b; o.sx *= 1 + .05 * b; o.sy *= 1 - .05 * b; } }
      if (τ < TACK + .4) Object.assign(o, { emo: 'anger', v: 1, look: [-.3, .2] });
      else if (τ < LAND) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'smirk_3_mouth', target: 'ball', pupil: .9 });
      else if (τ < SLOW0) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_2_mouth', target: 'SON' });
      else if (τ < KICK2) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_U', target: 'goal', pupil: 1.2 });
      else Object.assign(o, { emo: 'laugh', v: 2, look: [.2, -.2] });
    } else {   // S4: still on Son, celebrating (behind Germany)
      const S = stSON(T), g = window.VCASE === 'kim_on_son' ? 0 : ease.io(seg(τ, KNEE + .15, OUT + .35)), b = sin((τ - S4) * 11), top = S.air + 2 * RS * S.sy - .45 + .12 * b;   // hops off Son to stand beside him
      X = lerp(S.X - .2, KE[0], g); D = lerp(S.D + .15, KE[1], g); o.air = g < 1 ? lerp(top, 0, g) + 1.1 * sin(PI * g) : .7 * Math.max(0, sin(τ * 7 + PI)); o.onSon = g < .5;
      Object.assign(o, { emo: 'laugh', v: 2, look: [.3, -.3] });
    }
    return Object.assign(o, { X, D });
  }
  const SE = [3.1, 13.1], KE = [5.9, 12.0];   // the end: Son (Kim on him) hops over beside the crying keeper, under the board
  function stSON(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 2.6);
    const o = { id: 'SON', R: RS, t, flagDraw: krFlag, eyeY: .2, sx: bsx, sy: bsy, rot: 0, air: 0, boots: 1 };
    let X = -7, D = 31;
    if (τ < S2) { X = -12; D = 40; o.off = true; }   // not in the hook
    else if (τ < PASS) {   // S2: waits; the keeper runs past him; he sneaks back
      const cr = sin(t * 5); o.sy *= 1 - .04 * cr; o.sx *= 1 + .04 * cr;
      const sn = seg(τ, 7.4, TACK); X = lerp(-7, -14, sn); D = lerp(31, 33.5, ease.io(sn)); if (sn > 0 && sn < 1) o.air = .15 * abs(sin(t * 12));
      if (τ < 6.6) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_rest', target: 'GER' });
      else if (τ < TACK) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'smirk_2_mouth', target: 'GER', pupil: 1.15 });
      else Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_A', target: 'ball', pupil: 1 });
    } else if (τ < S4) {   // S3: runs onto the long pass, dribbles to the empty goal, slows (wind-up), shoots on the drop; Kim lands on him
      const r1 = seg(τ, PASS, LAND); X = lerp(-14, -2.2, r1); D = lerp(33.5, 19.4, r1);
      if (τ >= LAND) { const r2 = seg(τ, LAND, SLOW0), w = r2; X = lerp(-2.2, -.9, w); D = lerp(19.4, 7.8, w);
        const sl = seg(τ, SLOW0, KICK2); if (sl > 0) { D = 7.8 - .9 * ease.o(sl); X = -.9 + .15 * sl; } }
      const running = τ < SLOW0;
      if (running) { o.air = .3 * abs(sin(t * 11)); o.rot = -.1 + .08 * sin(t * 11); o.sx *= 1 + .05 * sin(t * 22); o.sy *= 1 - .05 * sin(t * 22); }
      else if (τ < KICK2) { const sl = seg(τ, SLOW0, KICK2); o.rot = -.32 * ease.io(sl); o.sy *= 1 + .06 * sl; o.sx *= 1 - .04 * sl; }
      else { const k = pulse(τ - KICK2, .03, .15); o.rot = -.32 * (1 - seg(τ, KICK2, KICK2 + .25)) + .35 * k; D = 6.9; X = -.75; }
      if (τ >= JUMP + .1) { const sq = pulse(τ - JUMP - .2, .03, .2); o.sy *= 1 - .22 * sq; o.sx *= 1 + .18 * sq; }
      if (τ < LAND) Object.assign(o, { eyes: 'eyes_white_angry', mouth: 'talk_M', target: 'ball' });
      else if (τ < SLOW0) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'smirk_1_mouth', target: 'goal' });
      else if (τ < KICK2 + .1) Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_FV', target: 'ball', pupil: 1.2 });
      else Object.assign(o, { emo: 'laugh', v: 3, look: [-.2, -.25] });
    } else { const hp = ease.io(seg(τ, KNEE + .15, OUT + .35)); X = lerp(-.75, SE[0], hp); D = lerp(6.9, SE[1], hp); if (hp > 0 && hp < 1) o.air = .5 * abs(sin(t * 9)); else if (hp >= 1) o.air = .7 * Math.max(0, sin(τ * 7)); const b = sin((τ - S4) * 11); o.sx *= 1 + .05 * b; o.sy *= 1 - .05 * b; Object.assign(o, { emo: 'laugh', v: 3, look: [.2, -.25] }); }
    return Object.assign(o, { X, D });
  }
  function stREF(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 4.1);
    const o = { id: 'REF', R: RR, t, flagDraw: refFlag, sx: bsx, sy: bsy, rot: 0, air: 0, whistle: 1 };
    let X = REFX0, D = REFD0;
    if (τ < WH1 + .05) { const m = ease.io(seg(τ, WH1 - .55, WH1 + .05)); X = lerp(-7.8, REFX0, m); D = lerp(10.2, REFD0, m); if (m > 0 && m < 1) o.air = .25 * abs(sin(t * 12)); }   // runs in from the side to the goal for the whistle
    const blow = t0 => pulse(τ - t0, .03, .18);
    if (τ < S2) {   // S1: whistle, then draws the VAR screen in the air (bounces round a rectangle)
      const b = blow(WH1); o.sx *= 1 + .12 * b; o.sy *= 1 - .1 * b;
      { const g = ease.io(seg(τ, GOALV + .1, SC1 + .35)); X = lerp(X, -4.2, g); D = lerp(D, 9.5, g); if (g > 0 && g < 1) o.air = .25 * abs(sin(t * 12)); }   // job done: trots off past the camera (out of the eye-pop shot)
      const dr = seg(τ, VTRACE, VPOP); if (dr > 0 && dr < 1) { const [px, ph] = rectPath(dr); X += .15 * px; o.air = .25 + .8 * ph; }
      if (τ < WH1) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_rest', target: 'ball' });
      else if (τ < GOALV) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_U', target: 'VAR', blowing: b });
      else Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_FV', target: 'GER', pupil: .9 });
    } else if (τ < S3A) { const u = seg(τ, S2, S3A); X = lerp(9.5, 10, u); D = lerp(12, 38, ease.io(u)); o.air = .22 * abs(sin(t * 9));
      Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_M', target: 'GER' }); }
    else if (τ < S4) { const u = seg(τ, S3A, S4); X = lerp(10, 6.5, u) + 10 * sin(PI * seg(τ, S3B - .3, KICK2 + .2)); D = lerp(38, 18.5, u); o.air = .22 * abs(sin(t * 9)); Object.assign(o, { eyes: 'eyes_white_wide', mouth: 'talk_M2', target: 'ball', pupil: .8 }); }
    else { const g = ease.io(seg(τ, KNEE + .2, RISE + .3)); X = lerp(5.2, 14, g); D = lerp(18.6, 26, g); if (g > 0 && g < 1) o.air = .22 * abs(sin(t * 9)); const b = blow(S4); o.sx *= 1 + .14 * b; o.sy *= 1 - .12 * b;
      if (τ < KNEE) Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_U', target: 'GER', blowing: b });
      else Object.assign(o, { eyes: 'eyes_white_normal', mouth: 'talk_rest', target: 'GER', pupil: 1.1 }); }
    return Object.assign(o, { X, D });
  }
  // the referee's VAR gesture: a rectangle path (x −1…1, h 0…1), 0 → 1
  function rectPath(u) { const p = u * 4, k = Math.floor(p), f = p - k; return [[-1 + 2 * f, 1], [1, 1 - f], [1 - 2 * f, 0], [-1, f]][Math.min(3, k)]; }

  // ---------- the ball in play ----------
  const CORNER = [-33.4, .7, RBALL], HEADP = [-1.95, 4.85, 2 * RK + 1.25 + RBALL - .1], INNET1 = [3.6, -1.1, 2.6], REST1 = [3.6, -2.6, RBALL];
  const flight = (T, t0, t1, a, b, hPk) => { const u = seg(T, t0, t1); return { X: lerp(a[0], b[0], u), D: lerp(a[1], b[1], u), H: lerp(a[2], b[2], u) + 4 * hPk * u * (1 - u), u }; };
  function ballAt(T) {
    const τ = hookτ(T);
    if (τ < HEAD) return { ...flight(τ, -1.3, HEAD, CORNER, HEADP, 9.5), rot: τ * 9, air: true };
    if (τ < NET1) return { ...flight(τ, HEAD, NET1, HEADP, INNET1, .4), rot: τ * 14, air: true };
    if (τ < S2) { const u = ease.o(seg(τ, NET1, NET1 + .5)); return { X: lerp(INNET1[0], REST1[0], u), D: lerp(INNET1[1], REST1[1], u), H: lerp(INNET1[2], REST1[2], u * u) + .5 * abs(sin(u * 7)) * (1 - u), rot: τ * 3 }; }
    if (τ < TACK) { const G = stGER(T); return { X: G.X + .4, D: G.D + RG + .25, H: RBALL + .1 * abs(sin(T * 8.5)), rot: G.D / RBALL }; }
    if (τ < PASS) { const K = stKIM(T), G = stGER(TACK - 1e-3), m = ease.o(seg(τ, TACK, TACK + .15)); return { X: lerp(G.X + .4, K.X - .9, m), D: lerp(G.D + RG + .25, K.D + .6, m), H: RBALL, rot: -τ * 4 }; }
    if (τ < LAND) { const KB = ballAt(PASS - 1e-3), K0 = [KB.X, KB.D, RBALL], L1 = [-2.2, 18.2, RBALL], f = flight(τ, PASS, LAND, K0, L1, 13); return { ...f, rot: τ * 10, air: true, long: true }; }
    if (τ < KICK2) { const S = stSON(T), k = ease.io(seg(τ, SLOW0, KICK2)), ah = lerp(RS + 1.25 + .45 * sin(τ * 6.2), RS + .35, k);   // rolls a step ahead of him on the grass (dribble touches), drawn in for the shot
      return { X: S.X + lerp(.7, .25, k), D: S.D - ah, H: RBALL + (τ < LAND + .25 ? .6 * (1 - seg(τ, LAND, LAND + .25)) : 0), rot: -(S.D - ah) / RBALL }; }
    if (τ < NET2) { const S0 = [-.5, 5.6, RBALL], f = flight(τ, KICK2, NET2, S0, [.9, -1.3, 1.4], .3); return { ...f, rot: τ * 16, air: true, shot: true }; }
    const u = ease.o(seg(τ, NET2, NET2 + .5)); return { X: .9, D: lerp(-1.3, -2.6, u), H: lerp(1.4, RBALL, u * u), rot: τ * 2 };
  }

  // ---------- camera keys (seven_scenes): L [px, pd, ph, ax, ad, ah, F, roll]; a key may be a function of T (follow shots) ----------
  function poseOf(k, T) {
    const L = typeof k.L === 'function' ? k.L(T) : k.L; const [px, pd, ph, ax, ad, ah, F, roll = 0] = L, dx = ax - px, dd = ad - pd, dh = ah - ph;
    return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
  const C0 = [9.0, 12.0, 2.2, -4.0, .5, 4.8, 960, 0];          // the hook: board top-left, Germany in goal, Kim coming in, the corner ball from the right
  const C0B = [8.6, 11.6, 2.2, -4.0, .5, 4.6, 960, 0];   // the hook drifts on: the end's whip lands into it
  const C1 = [3.6, 10.6, 2.2, -1.0, 1.0, 3.6, 960, 0];        // the header + the net
  const CVAR = [0, 11, 6.5, -4, -3, 4.5, 860, 0];              // the board checks the VAR above; Germany (left) smirks, the referee between, Kim right — all ≈ ¼ frame wide
  const CPOP = [3, 8, 5, 0, -3, 4.5, 780, 0];                    // the eye-pop close: Germany big, «GOAL ✓» / 0:1 on the board above
  // S2: in front of the running keeper, backing away and rising (the empty goal grows behind him)
  const runCam = T => { const G = stGER(T), u = seg(T, S2, S3A), k = ease.io(u);   // ≈ ¼ frame wide, low in frame, the empty goal above him
    return [G.X, G.D + lerp(5, 6.5, k), lerp(6, 7.2, k), G.X - lerp(1.6, .2, k), G.D - 12, 2, 700, 0]; };
  // S3a: the long ball — from behind Kim, looking down the pitch toward Germany's empty goal, following the ball
  const passCam = T => { const b = ballAt(T), u = seg(T, PASS, LAND); return [lerp(5.5, 3.2, u), lerp(54, 30, ease.io(u)), lerp(4.5, 9.5, sin(PI * u * .8)), lerp(1, b.X, .5), lerp(40, b.D - 6, .7), lerp(1.5, b.H * .6 + 1.0, .7), 850, 0]; };
  // S3b: Son runs to the empty goal — tracked from the right, ahead of him; the slow-down pushes in
  const sonCam = T => { const S = stSON(T), sl = ease.io(seg(T, SLOW0 - .3, KICK2)); return [S.X + 2, S.D - lerp(7, 6.3, sl), 4.5, S.X - 1, S.D + 12, lerp(3, 2.4, sl), lerp(860, 880, sl), 0]; };   // leads Son: he runs at us big, the keeper puffs behind (smaller, to the side); pushes in for the slow-down
  const CCEL = [4.2, 13.4, 4.4, -1.2, 3.4, 4.6, 980, 0];       // the celebration at the net, board 0:2 above
  const CCRY = [1.2, 22.2, 2.2, .5, 14.6, 2.6, 920, 0];         // Germany on his knees (board behind, high)
  const CCRY2 = [1.0, 21.2, 2.0, -1.0, 14.6, 2.9, 940, 0];
  const CBRD = [-2.0, 14, 7.5, -15, -19.5, 16.5, 1250, 0];
  const CEND = [4.8, 25, 3.2, .33, 2.4, 5.6, 930, 0], CEND2 = [4.5, 24, 3.2, .33, 2.4, 5.7, 960, 0];   // the end: board GERMANY OUT above, Germany crying + Son/Kim celebrating under it     // up to the board
  const CAMK = [
    { t: 0, L: C0 }, { t: JUMP0, L: C0B, e: 'o' }, { t: NET1 + .1, L: C1, e: 'io' }, { t: WH1, L: C1 },
    { t: WH1 + .35, L: CVAR, e: 'o' }, { t: SC1 - .001, L: CVAR }, { t: SC1 + .3, L: CPOP, e: 'o' }, { t: S2 - .001, L: CPOP },
    { t: S2, L: runCam }, { t: S3A - .001, L: runCam, e: 'lin' },
    { t: S3A, L: [7.0, 57, 9.0, .6, 45.5, 6.0, 980, 0] }, { t: PASS, L: [5.5, 55.5, 9.5, 1, 40, 6.0, 1000, 0], e: 'io' }, { t: LAND, L: passCam, e: 'lin' }, { t: S3B - .001, L: passCam, e: 'lin' },
    { t: S3B, L: sonCam }, { t: KICK2, L: sonCam, e: 'lin' },
    { t: KICK2 + .001, L: CCEL }, { t: S4 - .001, L: CCEL },
    { t: S4, L: CCRY }, { t: KNEE + .15, L: CCRY2, e: 'io' }, { t: OUT + .35, L: CEND, e: 'io' }, { t: FLIP - .13, L: CEND2, e: 'lin' }, { t: FLIP, L: CBRD, e: 'i' }, { t: END, L: C0, e: 'lin' }];
  function camPose(T) {
    const ks = CAMK; if (T <= ks[0].t) return poseOf(ks[0], T);
    for (let i = 1; i < ks.length; i++) if (T <= ks[i].t) { const a = ks[i - 1], b = ks[i], s = seg(T, a.t, b.t), u = b.e === 'lin' ? s : ease[b.e || 'io'](s);
      const p = poseOf(a, T), q = poseOf(b, T); let dp = q.psi - p.psi; dp = ((dp % 360) + 540) % 360 - 180;
      return { e: p.e.map((v, j) => lerp(v, q.e[j], u)), psi: p.psi + dp * u, th: lerp(p.th, q.th, u), F: Math.exp(lerp(Math.log(p.F), Math.log(q.F), u)), roll: lerp(p.roll, q.roll, u) }; }
    return poseOf(ks[ks.length - 1], T);
  }
  function camAt(T) {
    const pose = camPose(T); let sx = 0, sy = 0;
    for (const [t0, a, d] of [[HEAD, 8, .2], [NET1, 12, .3], [SC1, 16, .32], [TACK, 9, .25], [KICK2, 18, .34], [JUMP + .2, 8, .2], [KNEE, 7, .25]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    const z = 1 + .05 * pulse(T - NET1, .03, .12) + .03 * pulse(T - SC1, .03, .12) + .06 * pulse(T - KICK2, .03, .15) + .06 * pulse(T - GOALV, .03, .15) + .03 * pulse(T - SC2, .03, .12) + .02 * sin(T * 1.3) * 0;
    return { pose, sx, sy, z };
  }

  // ---------- heroes: drawing ----------
  const R_OF = { GER: RG, KIM: RK, SON: RS, REF: RR };
  function place(o) {
    const R = o.R, hC = R + (o.air || 0);
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, 0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r, r, Z, gx, gy, s, flat: flatAt(o.X, o.D) });
  }
  const POS = {};   // screen positions this frame (gaze targets)
  function gazeOf(H, T) {
    if (H.gazeSpin != null) { const a = H.gazeSpin * 18; return [cos(a) * .9, sin(a) * .7]; }
    let tx, ty; const tg = H.target;
    if (!tg) return null;
    if (tg === 'cam') return [0, 0];
    if (POS[tg]) [tx, ty] = POS[tg]; else return [0, 0];
    const cx = H.x, cy = H.y - H.r * (H.sy || 1);
    const sc = FSPR.saccade(T, H.R * 3);
    const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (1.4 * H.r));
    return [cl(dx / d * m + sc[0] * .5, -1, 1), cl(dy / d * m + sc[1] * .5, -1, 1)];
  }
  function sweatFx(c, H, T) {   // drops (props effects_emotion_sweat) at the temple + single drops sliding down
    const r = H.r, cx = H.x, cy = H.y - r * H.sy - H.air * 0;
    PSPR.draw(c, 'effects_emotion_sweat', cx + .98 * r, cy - .8 * r + .05 * r * sin(T * 6), .85 * r, { rot: .25, id: 'sweat', holder: H.id });
    for (let i = 0; i < 2; i++) { const u = (T * 1.3 + i * .5) % 1, x = cx + (i ? -.82 : .78) * r, y = cy - .2 * r + 1.0 * r * u;
      c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#7FD0FF'; c.strokeStyle = '#1D5FA8'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(x, y - .12 * r); c.quadraticCurveTo(x + .07 * r, y, x, y + .05 * r); c.quadraticCurveTo(x - .07 * r, y, x, y - .12 * r); c.fill(); c.stroke(); c.restore(); }
  }
  function steamFx(c, H, T, k) {   // two puffs (props effects_emotion_steam_L / _R) shooting from the «ears», puff by puff
    const r = H.r, cx = H.x, cy = H.y - r * H.sy;
    for (const [n, s] of [['effects_emotion_steam_L', -1], ['effects_emotion_steam_R', 1]]) for (let i = 0; i < 2; i++) {
      const u = (T * 2.6 + i * .5 + (s > 0 ? .25 : 0)) % 1, w = (1.25 + .5 * u) * r * k;
      PSPR.draw(c, n, cx + s * (1.45 + .6 * u) * r, cy - (.2 + .4 * u) * r, w, { alpha: k * (1 - u * u), id: i ? undefined : 'steam', holder: H.id }); }
  }
  function tearsFx(c, H, T, k) {   // a fountain: two arcs of drops from the eyes (cry eyes), both sides
    const r = H.r, cx = H.x, cy = H.y - r * H.sy;
    c.save(); c.globalAlpha *= cl(k);
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const u = (T * 1.8 + i / 12) % 1, x = cx + s * (.3 + 1.5 * u) * r, y = cy - .25 * r - 1.0 * r * u + 2.2 * r * u * u, rr = (.1 - .04 * u) * r;
      c.fillStyle = '#8FD3FF'; c.strokeStyle = '#2B78C2'; c.lineWidth = .018 * r; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.stroke();
      if (i === 0 && s < 0 && window.TL) TL.obj(c, 'tears', x, y, r * .4, { holder: H.id }); }
    c.restore();
  }
  function drawHero(c, H, T) {
    if (H.off || H.Z < .8) return;
    shadow(c, H.gx, H.gy, H.r * 1.1, .42 * cl(1 - H.air / 3), H.flat * .9);
    const r = H.r, b = { id: H.id, x: H.x, y: H.y, r, sx: H.sx, sy: H.sy, rot: H.rot, air: 0, t: T, flagDraw: H.flagDraw, shadow: 0, fear: H.fear || 0, faceOff: null };
    if (H.anger) b.pattern = (cc, rr) => { const g = cc.createLinearGradient(0, -rr, 0, -.1 * rr); g.addColorStop(0, `rgba(230,30,20,${.55 * H.anger})`); g.addColorStop(1, 'rgba(230,30,20,0)'); cc.fillStyle = g; cc.fillRect(-rr, -rr, 2 * rr, 2 * rr); };
    // boots under Son (props football_2_boots), stepping
    if (H.boots) { const st = sin(T * 11) * (H.air > .05 ? 1 : .3); PSPR.draw(c, 'football_2_boots', H.x - .05 * r, H.y + .05 * r, 1.05 * r, { rot: .12 * st, ay: .75, id: 'boots', holder: H.id }); }
    // the face: live eyes follow the target; picture emotions otherwise
    const shake = H.shake ? [3 * sin(T * 90), 3 * cos(T * 77)] : null; if (shake) { b.x += shake[0]; b.y += shake[1]; }
    const gz = gazeOf(H, T), look = H.look || (gz ? [gz[0] * .55, gz[1] * .4] : [0, 0]);
    let eyes = H.eyes, mouth = H.mouth, emo = H.emo || 'calm', v = H.v || 1;
    if (eyes && eyes.startsWith('eyes_white_') && !H.jolt) { const bl = FSPR.blink(T, H.R * 7, { noLook: true }); if (bl.eyes !== 'idle_open') eyes = bl.eyes; }
    const o = { look, eyes, mouth, gaze: gz || [0, 0], pupil: H.pupil ?? 1, jolt: H.jolt || 0, eyeY: H.eyeY };
    if (!eyes) { delete o.eyes; } if (!mouth) delete o.mouth;
    pl(c, H.id, H.X, H.D, H.air || 0, H.R);   // the same X, D, air, R that place() projected for this hero
    FSPR.ball(c, b, emo, v, o);
    // gloves at the sides (props football_1_gloves_L / _R), wrists toward the ball
    const cx = b.x, cy = b.y - r * H.sy;
    if (H.gl) for (const [n, k] of [['football_1_gloves_L', 'L'], ['football_1_gloves_R', 'R']]) { const [gx, gy, ga, gs = 1] = H.gl[k], q = H.glShake ? (k === 'L' ? 1 : 1.3) : 0;
      PSPR.draw(c, n, cx + (gx + .07 * q * sin(T * 53 * q)) * r, cy + (gy + .07 * q * cos(T * 61 * q)) * r, .78 * r * gs, { rot: ga * .6 + .22 * q * sin(T * 47 * q), id: 'gloves_' + k, holder: H.id }); }
    if (H.id === 'SON') PSPR.draw(c, 'football_2_armband', cx - .86 * r, cy + .42 * r, .62 * r, { rot: -.55, id: 'armband', holder: H.id });
    if (H.whistle) { const bw = H.blowing || 0; PSPR.draw(c, 'football_1_whistle', cx + .42 * r + 2 * bw * sin(T * 80), cy + .48 * r, .72 * r * (1 + .15 * bw), { rot: -.15, id: 'whistle', holder: H.id }); }
    if (H.sweat) sweatFx(c, H, T);
    if (H.steam > 0) steamFx(c, H, T, H.steam);
    if (H.tears > 0) tearsFx(c, H, T, H.tears);
    POS[H.id] = [cx, cy];
  }

  // ---------- the VAR screen (props football_2_var_screen): traced in the air by the referee, a replay, then GOAL ✓ ----------
  const REFX0 = -1.5, REFD0 = 5.5;   // S1: the referee beside the action (Kim stays clear), draws the VAR rectangle in the air
  function refTrace(c, T) {   // the glowing trail of the referee's bounce round the rectangle — the board answers it
    const τ = hookτ(T); if (τ < VTRACE || τ > VPOP + .45) return;
    const a = 1 - seg(τ, VPOP + .05, VPOP + .45), u1 = seg(τ, VTRACE, VPOP), N = 40, pts = [];
    for (let i = 0; i <= N; i++) { const u = u1 * i / N, [px, ph] = rectPath(Math.min(.999, u)); const q = P3(REFX0 + 1.0 * px, REFD0, 2 * RR + 2.2 + 1.3 * ph); if (q[3] < 1) return; pts.push(q); }
    c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#FFB800'; c.shadowBlur = 26; c.strokeStyle = 'rgba(255,236,120,.98)'; c.lineWidth = Math.max(8, .16 * pts[0][2]);
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
  }

  // ---------- effects ----------
  function flash(c, T, ks) { const a = .35 * pulse(T - NET1, .02, .1) + .3 * pulse(T - GOALV, .02, .08) + .45 * pulse(T - SC1, .02, .1); if (a < .01) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  // the glitch on Son's shot: ≤ 0.08 s — RGB split + a white hit + torn strips
  function glitch(c, T, ks) { const u = T - KICK2; if (u < 0 || u > .08) return; const k = 1 - u / .08, cv = c.canvas;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 * k; c.drawImage(cv, 22 * ks * k, 0); c.globalAlpha = .35 * k; c.drawImage(cv, -18 * ks * k, 6 * ks * k);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const y = H * hash(i * 9.1 + Math.floor(u * 120)), hh = H * (.01 + .03 * hash(i * 3.3)); c.drawImage(cv, 0, y, W, hh, (hash(i * 5.7) - .5) * 80 * ks * k, y, W, hh); }
    c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${.55 * k})`; c.fillRect(0, 0, W, H); c.restore(); }
  function impact(c, T, x, y, t0, R0) {
    const u = seg(T, t0 - .02, t0 + .2); if (u <= 0 || u >= 1) return; const a = Math.min(1, 2.5 * sin(PI * u)), R = R0 * (1 + .6 * u);
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + .3, r0 = R * .6, r1 = R * (1 + .25 * (i % 2)); c.strokeStyle = INK; c.lineWidth = Math.max(5, R * .1); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(2.5, R * .05); c.stroke(); }
    c.restore(); }
  // confetti (props football_2_confetti): bursts of the picture, spinning and falling, after Son's goal
  const CONF = Array.from({ length: 24 }, (_, i) => ({ x: (hash(i * 3.7) - .5) * 16, d: 2 + hash(i * 5.1) * 12, h0: 1.5 + 2.5 * hash(i * 7.3), v: 1.0 + .8 * hash(i * 1.3), ph: hash(i * 9.1) * TAU, sz: 1.3 + 1.0 * hash(i * 2.9), t0: SC2 + .4 * hash(i * 4.4) }));
  function confetti(c, T) {
    const τ = hookτ(T); if (τ < KICK2 || T >= FLIP) return; const fade = 1 - seg(T, S4 + .3, S4 + .9); let tagged = false;
    for (const p of CONF) { const u = τ - p.t0; if (u < 0) continue; const h = p.h0 + 1.5 * (1 - exp(-u * 4)) - .7 * p.v * u; if (h < -1) continue;
      const [x, y, s, Z] = P3(p.x + .6 * sin(T * 2 + p.ph), p.d, h); if (Z < 1) continue; if (BBOX && x > BBOX[0] && x < BBOX[2] && y > BBOX[1] && y < BBOX[3]) continue;
      const id = tagged || x < 40 || x > 1040 || y < 40 || y > 1880 ? undefined : (tagged = true, 'confetti');
      if (id) pl(c, id, p.x + .6 * sin(T * 2 + p.ph), p.d, h - p.sz / 2, p.sz / 2);   // the same point P3 projected above
      PSPR.draw(c, 'football_2_confetti', x, y, p.sz * s, { rot: T * 2 + p.ph, alpha: fade * cl(u * 6), id }); }
  }
  // the corner flags (props football_1_corner_flag) at the 4 corners, fluttering
  function corners(c, items, T) {
    for (const [X, D] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) items.push({ z: toCam(X, D, 1)[2], f: () => { const [x, y, s, Z] = P3(X, D, 0); if (Z < 1) return;
      PSPR.draw(c, 'football_1_corner_flag', x, y, 1.6 * s, { ax: .3, ay: .97, sy: 1 + .03 * sin(T * 8 + X) }); } });
  }

  // ---------- the frame ----------
  function drawBall(c, T, b) {
    const [x, y, s] = P3(b.X, b.D, b.H), r = b.long ? Math.max(RBALL * s, 26) : RBALL * s, [gx, gy] = P3(b.X, b.D, 0);
    shadow(c, gx, gy, Math.max(RBALL * s, 4) * 1.3, .4 * cl(1 - b.H / 8), flatAt(b.X, b.D));
    let trail = null;
    if (b.air) { trail = []; for (let i = 6; i >= 0; i--) { const bb = ballAt(Math.max(0, T - i * .03)); if (!bb.air) continue; const p = P3(bb.X, bb.D, bb.H); if (p[3] > NEAR) trail.push([p[0], p[1]]); } }
    pl(c, 'ball', b.X, b.D, b.H - RBALL, RBALL);   // P3(b.X, b.D, b.H) is the centre
    fball(c, x, y, r, b.rot, 'ball', trail);
    POS.ball = [x, y];
  }
  function world(c, T) {
    sky(c, T); stands(c, T); boardDraw(c, T); pitch(c); hoardings(c);
    const heroes = [stGER(T), stKIM(T), stSON(T), stREF(T)], b = ballAt(T);
    heroes.forEach(place);
    // (viewer_check_2c, artificial cases, only with window.VCASE from viewer_cases/cases/) — each breaks ONE thing the viewer would see:
    //   edge_cut   GER's face half beyond the right edge of the frame S2+0.5 … S2+4 s (КРАЙ)
    //   empty_tail all heroes gone from the last scene S4+0.1 … END (КОНЦОВКА)
    //   loop_jump  GER jumps 4 r aside in the last 0.3 s → the last frame does not flow into frame 0 (ЛУП)
    //   on_ball    KIM stands on top of the ball LAND … SLOW0 (ШАР НА МЯЧЕ) — world position = the ball's, height = the ball's top
    { const V = window.VCASE, G = heroes[0], K = heroes[1];
      if (V === 'edge_cut' && T >= S2 + .5 && T < S2 + 4) { const cm = camAt(T), d = 540 + (540 - cm.sx) / cm.z - G.x; G.x += d; G.gx += d; }
      if (V === 'empty_tail' && T >= S4 + .1) for (const H of heroes) H.off = true;
      if (V === 'loop_jump' && T >= END - .3) { G.x += 4 * G.r; G.gx += 4 * G.r; }
      if (V === 'on_ball' && T >= LAND && T < SLOW0) { const bb = ballAt(T); Object.assign(K, { X: bb.X, D: bb.D, air: bb.H + RBALL }); K.off = false; place(K); } }
    // gaze targets: last frame's screen points are stale after a camera move → project the world positions now
    for (const H of heroes) POS[H.id] = [H.x, H.y - H.r * H.sy];
    { const [x, y] = P3(b.X, b.D, b.H); POS.ball = [x, y]; }
    { const [x, y] = P3(...bW(320, 150)); POS.VAR = [x, y]; } { const [x, y] = P3(0, -1, 2.2); POS.goal = [x, y]; }
    const items = [];
    for (const H of heroes) if (!H.off) items.push({ z: H.Z - (H.onSon ? .05 : 0), f: () => drawHero(c, H, T) });
    items.push({ z: toCam(b.X, b.D, b.H)[2], f: () => drawBall(c, T, b) });
    goalItems(c, items, 0, -1, netBulge(T)); goalItems(c, items, 105, 1, { a: 0, x: 0, h: 1 });
    corners(c, items, T);
    items.push({ z: toCam(REFX0, REFD0, 2)[2] + .05, f: () => refTrace(c, T) });
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    for (const [t0, p] of [[HEAD, HEADP], [NET1, INNET1], [KICK2, [-.5, 5.6, RBALL]], [NET2, [.9, -1.3, 1.4]]]) { const τ = hookτ(T); if (τ < t0 - .03 || τ > t0 + .22) continue; const [x, y, s, Z] = P3(...p); if (Z > NEAR) impact(c, τ, x, y, t0, Math.max(40, 1.4 * s)); }
    confetti(c, T);
    // (viewer_check_2b, artificial case, only with window.VCASE = 'tv_sky' from viewer_cases/cases/): the VAR TV hangs in the sky 2.0–5.5 s, static in the world
    if (window.VCASE === 'tv_sky' && T >= 2 && T < 5.5) { const G = stGER(2), X = G.X + 3, D = G.D + 2, h = 5, R = .8, [x, y, s, Z] = P3(X, D, h + R);
      if (Z > NEAR) { pl(c, 'var_tv', X, D, h, R); PSPR.draw(c, 'football_2_var_screen', x, y, 2 * R * s, { id: 'var_tv' }); } }
    return heroes;
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const cam = camAt(T); setCam(cam.pose);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#7FC4F0'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) { TL.cam(cam.z, { x: cam.pose.e[0], y: cam.pose.e[1], h: cam.pose.e[2], rot: cam.pose.psi, tilt: cam.pose.th, roll: cam.pose.roll || 0 }); if (TL.setProject) TL.setProject(P3); }
    c.save(); c.translate(540 + cam.sx, 960 + cam.sy); c.rotate((cam.pose.roll || 0) * D2R); c.scale(cam.z, cam.z); c.translate(-540, -960);
    world(c, T);
    c.restore();
    flash(c, T, ks);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 720, 540, 960, 1260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.26)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    glitch(c, T, ks);
  }

  // open mouths = screams / laughs / sobs (stop-list p.10)
  const SPEECH = [{ who: 'GER', start: NET1, end: WH1 }, { who: 'GER', start: GOALV, end: S2 }, { who: 'GER', start: 7.6, end: TACK }, { who: 'GER', start: TACK, end: TACK + .9 }, { who: 'GER', start: KICK2, end: S4 + .1 }, { who: 'GER', start: KNEE, end: FLIP },
    { who: 'KIM', start: NET1, end: WH1 }, { who: 'KIM', start: GOALV, end: S2 }, { who: 'KIM', start: TACK, end: TACK + .4 }, { who: 'KIM', start: KICK2, end: FLIP },
    { who: 'SON', start: KICK2, end: FLIP }];
  const tlMeta = () => ({ end: END, wide: false, cuts: [S2, S3B, KICK2, S4], scenes: [S2, S3A, S3B, S4], firstEvent: JUMP0, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: HEAD, name: 'corner_flight', kind: 'смысл; часть главного: kim_header' }, { start: JUMP0, end: NET1, name: 'kim_header', kind: 'смысл' }, { start: WH1, end: GOALV, name: 'ref_draws_var_board_checks', kind: 'смысл; итог главного: kim_header', simple: false },
      { start: S2, end: TACK, name: 'keeper_runs_out', kind: 'смысл; часть главного: tackle_spin' }, { start: TACK, end: TACK + .9, name: 'tackle_spin', kind: 'смысл' }, { start: PASS, end: LAND, name: 'long_pass', kind: 'смысл' }, { start: LAND, end: SLOW0, name: 'son_dribble', kind: 'смысл' },
      { start: SLOW0, end: KICK2, name: 'slowdown', kind: 'смысл; часть главного: kim_jumps_on_son' }, { start: KICK2, end: SC2 + .6, name: 'empty_net_goal', kind: 'смысл; часть главного: kim_jumps_on_son' }, { start: JUMP - .3, end: JUMP + .55, name: 'kim_jumps_on_son', kind: 'смысл' }, { start: S4, end: KNEE, name: 'final_whistle', kind: 'смысл', simple: true },
      { start: KNEE, end: RISE, name: 'knees_tears', kind: 'смысл; часть главного: rise_to_board' }, { start: RISE, end: FLIP, name: 'rise_to_board', kind: 'смысл' }],
    effects: [{ start: KICK2, end: KICK2 + .08, name: 'glitch' }, { start: FLIP, end: END, name: 'loop_down' }],
    mustSee: [{ id: 'board', from: 0, to: .5, inFrame: true }, { id: 'GER', from: 0, to: .5 }, { id: 'ball', from: 0, to: HEAD, minSize: .018 }, { id: 'sweat', from: 0, to: .5 },
      { id: 'KIM', from: 1.0, to: 2.0 }, { id: 'board', from: VCHK + .05, to: SC1, inFrame: true }, { id: 'board', from: SC1 + .15, to: S2, inFrame: true }, { id: 'GER', from: SC1, to: S2 },
      { id: 'GER', from: S2, to: S3A }, { id: 'SON', from: 9.9, to: 12.5 }, { id: 'steam', from: S3B + .2, to: KICK2 }, { id: 'ball', from: 12.5, to: NET2 }, { id: 'board', from: SC2 + .15, to: S4, inFrame: true }, { id: 'confetti', from: SC2 + .6, to: S4, inFrame: false },
      { id: 'GER', from: KNEE + .1, to: RISE }, { id: 'tears', from: KNEE + .3, to: RISE, inFrame: false }, { id: 'board', from: OUT + .2, to: FLIP - .15, inFrame: true }, { id: 'GER', from: RISE, to: FLIP - .15, inFrame: true }, { id: 'SON', from: RISE, to: FLIP - .15, inFrame: true }, { id: 'KIM', from: RISE, to: FLIP - .15, inFrame: true }] });
  return { draw, END, B, SB, tlMeta, ballAt, camAt, stGER, stKIM, stSON, stREF, P3, ev: { JUMP0, HEAD, NET1, WH1, VPOP, GOALV, SC1, S2, S3A, TACK, PASS, LAND, S3B, SLOW0, KICK2, NET2, SC2, JUMP, S4, KNEE, OUT, RISE, FLIP } };
})();
