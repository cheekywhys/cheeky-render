// d2/ps_scenes.js — portugal_spain_1 «Португалия — Испания 3:3, штрафной на 88-й» (ЧМ-2018), серия «Легендарные футбольные моменты».
// Built on the 3D stadium of d2/seven_scenes.js (camera keys, projection P3, the bowl with rows of fans, LED boards, nets), but NIGHT:
// dark-blue sky with stars, floodlight banks on the roof ring with glare, light pools on an emerald pitch, red-green (Portugal) and
// red-yellow (Spain) stands. World metres: x across (right +), d along the pitch from SPAIN's goal line (net toward −d), h up.
// The free kick: ball at FK (24 m out), Spain's wall at d 14.8, the keeper in the goal, Portugal's stance 6.5 m behind the ball.
// Music grid: out/portugal_spain_1/beats.json (kick drum n = 0.0575 + 0.6355·n; DROP = beat 15 = 9.59 s = the kick; END = 7 bars = 17.8 s).
// Mouths (stop-list p.10, all different at any moment): PT hmP / tightT / flatP / puffP / pressP / smileT;
//   ES1 smugP / wavyP / gaspP; ES2 flatP / wheeP(yawn) / hmP / ohP; ES3 sideTongueP / pressP / dizzyP; ES4 puffP / chewT / wavyP→laughP? no: ES4 puffP / chewT / lickP? — see stES;
//   GK smileT / sideTongueP / smugP / pressP. Open mouths only inside SPEECH windows (yawn, the shocked «а-а-а» after the goal).
window.PSS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = n => 0.0575 + 0.6355 * n, END = 17.8;
  const SB = [0, B(4), B(9), B(15), B(21), B(26), END];
  // events
  const LAND = .18, BACK0 = .35, BACK1 = 1.75, STANCE = B(3), J1 = B(4), J2 = B(5), SHOVE = B(6) + .2, TAUNT = B(7), BECK = 3.9,
    HUSH = SB[2], INH = B(10), EXH = B(11), FOCUS = B(12), RUN = B(13), KICK = B(15), WJUMP = KICK + .1, GOAL = B(17), SWING = B(19),
    TURN = B(21) + .25, CHIN = B(23) + .05, PUSHB = SB[5], WH0 = 17.4;   // draft stop-list p.4: stance and board push ≥ 0.8 s (were 0.75 / 0.72)
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };
  const breath = (t, s) => [1 + .018 * sin(t * 3.1 + s), 1 - .018 * sin(t * 3.1 + s)];
  const hookτ = T => T >= WH0 ? T - END : T;   // the end whips back into the hook: the hook's world from 17.3 s

  // ---------- 3D camera + projection (as seven_scenes.js) ----------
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

  // night colours: lit levels × haze (distance fades into the dark-blue night)
  const HZ = [14, 22, 46];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(x * sh, HZ[i], hz))).join(',')})`; };
  const PALK = { pR: '#D21F2A', pG: '#0B8A45', pY: '#FFD200', eR: '#C8161E', eY: '#FFC400', shirtW: '#F2F2F2', eye: '#FFFFFF', ink: '#141018',
    conc: '#5B6172', wall: '#2A2F3E', under: '#3A4052', fascia: '#E8EAF0' };
  const SHADES = [1.0, .88, .76, .64];
  const PAL = SHADES.map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .06); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- the 2018 ball: white with black-edged grey «pixel» panels (no logo) ----------
  function fball(c, x, y, r, rot, id = 'ball', trail = null, spin = 0) {
    if (id) ob(c, id, x, y, r);
    if (trail && trail.length > 1) { c.save(); c.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) { const a = i / trail.length; c.strokeStyle = `rgba(255,255,255,${.5 * a})`; c.lineWidth = r * 1.6 * a; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke(); }
      c.restore(); }
    c.save(); c.translate(x, y);
    c.fillStyle = '#FBFBF7'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip(); c.rotate(rot);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, cx = cos(a) * .58 * r, cy = sin(a) * .58 * r;
      c.save(); c.translate(cx, cy); c.rotate(a);
      c.fillStyle = '#2A2C34'; c.beginPath(); c.moveTo(-.28 * r, -.2 * r); c.lineTo(.22 * r, -.26 * r); c.lineTo(.3 * r, .18 * r); c.lineTo(-.2 * r, .24 * r); c.closePath(); c.fill();
      c.fillStyle = '#9AA0AE'; for (let k = 0; k < 4; k++) c.fillRect((-.18 + k * .1) * r, -.12 * r + (k % 2) * .08 * r, .07 * r, .07 * r);
      c.fillStyle = i % 2 ? '#D8262E' : '#D6B21E'; c.fillRect(-.05 * r, .04 * r, .08 * r, .08 * r);
      c.restore(); }
    c.restore();
    const g = c.createRadialGradient(-.35 * r, -.4 * r, .1 * r, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.45)');
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    if (spin > 0) { c.save(); c.strokeStyle = `rgba(255,255,255,${.75 * spin})`; c.lineCap = 'round'; c.lineWidth = Math.max(2, .08 * r);   // spin lines: the curl reads
      for (let k = 0; k < 3; k++) { const a0 = rot * 1.3 + k * TAU / 3; c.beginPath(); c.arc(0, 0, r * 1.28, a0, a0 + 1.1); c.stroke(); } c.restore(); }
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .09 * r); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.restore();
  }
  function shadow(c, x, y, rx, a = .4, fl = .3) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,20,10,${a})`); g.addColorStop(1, 'rgba(0,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- night sky: deep blue, stars, the glow of the floodlights above the bowl ----------
  const STARS = Array.from({ length: 140 }, (_, i) => [hash(i * 3.1) * 360, 12 + 70 * hash(i * 7.7), .5 + hash(i * 5.3)]);
  function sky(c, T) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.4 * CAM.F, 0, hy);
    g.addColorStop(0, '#02040F'); g.addColorStop(.5, '#061235'); g.addColorStop(.85, '#0E2A63'); g.addColorStop(1, '#1D4A8C');
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    for (const [az0, el, m] of STARS) { const az = az0 * D2R, e = el * D2R, Dd = 3000, [x, y, , z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z <= 0 || x < -10 || x > 1090 || y < -10 || y > 1930) continue; const tw = .55 + .45 * sin(T * 3 + az0); c.fillStyle = `rgba(220,230,255,${.75 * tw})`; c.fillRect(x - m, y - m, 2 * m, 2 * m); }
  }

  // ---------- the stadium bowl (as seven_scenes.js), fans in two colours ----------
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
  // Portugal's end = behind Spain's goal (d < 0) + the left side toward it; Spain's end = the far end + the right side
  const PTSEG = p => p.d < 38 || (p.x < 0 && p.d < 72);
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], pt = PTSEG(p), fans = [];
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push((pt ? hash(id * 3.1) < .9 : hash(id * 3.1) < .1) ? 1 : 0); FP.push(hash(id * 13.7) * TAU); FF.push(hash(id * 5.3) < .06 ? 1 : 0);
        FS.push(Math.min(3, (o > 12 ? 1 : 0) + (hash(i * 7.7) < .3 ? 1 : 0))); fans.push(id); } }
    SEGS.push({ i, fans, z: 0 }); }

  function fanPhase(T) {
    const τ = hookτ(T);
    if (τ < HUSH) return 'tense'; if (τ < KICK) return 'hush'; if (τ < GOAL) return 'kick'; return 'erupt';
  }
  function flagPT(c, x, y, w, h) { FUA.FLAG.PT(c, x, y, w, h); }
  function flagES(c, x, y, w, h) { FUA.FLAG.ES(c, x, y, w, h); }
  function miniPT(c, x, y, w, h) { c.fillStyle = '#046A38'; c.fillRect(x, y, w * .4, h); c.fillStyle = '#DA291C'; c.fillRect(x + w * .4, y, w * .6, h); c.fillStyle = '#FFE000'; c.beginPath(); c.arc(x + w * .4, y + h / 2, h * .22, 0, TAU); c.fill(); }
  function miniES(c, x, y, w, h) { c.fillStyle = '#AA151B'; c.fillRect(x, y, w, h); c.fillStyle = '#F1BF00'; c.fillRect(x, y + h / 4, w, h / 2); }
  // one fan: far = a dot, middle = shirt + head, near = a little flag ball with eyes that reacts
  function fan(c, T, id, ph, vis) {
    const pt = FT[id], fp = FP[id];
    let bob = 0, arms = 0, dim = 0, mouthO = 0;
    if (ph === 'tense') { bob = pt ? .06 * sin(T * 8 + fp) : .35 * Math.max(0, sin(T * 9.9 + fp)); arms = pt ? 0 : (fp < 2 ? 3 : 0); }
    else if (ph === 'hush') { bob = .03 * sin(T * 30 + fp); dim = .3; arms = pt ? (fp < 1.5 ? 2 : 0) : 0; }
    else if (ph === 'kick') { bob = .25; arms = 0; }
    else { const u = T - GOAL; if (pt) { bob = .4 + 1.1 * Math.max(0, sin(u * 15 + fp)); arms = 3; mouthO = 1; } else { bob = .05 * sin(T * 20 + fp); arms = 1; dim = .22; } }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)];
    if (r < 1.8) { c.fillStyle = pt ? (fp < 2.2 ? P.pG : P.pR) : (fp < 2.2 ? P.eY : P.eR); c.fillRect(x - r * 1.15, y - r, r * 2.3, r * 2.7); return; }
    c.fillStyle = pt ? P.pR : (fp < 3 ? P.eR : P.eY); c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    if (r < 5) { c.fillStyle = pt ? P.pG : P.eR; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = pt ? P.pR : P.eY; if (pt) c.fillRect(x - r * .2, y - r, r * 1.2, r * 2); else c.fillRect(x - r, y - r * .45, r * 2, r * .9); return; }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (pt) { c.fillStyle = P.pG; c.fillRect(x - r, y - r, .8 * r, 2 * r); c.fillStyle = P.pR; c.fillRect(x - .2 * r, y - r, 1.2 * r, 2 * r); c.fillStyle = P.pY; c.beginPath(); c.arc(x - .2 * r, y, .3 * r, 0, TAU); c.fill(); }
    else { c.fillStyle = P.eR; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = P.eY; c.fillRect(x - r, y - .5 * r, 2 * r, r); }
    if (dim > 0) { c.fillStyle = `rgba(10,15,50,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .02 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .02 * r, .2 * r, 0, TAU); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .04 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .04 * r, .08 * r, 0, TAU); c.fill();
    if (mouthO) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .45 * r, .14 * r, .2 * r, 0, 0, TAU); c.fill(); }
    if (arms) { c.strokeStyle = pt ? '#E8E8E8' : '#F2F2F2'; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);
        else if (arms === 2) c.lineTo(x + sg * r * .25, y + r * .02);
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));
        c.stroke(); } }
    if (FF[id] && (ph === 'tense' ? !pt : ph === 'erupt' ? pt : false)) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.6, fw = r * 2.4, fh = r * 1.6;
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (pt ? miniPT : miniES)(c, 0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  // floodlight banks on the roof ring (every 6th segment) and their glare
  const LAMPS = []; for (let i = 0; i < NSEG; i += 6) LAMPS.push(i);
  function stands(c, T) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [];
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[2][hq], P0 = PAL[0][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 21.2), at(i, TOPO, 21.2)], P.wall);
      if (fillPoly(c, [at(i, 8, 20.6), at(i + 1, 8, 20.6), at(i + 1, TOPO + .5, 21.3), at(i, TOPO + .5, 21.3)], P.under)) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); }
      if (fillPoly(c, [at(i, 8, 20.4), at(i + 1, 8, 20.4), at(i + 1, 8, 23.3), at(i, 8, 23.3)], P0.fascia)) { c.strokeStyle = 'rgba(40,44,60,.4)'; c.lineWidth = 1; c.stroke(); } }
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[1][hq];
      const q = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], P.conc);
      if (!q) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      for (const id of sg.fans) fan(c, T, id, ph, vis); }
    // phone flashes in the crowd (a storm when Portugal scores)
    const nF = ph === 'erupt' ? 30 : ph === 'hush' ? 2 : 6;
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }
  function lamps(c, T) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const i of LAMPS) { const [x0, d0] = at(i, 7.6, 0), [x1, d1] = at(i + 1, 7.6, 0);
      const pts = [[x0, d0, 22.2], [x1, d1, 22.2], [x1, d1, 23.6], [x0, d0, 23.6]];
      const [cx, cy, s, Z] = P3((x0 + x1) / 2, (d0 + d1) / 2, 22.9); if (Z < 2) continue;
      if (cx < -400 || cx > 1480 || cy < -400 || cy > 2320) continue;
      c.beginPath(); if (addPoly(c, pts)) { c.fillStyle = 'rgba(235,245,255,.95)'; c.fill(); }
      const R = Math.min(520, Math.max(40, 9 * s)), g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(230,240,255,.55)'); g.addColorStop(.25, 'rgba(170,200,255,.18)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      { const [tx, ty, , tz] = P3(.35 * ((x0 + x1) / 2), 52.5 + .35 * ((d0 + d1) / 2 - 52.5), 0); if (tz > 1) { const w = R * .35, bg = c.createLinearGradient(cx, cy, tx, ty); bg.addColorStop(0, 'rgba(200,220,255,.16)'); bg.addColorStop(1, 'rgba(200,220,255,0)'); c.fillStyle = bg; c.beginPath(); c.moveTo(cx - w * .3, cy); c.lineTo(cx + w * .3, cy); c.lineTo(tx + w * 2.2, ty); c.lineTo(tx - w * 2.2, ty); c.closePath(); c.fill(); } }
      c.strokeStyle = 'rgba(210,230,255,.22)'; c.lineWidth = Math.max(1, R * .025); c.beginPath(); c.moveTo(cx - R * 1.2, cy); c.lineTo(cx + R * 1.2, cy); c.stroke(); }
    c.restore();
  }

  // ---------- the LED boards (one above each end stand) ----------
  const SCORE = [[-99, 2, 3, '88'], [GOAL, 3, 3, '88']];
  const scoreAt = T => { const τ = hookτ(T); let s = SCORE[0]; for (const e of SCORE) if (τ >= e[0]) s = e; return s; };
  function ledText(c, txt, x, y, size, col, glow, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle';
    c.save(); c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(txt, x, y); c.restore();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(txt, x, y - size * .02);
  }
  function digit(c, T, x, y, size, val, prevVal, tFlip, col) {
    const u = seg(T, tFlip, tFlip + .08);
    c.save(); c.beginPath(); { const y0 = Math.max(4, y - size * .62), y1 = Math.min(246, y + size * .62); c.rect(x - size * .45, y0, size * .9, y1 - y0); } c.clip();
    if (u > 0 && u < 1) { ledText(c, String(prevVal), x, y - size * 1.2 * u, size, col, 18); ledText(c, String(val), x, y + size * 1.2 * (1 - u), size, col, 18); }
    else ledText(c, String(u >= 1 || tFlip < -50 ? val : prevVal), x, y, size, col, 18 + 40 * pulse(T - tFlip - .08, .02, .3));
    c.restore();
  }
  function boardFace(c, T) {
    const x = 0, y = 0, w = 640, h = 250, cx = w / 2, τ = hookτ(T);
    c.fillStyle = '#1A1D26'; c.beginPath(); c.roundRect(x - 18, y - 18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#06070A'; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 10, y - 14, w + 20, 6);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#05070D'); g.addColorStop(1, '#0B0F18'); c.fillStyle = g; c.fillRect(x, y, w, h);
    const s = scoreAt(T), i = SCORE.indexOf(s), prev = SCORE[Math.max(0, i - 1)], ty = y + 60;
    flagPT(c, x + 30, ty - 24, 66, 46); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(x + 30, ty - 24, 66, 46);
    flagES(c, x + w - 96, ty - 24, 66, 46); c.strokeRect(x + w - 96, ty - 24, 66, 46);
    ledText(c, 'POR', x + 106, ty, 48, '#FFE45C', 14, 'left'); ledText(c, 'ESP', x + w - 106, ty, 48, '#FFE45C', 14, 'right');
    const sy = y + 166, SZ = 172;   // fix1: bigger digits (≥ the seven_one_1 frame-0 board)
    digit(c, τ, cx - 122, sy, SZ, s[1], prev[1], s[1] !== prev[1] ? s[0] : -99, '#FFFFFF');
    digit(c, τ, cx + 122, sy, SZ, s[2], prev[2], s[2] !== prev[2] ? s[0] : -99, '#FFFFFF');
    const colon = .75 + .25 * sin(T * 6); c.fillStyle = `rgba(255,255,255,${colon})`; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
    // fix1: the minute sits top-centre between POR and ESP (bottom-right was hidden by Portugal's head in the hook)
    c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(cx - 62, ty - 31, 124, 62, 10); c.fill();
    ledText(c, s[3] + "'", cx, ty, 46, '#5CFF7A', 12);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = y; yy < y + h; yy += 6) c.fillRect(x, yy, w, 2); for (let xx = x; xx < x + w; xx += 6) c.fillRect(xx, y, 2, h);
    const fl = pulse(τ - GOAL, .02, .35); if (fl > .02 && τ > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,180,${.35 * fl})`; c.fillRect(x, y, w, h); }
    c.restore();
  }
  const TEX = document.createElement('canvas'); TEX.width = 1360; TEX.height = 580; const TXC = TEX.getContext('2d'); let texT = null;
  function boardTex(T) { if (texT === T) return; texT = T; TXC.setTransform(1, 0, 0, 1, 0, 0); TXC.clearRect(0, 0, 1360, 580); TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC, T); }
  const BW = 30, BHC = 25;
  // fix1: the far board (above Portugal's end) is a giant screen on two masts over the stand, so the hook reads «2:3, 88'» at once
  const FARB = { d: 125.5, s: -1, x: 13.2, w: 56, hc: 52.9 };
  const BOARDS = [{ d: -20.5, s: 1, x: 0, w: BW, hc: BHC }, FARB];
  const bW = (bd, u, v) => { const k = bd.w / 640; return [bd.x - bd.s * (u - 320) * k, bd.d, bd.hc + (125 - v) * k]; };
  function boardDraw(c, T, bd) {
    if ((CAM.e[1] - bd.d) * bd.s < .5) return;
    { const k = bd.w / 30, mw = .5 * k, top = bd.hc - 5.5 * k, dd = bd.d - .25 * bd.s;
      for (const px of [-8 * k, 8 * k]) { const X = bd.x + px; fillPoly(c, [[X - mw, dd, 5.0], [X + mw, dd, 5.0], [X + mw, dd, top], [X - mw, dd, top]], '#2A2E38');
        if (k > 1.5) for (let hh = 8; hh < top - 2; hh += 4) { const A = P3(X - mw, dd, hh), Bq = P3(X + mw, dd, hh + 4); if (A[3] > 1 && Bq[3] > 1) { c.strokeStyle = 'rgba(70,78,98,.9)'; c.lineWidth = Math.max(1, .12 * A[2]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(Bq[0], Bq[1]); c.stroke(); } } } }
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
    // the board glows in the night
    const [gx, gy, gs, gz] = P3(bd.x, bd.d, bd.hc); if (gz > 1) { c.save(); c.globalCompositeOperation = 'lighter'; const R = 20 * gs * bd.w / 30, g = c.createRadialGradient(gx, gy, 0, gx, gy, R); g.addColorStop(0, 'rgba(120,140,255,.12)'); g.addColorStop(1, 'rgba(120,140,255,0)'); c.fillStyle = g; c.fillRect(gx - R, gy - R, 2 * R, 2 * R); c.restore(); }
    const L4 = [[0, 0], [640, 0], [640, 250], [0, 250]].map(([u, v]) => toCam(...bW(bd, u, v)));
    if (L4.every(p => p[2] > NEAR)) { const S = L4.map(scr); bx(c, 'board', Math.min(...S.map(p => p[0])), Math.min(...S.map(p => p[1])), Math.max(...S.map(p => p[0])), Math.max(...S.map(p => p[1]))); }
  }

  // ---------- pitch at night: emerald grass, mowing stripes, light pools under the floodlights, lines; hoardings ----------
  const POOLS = [[-20, 12], [18, 30], [-12, 52], [20, 70], [-18, 92], [6, 18], [-4, 34]];
  function pitch(c, T) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#0B7A3A');
    fillPoly(c, [[-34, 0, 0], [34, 0, 0], [34, 105, 0], [-34, 105, 0]], '#0E9A47');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#14B356');
    c.save(); c.globalCompositeOperation = 'lighter';   // soft light pools: a radial glow squashed by the view angle
    for (const [px, pd] of POOLS) { const [x, y, s, Z] = P3(px, pd, 0); if (Z < 2) continue; const R = 11 * s, fl = flatAt(px, pd); if (x < -R || x > 1080 + R || y < -R * fl || y > 1920 + R * fl) continue;
      c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(190,255,200,.16)'); g.addColorStop(.6, 'rgba(190,255,200,.06)'); g.addColorStop(1, 'rgba(190,255,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); }
    c.restore();
    c.beginPath(); const W2 = 34, w = .13;
    const LQ = (x0, d0, x1, d1) => { const L = Math.hypot(x1 - x0, d1 - d0) || 1, nx = -(d1 - d0) / L * w / 2, nd = (x1 - x0) / L * w / 2; addPoly(c, [[x0 + nx, d0 + nd, .02], [x1 + nx, d1 + nd, .02], [x1 - nx, d1 - nd, .02], [x0 - nx, d0 - nd, .02]]); };
    const PL = pts => { for (let i = 1; i < pts.length; i++) LQ(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); };
    const arc = (cx, cd, R, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + R * cos(a), cd + R * sin(a)]); } PL(p); };
    PL([[-W2, 0], [W2, 0]]); PL([[-W2, 105], [W2, 105]]); PL([[-W2, 0], [-W2, 105]]); PL([[W2, 0], [W2, 105]]); PL([[-W2, 52.5], [W2, 52.5]]);
    PL([[-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]]); PL([[-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]]);
    PL([[-20.16, 105], [-20.16, 88.5], [20.16, 88.5], [20.16, 105]]); PL([[-9.16, 105], [-9.16, 99.5], [9.16, 99.5], [9.16, 105]]);
    arc(0, 52.5, 9.15, 0, TAU, 48); arc(0, 11, 9.15, .6446, PI - .6446, 16); arc(0, 94, 9.15, PI + .6446, TAU - .6446, 16);
    for (const D of [11, 52.5, 94]) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([.2 * cos(a), D + .2 * sin(a), .02]); } addPoly(c, p); }
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
    // the vanishing-spray line of the wall and the spray mark of the ball (real at free kicks)
    if (hookτ(T) > J1 - .2 && T < GOAL + 3) { c.beginPath(); for (let i = 0; i < 26; i++) { const x = -5.6 + i * .45; addPoly(c, [[x, WALL_D + 1.45, .02], [x + .25, WALL_D + 1.45, .02], [x + .25, WALL_D + 1.6, .02], [x, WALL_D + 1.6, .02]]); } c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }
  }
  function hoardings(c, T) {
    const list = [];
    for (let i = 0; i < NSEG; i++) { const a = at(i, -3.5, .5), b = at(i + 1, -3.5, .5); list.push([toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)[2], i]); }
    list.sort((p, q) => q[0] - p[0]);
    for (const [z, i] of list) { if (z < -8) continue; const p = BASE[i], k = Math.floor(T * 1.5 + i * .2) % 4, cols = PTSEG(p) ? ['#C8102E', '#046A38', '#14161E', '#C8102E'] : ['#C8161E', '#F1BF00', '#14161E', '#1B2A5C'];
      if (fillPoly(c, [at(i, -3.5, 0), at(i + 1, -3.5, 0), at(i + 1, -3.5, 1.0), at(i, -3.5, 1.0)], cols[k])) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.2; c.stroke();
        c.save(); c.globalAlpha = .25; c.fillStyle = '#FFFFFF'; fillPoly(c, [at(i, -3.52, .62), at(i + 1, -3.52, .62), at(i + 1, -3.52, .72), at(i, -3.52, .72)], 'rgba(255,255,255,.4)'); c.restore(); } }
  }

  // ---------- Spain's goal (d 0, net toward −d), the far goal (d 105) ----------
  const GW = 4.95, GH = 3.3, RD = 1.6, RH = 2.9, ND = 2.5;
  function netBulge(T) { const u = hookτ(T) - GOAL; return u >= 0 && u < 1.3 ? { x: -4.0, h: 2.6, a: (.6 + .4 * exp(-u * 2.5) * cos(u * 10)) * Math.min(1, u / .05) * (1 - seg(u, .9, 1.3)) } : { a: 0, x: 0, h: 1 }; }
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
    const NP = (x, dd, h) => { if (!bu.a) return [x, d0 + dir * dd, h]; const q = exp(-((x - bu.x) ** 2 / 2.4 + (h - bu.h) ** 2 / 1.0)); return [x, d0 + dir * (dd + 1.2 * bu.a * q), h]; };
    const topH = dd => dd <= RD ? lerp(GH, RH, dd / RD) : lerp(RH, 0, (dd - RD) / (ND - RD));
    const SURF = {
      back: [(u, v) => NP(lerp(-GW, GW, u), lerp(RD, ND, v), lerp(RH, 0, v)), [0, (RD + ND) / 2, 1.4], 24, 8],
      roof: [(u, v) => NP(lerp(-GW, GW, u), lerp(0, RD, v), lerp(GH, RH, v)), [0, RD / 2, 3.1], 24, 6],
      sideL: [(u, v) => NP(-GW, u * ND, v * topH(u * ND)), [-GW, 1.25, 1.4], 8, 8],
      sideR: [(u, v) => NP(GW, u * ND, v * topH(u * ND)), [GW, 1.25, 1.4], 8, 8] };
    for (const k in SURF) { const [surf, ref, nu, nv] = SURF[k], rp = [ref[0], d0 + dir * ref[1], ref[2]];
      items.push({ z: toCam(...rp)[2], f: () => { const zz = Math.max(.6, toCam(...rp)[2]), s = CAM.F / zz, NU = s < 16 ? Math.ceil(nu / 2) : nu, NV = s < 16 ? Math.ceil(nv / 2) : nv;
        c.beginPath(); addPoly(c, [surf(0, 0), surf(1, 0), surf(1, 1), surf(0, 1)]); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
        c.strokeStyle = 'rgba(250,252,255,.66)'; c.lineWidth = cl(.035 * s, .8, 3.2); c.beginPath();
        for (let i = 0; i <= NU; i++) { const p = []; for (let j = 0; j <= NV; j++) p.push(surf(i / NU, j / NV)); line3(c, p); }
        for (let j = 0; j <= NV; j++) { const p = []; for (let i = 0; i <= NU * 2; i++) p.push(surf(i / (NU * 2), j / NV)); line3(c, p); }
        c.stroke(); } }); }
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.6)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH], .12) });
    const field = dir * (CAM.e[1] - d0) < 0, cxb = field ? 0 : cl(CAM.e[0], -GW, GW); items.push({ z: toCam(cxb, d0, GH)[2] - .2, f: () => tube(c, [-GW, d0, GH], [GW, d0, GH], .12) });
  }

  // ---------- characters ----------
  const GL = FUF.glove;
  const STAND = [[-.36, 1.2], [.36, 1.2]];
  function boot(c, x, y, a, r, s, col = '#16141C') { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(.05 * r * s, 0, .16 * r, .085 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .02 * r; c.stroke(); c.restore(); }
  const legsL = (feet, sock, shorts, bootCol, kickLeg) => (c, r) => {
    c.fillStyle = shorts; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.55 * r, .7 * r); c.lineTo(.55 * r, .7 * r); c.lineTo(.5 * r, 1.08 * r); c.lineTo(.06 * r, 1.08 * r); c.lineTo(0, .98 * r); c.lineTo(-.06 * r, 1.08 * r); c.lineTo(-.5 * r, 1.08 * r); c.closePath(); c.fill(); c.stroke();
    for (const [i, [fx, fy]] of feet.entries()) { if (kickLeg && i === kickLeg.i) continue; const hx = (i ? .28 : -.28) * r, hy = .95 * r, x = fx * r, y = fy * r;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - .06 * r); c.stroke();
      c.strokeStyle = sock; c.lineWidth = .12 * r; c.stroke();
      boot(c, x, y, Math.atan2(y - hy, x - hx) - PI / 2, r, i ? 1 : -1, bootCol); }
  };
  const kickLegO = (sock, bootCol, hip, knee, foot) => (c, r) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .21 * r; c.beginPath(); c.moveTo(hip[0] * r, hip[1] * r); c.quadraticCurveTo(knee[0] * r, knee[1] * r, foot[0] * r, foot[1] * r); c.stroke(); c.strokeStyle = sock; c.lineWidth = .13 * r; c.stroke();
    boot(c, foot[0] * r, foot[1] * r, Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - PI / 2, r, 1, bootCol); };
  function person(c, o) {
    const r = o.r, lift = (o.air || 0) + (o.lie ? 0 : .2 * r);
    if (o.shadowOn !== false) shadow(c, o.gx ?? o.x, o.gy ?? o.y, r * 1.15, .5 * cl(1 - (o.airM || 0) / 4), o.flat ?? .3);
    const b = Object.assign({}, o, { air: lift, shadow: 0 });
    b.under = [...(o.underPre || []), ...(o.noLegs ? [] : [legsL(o.feet || STAND, o.sock, o.shorts, o.bootCol, o.kickLeg)]), ...(o.under || [])];
    FUF.ball(c, b);
  }
  function place(o, R) {
    const lift = o.lie ? 0 : .2 * R, air = o.airM || 0, hC = R + lift + air;
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, 0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r + lift * s + air * s, r, air: air * s, Z, gx, gy, flat: flatAt(o.X, o.D) });
    if (o.face != null) { const a = o.face * D2R, [fx, , , fZ] = P3(o.X + sin(a), o.D + cos(a), hC);
      if (fZ - Z > .55) o.noFace = true; else o.faceX = cl((fx - cx) / s * .65, -.6, .6); }
    if ((o.id === 'GK' || /^ES/.test(o.id)) && !o.noFace) o.faceOff = [ES_FO, 0];
    if (o.id === 'PT' && !o.noFace) { const k = cl(abs(o.faceX || 0) / .5); o.faceOff = [.34 * (1 - k) + (o.faceX < 0 ? -.05 : 0) * k, .04]; o.faceX = (o.faceX || 0) * k; }
  }
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  const kGlove = (side, hx, hy, a, kind = 'open', s = .48) => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, s * r, a, kind, { sleeve: '#B8E62E' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#B8E62E'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(-.26 * r * s / .5, .12 * r * s / .5, .52 * r * s / .5, .14 * r * s / .5, .05 * r); c.fill(); c.stroke();
    c.fillStyle = '#141414'; c.fillRect(-.26 * r * s / .5, .17 * r * s / .5, .52 * r * s / .5, .04 * r * s / .5); c.restore(); };
  const fearTint = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.2 * r); g.addColorStop(0, `rgba(70,60,110,${.8 * k})`); g.addColorStop(1, 'rgba(70,60,110,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.6 * r); };
  const shakeLines = (k, t) => (c, r) => { if (k <= 0) return; c.strokeStyle = `rgba(30,30,40,${.7 * k})`; c.lineWidth = .04 * r; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = (-.3 + i * .3) * r, x = s * (1.12 + .05 * sin(t * 40 + i)); c.beginPath(); c.moveTo(x * r, y - .08 * r); c.lineTo(x * r + s * .12 * r, y); c.lineTo(x * r, y + .08 * r); c.stroke(); } };
  const sweat = (k, t) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; const u = (t * 1.3) % 1, x = .62 * r, y = -.55 * r + .5 * r * u; c.save(); c.globalAlpha = k * (1 - u * .5); c.fillStyle = '#9FDcff'; c.strokeStyle = INK; c.lineWidth = .02 * r;
    c.beginPath(); c.moveTo(x, y - .1 * r); c.quadraticCurveTo(x + .07 * r, y + .02 * r, x, y + .06 * r); c.quadraticCurveTo(x - .07 * r, y + .02 * r, x, y - .1 * r); c.fill(); c.stroke(); c.restore(); };
  const zzz = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.font = `900 ${.22 * r}px "Arial Black"`; c.textAlign = 'center';
    for (let i = 0; i < 2; i++) { const u = (t * .9 + i * .5) % 1; c.globalAlpha = k * sin(PI * u); c.strokeText('z', .7 * r + .3 * r * u, -.9 * r - .4 * r * u); c.fillText('z', .7 * r + .3 * r * u, -.9 * r - .4 * r * u); } c.restore(); };

  // --- kits: Portugal = red shirt (green-gold collar), green shorts, red socks; big gold «7» on the back.
  //     Spain = WHITE away shirt (navy-red collar), navy shorts; the keeper = lime.
  const ptFlag = (c, r) => FUA.FLAG.PT(c, -1.25 * r, -r, 2.5 * r, 2 * r, { ball: true });
  // fix1: the Spanish arms sit at the ball's left edge (centre -.62r), the face on clean yellow; the flag slides with the face when the ball turns
  const ES_ARMS = -.64, ES_FO = .19;
  const esFlag = (c, r, b) => { const sh = (b && !b.noFace ? b.faceX || 0 : 0) * r, W = 3.2 * r;
    c.fillStyle = '#AA151B'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#F1BF00'; c.fillRect(-r, -r / 2, 2 * r, r);
    FUA.FLAG.ES(c, ES_ARMS * r - .4 * W + sh, -r, W, 2 * r, { ball: true }); };
  const band = (col, dark, collar, y0 = .7) => (c, r, b) => { if (b && b.noFace && b.id === 'PT') return; c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .1) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = col; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = dark; c.fillRect(-r, .92 * r, 2 * r, .1 * r); c.restore();
    c.strokeStyle = collar[0]; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.7 * r, y0 * r); c.quadraticCurveTo(0, (y0 - .1) * r, .7 * r, y0 * r); c.stroke();
    c.strokeStyle = collar[1]; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.68 * r, (y0 + .04) * r); c.quadraticCurveTo(0, (y0 - .06) * r, .68 * r, (y0 + .04) * r); c.stroke(); };
  const ptBand = band('#C8102E', 'rgba(0,0,0,.18)', ['#046A38', '#E8C547']);
  const esBand = band('#F4F6FA', 'rgba(0,0,40,.12)', ['#1B2A5C', '#C8161E']);
  const gkBand = band('#B8E62E', 'rgba(0,0,0,.15)', ['#141414', '#141414']);
  const ptBack = (c, r, b) => { if (!b || !b.noFace) return; const y0 = .3;   // the back: the shirt is higher, a big gold «7»
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .12) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = '#C8102E'; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-r, .9 * r, 2 * r, .12 * r);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-r, (y0 - .2) * r, .35 * r, (1.2 - y0) * r); c.restore();
    c.strokeStyle = '#046A38'; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.95 * r, y0 * r); c.quadraticCurveTo(0, (y0 - .12) * r, .95 * r, y0 * r); c.stroke();
    c.font = `900 ${.56 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = '#0B3D22'; c.lineWidth = .07 * r; c.strokeText('7', 0, .64 * r); c.fillStyle = '#F2C230'; c.fillText('7', 0, .64 * r);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText('7', -.012 * r, .625 * r); c.fillStyle = '#F2C230'; c.fillText('7', 0, .64 * r);
    ob(c, 'num7', 0, .64 * r, .3 * r); };

  // ---------- positions (metres) ----------
  const RPT = 1.6, RES = 1.35, RGK = 1.45, RBALL = .45;
  const FK = [1.0, 24.0], ST = [4.2, 30.5], PLACEP = [2.5, 27.3], KICKP = [1.75, 25.1], AFTER = [-.2, 21.6];
  const WALL_D = 14.8, WALLX = [-3.95, -1.3, 1.35, 4.0], GKP = [.9, 1.0];
  // fix2: after the shoulder shoves the wall closes up shoulder to shoulder (spacing 2.65 → 2.1 m), so the push-in ends on four big faces
  const WTIGHT = [-3.125, -1.025, 1.075, 3.175], wallX = (i, T) => lerp(WALLX[i], WTIGHT[i], ease.io(seg(T, SHOVE + .55, SHOVE + 1.0)));
  const WFROM = [[-11, 17.5], [11.5, 17.5], [-2.0, 8.5], [2.8, 8.0]], WJ = [J1, J1 + .12, J2, J2 + .12];
  const runFeet = (t, f = 9, a = .35) => [[-.36 + a * sin(t * f), 1.2 - .12 * Math.max(0, sin(t * f))], [.36 - a * sin(t * f), 1.2 - .12 * Math.max(0, -sin(t * f))]];
  const airFeet = k => [[-.4 - .1 * k, 1.12 - .1 * k], [.3 + .1 * k, 1.05 - .15 * k]];
  const WIDE = [[-.78, 1.16], [.78, 1.16]];

  function stPT(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 0);
    const o = { id: 'PT', t, flagDraw: ptFlag, mid: [ptBand, ptBack], sock: '#C8102E', shorts: '#0B5E35', bootCol: '#F2F2F2', lid: blink(t, 1), face: 180, brow: 'flat', squint: .35 };
    let X = ST[0], D = ST[1], air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND; const over = [], under = [], props = [], inside = [];
    if (τ < SB[1]) {   // S1: has just put the ball down → backs off with measured steps → the stance (legs wide, chest out, a stare)
      const u = ease.io(seg(τ, BACK0, BACK1)); X = lerp(PLACEP[0], ST[0], u); D = lerp(PLACEP[1], ST[1], u);
      const walking = u > 0 && u < 1, bend = 1 - ease.o(seg(τ, -.4, .45));
      if (walking) { feet = runFeet(t, 10, .3); air = 10 * abs(sin(t * 10)); }
      sy *= 1 - .1 * bend; sx *= 1 + .05 * bend;
      const st = τ >= STANCE, pop = pulse(τ - STANCE, .04, .14);
      if (st) { feet = WIDE; sy *= 1.05 + .08 * pop; sx *= 1.0 - .06 * pop; }
      else if (τ > BACK1) { feet = [[lerp(-.36, -.78, seg(τ, BACK1, STANCE)), 1.18], [lerp(.36, .78, seg(τ, BACK1, STANCE)), 1.18]]; }
      Object.assign(o, { mouth: st ? 'tightT' : 'hmP', mouthK: st ? 1.1 : 1, brow: st ? 'angry' : 'flat', browK: st ? .55 : 1, squint: st ? .48 : .3,
        look: st ? [0, -.05] : [.1, bend > .2 ? 1 : .7] });
      if (bend > .05) { const k = bend; over.push(hand(-1, -.55, lerp(.2, 1.05, k), -.4, 'open'), hand(1, .55, lerp(.2, 1.05, k), .4, 'open')); }
      else over.push(hand(-1, st ? -1.05 : -1.0, st ? .62 : .5 + .08 * sin(t * 10), -.25, 'fist'), hand(1, st ? 1.05 : 1.0, st ? .62 : .5 - .08 * sin(t * 10), .25, 'fist'));
    } else if (T < SB[2]) {   // S2 (seen from behind): the stance holds; a slow neck roll while Spain clowns around
      feet = WIDE; sy *= 1.05;
      const roll = seg(T, TAUNT, TAUNT + 1.0); rot = .14 * sin(roll * TAU);
      Object.assign(o, { mouth: 'tightT', brow: 'angry', browK: .55, squint: .48, look: [0, -.05] });
      over.push(hand(-1, -1.05, .62, -.25, 'fist'), hand(1, 1.05, .62, .25, 'fist'));
    } else if (T < KICK) {   // S3: bored → a deep breath in (puffed) → out → focus; then the run-up
      if (T < RUN) {
        feet = WIDE; const inh = sin(PI * seg(T, INH, EXH + .25)), ex = T >= EXH && T < FOCUS;
        sx *= 1 + .07 * inh; sy *= 1.04 + .06 * inh;
        const foc = T >= FOCUS;
        Object.assign(o, { mouth: T < INH ? 'flatP' : T < EXH ? 'puffP' : !foc ? 'pressP' : 'tightT', mouthK: T >= INH && T < EXH ? .7 + .5 * inh : 1, brow: foc ? 'angry' : 'flat', browK: foc ? .7 : 1,
          squint: T < INH ? .55 : foc ? .5 : .3, lid: T >= INH && T < EXH ? .95 : blink(t, 1), look: foc ? [-.1, .05] : [-.3, .3] });
        if (ex) props.push((c, r) => { const u = seg(T, EXH, FOCUS); c.save(); c.globalAlpha = .7 * sin(PI * u); c.fillStyle = 'rgba(220,235,255,.9)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((.1 + .35 * u + .1 * i) * r, (.55 + .1 * i) * r, (.06 + .05 * i + .1 * u) * r, 0, TAU); c.fill(); } c.restore(); });
        over.push(hand(-1, -1.05, .62 - .1 * inh, -.25, 'fist'), hand(1, 1.05, .62 - .1 * inh, .25, 'fist'));
      } else {
        const u = seg(T, RUN, KICK), w = ease.i(u); X = lerp(ST[0], KICKP[0], w); D = lerp(ST[1], KICKP[1], w);
        feet = runFeet(t, 12 + 6 * u, .38); air = 18 * abs(sin(t * (12 + 6 * u))); rot = -.05;
        Object.assign(o, { mouth: 'tightT', mouthK: 1.2, brow: 'angry', browK: .8, squint: .55, look: [-.2, .3] });
        over.push(hand(-1, -1.1, .3 + .25 * sin(t * 14), -.6, 'fist'), hand(1, 1.1, .3 - .25 * sin(t * 14), .6, 'fist'));
        if (T > KICK - .2) { const k = seg(T, KICK - .2, KICK); o.kickLeg = { i: 1 }; under.push(kickLegO('#C8102E', '#F2F2F2', [.28, .95], [.75, .95], [lerp(.9, .5, k), lerp(.9, 1.25, k)])); }
      }
    } else if (T < SB[4]) {   // S4: the follow-through, then calm steps forward and a look at the net
      const k = seg(T, KICK, KICK + .35);
      if (k < 1) { [X, D] = KICKP; o.kickLeg = { i: 1 }; under.push(kickLegO('#C8102E', '#F2F2F2', [.28, .95], [.55, .55], [lerp(.5, .35, k), lerp(1.2, -.3, ease.o(k))])); rot = .12 * sin(PI * k); }
      else { const u = ease.io(seg(T, KICK + .45, GOAL + .9)); X = lerp(KICKP[0], AFTER[0], u); D = lerp(KICKP[1], AFTER[1], u); if (u > 0 && u < 1) feet = runFeet(t, 8, .25); }
      o.face = T < GOAL + 1.2 ? 180 : lerp(180, 100, ease.io(seg(T, GOAL + 1.2, GOAL + 2)));
      Object.assign(o, { mouth: T < GOAL ? 'tightT' : 'hmP', brow: 'flat', squint: .45, look: [-.4, -.4] });
      over.push(hand(-1, -1.05, .55, -.3, 'fist'), hand(1, 1.05, .55, .3, 'fist'));
    } else {   // S5–S6: faces the cheering stand → turns slowly to the Spaniards → strokes his chin (eyes half-shut, smug)
      [X, D] = AFTER; const tu = ease.io(seg(T, TURN, TURN + 1.25)); o.face = lerp(100, 170, tu);   // fix1: 170° = straight at the S5 camera, so the eyes meet the lens
      const ch = T >= CHIN, cu = ch ? (T - CHIN) : 0, stroke = ch ? .5 - .5 * cos(Math.max(0, cu - .15) * 6.4) : 0, raise = ease.o(seg(T, CHIN - .25, CHIN + .15));
      sy *= 1.04; feet = WIDE;
      Object.assign(o, { mouth: ch ? 'smileT' : 'hmP', mouthK: ch ? 1.05 : 1, brow: ch ? 'sly' : 'flat', browK: 1.2, squint: ch ? .5 : .4, lid: ch ? .22 : blink(t, 1), look: ch ? [0, 0] : [lerp(.8, 0, tu), -.1] });
      if (raise > 0) { const fx = (o.faceX || 0) + .3, cy = .64 + .17 * stroke; over.push(hand(1, lerp(1.05, fx + .08, raise), lerp(.55, cy, raise), lerp(.3, -2.3 + .18 * stroke, raise), 'thumb', { k: .95 })); }
      else over.push(hand(1, 1.05, .55, .3, 'fist'));
      over.push(hand(-1, -1.05, .55, -.3, 'fist'));
    }
    o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  // the four in the wall: their own tricks; i = 0 smirk, 1 yawn, 2 wink + tongue, 3 hands covering
  const ESM = [['smugP', 'wavyP', 'gaspP'], ['flatP', 'hmP', 'ohP'], ['sideTongueP', 'pressP', 'dizzyP'], ['puffP', 'chewT', 'wavyP']];
  function stES(i, T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, i * 1.7 + 3), id = 'ES' + (i + 1), M = ESM[i];
    const o = { id, t, flagDraw: esFlag, mid: [esBand], sock: '#F4F6FA', shorts: '#1B2A5C', bootCol: '#141414', lid: blink(t, 4 + i), face: 0, brow: 'sly', squint: .2 };
    let X = wallX(i, τ), D = WALL_D, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND; const over = [], under = [], props = [], inside = [];
    const ju = seg(τ, WJ[i], WJ[i] + .85);
    if (τ < WJ[i] + .85) {   // offstage → the jump into the wall (an arc, legs tucked)
      const w = ease.io(ju); X = lerp(WFROM[i][0], WALLX[i], w); D = lerp(WFROM[i][1], WALL_D, w); air = 120 * sin(PI * ju);
      if (ju > 0 && ju < 1) { feet = airFeet(.7); rot = (i % 2 ? -1 : 1) * .5 * sin(PI * ju); }
      else if (τ < WJ[i]) { feet = runFeet(t, 9, .3); air = 20 * Math.max(0, sin(t * 9.9 + i)); }   // dancing before they come in
      const land = pulse(τ - WJ[i] - .85, .03, .12); sx *= 1 + .14 * land; sy *= 1 - .14 * land;
      Object.assign(o, { mouth: M[0], brow: 'up', look: [0, -.3], happy: τ < WJ[i] ? 1 : 0 });
      over.push(hand(-1, -1.0, -.5, -.6, 'open'), hand(1, 1.0, -.5, .6, 'open'));
    } else if (T < HUSH) {   // S2: in the wall — shoulder shoves, then each one's trick
      const sh = seg(T, SHOVE, SHOVE + .65), push = sin(sh * PI * 3) * (sh > 0 && sh < 1 ? 1 : 0);
      X += .28 * push * (i % 2 ? -1 : 1); sx *= 1 - .07 * abs(push); rot = .08 * push * (i % 2 ? -1 : 1);
      const tr = T >= TAUNT;
      if (i === 0) Object.assign(o, { mouth: M[0], brow: tr ? 'up' : 'sly', browL: tr ? 'up' : null, browR: tr ? 'angry' : null, browK: 1.2, squint: .35, look: [.2, 0] });
      if (i === 1) { const yw = seg(T, TAUNT + .05, TAUNT + .85), open = yw > 0 && yw < 1; Object.assign(o, { mouth: open ? 'wheeP' : M[0], mouthK: open ? .6 + .6 * sin(PI * yw) : 1, squint: open ? .8 : tr ? .6 : .4, lid: open ? .8 : blink(t, 5), brow: 'flat', look: [0, .2] }); if (tr) props.push(zzz(cl(yw * 3) * (1 - seg(T, HUSH - .3, HUSH)), t)); }
      if (i === 2) Object.assign(o, { mouth: M[0], winkL: tr && T < TAUNT + .9 ? 1 : 0, lidL: tr && T < TAUNT + .9 ? 1 : null, happy: 0, brow: tr ? 'up' : 'sly', look: [.3, -.1] });
      if (i === 3) Object.assign(o, { mouth: M[0], mouthK: 1.1, brow: 'worried', browK: 1, wide: tr ? .8 : .3, look: [0, .5] });
      if (i === 3) { over.push(hand(-1, -.25, .95, -.2, 'open'), hand(1, .28, .97, .2, 'open')); props.push(sweat(tr ? 1 : 0, t)); }
      else if (i === 0) over.push(hand(-1, -1.0, .45, -.3, 'fist'), hand(1, 1.0, .42 - (tr ? .25 : 0), .3, tr ? 'thumb' : 'fist'));
      else if (i === 1) over.push(hand(-1, -1.0, .5, -.3, 'fist'), hand(1, lerp(1.0, .35, sin(PI * seg(T, TAUNT + .05, TAUNT + .85))), lerp(.5, .5, 0), .4, 'open'));
      else over.push(hand(-1, -1.0, .5, -.3, 'fist'), hand(1, 1.0, tr ? -.2 : .5, tr ? .9 : .3, tr ? 'thumb' : 'fist'));
    } else if (T < GOAL) {   // S3 hush: nervous; on the kick the whole wall jumps — for nothing
      const jw = seg(T, WJUMP, WJUMP + .7); if (jw > 0 && jw < 1) { air = 95 * sin(PI * jw); feet = airFeet(.6); sy *= 1.06; }
      const shiver = T < KICK ? .6 : 0; X += .02 * sin(t * 45 + i) * shiver;
      const bl = ballAt(T), look = bl && T > KICK ? [cl((bl.X - X) / 4, -1, 1), cl(-(bl.H - 1.5) / 3, -1, 1)] : [0, .3];
      Object.assign(o, { mouth: M[1], mouthK: i === 3 ? 1 : 1, brow: 'worried', browK: .9, wide: T > KICK ? 1 : .4, squint: .2, look });
      if (i === 0) props.push(sweat(1, t + i));
      inside.push(fearTint(.35));
      if (i === 3) over.push(hand(-1, -.25, .95, -.2, 'open'), hand(1, .28, .97, .2, 'open'));
      else if (jw > 0 && jw < 1) over.push(hand(-1, -1.0, -.6, -.5, 'open'), hand(1, 1.0, -.6, .5, 'open'));
      else over.push(hand(-1, -.9, .62, -.2, 'fist'), hand(1, .9, .62, .2, 'fist'));
    } else {   // after the goal: they spin round to the net, jaws drop; the wall falls apart; in S5 they stand with their backs to the camera
      const fallen = [[-4.6, 15.8], [-1.6, 15.4], [1.9, 16.0], [4.4, 16.4]][i], fu = ease.io(seg(T, GOAL + .3, GOAL + 1.4));
      X = lerp(wallX(i, T), fallen[0], fu); D = lerp(WALL_D, fallen[1], fu);
      o.face = lerp(0, 180, ease.io(seg(T, GOAL + .05, GOAL + .45)));
      if (T >= SB[4]) o.face = lerp(180, 0, ease.io(seg(T, TURN, TURN + 1.0)));   // S5: they turn back toward Portugal (their backs to the camera)
      const drop = ease.o(seg(T, GOAL + .3, GOAL + .6)), tw = sin(t * 30);
      Object.assign(o, { mouth: M[2], mouthK: .7 + .45 * drop + .06 * tw, brow: 'worried', browK: 1.2, wide: 1, squint: 0, look: [0, -.2], jit: [1.6 * sin(t * 70 + i), 1.2 * cos(t * 63 + i)] });
      if (i === 3) { Object.assign(o, { mouth: 'wavyP', lid: 0 }); props.push(sweat(1, t)); }
      if (T > SWING + .3 && T < SB[4]) Object.assign(o, { brow: i % 2 ? 'up' : 'worried', browK: 1.4 });   // the emotion changes inside the scene
      inside.push(fearTint(.6)); props.push(shakeLines(1, t + i));
      sy *= 1 - .08 * drop; sx *= 1 + .05 * drop;
      if (i === 1) over.push(hand(-1, -.55, -.85, -.4, 'open'), hand(1, .55, -.85, .4, 'open'));   // hands on the head
      else if (i === 2) over.push(hand(-1, -.6, .25, -.6, 'open'), hand(1, .6, .25, .6, 'open'));
      else over.push(hand(-1, -1.0, .7, -.2, 'open'), hand(1, 1.0, .7, .2, 'open'));
    }
    o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }
  function stGK(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 7);
    const o = { id: 'GK', t, flagDraw: esFlag, mid: [gkBand], sock: '#141414', shorts: '#141414', bootCol: '#B8E62E', lid: blink(t, 9), face: 0, brow: 'sly', squint: .3 };
    let [X, D] = GKP, sx = bsx, sy = bsy, rot = 0, feet = [[-.6, 1.16], [.6, 1.16]]; const over = [], props = [];
    { const sh = ease.io(seg(τ, HUSH, HUSH + .8)); X = lerp(4.6, GKP[0], τ < HUSH ? 0 : sh); if (sh > 0 && sh < 1) feet = [[-.6 + .2 * sin(t * 18), 1.16], [.6 - .2 * sin(t * 18), 1.16]]; }
    if (τ < HUSH) {   // cocky: «come on, shoot» — beckons with the glove
      const bk = seg(τ, BECK, HUSH - .2), on = bk > 0 && bk < 1, w = sin(t * 11);
      Object.assign(o, { mouth: 'smileT', mouthK: 1.1, brow: on ? 'up' : 'sly', browK: 1.2, squint: .35, look: [0, .1] });
      over.push(kGlove(-1, -1.05, .2, -.5), on ? kGlove(1, .85 + .18 * w, -.45 - .1 * w, .5 + .5 * w, 'open', .52) : kGlove(1, 1.05, .2, .5));
      if (on) { rot = .05 * sin(t * 5); o.airM = .8 * abs(sin((τ - BECK) * PI * 1.6)); feet = airFeet(.4); }
    } else if (T < KICK) {   // crouched, ready
      sy *= .95; feet = [[-.75, 1.14], [.75, 1.14]];
      Object.assign(o, { mouth: T < RUN ? 'sideTongueP' : 'smugP', brow: T < RUN ? 'sly' : 'angry', browK: .7, squint: .35, look: [0, .15] });
      over.push(kGlove(-1, -1.2, .1, -.8), kGlove(1, 1.2, .1, .8));
    } else {   // does NOT move: frozen, only the eyes follow the ball; after the goal still frozen, pale
      sy *= .95; feet = [[-.75, 1.14], [.75, 1.14]]; sx = 1; sy = .95;
      const bl = ballAt(T), look = bl ? [cl((bl.X - X) / 3, -1, 1), cl(-(bl.H - 1.6) / 2, -1, 1)] : [-1, -.4];
      Object.assign(o, { mouth: T < GOAL ? 'smugP' : 'pressP', mouthK: 1, brow: T < GOAL ? 'angry' : 'worried', browK: .8, wide: T > KICK + .3 ? 1 : 0, squint: 0, look: T < GOAL + 1.5 ? look : [-1, -.4], pale: T > GOAL ? .5 : 0, lid: 0 });
      if (T > GOAL) props.push(shakeLines(.6, t));
      over.push(kGlove(-1, -1.2, .1, -.8), kGlove(1, 1.2, .1, .8));
    }
    o.over = over; o.props = props; o.under = [];
    return Object.assign(o, { X, D, airM: o.airM || 0, sx, sy, rot, feet });
  }

  // ---------- the ball: put down → rests → the curled shot around the wall's end → top corner by the post ----------
  const GOALP = [-4.25, -.35, 2.75], CTRL = [-12.6, 12.5];
  const flightAt = s => { const u = 1 - Math.pow(1 - s, 1.25), v = 1 - u;
    return { X: v * v * FK[0] + 2 * u * v * CTRL[0] + u * u * GOALP[0], D: v * v * FK[1] + 2 * u * v * CTRL[1] + u * u * GOALP[1], H: RBALL + (GOALP[2] - RBALL) * u + 4 * 1.75 * u * (1 - u), u }; };
  function ballAt(T) {
    const τ = hookτ(T);
    if (τ < 0) return { X: PLACEP[0] - .3, D: PLACEP[1] - 1.2, H: lerp(1.05, .62, ease.i(seg(τ, -.5, 0))), rot: 0 };
    if (τ < LAND) return { X: FK[0], D: FK[1], H: lerp(.62, RBALL, ease.i(τ / LAND)), rot: 0 };
    if (τ < KICK) { const b = τ < .5 ? .07 * sin(PI * seg(τ, LAND, .5)) : 0; return { X: FK[0], D: FK[1], H: RBALL + b, rot: 0 }; }
    if (τ < GOAL) { const f = flightAt(seg(τ, KICK, GOAL)); return { ...f, rot: τ * 28, fly: true }; }
    const u = seg(τ, GOAL, GOAL + .6); return { X: GOALP[0] + .3 * u, D: GOALP[1] - 1.1 * ease.o(u), H: lerp(GOALP[2], RBALL, ease.i(u)), rot: 0, net: true };
  }
  function drawBall(c, T, b) {
    const [x, y, s] = P3(b.X, b.D, b.H), r = b.fly ? Math.max(RBALL * s, 40) : RBALL * s, [gx, gy] = P3(b.X, b.D, 0);
    shadow(c, gx, gy, Math.max(RBALL * s, 4) * 1.3, .45 * cl(1 - b.H / 8), flatAt(b.X, b.D));
    let trail = null;
    if (b.fly) { trail = []; for (let i = 8; i >= 0; i--) { const bb = flightAt(seg(Math.max(KICK, T - i * .03), KICK, GOAL)), p = P3(bb.X, bb.D, bb.H); if (p[3] > NEAR) trail.push([p[0], p[1]]); } }
    fball(c, x, y, r, b.rot, 'ball', trail, b.fly ? 1 : 0);
  }

  // ---------- camera keys ----------  L: [px, pd, ph, ax, ad, ah, F, roll]   O: [ox, od, oh, psi°, el°, dist, F, oy, roll]
  function poseOf(k) {
    if (k.L) { const [px, pd, ph, ax, ad, ah, F, roll = 0] = k.L, dx = ax - px, dd = ad - pd, dh = ah - ph;
      return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
    const [ox, od, oh, psi, el, dist, F, oy = 0, roll = 0] = k.O, p = psi * D2R, l = el * D2R;
    return { e: [ox - dist * sin(p) * cos(l), od - dist * cos(p) * cos(l), oh + dist * sin(l)], psi, th: -el + Math.atan2(oy, F) / D2R, F, roll };
  }
  const C0 = [.3, 22.55, 1.2, 2.75, 32.3, .15, 1000, 0];   // the hook: low at the grass on Spain's side, the ball big, Portugal beyond, the far board above
  const L3 = (a, b, k) => a.map((v, j) => lerp(v, b[j], k));
  const RUNC = [7.0, 36.0, 2.6, -.4, 18, 1.6], NETC = [-2.4, 14.5, 2.4, 1.0, -3.0, 6.8], TRK = [];
  for (let i = 1; i <= 30; i++) { const t = KICK + (GOAL - KICK) * i / 30, f = flightAt(seg(t, KICK, GOAL)), bp = [f.X, f.D, f.H], k = ease.io(seg(t, KICK, KICK + .3)), m = ease.io(seg(t, GOAL - .45, GOAL));
    const chase = [bp[0] + 2.6, bp[1] + 6.0, bp[2] + 1.0], look = [bp[0] - 1.0, bp[1] - 6, bp[2] - .3];
    TRK.push({ t, L: [...L3(L3(RUNC.slice(0, 3), chase, k), NETC.slice(0, 3), m), ...L3(L3(RUNC.slice(3), look, k), NETC.slice(3), m), lerp(900, 820, m), 0], e: 'lin' }); }
  const CAMK = [
    { t: 0, L: C0 }, { t: SB[1] - .001, L: [.33, 22.75, 1.2, 2.65, 32.6, .15, 1010, 0] },
    { t: SB[1], L: [9.4, 36.4, 3.8, -2.2, 11.5, 3.2, 1120, 0] }, { t: SB[1] + .6, L: [9.3, 36.2, 3.8, -2.1, 11.6, 3.1, 1130, 0] },
    // fix2: a slow push over Portugal's right shoulder to the wall (1.9 s): at the end the Spaniards' faces are big, the keeper beckons over the wall
    { t: SB[1] + 1.45, L: [6.7, 31.4, 4.3, -.6, 12.4, 2.5, 1180, 0], e: 'i' }, { t: SB[1] + 2.5, L: [3.4, 25.0, 4.4, .2, 13.4, 2.0, 1276, 0], e: 'o' },
    { t: SB[2] - .001, L: [3.42, 24.85, 4.39, .15, 13.4, 2.0, 1276, 0] },
    { t: SB[2], L: [7.6, 24.8, 1.9, 4.2, 30.5, 2.3, 900, 0] }, { t: FOCUS, L: [7.2, 25.6, 1.9, 4.2, 30.5, 2.3, 1080, 0], e: 'io' },
    { t: FOCUS + .35, L: [11.0, 31.5, 2.3, 4.2, 30.5, 2.0, 950, 0], e: 'io' }, { t: RUN, L: [...RUNC, 900, 0], e: 'io' }, { t: KICK, L: [...RUNC, 900, 0] },
    ...TRK, { t: SWING, L: [-2.2, 13.8, 2.6, 1.6, -3.0, 7.0, 760, 0] },
    { t: SWING + .35, L: [3.6, -5.2, 6.0, -.4, 13, 1.0, 1150, 0], e: 'o' }, { t: SB[4] - .001, L: [3.4, -4.8, 5.9, -.4, 13, 1.0, 1220, 0] },
    { t: SB[4], L: [.5, 17.5, 2.4, -.2, 21.6, 2.0, 780, 0] }, { t: SB[5], L: [.45, 17.7, 2.4, -.2, 21.6, 2.0, 810, 0] },
    { t: WH0, L: [.2, 18.0, 10.0, FARB.x, FARB.d, FARB.hc, 2400 * 30 / FARB.w * Math.hypot(FARB.x - .2, FARB.d - 18, FARB.hc - 10) / Math.hypot(.2, 107.5, BHC - 10), 0] }, { t: END, L: C0, e: 'i' }];
  function camPose(T) {
    const ks = CAMK; if (T <= ks[0].t) return poseOf(ks[0]);
    for (let i = 1; i < ks.length; i++) if (T <= ks[i].t) { const a = ks[i - 1], b = ks[i], s = seg(T, a.t, b.t), u = b.e === 'lin' ? s : ease[b.e || 'io'](s);
      if (a.O && b.O) { const o = a.O.map((v, j) => j === 6 ? Math.exp(lerp(Math.log(v), Math.log(b.O[j]), u)) : lerp(v, b.O[j], u)); return poseOf({ O: o }); }
      const p = poseOf(a), q = poseOf(b); let dp = q.psi - p.psi; dp = ((dp % 360) + 540) % 360 - 180;
      return { e: p.e.map((v, j) => lerp(v, q.e[j], u)), psi: p.psi + dp * u, th: lerp(p.th, q.th, u), F: Math.exp(lerp(Math.log(p.F), Math.log(q.F), u)), roll: lerp(p.roll, q.roll, u) }; }
    return poseOf(ks[ks.length - 1]);
  }
  function camAt(T) {
    const pose = camPose(T); let sx = 0, sy = 0;
    for (const [t0, a, d] of [[KICK, 12, .25], [GOAL, 16, .32], [STANCE, 5, .15]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    const z = 1 + .04 * ease.o(seg(T, STANCE, STANCE + .25)) * (T < SB[1] ? 1 : 0) + .05 * pulse(T - GOAL, .03, .12);
    return { pose, sx, sy, z };
  }

  // ---------- effects ----------
  function flash(c, T, ks) { const a = .45 * pulse(T - GOAL, .02, .1) + .12 * pulse(T - KICK, .02, .06); if (a < .01) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function silence(c, T, ks) {   // the hush before the kick: cooler, a heavier vignette
    const a = seg(T, HUSH, HUSH + .3) * (1 - seg(T, KICK - .05, KICK + .05)); if (a <= 0) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(20,30,70,${.18 * a})`; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 960, 450, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,15,${.5 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function impact(c, T, x, y, t0, R0) {
    const u = seg(T, t0 - .02, t0 + .2); if (u <= 0 || u >= 1) return; const a = Math.min(1, 2.5 * sin(PI * u)), R = R0 * (1 + .6 * u);
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + .3, r0 = R * .6, r1 = R * (1 + .25 * (i % 2)); c.strokeStyle = INK; c.lineWidth = Math.max(5, R * .1); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(2.5, R * .05); c.stroke(); }
    c.restore(); }
  // confetti-like paper streamers from the Portugal end after the goal
  const PAP = Array.from({ length: 160 }, (_, i) => ({ x: (hash(i * 3.7) - .5) * 40, d: -6 - 10 * hash(i * 5.1), h0: 4 + 16 * hash(i * 7.3), v: .7 + .8 * hash(i * 1.3), ph: hash(i * 9.1) * TAU, col: ['#C8102E', '#046A38', '#FFFFFF', '#F2C230'][i % 4] }));
  function streamers(c, T) {
    const u = T - GOAL - .15; if (u < 0 || T > WH0) return;
    for (const p of PAP) { const h = (((p.h0 + 5 * exp(-u * 3) - p.v * u) % 20) + 20) % 20, x = p.x + .6 * sin(T * 2.2 + p.ph), d = p.d + .4 * cos(T * 1.7 + p.ph);
      const [X, Y, Z] = toCam(x, d, h); if (Z < .8) continue; const s = CAM.F / Z, sx = 540 + X * s, sy = 960 - Y * s; if (sx < -20 || sx > 1100 || sy < -20 || sy > 1940) continue;
      const w = cl(.2 * s, 2, 16), hh = w * .5 * abs(cos(T * 7 + p.ph)) + 1, a = T * 5 + p.ph, ca = cos(a), sa = sin(a);
      c.fillStyle = p.col; c.beginPath(); c.moveTo(sx - ca * w + sa * hh, sy - sa * w - ca * hh); c.lineTo(sx + ca * w + sa * hh, sy + sa * w - ca * hh); c.lineTo(sx + ca * w - sa * hh, sy + sa * w + ca * hh); c.lineTo(sx - ca * w - sa * hh, sy - sa * w + ca * hh); c.closePath(); c.fill(); }
  }

  // ---------- the frame ----------
  function world(c, T) {
    sky(c, T); stands(c, T); lamps(c, T);
    for (const bd of BOARDS) boardDraw(c, T, bd);
    pitch(c, T); hoardings(c, T);
    const τ = hookτ(T), PT = stPT(T), GK = stGK(T), ES = [0, 1, 2, 3].map(i => stES(i, T)), bl = ballAt(T);
    place(PT, RPT); place(GK, RGK); ES.forEach(e => place(e, RES));
    const items = [];
    for (const P of [PT, GK, ...ES]) if (P.Z > .8) items.push({ z: P.Z, f: () => person(c, P) });
    if (bl) items.push({ z: toCam(bl.X, bl.D, bl.H)[2], f: () => drawBall(c, T, bl) });
    goalItems(c, items, 0, -1, netBulge(T)); goalItems(c, items, 105, 1, { a: 0, x: 0, h: 1 });
    for (const [X, D] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) items.push({ z: toCam(X, D, 1)[2], f: () => { const [x0, y0, s] = P3(X, D, 0), [x1, y1] = P3(X, D, 1.6), [x2, y2] = P3(X + .7 * (1 + .2 * sin(T * 8)), D, 1.35), [x3, y3] = P3(X, D, 1.1);
      c.strokeStyle = '#EEE'; c.lineWidth = Math.max(1.5, .06 * s); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.fillStyle = '#FFD21F'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); } });
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    // Portugal's hands on the ball at the very start (he has just put it down)
    if (false) { const [bxs, bys, bs] = P3(bl.X, bl.D, bl.H); const k = 1 - ease.o(seg(τ, 0, .45));
      if (k > .02) { c.save(); c.globalAlpha = 1; for (const sg of [-1, 1]) GL(c, 0, 0, bxs + sg * (RBALL * bs * 1.05 + 10 * (1 - k)), bys - RBALL * bs * .2 - 40 * (1 - k), .3 * PT.r, sg * .6, 'open', { noArm: true }); c.restore(); } }
    for (const [t0, p] of [[GOAL, GOALP], [KICK, [FK[0], FK[1], RBALL]]]) { if (T < t0 - .03 || T > t0 + .22) continue; const [x, y, s, Z] = P3(...p); if (Z > NEAR) impact(c, T, x, y, t0, Math.max(40, 1.6 * s)); }
    streamers(c, T);
    return { PT, GK, ES, bl };
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6)); window.PSS_T = T;
    const cam = camAt(T); setCam(cam.pose);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#061235'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) TL.cam(cam.z);
    c.save(); c.translate(540 + cam.sx, 960 + cam.sy); c.rotate((cam.pose.roll || 0) * D2R); c.scale(cam.z, cam.z); c.translate(-540, -960);
    world(c, T);
    c.restore();
    silence(c, T, ks); flash(c, T, ks);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,5,25,.34)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }

  const SPEECH = [{ who: 'ES2', start: TAUNT, end: TAUNT + .9 }, ...['ES1', 'ES2', 'ES3'].map(who => ({ who, start: GOAL + .25, end: END + 1 }))];
  const tlMeta = () => ({ end: END, cuts: [SB[1], SB[2], SB[4]], scenes: [SB[1], SB[2], SB[3], SB[4], SB[5]], firstEvent: LAND, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: BACK1, name: 'pt_backs_off' }, { start: BACK1, end: SB[1], name: 'pt_stance' }, { start: J1, end: J1 + .97, name: 'wall_jump_1' }, { start: J2, end: J2 + .97, name: 'wall_jump_2' },
      { start: SHOVE, end: SHOVE + .8, name: 'wall_shove' }, { start: TAUNT, end: TAUNT + .9, name: 'yawn_wink' }, { start: BECK, end: HUSH - .2, name: 'gk_come_on' },
      { start: INH, end: FOCUS, name: 'pt_breath' }, { start: RUN, end: KICK, name: 'pt_runup' }, { start: KICK, end: GOAL, name: 'curl_shot' }, { start: GOAL, end: SWING, name: 'net_board' },
      { start: SWING + .35, end: SB[4], name: 'spain_shock' }, { start: TURN, end: TURN + 1.25, name: 'pt_turns' }, { start: CHIN, end: WH0, name: 'chin_stroke' }, { start: PUSHB, end: WH0, name: 'board_push' }],
    effects: [{ start: SB[1] + .6, end: SB[1] + 2.5, name: 'cam_push_wall' }, { start: FOCUS, end: RUN, name: 'cam_to_runup' }, { start: SWING, end: SWING + .35, name: 'cam_swing' }, { start: GOAL, end: GOAL + .32, name: 'goal_flash' }, { start: WH0, end: END, name: 'whip_loop' },
      { start: WJUMP, end: WJUMP + .7, name: 'wall_jump_empty' }],
    mustSee: [{ id: 'PT', from: .3, to: SB[1] }, { id: 'board', from: 0, to: SB[1] - .3, inFrame: true }, { id: 'num7', from: SB[1] + .1, to: SB[1] + .9 },
      { id: 'ES1', from: J1 + .9, to: SB[2] }, { id: 'ES2', from: TAUNT, to: TAUNT + .9 }, { id: 'ES3', from: SB[1] + 2.5, to: SB[2] }, { id: 'ES4', from: SB[1] + 2.5, to: SB[2] }, { id: 'GK', from: BECK, to: HUSH - .2 }, { id: 'PT', from: SB[2], to: RUN }, { id: 'num7', from: RUN + .1, to: KICK - .1 },
      { id: 'ball', from: KICK + .05, to: GOAL }, { id: 'board', from: GOAL + .1, to: SWING, inFrame: true }, { id: 'GK', from: GOAL, to: SWING },
      { id: 'PT', from: SB[4], to: SB[5] }] });
  return { draw, END, B, SB, tlMeta, ballAt, camAt, stPT, stES, stGK, P3, KICK, GOAL };
})();
