// d2/seven_scenes.js — seven_one_1 «7:1» (Бразилия — Германия, полуфинал ЧМ-2014), серия «Легендарные футбольные моменты».
// fix1 (owner 12.12): a real 3D camera inside one stadium bowl. World metres: x across (right +), d along the pitch from Brazil's goal line
// (far German goal at d 105), h up. The camera is keyed by time (CAMK): «L» keys = position + aim point, «O» keys = orbit around a pivot
// (psi = heading°, el = elevation°, dist), F = focal length in px (vertical 9:16 frame, centre 540/960), oy = pivot shown lower by oy px, roll°.
// Orbit→orbit segments interpolate the orbit (arcs), mixed segments interpolate position + angles. Everything is projected with P3:
// stands (rounded bowl, 25 rows of fans as billboards, near rows detailed, far rows dots + haze), roof ring, two LED boards (one behind each
// goal, the same score), pitch, nets, characters (FUF balls; the face turns with the camera: faceX, the back when the camera is behind).
// Music grid: tasks/seven_one_music/beats.json (beat n = 0.18 + 0.5489·n; drop = beat 0; end = beat 32 = 17.745 s).
// Mouths (stop-list p.10): BR gaspP / wavyP / yellT / grinT / laughP / ohP; DE flatP / tightT / hmP / pressP / smileT; open mouths only in SPEECH.
window.SEV = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = n => 0.18 + 0.5489 * n, END = B(32);
  const SB = [0, B(5), B(13), B(20), B(28), END];
  // events
  const G5 = B(0), WHIP = B(2), FALL = B(3), TEAR = 3.0, WUP = 4.2, K6 = 4.62, N6 = 5.84, ROLL7 = 5.55, K7 = B(11), N7 = 6.85, SIT = 7.6, STOP3 = B(14), HUG = B(16),
    HANKY = B(18), HONK = 10.62, ROLL8 = 10.3, UP = B(20), KICK = B(22) - .15, N8 = B(24), POINT = SB[4] + .05, LOOK = B(29), WH0 = 17.3;
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };
  const breath = (t, s) => [1 + .018 * sin(t * 3.1 + s), 1 - .018 * sin(t * 3.1 + s)];
  const lookAt = (fx, fy, tx, ty, k = 1) => { const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy) || 1; return [cl(dx / d * 1.1 * k, -1, 1), cl(dy / d * 1.1 * k, -1, 1)]; };

  // ---------- 3D camera + projection ----------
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
  function line3(c, pts) {   // a world polyline into the current path, broken where it passes behind the camera
    let prev = null, pen = false;
    for (const p of pts) { const q = toCam(p[0], p[1], p[2] || 0);
      if (prev) { const ai = prev[2] > NEAR, bi = q[2] > NEAR;
        if (ai && bi) { if (!pen) c.moveTo(...scr(prev)); c.lineTo(...scr(q)); pen = true; }
        else if (ai !== bi) { const t = (NEAR - prev[2]) / (q[2] - prev[2]), m = [prev[0] + (q[0] - prev[0]) * t, prev[1] + (q[1] - prev[1]) * t, NEAR];
          if (ai) { if (!pen) c.moveTo(...scr(prev)); c.lineTo(...scr(m)); pen = false; } else { c.moveTo(...scr(m)); c.lineTo(...scr(q)); pen = true; } }
        else pen = false; }
      prev = q; } }
  const flatAt = (x, d, h = 0) => cl((CAM.e[2] - h) / Math.hypot(x - CAM.e[0], d - CAM.e[1], CAM.e[2] - h), .1, .85);

  // colours: shade levels (sun / mid / shade / deep) × haze levels (distance)
  const HZ = [198, 224, 242];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(x * sh, HZ[i], hz))).join(',')})`; };
  const PALK = { bShirt: '#FFD21F', bGreen: '#119944', bRh: '#FFDF00', bGl: '#1E3E9A', dShirt: '#F2F2F2', dB: '#1A1A1A', dR: '#DD0000', dG: '#FFCE00', eye: '#FFFFFF', ink: '#141018',
    conc: '#A3A6AE', step: '#8C9099', wall: '#555A66', under: '#C4C8D0', fascia: '#F3F4F6' };
  const SHADES = [1.0, .84, .7, .58];
  const PAL = SHADES.map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .08); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- the 2014 ball: white, blue / orange / green-edged blades (no logo) ----------
  function fball(c, x, y, r, rot, id = 'ball', trail = null) {
    if (id) ob(c, id, x, y, r);
    if (trail && trail.length > 1) { c.save(); c.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) { const a = i / trail.length; c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = r * 1.5 * a; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke(); }
      c.restore(); }
    c.save(); c.translate(x, y);
    c.fillStyle = '#FBFBF7'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip(); c.rotate(rot);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, cx = cos(a) * .55 * r, cy = sin(a) * .55 * r;
      c.save(); c.translate(cx, cy); c.rotate(a + .9);
      c.fillStyle = i % 2 ? '#1F4FA8' : '#F28A1C'; c.beginPath(); c.moveTo(-.5 * r, -.12 * r); c.quadraticCurveTo(0, -.42 * r, .5 * r, -.12 * r); c.quadraticCurveTo(0, .02 * r, -.5 * r, -.12 * r); c.fill();
      c.strokeStyle = '#1C7D3E'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(-.45 * r, -.08 * r); c.quadraticCurveTo(0, .06 * r, .45 * r, -.08 * r); c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(120,130,150,.5)'; c.lineWidth = .04 * r; c.beginPath(); c.arc(0, 0, .42 * r, 0, TAU); c.stroke();
    c.restore();
    const g = c.createRadialGradient(-.35 * r, -.4 * r, .1 * r, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.4)');
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .09 * r); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.restore();
  }
  function shadow(c, x, y, rx, a = .4, fl = .3) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,30,10,${a})`); g.addColorStop(1, 'rgba(0,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- sky (horizon from the camera pitch), sun, clouds ----------
  const SUN3 = (() => { const v = [.62, -.15, .77], l = Math.hypot(...v); return v.map(x => x / l); })();
  const CLOUD = Array.from({ length: 10 }, (_, i) => [i * 36 + 20 * hash(i * 3.3), 9 + 22 * hash(i * 7.1), .07 + .05 * hash(i * 1.9)]);
  function sky(c, T) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.4 * CAM.F, 0, hy);
    g.addColorStop(0, '#0B57C9'); g.addColorStop(.55, '#2F96EE'); g.addColorStop(1, '#C9E8F8');
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    const [sx, sy, , sz] = P3(CAM.e[0] + SUN3[0] * 4000, CAM.e[1] + SUN3[1] * 4000, CAM.e[2] + SUN3[2] * 4000);
    if (sz > 0) { const R = Math.min(700, .42 * CAM.F), sg = c.createRadialGradient(sx, sy, 0, sx, sy, R); sg.addColorStop(0, 'rgba(255,254,238,1)'); sg.addColorStop(.12, 'rgba(255,246,196,.95)'); sg.addColorStop(.35, 'rgba(255,236,160,.3)'); sg.addColorStop(1, 'rgba(255,236,160,0)');
      c.fillStyle = sg; c.fillRect(sx - R, sy - R, 2 * R, 2 * R); }
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (const [az0, el, an] of CLOUD) { const az = (az0 + T * .5) * D2R, e = el * D2R, Dd = 3000, [x, y, s, z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z <= 0) continue; const S = an * Dd * s;
      for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * S * .42, y - (k % 2) * S * .18 - (k === 2 ? S * .2 : 0), S * (.38 + .1 * (k % 3)), S * (.24 + .06 * (k % 2)), 0, 0, TAU); c.fill(); } }
  }

  // ---------- the stadium bowl: a rounded rectangle around the pitch; rows of fans; the roof ring ----------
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
  const DEBLK = i => (i >= 12 && i <= 14) || (i >= 49 && i <= 51) || (i >= 64 && i <= 67);
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], lit = -(p.nx * SUNH[0] + p.nd * SUNH[1]), sh0 = lit > .5 ? 0 : lit > -.3 ? 1 : 2, fans = [];
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push(DEBLK(i) && hash(id * 3.1) < .92 ? 1 : 0); FP.push(hash(id * 13.7) * TAU); FF.push(hash(id * 5.3) < .05 ? 1 : 0);
        FS.push(Math.min(3, sh0 + (o > 12 ? 1 : 0))); fans.push(id); } }
    SEGS.push({ i, fans, sh: sh0, z: 0 }); }

  function fanPhase(T) {
    if (T < G5) return 'tense'; if (T < SB[1]) return 'shock'; if (T < K6) return 'freeze'; if (T < SIT) return 'dismay';
    if (T < UP) return 'cry'; if (T < N8) return 'hope'; if (T < LOOK) return 'party'; if (T < WH0) return 'freeze'; return 'tense';
  }
  function flagBR(c, x, y, w, h) { c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h); c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(x + w * .08, y + h / 2); c.lineTo(x + w / 2, y + h * .1); c.lineTo(x + w * .92, y + h / 2); c.lineTo(x + w / 2, y + h * .9); c.closePath(); c.fill(); c.fillStyle = '#002776'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .22, 0, TAU); c.fill(); }
  function flagDE(c, x, y, w, h) { c.fillStyle = '#141414'; c.fillRect(x, y, w, h / 3); c.fillStyle = '#DD0000'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#FFCE00'; c.fillRect(x, y + 2 * h / 3, w, h / 3 + .5); }
  // one fan: far = a dot, middle = shirt + head, near = a little flag ball with eyes that reacts (hands on the head / tears / jumping)
  function fan(c, T, id, ph, vis) {
    const de = FT[id], fp = FP[id];
    let bob = 0, arms = 0, tear = 0, dim = 0;
    if (ph === 'tense' || ph === 'hope') bob = .12 * Math.max(0, sin(T * 9 + fp)) + (ph === 'hope' ? .25 * Math.max(0, sin(T * 12 + fp)) : 0);
    else if (ph === 'shock') { bob = .1 * sin(T * 30 + fp); arms = de ? 3 : 1; if (de) bob = .3 + .7 * Math.max(0, sin(T * 15 + fp)); }
    else if (ph === 'freeze') { bob = .05 * sin(T * 40 + fp); dim = .25; }
    else if (ph === 'dismay') { bob = .08 * sin(T * 20 + fp); arms = de ? 3 : (fp < PI ? 1 : 2); dim = .1; if (de) bob = .2 + .6 * Math.max(0, sin(T * 15 + fp)); }
    else if (ph === 'cry') { bob = .12 * abs(sin(T * 7 + fp)); tear = de ? 0 : 1; dim = .12; }
    else if (ph === 'party') { bob = de ? 0 : .35 + 1.1 * Math.max(0, sin(T * 15 + fp)); arms = de ? 0 : 3; }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)];
    if (r < 1.8) { c.fillStyle = de ? (fp < 1.6 ? P.dR : P.dShirt) : (fp < .7 ? P.bGreen : P.bShirt); c.fillRect(x - r * 1.15, y - r, r * 2.3, r * 2.7); return; }
    c.fillStyle = de ? P.dShirt : P.bShirt; c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    if (r < 5) { c.fillStyle = de ? P.dR : P.bGreen; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (!de) { c.fillStyle = P.bRh; c.fillRect(x - r * .45, y - r * .2, r * .9, r * .4); } return; }
    if (!de) { c.fillStyle = P.bGreen; c.fillRect(x - r * .9, y + r * .55, r * 1.8, r * .14); }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (de) { c.fillStyle = P.dB; c.fillRect(x - r, y - r, 2 * r, .7 * r); c.fillStyle = P.dR; c.fillRect(x - r, y - .33 * r, 2 * r, .7 * r); c.fillStyle = P.dG; c.fillRect(x - r, y + .34 * r, 2 * r, .7 * r); }
    else { c.fillStyle = P.bGreen; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = P.bRh; c.beginPath(); c.moveTo(x, y - .85 * r); c.lineTo(x + .95 * r, y + .05 * r); c.lineTo(x, y + .95 * r); c.lineTo(x - .95 * r, y + .05 * r); c.closePath(); c.fill(); c.fillStyle = P.bGl; c.beginPath(); c.arc(x, y - .5 * r, .28 * r, 0, TAU); c.fill(); }
    if (dim > 0) { c.fillStyle = `rgba(40,30,80,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .02 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .02 * r, .2 * r, 0, TAU); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .04 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .04 * r, .08 * r, 0, TAU); c.fill();
    if ((ph === 'shock' || ph === 'party') && !de) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .45 * r, .14 * r, (ph === 'party' ? .2 : .16) * r, 0, 0, TAU); c.fill(); }
    if (tear) { c.strokeStyle = 'rgba(120,200,255,.95)'; c.lineWidth = r * .16; c.lineCap = 'round'; for (const sg of [-1, 1]) { const L = r * (.5 + .4 * ((T * 3 + fp) % 1)); c.beginPath(); c.moveTo(x + sg * .32 * r, y + .18 * r); c.lineTo(x + sg * .36 * r, y + .18 * r + L); c.stroke(); } }
    if (arms) { c.strokeStyle = de ? '#EEEEEE' : P.bShirt; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);
        else if (arms === 2) c.lineTo(x + sg * r * .25, y + r * .02);
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));
        c.stroke(); } }
    if (FF[id] && (ph === 'party' || ph === 'hope' || ph === 'tense' || (de && (ph === 'shock' || ph === 'dismay')))) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.6, fw = r * 2.4, fh = r * 1.6;
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (de ? flagDE : flagBR)(c, 0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  function stands(c, T) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [];
    // back walls, the roof's underside and its white front edge
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[Math.min(3, sg.sh + 1)][hq], P0 = PAL[sg.sh][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 21.2), at(i, TOPO, 21.2)], P.wall);
      if (fillPoly(c, [at(i, 8, 20.6), at(i + 1, 8, 20.6), at(i + 1, TOPO + .5, 21.3), at(i, TOPO + .5, 21.3)], P.under)) { c.strokeStyle = 'rgba(70,74,84,.45)'; c.lineWidth = 1.2; c.stroke(); }
      if (fillPoly(c, [at(i, 8, 20.4), at(i + 1, 8, 20.4), at(i + 1, 8, 23.3), at(i, 8, 23.3)], P0.fascia)) { c.strokeStyle = 'rgba(60,64,74,.3)'; c.lineWidth = 1; c.stroke(); } }
    // the seating slope + its fans, far segment → near segment, upper rows first
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[sg.sh][hq];
      const q = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], P.conc);
      if (!q) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      for (const id of sg.fans) fan(c, T, id, ph, vis); }
    // camera flashes in the crowd (many when Brazil scores)
    const nF = ph === 'party' ? 26 : 5;
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }

  // ---------- fireworks above the bowl (party) ----------
  const FW = Array.from({ length: 15 }, (_, i) => { const segI = [10, 6, 13, 30, 70, 2, 24, 58, 40, 76, 18, 47, 64, 33, 8][i], p = at(segI, 30, 0);
    return { t0: N8 + .1 + i * .19, x: p[0], d: p[1], h: 40 + 18 * hash(i * 4.7), col: ['#FFE135', '#2EE36B', '#FFFFFF', '#4FA3FF', '#FF7AD9'][i % 5] }; });
  function fireworks(c, T) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const f of FW) { const u = T - f.t0; if (u < -.4 || u > 1.3) continue;
      const [x, y, s, Z] = P3(f.x, f.d, f.h); if (Z < 5) continue;
      if (u < 0) { const k = (u + .4) / .4, [x0, y0] = P3(f.x, f.d, 20); c.strokeStyle = 'rgba(255,240,200,.9)'; c.lineWidth = Math.max(2, .35 * s); c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x, k), lerp(y0, y, k)); c.stroke(); continue; }
      const R = 15 * s * ease.o(cl(u / .6)), a = cl(1.3 - u), g = 9 * s * u * u;
      const hg = c.createRadialGradient(x, y, 0, x, y, R * 1.3); hg.addColorStop(0, `rgba(255,255,230,${.55 * a * cl(1 - u * 2)})`); hg.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = hg; c.fillRect(x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
      c.globalAlpha = a;
      for (let i = 0; i < 28; i++) { const an = i / 28 * TAU + f.t0, px = x + cos(an) * R, py = y + sin(an) * R + g;
        c.strokeStyle = f.col; c.lineWidth = Math.max(2.5, .5 * s); c.beginPath(); c.moveTo(px, py); c.lineTo(x + cos(an) * R * .8, y + sin(an) * R * .8 + g * .8); c.stroke();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px, py, Math.max(2, .3 * s), 0, TAU); c.fill(); }
      c.globalAlpha = 1; }
    c.restore();
  }

  // ---------- the two LED boards (one above each end stand, the same score): a texture mapped onto a 3D quad ----------
  const SCORE = [[-99, 0, 4, '28'], [G5, 0, 5, '29'], [N6, 0, 6, '69'], [N7, 0, 7, '79'], [N8, 1, 7, '90']];
  const scoreAt = T => { let s = SCORE[0]; for (const e of SCORE) if (T >= e[0]) s = e; return s; };
  function ledText(c, txt, x, y, size, col, glow, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle';
    c.save(); c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(txt, x, y); c.restore();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(txt, x, y - size * .02);
  }
  function digit(c, T, x, y, size, val, prevVal, tFlip, col) {
    const u = seg(T, tFlip, tFlip + .08);
    c.save(); c.beginPath(); c.rect(x - size * .45, y - size * .62, size * .9, size * 1.24); c.clip();
    if (u > 0 && u < 1) { ledText(c, String(prevVal), x, y - size * 1.2 * u, size, col, 18); ledText(c, String(val), x, y + size * 1.2 * (1 - u), size, col, 18); }
    else ledText(c, String(u >= 1 || tFlip < -50 ? val : prevVal), x, y, size, col, 18 + 40 * pulse(T - tFlip - .08, .02, .3));
    c.restore();
  }
  function boardFace(c, T) {   // board units: LED area 0..640 × 0..250, the frame around it
    const x = 0, y = 0, w = 640, h = 250, cx = w / 2;
    c.fillStyle = '#23262E'; c.beginPath(); c.roundRect(x - 18, y - 18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#0B0C10'; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x - 10, y - 14, w + 20, 6);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0A0C14'); g.addColorStop(1, '#11151F'); c.fillStyle = g; c.fillRect(x, y, w, h);
    const s = scoreAt(T), i = SCORE.indexOf(s), prev = SCORE[Math.max(0, i - 1)], ty = y + 60;
    flagBR(c, x + 30, ty - 24, 66, 46); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(x + 30, ty - 24, 66, 46);
    flagDE(c, x + w - 96, ty - 24, 66, 46); c.strokeRect(x + w - 96, ty - 24, 66, 46);
    ledText(c, 'BRA', x + 106, ty, 48, '#FFE45C', 14, 'left'); ledText(c, 'GER', x + w - 106, ty, 48, '#FFE45C', 14, 'right');
    const sy = y + 162, SZ = 132;
    digit(c, T, cx - 112, sy, SZ, s[1], prev[1], s[1] !== prev[1] ? s[0] : -99, '#FFFFFF');
    digit(c, T, cx + 112, sy, SZ, s[2], prev[2], s[2] !== prev[2] ? s[0] : -99, '#FFFFFF');
    const colon = .75 + .25 * sin(T * 6); c.fillStyle = `rgba(255,255,255,${colon})`; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
    c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(x + w - 150, y + h - 84, 124, 62, 10); c.fill();
    { const mu = s[0] > -50 ? seg(T, s[0], s[0] + .08) : 1, mx = x + w - 88, my = y + h - 53;   // fix4 (12.12): the minute rolls in the SAME frames as the score digit (was: old minute until the roll ended)
      c.save(); c.beginPath(); c.rect(x + w - 150, y + h - 84, 124, 62); c.clip();
      if (mu > 0 && mu < 1) { ledText(c, prev[3] + "'", mx, my - 62 * mu, 46, '#5CFF7A', 12); ledText(c, s[3] + "'", mx, my + 62 * (1 - mu), 46, '#5CFF7A', 12); }
      else ledText(c, s[3] + "'", mx, my, 46, '#5CFF7A', 12);
      c.restore(); }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = y; yy < y + h; yy += 6) c.fillRect(x, yy, w, 2); for (let xx = x; xx < x + w; xx += 6) c.fillRect(xx, y, 2, h);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(x + 60, y); c.lineTo(x + 220, y); c.lineTo(x + 120, y + h); c.lineTo(x - 40, y + h); c.closePath(); c.fill();
    const fl = pulse(T - s[0], .02, .35); if (fl > .02 && s[0] > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,180,${.35 * fl})`; c.fillRect(x, y, w, h); }
    c.restore();
  }
  const TEX = document.createElement('canvas'); TEX.width = 1360; TEX.height = 580; const TXC = TEX.getContext('2d'); let texT = null;
  function boardTex(T) { if (texT === T) return; texT = T; TXC.setTransform(1, 0, 0, 1, 0, 0); TXC.clearRect(0, 0, 1360, 580); TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC, T); }
  const BW = 24, BHC = 15.5, BK = BW / 640;
  const BOARDS = [{ d: -20.5, s: 1 }, { d: 125.5, s: -1 }];   // s = 1: faces +d (seen from the pitch looking at Brazil's end); BRA always on the viewer's left
  const bW = (bd, u, v) => [-bd.s * (u - 320) * BK, bd.d, BHC + (125 - v) * BK];
  function boardDraw(c, T, bd) {
    if ((CAM.e[1] - bd.d) * bd.s < .5) return;
    for (const px of [-7, 7]) fillPoly(c, [[px - .45, bd.d - .25 * bd.s, 5.0], [px + .45, bd.d - .25 * bd.s, 5.0], [px + .45, bd.d - .25 * bd.s, BHC - 4.9], [px - .45, bd.d - .25 * bd.s, BHC - 4.9]], '#3A3E48');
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

  // ---------- pitch: grass, mowing stripes, the stand's shadow, lines; hoardings ----------
  function pitch(c, T) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#1C9445');
    fillPoly(c, [[-34, 0, 0], [34, 0, 0], [34, 105, 0], [-34, 105, 0]], '#1F9E49');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#28B053');
    fillPoly(c, [[26, -4, 0], [38.5, -4, 0], [38.5, 109, 0], [26, 109, 0]], 'rgba(0,35,20,.2)');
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
  }
  function hoardings(c) {
    const cols = ['#FFD21F', '#119944', '#1E3E9A', '#F4F4F4', '#F28A1C'], list = [];
    for (let i = 0; i < NSEG; i++) { const a = at(i, -3.5, .5), b = at(i + 1, -3.5, .5); list.push([toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)[2], i]); }
    list.sort((p, q) => q[0] - p[0]);
    for (const [z, i] of list) { if (z < -8) continue;
      if (fillPoly(c, [at(i, -3.5, 0), at(i + 1, -3.5, 0), at(i + 1, -3.5, 1.0), at(i, -3.5, 1.0)], cols[i % 5])) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); } }
  }

  // ---------- goals (near = Brazil's at d 0, net toward −d; far = Germany's at d 105): posts, crossbar, nets — split into depth-sorted parts ----------
  const GW = 4.95, GH = 3.3, RD = 1.6, RH = 2.9, ND = 2.5;
  const PILE = [[-3.6, -1.9], [-2.3, -2.05], [-1.0, -1.8], [.4, -2.0], [1.7, -1.7], [3.0, -2.0], [-3.0, -1.0], [2.4, -1.0]];
  const pileN = T => T >= N7 ? 7 : T >= N6 ? 6 : T >= G5 ? 5 : 4;
  function netBulge(T) {
    for (const [t, x, h] of [[N7, -2.8, .9], [N6, 2.0, 1.9], [G5, 3.4, 2.4]]) { const u = T - t; if (u >= 0 && u < 1.2) return { x, h, a: (.55 + .45 * exp(-u * 2.5) * cos(u * 10)) * Math.min(1, u / .05) * (1 - seg(u, .8, 1.2)) }; }
    return { a: 0, x: 0, h: 1 };
  }
  function farBulge(T) { const u = T - N8; return u >= 0 && u < 1.2 ? { x: .6, h: 1.6, a: (.55 + .45 * exp(-u * 2.5) * cos(u * 10)) * Math.min(1, u / .05) * (1 - seg(u, .8, 1.2)) } : { a: 0, x: 0, h: 1 }; }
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
    const NP = (x, dd, h) => { if (!bu.a) return [x, d0 + dir * dd, h]; const q = exp(-((x - bu.x) ** 2 / 2.4 + (h - bu.h) ** 2 / 1.0)); return [x, d0 + dir * (dd + 1.1 * bu.a * q), h]; };
    const topH = dd => dd <= RD ? lerp(GH, RH, dd / RD) : lerp(RH, 0, (dd - RD) / (ND - RD));
    const SURF = {
      back: [(u, v) => NP(lerp(-GW, GW, u), lerp(RD, ND, v), lerp(RH, 0, v)), [0, (RD + ND) / 2, 1.4], 24, 8],
      roof: [(u, v) => NP(lerp(-GW, GW, u), lerp(0, RD, v), lerp(GH, RH, v)), [0, RD / 2, 3.1], 24, 6],
      sideL: [(u, v) => NP(-GW, u * ND, v * topH(u * ND)), [-GW, 1.25, 1.4], 8, 8],
      sideR: [(u, v) => NP(GW, u * ND, v * topH(u * ND)), [GW, 1.25, 1.4], 8, 8] };
    for (const k in SURF) { const [surf, ref, nu, nv] = SURF[k], rp = [ref[0], d0 + dir * ref[1], ref[2]];
      items.push({ z: toCam(...rp)[2], f: () => { const zz = Math.max(.6, toCam(...rp)[2]), s = CAM.F / zz, NU = s < 16 ? Math.ceil(nu / 2) : nu, NV = s < 16 ? Math.ceil(nv / 2) : nv;
        c.beginPath(); addPoly(c, [surf(0, 0), surf(1, 0), surf(1, 1), surf(0, 1)]); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill();
        c.strokeStyle = 'rgba(250,252,255,.62)'; c.lineWidth = cl(.035 * s, .8, 3.2); c.beginPath();
        for (let i = 0; i <= NU; i++) { const p = []; for (let j = 0; j <= NV; j++) p.push(surf(i / NU, j / NV)); line3(c, p); }
        for (let j = 0; j <= NV; j++) { const p = []; for (let i = 0; i <= NU * 2; i++) p.push(surf(i / (NU * 2), j / NV)); line3(c, p); }
        c.stroke(); } }); }
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.6)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH], .12) });
    const field = dir * (CAM.e[1] - d0) < 0, cxb = field ? 0 : cl(CAM.e[0], -GW, GW); items.push({ z: toCam(cxb, d0, GH)[2] - .2,   // seen from the pitch: sort by the bar's middle (characters stand in front of the line)
      f: () => tube(c, [-GW, d0, GH], [GW, d0, GH], .12) });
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
    if (o.shadowOn !== false) shadow(c, o.gx ?? o.x, o.gy ?? o.y, r * 1.15, .45 * cl(1 - (o.airM || 0) / 4), o.flat ?? .3);
    const b = Object.assign({}, o, { air: lift, shadow: 0 });
    b.under = [...(o.underPre || []), ...(o.noLegs ? [] : [legsL(o.feet || STAND, o.sock, o.shorts, o.bootCol, o.kickLeg)]), ...(o.under || [])];
    FUF.ball(c, b);
  }
  // screen placement: the sphere centre is projected; the face turns toward where the character faces (faceX), the back shows when it faces away
  function place(o, R) {
    const lift = o.lie ? 0 : .2 * R, air = o.airM || 0, hC = R + lift + air;
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, 0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r + lift * s + air * s, r, air: air * s, Z, gx, gy, flat: flatAt(o.X, o.D) });
    if (o.face === 'cam') o.faceX = .3 * sin(o.t * 4);
    else if (o.face != null) { const a = o.face * D2R, [fx, , , fZ] = P3(o.X + sin(a), o.D + cos(a), hC);
      if (fZ - Z > .62) o.noFace = true; else o.faceX = cl((fx - cx) / s * .65, -.6, .6); }
  }
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  const kGlove = (side, hx, hy, a, kind = 'open', s = .48) => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, s * r, a, kind, { sleeve: '#FFD21F' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#119944'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(-.26 * r * s / .5, .12 * r * s / .5, .52 * r * s / .5, .14 * r * s / .5, .05 * r); c.fill(); c.stroke();
    c.fillStyle = '#FFDF00'; c.fillRect(-.26 * r * s / .5, .17 * r * s / .5, .52 * r * s / .5, .04 * r * s / .5); c.restore(); };
  const pointHand = (side, hx, hy, a, sleeve) => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .36 * r, a, 'fist', { sleeve });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); const s = .36 * r; c.fillStyle = '#F4EEE3'; c.strokeStyle = INK; c.lineWidth = s * .08;
    c.beginPath(); c.roundRect(s * .2, -s * .62, s * .95, s * .26, s * .13); c.fill(); c.stroke(); c.restore(); };
  const watchHand = (side, hx, hy, a, kind = 'fist') => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r, a, kind, { sleeve: '#C8102E' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#2B2B33'; c.fillRect(-.2 * r, .12 * r, .4 * r, .09 * r);
    c.fillStyle = '#C9A227'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.arc(0, .2 * r, .25 * r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#F7F0D8'; c.beginPath(); c.arc(0, .2 * r, .2 * r, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(0, .2 * r); c.lineTo(.1 * r, .13 * r); c.moveTo(0, .2 * r); c.lineTo(0, .06 * r); c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillStyle = INK; c.beginPath(); c.arc(cos(a) * .16 * r, .2 * r + sin(a) * .16 * r, .012 * r, 0, TAU); c.fill(); }
    const hd = ((window.SEV_T || 0) * 2) % TAU; c.strokeStyle = '#DD0000'; c.lineWidth = .012 * r; c.beginPath(); c.moveTo(0, .2 * r); c.lineTo(sin(hd) * .17 * r, .2 * r - cos(hd) * .17 * r); c.stroke(); c.restore();
    ob(c, 'watch', hx * r, (hy + .2) * r, .25 * r); };
  // tears follow the turned face (faceX) and Brazil's lowered face (faceY); no tears on the back
  const tears = (k, t, big) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; c.save(); c.globalAlpha *= cl(k); c.translate(((b && b.faceX) || 0) * r, ((b && b.faceY) || 0) * r);
    for (const s of [-1, 1]) { if (!big && s > 0) continue;
      if (big) {
        for (let i = 0; i < 9; i++) { const u = ((t * 2.2 + i / 9) % 1), x = s * (.32 + 1.1 * u) * r, y = -.05 * r - .55 * r * u + 1.3 * r * u * u, rr = (.075 - .03 * u) * r;
          c.fillStyle = '#8FD3FF'; c.strokeStyle = '#2B78C2'; c.lineWidth = .015 * r; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.stroke(); }
        c.strokeStyle = 'rgba(143,211,255,.9)'; c.lineWidth = .07 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * .3 * r, .02 * r); c.quadraticCurveTo(s * .36 * r, .3 * r, s * .32 * r, .5 * r); c.stroke();
      } else {
        const u = cl(k), y = .05 * r + .3 * r * u, X0 = -.5 * r; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; const s2 = .22 * r;
        c.beginPath(); c.moveTo(X0, y - s2); c.quadraticCurveTo(X0 + s2 * .8, y + s2 * .2, X0, y + s2 * .7); c.quadraticCurveTo(X0 - s2 * .8, y + s2 * .2, X0, y - s2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(X0 - s2 * .25, y, s2 * .12, s2 * .22, -.3, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(143,211,255,.7)'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(-.33 * r, -.02 * r); c.quadraticCurveTo(-.45 * r, 0, X0, y - s2); c.stroke();
        ob(c, 'tear', X0, y, s2); }
    } c.restore(); };
  const fearTint = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.2 * r); g.addColorStop(0, `rgba(70,60,110,${.8 * k})`); g.addColorStop(1, 'rgba(70,60,110,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.6 * r); };
  const shakeLines = (k, t) => (c, r) => { if (k <= 0) return; c.strokeStyle = `rgba(30,30,40,${.7 * k})`; c.lineWidth = .04 * r; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = (-.3 + i * .3) * r, x = s * (1.12 + .05 * sin(t * 40 + i)) * r; c.beginPath(); c.moveTo(x, y - .08 * r); c.lineTo(x + s * .12 * r, y); c.lineTo(x, y + .08 * r); c.stroke(); } };

  // --- Brazil (fix1): the face sits on the yellow rhombus; the blue globe with its band and stars is on the forehead, whole and readable
  const brFlag = (c, r) => { c.fillStyle = '#009C3B'; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(-.96 * r, .12 * r); c.lineTo(0, -.98 * r); c.lineTo(.96 * r, .12 * r); c.lineTo(0, 1.05 * r); c.closePath(); c.fill();
    const gy = -.6 * r, gr = .27 * r;
    c.fillStyle = '#002776'; c.beginPath(); c.arc(0, gy, gr, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0, gy, gr, 0, TAU); c.clip(); c.fillStyle = '#FFFFFF';
    c.beginPath(); c.moveTo(-gr * 1.1, gy - .05 * r); c.quadraticCurveTo(0, gy - .2 * r, gr * 1.1, gy + .02 * r); c.lineTo(gr * 1.1, gy + .075 * r); c.quadraticCurveTo(0, gy - .13 * r, -gr * 1.1, gy + .015 * r); c.closePath(); c.fill();
    for (let i = 0; i < 9; i++) { const x = (hash(i * 4.1) - .5) * 1.3 * gr, y = gy + (.25 + hash(i * 2.7) * .55) * gr; c.beginPath(); c.arc(x, y, .018 * r, 0, TAU); c.fill(); } c.restore();
    c.strokeStyle = 'rgba(0,20,60,.5)'; c.lineWidth = .015 * r; c.beginPath(); c.arc(0, gy, gr, 0, TAU); c.stroke(); };
  const brShirt = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, .72 * r); top.quadraticCurveTo(0, .62 * r, r, .72 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = '#FFD21F'; c.fillRect(-r, .5 * r, 2 * r, .5 * r); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-r, .92 * r, 2 * r, .1 * r); c.restore();
    c.strokeStyle = '#119944'; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.7 * r, .72 * r); c.quadraticCurveTo(0, .62 * r, .7 * r, .72 * r); c.stroke();
    c.fillStyle = '#119944'; c.beginPath(); c.moveTo(-.14 * r, .67 * r); c.lineTo(0, .82 * r); c.lineTo(.14 * r, .67 * r); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = .02 * r; c.stroke(); };
  function shirt10(c, r, x, y, a, s = 1, sway = 0) {
    c.save(); c.translate(x * r, y * r); c.rotate(a); c.scale(s, s); const w = .62 * r, h = .7 * r;
    c.fillStyle = '#FFD21F'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath();
    c.moveTo(-w * .55, -h * .5); c.lineTo(-w, -h * .3 + sway); c.lineTo(-w * .82, h * .02 + sway); c.lineTo(-w * .6, -h * .1); c.lineTo(-w * .58, h * .5); c.lineTo(w * .58, h * .5); c.lineTo(w * .6, -h * .1); c.lineTo(w * .82, h * .02 - sway); c.lineTo(w, -h * .3 - sway); c.lineTo(w * .55, -h * .5);
    c.quadraticCurveTo(0, -h * .3, -w * .55, -h * .5); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#119944'; c.lineWidth = .045 * r; c.beginPath(); c.moveTo(-w * .55, -h * .48); c.quadraticCurveTo(0, -h * .28, w * .55, -h * .48); c.stroke();
    c.fillStyle = '#119944'; c.font = `900 ${.44 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#1E3E9A'; c.lineWidth = .025 * r; c.strokeText('10', 0, h * .08); c.fillText('10', 0, h * .08);
    ob(c, 'shirt10', 0, h * .08, .3 * r);
    c.restore();
  }
  const deFlag = (c, r) => { c.fillStyle = '#141414'; c.fillRect(-r, -r, 2 * r, .7 * r); c.fillStyle = '#DD0000'; c.fillRect(-r, -.33 * r, 2 * r, .7 * r); c.fillStyle = '#FFCE00'; c.fillRect(-r, .34 * r, 2 * r, .7 * r); };
  const deHair = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.clip(); c.fillStyle = '#B4873E'; c.beginPath(); c.moveTo(-r, -r * 1.1); c.lineTo(-r, -.72 * r);
    c.quadraticCurveTo(-.4 * r, -.84 * r, -.15 * r, -.78 * r); c.quadraticCurveTo(.4 * r, -.95 * r, r, -.7 * r); c.lineTo(r, -r * 1.1); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = 'rgba(90,60,20,.7)'; c.lineWidth = .025 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo((-.1 + i * .18) * r, -.97 * r); c.quadraticCurveTo((.0 + i * .18) * r, -.88 * r, (.12 + i * .18) * r, -.84 * r); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.15 * r, -.78 * r); c.lineTo(-.2 * r, -.98 * r); c.stroke(); };
  const deShirt = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, .7 * r); top.quadraticCurveTo(0, .6 * r, r, .7 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#141414' : '#C8102E'; c.fillRect(-r, (.6 + i * .07) * r, 2 * r, .07 * r); }
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-r, .92 * r, 2 * r, .1 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.7 * r, .7 * r); c.quadraticCurveTo(0, .6 * r, .7 * r, .7 * r); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-.18 * r, .64 * r); c.lineTo(0, .76 * r); c.lineTo(.18 * r, .64 * r); c.lineTo(.1 * r, .63 * r); c.lineTo(0, .7 * r); c.lineTo(-.1 * r, .63 * r); c.closePath(); c.fill(); };
  function hanky(c, x, y, a, s, t, id = 'hanky') { c.save(); c.translate(x, y); c.rotate(a); const w = s, h = s * .9;
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = s * .04; c.beginPath(); c.moveTo(0, 0);
    for (let i = 0; i <= 6; i++) c.lineTo(w * i / 6, -h * .1 + .08 * h * sin(t * 12 + i));
    for (let i = 6; i >= 0; i--) c.lineTo(w * i / 6 + .1 * w, h * (1 - .2 * (1 - i / 6)) + .06 * h * sin(t * 12 + i + 1)); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#4FA3FF'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(w * .1, h * .05); c.lineTo(w * .9, h * .02); c.stroke(); c.restore();
    ob(c, id, x + s * .5, y + s * .4, s * .5); }

  // ---------- states (positions in metres) ----------
  const RBR = 1.5, RDE = 1.8, RBALL = .42;
  const runFeet = (t, f = 9, a = .35) => [[-.36 + a * sin(t * f), 1.2 - .12 * Math.max(0, sin(t * f))], [.36 - a * sin(t * f), 1.2 - .12 * Math.max(0, -sin(t * f))]];
  const airFeet = k => [[-.4 - .1 * k, 1.12 - .1 * k], [.3 + .1 * k, 1.05 - .15 * k]];
  const sitFeet = [[-.75, .95], [.75, .95]];
  const BR_GOAL = [-.4, 2.4], BR_SIT = [-.8, 2.1], BR_KICK = [-.5, 5.6], DE_S1 = [3.0, 15.0], DE_SPOT = [3.2, 9.5], DE_WAY = [6.2, 4.2], DE_HUG = [1.5, .6], DE_S4 = [3.6, 7.0], LOOSE = [-.35, 6.5];
  const hookτ = T => T > WH0 ? T - END : T;   // the end whips back into the hook: the hook's world from 17.3 s

  function stBR(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 0);
    const o = { id: 'BR', t, flagDraw: brFlag, faceY: .2, mouthY: .14, sock: '#F4F4F4', shorts: '#1E3E9A', bootCol: '#F28A1C', mid: [brShirt], lid: blink(t, 1), face: 0 };
    let X = BR_GOAL[0], D = BR_GOAL[1], air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, lie = false; const over = [], under = [], inside = [], props = [];
    if (τ < SB[1]) {   // S1: the dive the wrong way → lying → looks back at the net → the jaw drops, flops back
      o.face = τ < .45 ? 0 : 70;
      if (τ < .45) { const u = seg(τ, -.8, .45); X = lerp(-.4, -2.6, ease.o(u)); air = 95 * sin(PI * cl(u * 1.05)); rot = -1.25 * ease.o(cl(u * 1.4)); feet = airFeet(.8); sx *= 1.08; sy *= .93;
        Object.assign(o, { mouth: 'ohP', brow: 'up', wide: 1, look: [1, -.2] });
        over.push(kGlove(-1, -.55, -1.3, -.3), kGlove(1, .45, -1.38, .2)); }
      else { X = -2.6; lie = true; feet = [[.9, .6], [1.25, .35]];
        const lift = ease.io(seg(τ, WHIP - .2, WHIP + .25)), flop = ease.io(seg(τ, FALL, FALL + 1.25));
        rot = -1.35 + .75 * lift - .55 * flop; const bnc = pulse(τ - FALL - 1.2, .04, .12); sx *= 1 + .1 * bnc; sy *= 1 - .1 * bnc;
        const shock = τ >= FALL;
        Object.assign(o, { mouth: shock ? (τ < FALL + .55 ? 'gaspP' : 'wavyP') : 'wavyP', mouthK: shock && τ < FALL + .55 ? 1.25 : 1, brow: shock ? 'worried' : 'up', browK: 1, wide: shock ? 1 : .6,
          look: τ < FALL ? [1, .6] : [.3, -.8], jit: shock ? [2 * sin(t * 90), 2 * cos(t * 77)] : [0, 0] });
        inside.push(fearTint(shock ? .7 : .3)); props.push(shakeLines(shock ? 1 : 0, t));
        over.push(kGlove(-1, -1.15, .2 - .3 * flop, -1.0 - .6 * flop), kGlove(1, 1.15, .2 - .3 * flop, 1.0 + .6 * flop)); }
    } else if (T < SIT) {   // S2: in goal, trembling lip + one tear in the silence; flaps late at 0:6; «enough!» after 0:7
      [X, D] = BR_GOAL; const sh = T < K6 ? 1 : 0;
      X += .03 * sin(t * 40) * sh;
      const dive6 = seg(T, K6 + .55, N6 + .1), j6 = sin(PI * dive6);
      if (dive6 > 0 && dive6 < 1) { air = 70 * j6; X += .9 * ease.io(dive6); rot = .5 * j6; feet = airFeet(.6); }
      if (T >= N6 + .1) X += .9;
      const enough = T >= K7 + .1, tearK = seg(T, TEAR, TEAR + .6);
      Object.assign(o, { mouth: enough ? (T < SIT - .05 ? 'yellT' : 'wavyP') : T < K6 + .55 ? 'wavyP' : 'ohP', mouthK: enough ? .9 + .15 * sin(t * 18) : .8, brow: 'worried', browK: 1.1, wide: T > K6 + .4 && T < N6 + .6 ? 1 : .3,
        look: enough ? [.2, -.3] : T < K6 ? [.4, -.5] : lookAt(0, 0, 1, -.5) });
      if (T < K6 + .55) { inside.push(fearTint(.55)); props.push(tears(T < N6 ? tearK : 0, t, false)); }
      if (enough) { const w = sin(t * 16); over.push(kGlove(-1, -1.0 + .35 * w, -.95, -.4 + .6 * w), kGlove(1, 1.0 - .35 * w, -.95, .4 - .6 * w)); sy *= 1 + .03 * abs(w); }
      else if (dive6 > 0 && dive6 < 1) over.push(kGlove(-1, -.6, -1.25, -.4), kGlove(1, 1.4, -.6, 1.4));
      else over.push(kGlove(-1, -1.05, .35, -.8), kGlove(1, 1.05, .35, .8));
    } else if (T < UP) {   // S3: plops down, wails hugging the «10» shirt; the hug; the handkerchief, a big honk; sees the loose ball
      const pl = ease.o(seg(T, SIT, SIT + .3)); X = lerp(BR_GOAL[0] + .9, BR_SIT[0], pl); D = lerp(BR_GOAL[1], BR_SIT[1], pl); feet = sitFeet; sy *= .96; air = -.1;
      const cry = T < HANKY + .3, wail = sin(t * 9), plop = pulse(T - SIT - .3, .03, .12); sx *= 1 + .12 * plop; sy *= 1 - .12 * plop;
      rot = .06 * sin(t * 4.5) - (T > HUG ? .08 : 0);
      Object.assign(o, { mouth: T < HANKY ? 'yellT' : T < HONK ? 'wavyP' : 'ohP', mouthK: T < HANKY ? 1 + .2 * wail : .9, brow: 'worried', browK: 1.2, squint: T < HANKY ? .55 : .2, happy: 0,
        look: T > STOP3 + .4 && T < HUG + .4 ? [.9, -.4] : T > ROLL8 + .3 ? [-.7, .3] : T > HANKY ? [.7, .1] : [0, .2] });
      if (cry) props.push(tears(1, t, true));
      sx *= 1 + .03 * wail; sy *= 1 - .03 * wail;
      if (T < HANKY + .1) { over.push(kGlove(-1, -.55, .9, -.4, 'fist'), kGlove(1, .55, .9, .4, 'fist')); o.shirt = { x: 0, y: .98, a: .05 * sin(t * 5), s: 1.05 }; }
      else { const blow = seg(T, HANKY + .25, HONK); over.push(kGlove(-1, lerp(-.75, -.32, blow), lerp(.6, .72, blow), -.3), kGlove(1, lerp(1.0, .34, blow), lerp(.3, .72, blow), .3)); o.hankyB = blow; }
    } else if (T < SB[4]) {   // S4: jumps up, runs, the long shot, the samba party
      if (T < KICK) { const u = seg(T, UP, KICK); X = lerp(BR_SIT[0], BR_KICK[0] - .1, u); D = lerp(BR_SIT[1], BR_KICK[1] - .3, ease.i(u)); feet = runFeet(t, 14, .4); air = 40 * abs(sin(PI * u * 2)); rot = -.08;
        const pop = pulse(T - UP, .04, .15); sx *= 1 - .1 * pop; sy *= 1 + .14 * pop;
        Object.assign(o, { mouth: 'ohP', mouthK: .8, brow: 'angry', browK: .8, wide: .5, squint: .3, look: [-.1, -.9] });
        over.push(kGlove(-1, -1.05, .3 + .2 * sin(t * 14), .6), kGlove(1, 1.05, .3 - .2 * sin(t * 14), -.6)); }
      else if (T < N8) { [X, D] = BR_KICK; const k = seg(T, KICK - .05, KICK + .25);
        if (k < 1) { o.kickLeg = { i: 1 }; under.push(kickLegO('#F4F4F4', '#F28A1C', [.28, .95], [.5, .7], [lerp(.3, .55, k), lerp(1.2, -.1, ease.o(k))])); }
        rot = -.12 * sin(PI * k); sy *= 1 + .06 * sin(PI * k);
        const watch = T > KICK + .3, hope = cl((T - KICK - .3) / 1.2);
        Object.assign(o, { mouth: T < KICK + .3 ? 'ohP' : 'wavyP', mouthK: 1 + .3 * hope, brow: 'up', browK: 1, wide: 1, look: [0, -1], jit: watch ? [1.5 * sin(t * 60), 0] : [0, 0] });
        over.push(kGlove(-1, -.75, -.2, -.6, 'fist'), kGlove(1, .75, -.2, .6, 'fist')); }
      else {   // the party: samba hips, jumps, the «10» shirt whirled over the head
        [X, D] = BR_KICK; const u = T - N8, j = Math.max(0, sin(u * PI / .3)), samba = sin(u * 13);
        air = 60 * j * (u < 1.3 ? 1 : .5); X += .4 * sin(u * 4.5); rot = .2 * samba; sx *= 1 + .06 * samba; sy *= 1 - .05 * samba; feet = j > .15 ? airFeet(.5) : runFeet(t, 13, .3);
        Object.assign(o, { mouth: u < 1.1 ? 'grinT' : 'laughP', mouthK: 1.1, happy: 1, brow: 'up', look: [.2, -.3], face: 'cam' });
        const sw = u * 11; o.shirt = { x: .9 * cos(sw), y: -1.55 + .25 * sin(sw), a: sw, s: .8, sway: .1 * sin(sw * 2) };
        over.push(kGlove(-1, -.85, -1.2, -.3, 'fist'), kGlove(1, .3 + .6 * cos(sw), -1.3 + .2 * sin(sw), .2, 'fist')); }
    } else {   // S5: still dancing → sees the board, freezes
      [X, D] = BR_KICK; const fr = T >= LOOK, samba = fr ? 0 : sin((T - N8) * 13);
      X += fr ? 0 : .4 * sin((T - N8) * 4.5); rot = .2 * samba; sx *= 1 + .06 * samba;
      const drop = ease.i(seg(T, LOOK + .1, LOOK + .5));
      Object.assign(o, { mouth: fr ? (T < LOOK + .5 ? 'gaspP' : 'wavyP') : 'laughP', mouthK: fr ? 1.1 : 1, happy: fr ? 0 : 1, brow: fr ? 'worried' : 'up', browK: 1.1, wide: fr ? 1 : 0, look: fr ? [-.15, -1] : [.2, -.3],
        jit: fr ? [1.5 * sin(t * 70), 1.5 * cos(t * 63)] : [0, 0], face: fr ? 0 : 'cam' });
      if (fr) { inside.push(fearTint(ease.o(seg(T, LOOK, LOOK + .6)) * .8)); props.push(shakeLines(1, t)); }
      const sw = (T - N8) * 11; o.shirt = fr ? { x: lerp(.9 * cos(sw), .6, drop), y: lerp(-1.55, .5, drop), a: lerp(sw % TAU, .4, drop), s: .8 } : { x: .9 * cos(sw), y: -1.55 + .25 * sin(sw), a: sw, s: .8 };
      over.push(fr ? kGlove(-1, -1.0, lerp(-1.2, .2, drop), -.6, 'open') : kGlove(-1, -.85, -1.2, -.3, 'fist'), fr ? kGlove(1, lerp(.9, .8, drop), lerp(-1.3, .35, drop), .5, 'fist') : kGlove(1, .3 + .6 * cos(sw), -1.3 + .2 * sin(sw), .2, 'fist'));
    }
    if (o.shirt) { const sh = o.shirt; over.push((c, rr) => shirt10(c, rr, sh.x, sh.y, sh.a, sh.s, sh.sway || 0)); }
    o.under = under; o.over = over; o.inside = inside; o.props = props;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet, lie });
  }

  function stDE(T) {
    const τ = hookτ(T), t = T, [bsx, bsy] = breath(t, 2);
    const o = { id: 'DE', t, flagDraw: deFlag, sock: '#141414', shorts: '#FFFFFF', bootCol: '#E8E8E8', props: [deHair], mid: [deShirt], lid: blink(t, 2.3), squint: .5, brow: 'flat', browK: 1, face: 180 };
    let X, D, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND; const over = [], under = [];
    if (τ < SB[1]) {   // S1: the follow-through of the shot, then a calm sleeve-straightening
      [X, D] = DE_S1; const k = seg(τ, -.9, -.4);
      if (τ < .1) { o.kickLeg = { i: 1 }; under.push(kickLegO('#141414', '#E8E8E8', [.28, .95], [.55, .9], [lerp(.4, .25, k), lerp(1.2, .3, ease.o(k))])); rot = .1; }
      Object.assign(o, { mouth: τ < WHIP ? 'flatP' : 'tightT', look: τ < .4 ? [-.3, .6] : τ < WHIP ? [.2, -.9] : [-.6, .5] });
      over.push(watchHand(-1, -1.0, .35 - .1 * seg(τ, .6, 1.2), .7), hand(1, lerp(1.0, -.55, ease.io(seg(τ, .6, 1.2))), lerp(.4, .3, ease.io(seg(τ, .6, 1.2))), -.4, 'pinch', { sleeve: '#C8102E' }));
    } else if (T < SB[2]) {   // S2: looks at the watch and kicks without looking → 0:6; the next ball rolls to him → a toe-poke → 0:7; shrug
      [X, D] = DE_SPOT;
      const watchUp = ease.io(seg(T, WUP, WUP + .25)) * (1 - ease.io(seg(T, 5.0, 5.25)));
      const k1 = seg(T, K6 - .35, K6 + .2), k2 = seg(T, K7 - .2, K7 + .15);
      if (k1 > 0 && k1 < 1) { o.kickLeg = { i: 1 }; under.push(kickLegO('#141414', '#E8E8E8', [.28, .95], [.5, .85], [lerp(.2, .45, k1), lerp(1.25, .55, ease.o(sin(PI * k1)))])); }
      if (k2 > 0 && k2 < 1) { o.kickLeg = { i: 1 }; under.push(kickLegO('#141414', '#E8E8E8', [.28, .95], [.55, .9], [lerp(.2, .6, k2), lerp(1.2, .75, ease.o(sin(PI * k2)))])); }
      const shrug = ease.o(seg(T, N7 + .05, N7 + .3)) * (1 - ease.i(seg(T, SB[2] - .2, SB[2])));
      sy *= 1 + .05 * shrug;
      Object.assign(o, { mouth: T < K6 - .4 ? 'hmP' : T < N7 ? 'flatP' : 'pressP', squint: watchUp > .5 ? .62 : .5, look: watchUp > .5 ? [-.9, .5] : T < N6 ? [-.6, .6] : T < K7 + .2 ? [-.3, .9] : [-.5, .3] });
      over.push(watchHand(-1, lerp(-1.0, -.6, watchUp), lerp(.35, .2, watchUp), lerp(.7, 1.9, watchUp)), hand(1, 1.0 + .35 * shrug, .35 - .25 * shrug, -.5 - .6 * shrug, shrug > .3 ? 'open' : 'fist', { sleeve: '#C8102E' }));
    } else if (T < SB[3]) {   // S3: a small fist-pump → sees Brazil crying, stops → walks round → hugs and pats → the handkerchief
      const walk = seg(T, STOP3, HUG);
      if (walk < .55) { const u = ease.i(walk / .55); X = lerp(DE_SPOT[0], DE_WAY[0], u); D = lerp(DE_SPOT[1], DE_WAY[1], u); }
      else { const u = ease.o((walk - .55) / .45); X = lerp(DE_WAY[0], DE_HUG[0], u); D = lerp(DE_WAY[1], DE_HUG[1], u); }
      if (walk > 0 && walk < 1) feet = runFeet(t, 8, .25);
      o.face = walk < .3 ? 180 : -57;
      const pump = T < STOP3 ? sin(PI * seg(T, SB[2], STOP3)) : 0, pat = T > HUG && T < HANKY ? abs(sin((T - HUG) * 9)) : 0;
      Object.assign(o, { mouth: T < STOP3 ? 'smileT' : T < HUG ? 'hmP' : 'pressP', mouthK: 1, brow: T < STOP3 ? 'flat' : 'worried', browK: .7, squint: T < STOP3 ? .45 : .3,
        look: T < STOP3 ? [.2, -.6] : [-.9, .6] });
      if (T < STOP3) over.push(hand(1, 1.0, -.55 - .3 * pump, -.3, 'fist', { sleeve: '#C8102E' }), watchHand(-1, -1.0, .35, .7));
      else if (T < HUG) over.push(hand(1, 1.0, .3, -.4, 'fist', { sleeve: '#C8102E' }), watchHand(-1, -1.0, .35 + .1 * sin(t * 8), .7));
      else if (T < HANKY) over.push(hand(1, 1.0, .35, -.4, 'fist', { sleeve: '#C8102E' }));
      else { const give = ease.io(seg(T, HANKY, HANKY + .35)); over.push(watchHand(-1, lerp(-1.4, -1.6, give), lerp(.0, .3, give), 1.3, 'fist'), hand(1, 1.0, .35, -.4, 'fist', { sleeve: '#C8102E' })); o.give = give; }
      sx *= 1 + .04 * pat; sy *= 1 - .03 * pat;
    } else if (T < SB[4]) {   // S4: steps aside; folded arms, a stone face while Brazil celebrates
      const u = seg(T, UP, KICK + .4); X = lerp(DE_HUG[0], DE_S4[0], ease.io(u)); D = lerp(DE_HUG[1], DE_S4[1], ease.io(u)); if (u > 0 && u < 1) feet = runFeet(t, 8, .2);
      o.face = -112;
      Object.assign(o, { mouth: T < N8 ? 'hmP' : 'flatP', squint: T < N8 ? .35 : .55, brow: 'flat', look: T < N8 && T > KICK ? [0, -1] : [-.8, .1] });
      const fold = ease.io(seg(T, N8 + .2, N8 + .6));
      over.push(watchHand(-1, lerp(-1.0, .35, fold), lerp(.35, .5, fold), lerp(.7, 1.6, fold)), hand(1, lerp(1.0, -.35, fold), lerp(.35, .42, fold), lerp(-.5, -1.6, fold), 'fist', { sleeve: '#C8102E' }));
    } else {   // S5: points at the board behind them, silent
      [X, D] = DE_S4; const pt = ease.o(seg(T, POINT, POINT + .3)); o.face = 15;
      Object.assign(o, { mouth: 'tightT', mouthK: 1.2, squint: .5, brow: 'flat', look: [-.4, -1] });
      over.push(pointHand(1, lerp(.35, .85, pt), lerp(.42, -1.25, pt), lerp(-1.6, -2.0, pt), '#C8102E'), watchHand(-1, .35, .5, 1.6));
      sy *= 1 + .03 * pt;
    }
    o.under = under; o.over = over;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  // ---------- the balls in play ----------
  const flight = (T, t0, t1, a, b, hPk) => { const u = seg(T, t0, t1); return { X: lerp(a[0], b[0], u), D: lerp(a[1], b[1], u), H: lerp(a[2], b[2], u) + 4 * hPk * u * (1 - u), u }; };
  const SPOT = [DE_SPOT[0] - .5, DE_SPOT[1] - .9, RBALL];
  function longBall(T) { const u = seg(T, KICK, N8), w = 1 - Math.pow(1 - u, 1.35); return { X: lerp(LOOSE[0], .6, w), D: lerp(LOOSE[1], 105.8, w), H: RBALL + 16 * 4 * w * (1 - w) + 1.2 * w, rot: T * 9, long: true }; }
  function ballsAt(T) {
    const τ = hookτ(T), out = [];
    if (τ < G5 && τ > -.95) out.push({ ...flight(τ, -.9, G5, [2.9, 14.2, RBALL], [3.4, -1.3, 2.4], 1.2), rot: τ * 12 });
    if (T >= SB[1] && T < K6) out.push({ X: SPOT[0], D: SPOT[1], H: RBALL, rot: 0 });
    if (T >= K6 && T < N6) out.push({ ...flight(T, K6, N6, SPOT, [2.0, -1.4, 1.9], 2.6), rot: T * 5 });
    if (T >= ROLL7 && T < K7) { const u = ease.o(seg(T, ROLL7, K7 - .1)); out.push({ X: lerp(9, SPOT[0], u), D: lerp(13, SPOT[1], u), H: RBALL + .3 * abs(sin(u * 9)) * (1 - u), rot: -u * 14 }); }
    if (T >= K7 && T < N7) out.push({ ...flight(T, K7, N7, SPOT, [-2.8, -1.2, .9], .4), rot: T * 20 });
    if (T >= ROLL8 && T < KICK) { const u = ease.o(seg(T, ROLL8, UP - .1)); out.push({ X: lerp(-10, LOOSE[0], u), D: lerp(9, LOOSE[1], u), H: RBALL + .25 * abs(sin(u * 8)) * (1 - u), rot: u * 16 }); }
    if (T >= KICK && T < N8) out.push(longBall(T));
    if (T >= N8 && T < WH0) out.push({ X: .6, D: 106.4, H: RBALL, rot: 0, far: true });
    return out;
  }
  const ballAt = T => ballsAt(T)[0] || null;
  function drawBall(c, T, b) {
    const [x, y, s] = P3(b.X, b.D, b.H), r = b.long ? Math.max(RBALL * s, 40) : b.far ? Math.max(RBALL * s, T < CUT8 ? 30 : 9) : RBALL * s, [gx, gy] = P3(b.X, b.D, 0);
    shadow(c, gx, gy, Math.max(RBALL * s, 4) * 1.3, .4 * cl(1 - b.H / 8), flatAt(b.X, b.D));
    let trail = null;
    if (b.long && T > KICK + .05) { trail = []; for (let i = 6; i >= 0; i--) { const bb = longBall(Math.max(KICK, T - i * .035)), p = P3(bb.X, bb.D, bb.H); if (p[3] > NEAR) trail.push([p[0], p[1]]); } }
    if (b.long) { c.save(); c.globalAlpha = .45; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, r * 1.5, 0, TAU); c.fill(); c.restore(); }
    fball(c, x, y, r, b.rot, 'ball', trail);
  }

  // ---------- camera keys ----------
  // L: [px, pd, ph, ax, ad, ah, F, roll]   O: [ox, od, oh, psi°, el°, dist, F, oy, roll]
  function poseOf(k) {
    if (k.L) { const [px, pd, ph, ax, ad, ah, F, roll = 0] = k.L, dx = ax - px, dd = ad - pd, dh = ah - ph;
      return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
    const [ox, od, oh, psi, el, dist, F, oy = 0, roll = 0] = k.O, p = psi * D2R, l = el * D2R;
    return { e: [ox - dist * sin(p) * cos(l), od - dist * cos(p) * cos(l), oh + dist * sin(l)], psi, th: -el + Math.atan2(oy, F) / D2R, F, roll };
  }
  const C0 = [.1, 7.2, 3.3, 0, 0, 3.95, 760, 0];
  // fix3 (12.12): the 1:7 goal — close kick (face, wind-up) → the camera flies right behind the ball (it stays big) → the net close, board 1:7 above it
  const KP = [-3.6, 9.8, 1.2], KA = [.5, 5.9, 1.3], CHO = [-2.4, -3.4, .7], NETP = [-1.0, 97.0, .8], NETA = [-.2, 106, 3.4], CUT8 = B(26);
  const L3 = (a, b, k) => a.map((v, j) => lerp(v, b[j], k)), TRK = [];
  for (let i = 1; i <= 40; i++) { const t = KICK + (N8 - KICK) * i / 40, b = longBall(t), bp = [b.X, b.D, b.H], k = ease.io(seg(t, KICK, KICK + .2)), ka = ease.o(seg(t, KICK, KICK + .1)), m = ease.io(seg(t, N8 - .4, N8));
    TRK.push({ t, L: [...L3(L3(KP, bp.map((v, j) => v + CHO[j]), k), NETP, m), ...L3(L3(KA, bp, ka), NETA, m), lerp(900, 980, m), 0], e: 'lin' }); }
  const CAMK = [
    { t: 0, L: C0 }, { t: G5, L: C0 },
    { t: G5 + .32, L: [.1, 7.2, 7.5, 0, -20.5, BHC, 900, 0], e: 'o' }, { t: WHIP, L: [.1, 7.2, 7.7, 0, -20.5, BHC, 960, 0] },
    { t: WHIP + .3, L: [8.5, 2.2, 1.0, -2.6, 2.4, .9, 1150, 0], e: 'o' }, { t: SB[1] - .001, L: [7.6, 2.6, .8, -2.6, 2.4, 1.0, 1300, 0] },
    { t: SB[1], O: [-.4, 2.4, 2.0, 196, -22, 4.6, 1050, 260, 0] }, { t: 3.45, O: [-.4, 2.4, 2.0, 199, -19, 4.2, 1050, 240, 0] },
    { t: 4.6, O: [3.2, 9.5, 2.3, 322, -2, 5.2, 1000, 120, 0] }, { t: 5.2, O: [3.2, 9.5, 2.4, 290, -4, 5.6, 950, 80, 0] }, { t: 5.5, O: [3.2, 9.5, 2.5, 235, -4, 5.8, 950, 60, 0], e: 'i' },
    { t: 5.85, L: [1.7, 19.5, 4.4, .1, -2, 3.6, 1000, 0], e: 'o' }, { t: 7.3, L: [1.7, 18.6, 4.5, .1, -2, 3.6, 1000, 0] }, { t: SIT, L: [1.7, 18.4, 4.5, .1, -2, 3.6, 1000, 0] },
    { t: 8.8, O: [-.2, 1.6, 1.6, 202, -3, 6.5, 1050, 60, 0] }, { t: 11.0, O: [-.3, 1.6, 1.6, 166, -3, 5.6, 1050, 60, 0] }, { t: 11.9, L: [-3.7, 9.7, 1.25, .4, 5.4, 1.2, 900, 0] },
    { t: KICK, L: [...KP, ...KA, 900, 0] },
    ...TRK, { t: 14.0, L: [-.9, 97.4, 1.0, -.2, 108, 6.0, 990, 0] }, { t: CUT8 - .001, L: [-.8, 97.6, 1.1, -.1, 110, 7.0, 1000, 0] },
    { t: CUT8, O: [-.4, 5.8, 1.9, 20, -10, 6.0, 950, 0, 3] }, { t: LOOK, O: [.6, 6.0, 2.6, 190, -6, 10, 900, 0, -2] },
    { t: WH0, O: [0, -20.5, 14.1, 180, 0, 13, 1100, 0, 0] }, { t: END, L: C0, e: 'i' }];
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
    for (const [t0, a, d] of [[G5, 18, .32], [N6, 10, .28], [N7, 14, .3], [N8, 10, .3], [UP, 6, .2], [KICK, 7, .2]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    const z = 1 + .05 * pulse(T - G5, .03, .12) + .04 * pulse(T - N8, .03, .12);
    return { pose, sx, sy, z };
  }

  // ---------- effects ----------
  function flash(c, T, ks) { const a = .5 * pulse(T - G5, .02, .1) + .3 * pulse(T - N6, .02, .08) + .35 * pulse(T - N7, .02, .08) + .4 * pulse(T - N8, .02, .1); if (a < .01) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function silence(c, T, ks) {
    const a = seg(T, SB[1], SB[1] + .2) * (1 - seg(T, K6 - .1, K6 + .1)); if (a <= 0) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(40,50,80,${.22 * a})`; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 960, 500, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,10,30,${.45 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function impact(c, T, x, y, t0, R0) {
    const u = seg(T, t0 - .02, t0 + .2); if (u <= 0 || u >= 1) return; const a = Math.min(1, 2.5 * sin(PI * u)), R = R0 * (1 + .6 * u);
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + .3, r0 = R * .6, r1 = R * (1 + .25 * (i % 2)); c.strokeStyle = INK; c.lineWidth = Math.max(5, R * .1); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(2.5, R * .05); c.stroke(); }
    c.restore(); }
  const CONF = Array.from({ length: 260 }, (_, i) => ({ x: BR_KICK[0] + (hash(i * 3.7) - .5) * 18, d: BR_KICK[1] + (hash(i * 5.1) - .5) * 18, h0: 2 + 12 * hash(i * 7.3), v: .9 + .8 * hash(i * 1.3), ph: hash(i * 9.1) * TAU, col: ['#FFD21F', '#18B04F', '#2E6BE6', '#FFFFFF', '#FFD21F'][i % 5] }));
  function confetti(c, T) {
    const u = T - N8 - .1; if (u < 0 || T > WH0) return; const fade = 1 - seg(T, LOOK + .4, LOOK + 1.0); if (fade <= 0) return;
    c.save(); c.globalAlpha = fade;
    for (const p of CONF) { const h = (((p.h0 + 4 * exp(-u * 3) - p.v * u) % 14) + 14) % 14, x = p.x + .5 * sin(T * 2.2 + p.ph), d = p.d + .4 * cos(T * 1.7 + p.ph);
      const [X, Y, Z] = toCam(x, d, h); if (Z < .8) continue; const s = CAM.F / Z, sx = 540 + X * s, sy = 960 - Y * s; if (sx < -20 || sx > 1100 || sy < -20 || sy > 1940) continue;
      const w = cl(.16 * s, 2, 18), hh = w * .55 * abs(cos(T * 7 + p.ph)) + 1, a = T * 5 + p.ph, ca = cos(a), sa = sin(a);
      c.fillStyle = p.col; c.beginPath(); c.moveTo(sx - ca * w + sa * hh, sy - sa * w - ca * hh); c.lineTo(sx + ca * w + sa * hh, sy + sa * w - ca * hh); c.lineTo(sx + ca * w - sa * hh, sy + sa * w + ca * hh); c.lineTo(sx - ca * w - sa * hh, sy - sa * w + ca * hh); c.closePath(); c.fill(); }
    c.restore(); }

  // ---------- the frame ----------
  function world(c, T) {
    sky(c, T); fireworks(c, T); stands(c, T);
    for (const bd of BOARDS) boardDraw(c, T, bd);
    pitch(c, T); hoardings(c);
    const BR = stBR(T), DE = stDE(T), bls = ballsAt(T);
    place(BR, RBR); place(DE, RDE);
    const items = [];
    for (const P of [BR, DE]) if (P.Z > .8) items.push({ z: P.Z, f: () => person(c, P) });
    for (const b of bls) items.push({ z: toCam(b.X, b.D, b.H)[2], f: () => drawBall(c, T, b) });
    const n = T > WH0 ? 4 : pileN(T);
    for (const [x, d] of PILE.slice(0, n)) items.push({ z: toCam(x, d, RBALL)[2], f: () => { const [px, py, s] = P3(x, d, RBALL), [gx, gy] = P3(x, d, 0); shadow(c, gx, gy, RBALL * s * 1.2, .35, flatAt(x, d)); fball(c, px, py, RBALL * s, x * 3, null); } });
    goalItems(c, items, 0, -1, netBulge(T)); goalItems(c, items, 105, 1, farBulge(T));
    { const dive = ease.o(seg(T, N8 - .35, N8 + .1)), K = { id: 'GK', t: T, flagDraw: deFlag, sock: '#141414', shorts: '#FFFFFF', bootCol: '#E8E8E8', props: [deHair], mid: [deShirt], lid: blink(T, 3.1),
        X: lerp(3.6, 5.4, dive), D: 104.6, airM: .9 * sin(PI * dive), rot: .9 * dive, sx: 1, sy: 1, feet: dive > .05 ? airFeet(.6) : STAND, face: 180,
        mouth: T < N8 ? 'pressP' : 'wavyP', brow: 'worried', browK: 1, squint: .2, look: [.4, -.2], over: [kGlove(-1, -1.0, -.6 - .4 * dive, -.5), kGlove(1, 1.1, -.9 - .3 * dive, .4)], under: [] };   // fix3: the far keeper is a real ball now (seen close at the net)
      place(K, 1.25); if (K.Z > .8) items.push({ z: K.Z, f: () => person(c, K) }); }
    for (const [X, D] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) items.push({ z: toCam(X, D, 1)[2], f: () => { const [x0, y0, s] = P3(X, D, 0), [x1, y1] = P3(X, D, 1.6), [x2, y2] = P3(X + .7 * (1 + .2 * sin(T * 8)), D, 1.35), [x3, y3] = P3(X, D, 1.1);
      c.strokeStyle = '#EEE'; c.lineWidth = Math.max(1.5, .06 * s); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.fillStyle = '#FFD21F'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); } });
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    if (T >= HUG && T < HANKY) {   // the hug: Germany's arm goes behind Brazil, his glove pats Brazil's head
      const br = BR.r, pat = abs(sin((T - HUG) * 9)), hx = BR.x + .25 * br, hy = BR.y - .2 * br - BR.air - 1.95 * br + .07 * br * pat;
      GL(c, 0, 0, hx, hy, .36 * DE.r, 2.6 + .15 * pat, 'open', { noArm: true }); }
    if (T >= HANKY - .05 && T < UP + .5) {   // the handkerchief: from Germany's hand to Brazil's nose, then it flies away when he jumps up
      const gr = DE.r, gcx = DE.x, gcy = DE.y - .2 * gr - gr, br = BR.r, bcx = BR.x + (BR.faceX || 0) * br, bcy = BR.y - .2 * br - br;
      if (T < HANKY + .35) { hanky(c, gcx - .55 * gr, gcy + .25 * gr, -.3, .42 * gr, T); }
      else if (T < UP) { const blow = BR.hankyB || 0, hs = .42 * br, e2 = ease.io(cl(blow * 2)); hanky(c, lerp(gcx - .55 * gr, bcx - .5 * hs, e2), lerp(gcy + .25 * gr, bcy + .5 * br, e2), -.1, lerp(.42 * gr, hs, e2), T); }
      else { const u = seg(T, UP, UP + .5); hanky(c, bcx - .3 * br + 2 * br * u, bcy - 2.6 * br * u + 6 * br * u * u, u * 7, .42 * br, T); }
    }
    for (const [t0, p] of [[G5, [3.4, -1.3, 2.4]], [N6, [2.0, -1.4, 1.9]], [N7, [-2.8, -1.2, .9]], [N8, [.6, 106, 1.2]]]) { if (T < t0 - .03 || T > t0 + .22) continue; const [x, y, s, Z] = P3(...p); if (Z > NEAR) impact(c, T, x, y, t0, Math.max(40, 1.4 * s)); }
    confetti(c, T);
    return { BR, DE, bls };
  }
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6)); window.SEV_T = T;
    const cam = camAt(T); setCam(cam.pose);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#7FC4F0'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) TL.cam(cam.z);
    c.save(); c.translate(540 + cam.sx, 960 + cam.sy); c.rotate((cam.pose.roll || 0) * D2R); c.scale(cam.z, cam.z); c.translate(-540, -960);
    world(c, T);
    c.restore();
    silence(c, T, ks); flash(c, T, ks);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 720, 540, 960, 1260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.26)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }

  const SPEECH = [{ who: 'BR', start: -.9, end: .45 }, { who: 'BR', start: FALL, end: FALL + .55 }, { who: 'BR', start: K6 + .5, end: K7 + .1 }, { who: 'BR', start: K7 + .1, end: SIT },
    { who: 'BR', start: SIT, end: HANKY + .05 }, { who: 'BR', start: HONK - .05, end: UP + .6 }, { who: 'BR', start: KICK - .1, end: KICK + .35 }, { who: 'BR', start: N8, end: LOOK },
    { who: 'BR', start: LOOK, end: LOOK + .55 }, { who: 'BR', start: WH0, end: END + 1 }];
  const tlMeta = () => ({ end: END, cuts: [SB[1], B(26)], scenes: [SB[1], SB[2], SB[3], SB[4]], firstEvent: G5, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: WHIP, name: 'goal5_board' }, { start: WHIP, end: SB[1], name: 'br_falls' }, { start: SB[1], end: K6, name: 'tear_orbit_watch' }, { start: K6, end: N6, name: 'lazy_goal6' },
      { start: K7 - .3, end: SIT, name: 'goal7_enough' }, { start: SIT, end: HUG, name: 'de_walks_over' }, { start: HUG, end: HANKY, name: 'hug' }, { start: HANKY, end: UP, name: 'hanky' },
      { start: UP, end: KICK, name: 'br_run' }, { start: KICK, end: N8, name: 'long_shot' }, { start: N8, end: SB[4], name: 'samba_party' }, { start: SB[4], end: LOOK + .5, name: 'de_points' }, { start: LOOK, end: WH0, name: 'board_push' }],
    effects: [{ start: G5, end: G5 + .32, name: 'whip_up_board' }, { start: WHIP, end: WHIP + .3, name: 'whip_down' }, { start: WH0, end: END, name: 'whip_loop' }],
    mustSee: [{ id: 'BR', from: 1.6, to: 3.5 }, { id: 'BR', from: 5.9, to: KICK + .1 }, { id: 'BR', from: 14.9, to: LOOK + .3 },
      { id: 'board', from: G5 + .35, to: WHIP, inFrame: true }, { id: 'board', from: N6 + .1, to: N7, inFrame: true }, { id: 'board', from: N7 + .1, to: SIT + .1, inFrame: true }, { id: 'board', from: N8 + .1, to: CUT8, inFrame: true }, { id: 'board', from: 15.95, to: 16.6, inFrame: true },
      { id: 'tear', from: TEAR + .2, to: 3.6 }, { id: 'watch', from: 4.45, to: 4.95 }, { id: 'DE', from: 4.3, to: 5.0 }, { id: 'shirt10', from: SIT + .6, to: HANKY }, { id: 'hanky', from: HANKY, to: UP }, { id: 'ball', from: KICK + .05, to: N8 }] });
  return { draw, END, B, SB, tlMeta, ballAt, ballsAt, camAt, stBR, stDE, P3 };
})();
