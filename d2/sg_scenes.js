// d2/sg_scenes.js — suarez_ghana_1 «Рука Суареса: Уругвай — Гана, ЧМ-2010», серия «Легендарные футбольные моменты».
// Base: the 3D night stadium of d2/ps_scenes.js (camera keys, projection P3, the bowl, LED board, goals) + the referee / red card of
// d2/zid_scenes.js. New for this clip (owner: the quality of d2/gt_scenes.js): Soccer City at night — two tiers of warm orange-red seats,
// a roof ring, 4 floodlight masts with beams in the haze, abstract LED hoardings (no brands), the board «URU 1:1 GHA 120'»;
// fans = single heads with Ghana / Uruguay flags, vuvuzelas, camera flashes, a wave; full kits (number, crest, shorts, socks, studded
// boots), hands with palms; floodlight shadows (4 soft ones) and a cool rim light; the Jabulani; a crossbar that shakes; a tunnel.
// World metres: x across (right +), d along the pitch from URUGUAY's goal line (net toward −d), h up. Tunnel on the +x side at d 10.4–14.4.
// Music grid: out/suarez_ghana_1/beats.json (B(k) = 0.612 + 0.6191·k; silence 9.38–11.75; DROP = B(18) = 11.756 = the ball hits the bar;
// END = B(28) = 17.947). Mouths (stop-list p.10) are assigned per scene so no two faces in a frame share one (see MOUTH).
window.SGS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = k => 0.612 + 0.6191 * k, DROP = B(18), END = B(28), SIL = 9.38;
  const SB = [0, B(3), B(6), B(10), B(14), B(16), B(21), B(24), END];   // fix2: penalty B10–B14, tunnel peek B14–B16 (1.24 s), run-up + kick + up B16–B21 (p.3/p.4)
  // events
  const KNEE = .22, HEAD = B(2), CHEER = 2.0, HAND = B(3) + .11, FR1 = 3.62, FR2 = 3.95,
    WHISTLE = B(6) + .06, POINT0 = 4.72, CARD = B(8), PULL = 5.95,
    PLACE0 = B(10) + .06, PLACE1 = B(11) + .25, WIPE0 = PLACE1 + .11, WIPE1 = PLACE1 + .93,
    RUN = B(16), KICK = B(16) + .7, BAR = DROP, UP1 = BAR + 1.5,
    DARK0 = RUN, DARK1 = DARK0 + .5,   // owner 16.12 (v2): a SHORT darkening — from the cut to the run-up (.7 s before the kick), .5 s fade-in, off on the bar
    WHIP0 = 14.45, WHIP1 = 14.66, TURN0 = B(24) + .05, TURN1 = B(24) + .85, PALMS = 15.98, VO = B(26) - .80,   // take t1 (Puck): «worth» starts .80 s into the file (Whisper slices) → on beat 26
    WH0 = END - .4, LW0 = END - .62;
  const HA = HAND - .03, RT = .07;   // the near-freeze on the hands: action runs at 7 % from HA to FR1, then ramps back to 100 % by FR2
  const act = T => { if (T < HA) return T; const a1 = HA + (FR1 - HA) * RT; if (T < FR1) return HA + (T - HA) * RT;
    const Dd = FR2 - FR1; if (T < FR2) { const u = T - FR1; return a1 + RT * u + (1 - RT) * u * u / (2 * Dd); } return a1 + RT * Dd + (1 - RT) * Dd / 2 + (T - FR2); };
  const scn = T => T >= WH0 ? 0 : T < SB[1] ? 0 : T < SB[2] ? 1 : T < SB[3] ? 2 : T < SB[4] ? 3 : T < SB[5] ? 4 : T < SB[6] ? 5 : T < SB[7] ? 6 : 7;
  const hookτ = T => T >= WH0 ? T - END : T;
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };
  const breath = (t, s) => [1 + .018 * sin(t * 3.1 + s), 1 - .018 * sin(t * 3.1 + s)];
  const FONT = s => `${s}px Anton, sans-serif`;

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

  // night colours × haze (distance fades into a dusty blue-violet night haze over the Highveld)
  const HZ = [22, 26, 52];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (h, sh, hz) => { const v = rgb(h); return `rgb(${v.map((x, i) => Math.round(lerp(x * sh, HZ[i], hz))).join(',')})`; };
  // Soccer City «calabash» seats: a mosaic of burnt orange, terracotta, red and brown
  const SEATS = ['#C9562C', '#D9702F', '#A8392A', '#B9612F', '#8C3A24', '#CF4A2A', '#B04A26'];
  const PALK = { gR: '#CE1126', gY: '#FCD116', gG: '#006B3F', uB: '#2F6FD0', uW: '#F4F6FA', uS: '#FCD116', shirtW: '#F2F2F2', shirtU: '#7CC6EE', eye: '#FFFFFF', ink: '#141018',
    wall: '#2A2E3C', under: '#3A3F52', fascia: '#E4E2E8', dark: '#1C1E2A', ...Object.fromEntries(SEATS.map((s, i) => ['s' + i, s])) };
  const SHADES = [1.0, .88, .76, .64];
  const PAL = SHADES.map(sh => Array.from({ length: 10 }, (_, q) => { const o = {}; for (const k in PALK) o[k] = mixc(PALK[k], sh, q * .065); return o; }));
  const hzq = Z => Math.min(9, Math.max(0, Math.round(cl((Z - 25) / 230) * 9)));

  // ---------- flags ----------
  function star(c, x, y, R, rot = -PI / 2) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5, rr = i % 2 ? R * .382 : R; c.lineTo(x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); }
  // the Sun of May: 16 rays (straight and wavy alternate), a face when big enough
  function sunMay(c, x, y, R) {
    c.save(); c.translate(x, y); c.fillStyle = '#FCD116'; c.strokeStyle = '#7B4A12'; c.lineWidth = Math.max(.6, R * .05);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, L = i % 2 ? R * .86 : R, w = R * .13;
      c.beginPath(); if (i % 2 && R > 10) { c.moveTo(cos(a - .12) * R * .5, sin(a - .12) * R * .5); c.quadraticCurveTo(cos(a + .14) * R * .7, sin(a + .14) * R * .7, cos(a) * L, sin(a) * L); c.quadraticCurveTo(cos(a - .1) * R * .7, sin(a - .1) * R * .7, cos(a + .12) * R * .5, sin(a + .12) * R * .5); }
      else { c.moveTo(cos(a) * R * .48 - sin(a) * w, sin(a) * R * .48 + cos(a) * w); c.lineTo(cos(a) * L, sin(a) * L); c.lineTo(cos(a) * R * .48 + sin(a) * w, sin(a) * R * .48 - cos(a) * w); }
      c.closePath(); c.fill(); if (R > 8) c.stroke(); }
    c.beginPath(); c.arc(0, 0, R * .5, 0, TAU); c.fill(); if (R > 6) c.stroke();
    if (R > 14) { c.fillStyle = '#7B4A12'; c.beginPath(); c.arc(-R * .17, -R * .08, R * .05, 0, TAU); c.arc(R * .17, -R * .08, R * .05, 0, TAU); c.fill();
      c.lineWidth = R * .04; c.beginPath(); c.moveTo(0, -R * .02); c.lineTo(0, R * .1); c.moveTo(-R * .12, R * .22); c.quadraticCurveTo(0, R * .3, R * .12, R * .22); c.stroke(); }
    c.restore(); }
  // Uruguay 2:3 — nine stripes white/blue, the white canton (5 stripes square) with the Sun of May
  function uyFlag(c, x, y, w, h) { const s = h / 9; for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#0038A8' : '#FFFFFF'; c.fillRect(x, y + i * s, w, s + .6); }
    const cw = s * 5; c.fillStyle = '#FFFFFF'; c.fillRect(x, y, cw, cw); sunMay(c, x + cw / 2, y + cw / 2, cw * .34); }
  // Ghana 2:3 — red / gold / green, the black five-pointed star
  function ghFlag(c, x, y, w, h) { c.fillStyle = '#CE1126'; c.fillRect(x, y, w, h / 3 + .6); c.fillStyle = '#FCD116'; c.fillRect(x, y + h / 3, w, h / 3 + .6); c.fillStyle = '#006B3F'; c.fillRect(x, y + 2 * h / 3, w, h / 3);
    c.fillStyle = '#000000'; star(c, x + w / 2, y + h / 2, h * .17); c.fill(); }
  // on the balls: Uruguay's canton + sun on the left cheek (never between the eyes); Ghana's star a little smaller, between the eyes
  const fxOf = b => (b && !b.noFace ? b.faceX || 0 : 0);
  const uyBall = (c, r, b) => { const sh = fxOf(b) * .9 * r, s = 2 * r / 9;
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#0038A8' : '#FFFFFF'; c.fillRect(-1.3 * r, -r + i * s, 2.6 * r, s + .6); }
    const x0 = -1.35 * r + sh; c.fillStyle = '#FFFFFF'; c.fillRect(-1.3 * r, -r, x0 + 1.15 * r + 1.3 * r, 5 * s); sunMay(c, -.72 * r + sh, -.5 * r, .25 * r); };
  const ghBall = (c, r, b) => { const sh = fxOf(b) * .9 * r; c.fillStyle = '#CE1126'; c.fillRect(-r, -r, 2 * r, .7 * r); c.fillStyle = '#FCD116'; c.fillRect(-r, -.32 * r, 2 * r, .7 * r); c.fillStyle = '#006B3F'; c.fillRect(-r, .36 * r, 2 * r, .66 * r);
    c.fillStyle = '#000000'; star(c, sh, -.02 * r, .15 * r); c.fill(); };
  const ptBall = (c, r, b) => { const sh = fxOf(b) * .9 * r; FUA.FLAG.PT(c, -1.25 * r + sh * .5, -r, 2.5 * r, 2 * r, { ball: true }); };

  // ---------- the Jabulani (white, four coloured triangle motifs, no logo) ----------
  const JAB = ['#E8352E', '#F2A21C', '#22A04B', '#2766D8'];
  function jabulani(c, x, y, r, rot, id = 'ball', trail = null, glow = 0) {
    if (id) ob(c, id, x, y, r);
    if (trail && trail.length > 1) { c.save(); c.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) { const a = i / trail.length; c.strokeStyle = `rgba(255,250,235,${.55 * a})`; c.lineWidth = r * 1.7 * a; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke(); }
      c.restore(); }
    if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, r * .5, x, y, r * 3); g.addColorStop(0, `rgba(255,250,220,${.45 * glow})`); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.fillRect(x - 3 * r, y - 3 * r, 6 * r, 6 * r); c.restore(); }
    c.save(); c.translate(x, y);
    c.fillStyle = '#FBFBF6'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip(); c.rotate(rot);
    c.strokeStyle = 'rgba(40,44,60,.55)'; c.lineWidth = Math.max(1, .045 * r);   // the 8 thermo-bonded panels: curved seams
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; c.beginPath(); c.arc(cos(a) * 1.25 * r, sin(a) * 1.25 * r, .95 * r, a + PI - .7, a + PI + .7); c.stroke(); }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, cx = cos(a) * .5 * r, cy = sin(a) * .5 * r;   // a triangle motif = 3 small triangles
      c.save(); c.translate(cx, cy); c.rotate(a + PI / 2);
      for (let k = 0; k < 3; k++) { c.fillStyle = k === 1 ? '#1E2230' : JAB[(i + k) % 4]; c.beginPath(); const o = (k - 1) * .2 * r; c.moveTo(o - .12 * r, .1 * r); c.lineTo(o + .12 * r, .1 * r); c.lineTo(o, -.14 * r); c.closePath(); c.fill(); }
      c.restore(); }
    c.restore();
    const g = c.createRadialGradient(-.35 * r, -.4 * r, .1 * r, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,50,.42)');
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .08 * r); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.restore();
  }
  function shadow(c, x, y, rx, a = .4, fl = .3) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,10,20,${a})`); g.addColorStop(1, 'rgba(0,10,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- sky: deep night blue, a few stars, the glow of the floodlights in the haze ----------
  const STARS = Array.from({ length: 110 }, (_, i) => [hash(i * 3.1) * 360, 18 + 66 * hash(i * 7.7), .5 + hash(i * 5.3)]);
  function sky(c, T) {
    const hy = 960 + CAM.F * Math.tan(CAM.th), g = c.createLinearGradient(0, hy - 2.4 * CAM.F, 0, hy);
    g.addColorStop(0, '#03040E'); g.addColorStop(.5, '#0A1236'); g.addColorStop(.82, '#1B2A5E'); g.addColorStop(1, '#3B4A7E');
    c.fillStyle = g; c.fillRect(-700, -900, 2480, 3720);
    for (const [az0, el, m] of STARS) { const az = az0 * D2R, e = el * D2R, Dd = 3000, [x, y, , z] = P3(CAM.e[0] + sin(az) * cos(e) * Dd, CAM.e[1] + cos(az) * cos(e) * Dd, CAM.e[2] + sin(e) * Dd);
      if (z <= 0 || x < -10 || x > 1090 || y < -10 || y > 1930) continue; const tw = .55 + .45 * sin(T * 3 + az0); c.fillStyle = `rgba(220,230,255,${.6 * tw})`; c.fillRect(x - m, y - m, 2 * m, 2 * m); }
  }

  // ---------- the bowl: two tiers of orange-red seats, a fascia ring between them, the roof ring ----------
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
  const ROWS = 25, rowO = k => .5 + .9 * k, rowH = k => .7 + .45 * rowO(k) + (k >= 12 ? 1.6 : 0), TOPO = 23, TOPH = .7 + .45 * 23 + 1.6;
  const TIER = 11.0;   // the fascia between the tiers (o), from h 5.0 to 7.0
  // the Uruguay section: the corner right of Uruguay's goal (+x, low d); everywhere else Ghana (the home continent's crowd)
  const UYSEG = p => p.x > 14 && p.d < 34;
  const TUND = [10.4, 14.4], inTun = p => p.x > 30 && p.d > TUND[0] - 3 && p.d < TUND[1] + 3;
  const FX = [], FD = [], FH = [], FT = [], FP = [], FF = [], FS = [], FV = [], SEGS = [];
  for (let i = 0; i < NSEG; i++) { const p = BASE[i], uy = UYSEG(p), lo = [], up = [];
    for (let k = ROWS - 1; k >= 0; k--) { const o = rowO(k), h = rowH(k), A = at(i, o, h), Bp = at(i + 1, o, h), n = Math.max(1, Math.round(Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) / 1.05));
      if (k < 2 && inTun(p)) continue;
      for (let j = 0; j < n; j++) { const id = FX.length, u = (j + .5 + (hash(i * 131 + k * 17 + j) - .5) * .25) / n;
        FX.push(lerp(A[0], Bp[0], u)); FD.push(lerp(A[1], Bp[1], u)); FH.push(h); FT.push((uy ? hash(id * 3.1) < .82 : hash(id * 3.1) < .06) ? 1 : 0); FP.push(hash(id * 13.7) * TAU);
        FF.push(hash(id * 5.3) < (k >= 12 ? .13 : .07) ? 1 : 0); FV.push(hash(id * 9.9) < .14 ? 1 + Math.floor(hash(id * 2.3) * 4) : 0);
        FS.push(Math.min(3, (o > 12 ? 1 : 0) + (hash(i * 7.7) < .3 ? 1 : 0))); (k >= 12 ? up : lo).push(id); } }
    SEGS.push({ i, up, lo, z: 0, th: Math.atan2(p.x, p.d - DC), seat: Math.floor(hash(i * 3.3) * SEATS.length) }); }

  function fanPhase(T) {
    const s = scn(T);
    if (s === 0) return 'tense'; if (s === 1) return 'ah'; if (s === 2) return 'roar';
    if (s === 3 || s === 4) return T < SIL ? 'pen' : 'hush'; if (s === 5 && T < BAR) return 'hush'; return 'bar';
  }
  const VUV = ['#F6D21E', '#1E9E4A', '#E23A2E', '#2F6FD0'];
  function fan(c, T, id, ph, vis, wave) {
    const uy = FT[id], fp = FP[id];
    let bob = 0, arms = 0, dim = 0, mouthO = 0, vuv = 0;
    if (ph === 'tense' || ph === 'pen') { bob = .25 * Math.max(0, sin(T * 9.9 + fp)); arms = fp < 1.2 ? 3 : 0; vuv = FV[id]; if (wave > .45) { arms = 3; bob = .8 * wave; } }
    else if (ph === 'ah') { bob = .5; arms = uy ? 1 : 3; mouthO = 1; }
    else if (ph === 'roar') { if (uy) { arms = 1; dim = .25; } else { bob = .3 + .5 * Math.max(0, sin(T * 13 + fp)); arms = fp < 4 ? 3 : 0; mouthO = 1; vuv = FV[id]; } }
    else if (ph === 'hush') { bob = .02 * sin(T * 30 + fp); dim = .34; arms = fp < 2.2 ? 2 : 0; }
    else { if (uy) { bob = .4 + 1.0 * Math.max(0, sin(T * 15 + fp)); arms = 3; mouthO = 1; } else { arms = 1; dim = .3; } }
    const [X, Y, Z] = toCam(FX[id], FD[id], FH[id] + .38); if (Z < .8) return;
    const s = CAM.F / Z, r = .36 * s, x = 540 + X * s, y = 960 - Y * s - bob * r;
    if (x < -60 || x > 1140 || y < -80 || y > 2000) return;
    const P = PAL[FS[id]][hzq(Z)];
    if (r < 5) {   // far fans: a dark gap, a shirt, a flag-coloured head; arms and small flags still read at stadium distance
      const rr = Math.max(r, 1.25), shirt = uy ? P.shirtU : (fp < 2 ? P.gY : fp < 4 ? P.shirtW : P.gR);
      c.fillStyle = 'rgba(16,8,10,.55)'; c.fillRect(x - rr * 1.3, y - rr * 1.2, rr * 2.6, rr * 3.1);
      c.fillStyle = shirt; c.fillRect(x - rr * 1.1, y + rr * .45, rr * 2.2, rr * 1.4);
      if (uy) { c.fillStyle = P.uW; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); c.fillStyle = P.uB; c.fillRect(x - rr, y - .2 * rr, 2 * rr, .55 * rr); }
      else { c.fillStyle = P.gR; c.fillRect(x - rr, y - rr, 2 * rr, .7 * rr); c.fillStyle = P.gY; c.fillRect(x - rr, y - .3 * rr, 2 * rr, .65 * rr); c.fillStyle = P.gG; c.fillRect(x - rr, y + .35 * rr, 2 * rr, .65 * rr); }
      if (arms === 3 && rr > 1.6) { c.fillStyle = uy ? '#9AD4F2' : '#F4F4F0'; const lift = rr * (1.3 + .3 * sin(T * 14 + fp)); c.fillRect(x - rr * 1.45, y - lift, rr * .45, lift + rr * .6); c.fillRect(x + rr, y - lift, rr * .45, lift + rr * .6); }
      if (FF[id] && ph !== 'hush' && rr > 1.4) { const w = sin(T * 7 + fp) * .3, fx = x + rr * .4, fy = y - rr * 3.4, fw = rr * 2.8, fh = rr * 1.9;
        c.fillStyle = '#D8D2C2'; c.fillRect(x + rr * .3, fy, Math.max(1, rr * .22), rr * 3.6);
        c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (uy ? uyFlag : ghFlag)(c, 0, 0, fw, fh); c.restore(); }
      if (vis.length < 900) vis.push(x, y, rr); return; }
    c.fillStyle = uy ? P.shirtU : (fp < 2 ? P.gY : fp < 4 ? P.shirtW : P.gR); c.beginPath(); c.ellipse(x, y + r * .95, r * 1.05, r * .72, 0, PI, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (uy) uyFlag(c, x - 1.3 * r, y - r, 2.6 * r, 2 * r); else ghFlag(c, x - 1.3 * r, y - r, 2.6 * r, 2 * r);
    c.fillStyle = `rgba(${HZ.join(',')},${hzq(Z) * .065})`; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (dim > 0) { c.fillStyle = `rgba(8,10,30,${dim})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = P.eye; c.beginPath(); c.arc(x - .32 * r, y + .02 * r, .2 * r, 0, TAU); c.arc(x + .32 * r, y + .02 * r, .2 * r, 0, TAU); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.arc(x - .32 * r, y + .04 * r, .08 * r, 0, TAU); c.arc(x + .32 * r, y + .04 * r, .08 * r, 0, TAU); c.fill();
    if (vuv && r > 6) {   // the vuvuzela: a long plastic horn from the mouth, up and out
      const sd = fp < PI ? 1 : -1, a = -PI / 2 + sd * (.55 + .1 * sin(T * 2 + fp)), L = r * 3.2, x0 = x + sd * .05 * r, y0 = y + .42 * r, x1 = x0 + cos(a) * L, y1 = y0 + sin(a) * L, nx = -sin(a), ny = cos(a);
      c.fillStyle = VUV[vuv - 1]; c.strokeStyle = P.ink; c.lineWidth = Math.max(.8, .05 * r); c.beginPath();
      c.moveTo(x0 + nx * .08 * r, y0 + ny * .08 * r); c.lineTo(x1 + nx * .36 * r, y1 + ny * .36 * r); c.lineTo(x1 - nx * .36 * r, y1 - ny * .36 * r); c.lineTo(x0 - nx * .08 * r, y0 - ny * .08 * r); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x1, y1, .36 * r, .12 * r, a + PI / 2, 0, TAU); c.fill(); }
    else if (mouthO) { c.fillStyle = '#3A0A14'; c.beginPath(); c.ellipse(x, y + .45 * r, .14 * r, .2 * r, 0, 0, TAU); c.fill(); }
    if (arms) { c.strokeStyle = uy ? '#7CC6EE' : '#F2F2F2'; c.lineWidth = r * .34; c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * r * .8, y + r * .5);
        if (arms === 1) c.quadraticCurveTo(x + sg * r * 1.5, y - r * .3, x + sg * r * .55, y - r * .95);   // hands on the head
        else if (arms === 2) c.lineTo(x + sg * r * .25, y + r * .02);                                       // hands at the mouth
        else c.lineTo(x + sg * r * 1.1, y - r * (1.4 + .35 * sin(T * 14 + fp)));                           // arms up
        c.stroke(); } }
    if (FF[id] && ph !== 'hush' && !(ph === 'bar' && !uy) && !(ph === 'roar' && uy)) { const w = sin(T * 7 + fp) * .5, fx = x + r * .6, fy = y - r * 2.7, fw = r * 2.6, fh = r * 1.75;
      c.strokeStyle = '#D8D2C2'; c.lineWidth = Math.max(1.2, .12 * r); c.beginPath(); c.moveTo(x + r * .5, y + r * .2); c.lineTo(fx, fy); c.stroke();
      c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (uy ? uyFlag : ghFlag)(c, 0, 0, fw, fh); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.strokeRect(0, 0, fw, fh); c.restore(); }
    if (vis.length < 900) vis.push(x, y, r);
  }
  const LAMPS = []; for (let i = 0; i < NSEG; i += 5) LAMPS.push(i);
  function stands(c, T, ta) {
    for (const sg of SEGS) { const a = at(sg.i, 11, 5.5), b = at(sg.i + 1, 11, 5.5); sg.z = toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5.5)[2]; }
    const order = SEGS.slice().sort((p, q) => q.z - p.z), ph = fanPhase(T), vis = [], wv = ta * 1.3;
    for (const sg of order) { if (sg.z < -40) continue; const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[2][hq], P0 = PAL[0][hq];
      fillPoly(c, [at(i, TOPO, TOPH - .3), at(i + 1, TOPO, TOPH - .3), at(i + 1, TOPO, 21.2), at(i, TOPO, 21.2)], P.wall);
      if (fillPoly(c, [at(i, 8, 20.6), at(i + 1, 8, 20.6), at(i + 1, TOPO + .5, 21.3), at(i, TOPO + .5, 21.3)], P.under)) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); }
      if (fillPoly(c, [at(i, 8, 20.4), at(i + 1, 8, 20.4), at(i + 1, 8, 23.3), at(i, 8, 23.3)], P0.fascia)) { c.strokeStyle = 'rgba(40,44,60,.4)'; c.lineWidth = 1; c.stroke(); } }
    for (const sg of order) { const i = sg.i, hq = hzq(Math.max(0, sg.z)), P = PAL[1][hq], P0 = PAL[0][hq], seat = P['s' + sg.seat], seat2 = P['s' + ((sg.seat + 3) % SEATS.length)];
      const q = fillPoly(c, [at(i, TIER + .7, rowH(12) - .7), at(i + 1, TIER + .7, rowH(12) - .7), at(i + 1, TOPO, TOPH), at(i, TOPO, TOPH)], seat2);
      const q2 = fillPoly(c, [at(i, 0, .45), at(i + 1, 0, .45), at(i + 1, TIER, rowH(11) + .4), at(i, TIER, rowH(11) + .4)], seat);
      if (!q && !q2) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of (q || []).concat(q2 || [])) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < -300 || x0 > 1380 || y1 < -400 || y0 > 2320) continue;
      { const [, , s] = P3(...at(i, 6, 3)); if (s > 4) { c.strokeStyle = 'rgba(40,10,8,.35)'; c.lineWidth = Math.max(1, s * .06); c.beginPath();   // row steps
          for (let k = 0; k < ROWS; k += 2) { if (k === 12) continue; const o = rowO(k) - .45, h = rowH(k) - .25; line3(c, [at(i, o, h), at(i + 1, o, h)]); } c.stroke(); } }
      const w = exp(-Math.pow(((sg.th - wv) % TAU + TAU + PI) % TAU - PI, 2) * 9);
      for (const id of sg.up) fan(c, T, id, ph, vis, w);
      // the fascia between the tiers: dark, a thin LED ribbon running along it
      if (fillPoly(c, [at(i, TIER, rowH(11) + .3), at(i + 1, TIER, rowH(11) + .3), at(i + 1, TIER, rowH(12) - .6), at(i, TIER, rowH(12) - .6)], P0.dark)) {
        const k = (Math.floor(T * 2 + i * .15) % 3), col = ['rgba(255,190,60,.9)', 'rgba(80,200,255,.85)', 'rgba(255,80,60,.85)'][k];
        fillPoly(c, [at(i, TIER - .02, rowH(11) + 1.0), at(i + 1, TIER - .02, rowH(11) + 1.0), at(i + 1, TIER - .02, rowH(11) + 1.3), at(i, TIER - .02, rowH(11) + 1.3)], col); }
      for (const id of sg.lo) fan(c, T, id, ph, vis, w); }
    // camera flashes in the crowd (a storm on the red card and on the bar)
    const nF = ph === 'roar' || ph === 'bar' ? 26 : ph === 'hush' ? 2 : ph === 'ah' ? 14 : 7;
    for (let k = 0; k < nF && vis.length; k++) { const slot = Math.floor(T * 7 + k * .37), hsh = hash(slot * 31 + k * 7); if (hsh > .5) continue; const j = Math.floor(hash(slot * 13 + k) * vis.length / 3) * 3, fx = vis[j], fy = vis[j + 1], R = Math.max(10, vis[j + 2] * 2.2) * (1 - ((T * 7 + k * .37) % 1));
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, R); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(fx - R, fy - R, 2 * R, 2 * R); }
  }
  function lamps(c) {   // a row of floodlights under the roof ring
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const i of LAMPS) { const [x0, d0] = at(i, 7.6, 0), [x1, d1] = at(i + 1, 7.6, 0);
      const [cx, cy, s, Z] = P3((x0 + x1) / 2, (d0 + d1) / 2, 20.3); if (Z < 2) continue;
      if (cx < -300 || cx > 1380 || cy < -300 || cy > 2220) continue;
      c.beginPath(); if (addPoly(c, [[x0, d0, 19.9], [x1, d1, 19.9], [x1, d1, 20.6], [x0, d0, 20.6]])) { c.fillStyle = 'rgba(235,245,255,.9)'; c.fill(); }
      const R = Math.min(300, Math.max(24, 5 * s)), g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(230,240,255,.4)'); g.addColorStop(.3, 'rgba(170,200,255,.1)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
    c.restore();
  }
  // ---------- 4 floodlight masts outside the bowl: a lattice pole, a lamp head, glare; beams into the haze ----------
  const MASTS = [[-58, -30], [58, -30], [-58, 135], [58, 135]], MH = 62;
  const mastHead = m => { const dx = -m[0], dd = DC - m[1], L = Math.hypot(dx, dd); return { ux: dx / L, ud: dd / L, nx: -dd / L, nd: dx / L }; };
  function masts(c) {
    for (const m of MASTS) { const [X, D] = m, { nx, nd, ux, ud } = mastHead(m);
      const [, , , Z] = P3(X, D, MH / 2); if (Z < 3) continue;
      fillPoly(c, [[X - nx * .8, D - nd * .8, 0], [X + nx * .8, D + nd * .8, 0], [X + nx * .45, D + nd * .45, MH - 3], [X - nx * .45, D - nd * .45, MH - 3]], '#2A3044');
      c.strokeStyle = 'rgba(90,100,130,.7)'; c.lineWidth = 1; c.beginPath(); for (let h = 4; h < MH - 4; h += 3) line3(c, [[X - nx * .7, D - nd * .7, h], [X + nx * .7, D + nd * .7, h + 3]]); c.stroke();
      const hd = [[X - nx * 5, D - nd * 5, MH - 4], [X + nx * 5, D + nd * 5, MH - 4], [X + nx * 5 + ux * .8, D + nd * 5 + ud * .8, MH + 3], [X - nx * 5 + ux * .8, D - nd * 5 + ud * .8, MH + 3]];
      if (fillPoly(c, hd, '#1E2232')) { c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const u = -4.2 + i * 1.68, h = MH - 3.2 + j * 1.75, [x, y, s, z] = P3(X + nx * u + ux * (.9 + .1 * j), D + nd * u + ud * (.9 + .1 * j), h); if (z < 1) continue;
        const R = Math.max(2, s * .7); c.fillStyle = 'rgba(245,250,255,.95)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
      const [cx, cy, s] = P3(X + ux, D + ud, MH), R = Math.min(700, Math.max(60, 22 * s)), g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(235,242,255,.55)'); g.addColorStop(.2, 'rgba(190,210,255,.16)'); g.addColorStop(1, 'rgba(150,180,255,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      c.restore(); }
  }
  function beams(c, dimK) {   // light beams through the haze: from each mast head to its half of the pitch
    if (dimK > .95) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const m of MASTS) { const [X, D] = m, { ux, ud } = mastHead(m), [hx, hy, , hz] = P3(X + ux, D + ud, MH), tg = [X * .25, DC + (D - DC) * .35, 0], [tx, ty, ts, tz] = P3(...tg);
      if (hz < 1 || tz < 1) continue;
      const w0 = 20, w1 = Math.max(120, 26 * ts), L = Math.hypot(tx - hx, ty - hy) || 1, nx = -(ty - hy) / L, ny = (tx - hx) / L, g = c.createLinearGradient(hx, hy, tx, ty);
      g.addColorStop(0, `rgba(200,215,255,${.12 * (1 - dimK)})`); g.addColorStop(1, 'rgba(200,215,255,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(hx + nx * w0, hy + ny * w0); c.lineTo(tx + nx * w1, ty + ny * w1); c.lineTo(tx - nx * w1, ty - ny * w1); c.lineTo(hx - nx * w0, hy - ny * w0); c.closePath(); c.fill(); }
    c.restore();
  }

  // ---------- the board above the stand behind Uruguay's goal: «URU 1 : 1 GHA · 120'» (no brands) ----------
  function ledText(c, txt, x, y, size, col, glow, align = 'center') {
    c.font = FONT(size); c.textAlign = align; c.textBaseline = 'middle';
    c.save(); c.shadowColor = col; c.shadowBlur = glow; c.fillStyle = col; c.fillText(txt, x, y); c.restore();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillText(txt, x, y - size * .02);
  }
  function boardFace(c) {
    const w = 640, h = 250, cx = w / 2;
    c.fillStyle = '#1A1D26'; c.beginPath(); c.roundRect(-18, -18, w + 36, h + 36, 14); c.fill(); c.strokeStyle = '#06070A'; c.lineWidth = 6; c.stroke();
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05070D'); g.addColorStop(1, '#0B0F18'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const ty = 62;
    uyFlag(c, 30, ty - 26, 72, 48); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(30, ty - 26, 72, 48);
    ghFlag(c, w - 102, ty - 26, 72, 48); c.strokeRect(w - 102, ty - 26, 72, 48);
    ledText(c, 'URU', 116, ty + 2, 58, '#FFE45C', 14, 'left'); ledText(c, 'GHA', w - 116, ty + 2, 58, '#FFE45C', 14, 'right');
    const sy = 170, SZ = 170;
    ledText(c, '1', cx - 118, sy, SZ, '#FFFFFF', 18); ledText(c, '1', cx + 118, sy, SZ, '#FFFFFF', 18);
    c.fillStyle = 'rgba(255,255,255,.9)'; for (const dy of [-26, 26]) { c.beginPath(); c.arc(cx, sy + dy, 13, 0, TAU); c.fill(); }
    c.fillStyle = '#1B2A1E'; c.beginPath(); c.roundRect(cx - 70, ty - 32, 140, 64, 10); c.fill();
    ledText(c, "120'", cx, ty + 2, 54, '#5CFF7A', 12);
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = 'rgba(0,0,0,.26)'; for (let yy = 0; yy < h; yy += 6) c.fillRect(0, yy, w, 2); for (let xx = 0; xx < w; xx += 6) c.fillRect(xx, 0, 2, h);
    c.restore();
  }
  const TEX = document.createElement('canvas'); TEX.width = 1360; TEX.height = 580; const TXC = TEX.getContext('2d'); let texOK = false;
  function boardTex() { if (texOK) return; texOK = true; TXC.setTransform(2, 0, 0, 2, 40, 40); boardFace(TXC); }
  const BOARDS = [{ d: -21.5, s: 1, x: 0, w: 26, hc: 27 }, { d: 126.5, s: -1, x: 0, w: 26, hc: 27 }];
  const bW = (bd, u, v) => { const k = bd.w / 640; return [bd.x - bd.s * (u - 320) * k, bd.d, bd.hc + (125 - v) * k]; };
  function boardDraw(c, bd) {
    if ((CAM.e[1] - bd.d) * bd.s < .5) return;
    { const k = bd.w / 30, mw = .5 * k, top = bd.hc - 5.5 * k, dd = bd.d - .25 * bd.s;
      for (const px of [-8 * k, 8 * k]) { const X = bd.x + px; fillPoly(c, [[X - mw, dd, 5.0], [X + mw, dd, 5.0], [X + mw, dd, top], [X - mw, dd, top]], '#2A2E38'); } }
    boardTex();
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
      const X0 = Math.max(0, sx0 - 3), Y0 = Math.max(0, sy0 - 3), W = Math.min(sw + 6, 1360 - X0), H = Math.min(sh + 6, 580 - Y0);
      c.drawImage(TEX, X0, Y0, W, H, X0, Y0, W, H);
      c.restore(); }
    const [gx, gy, gs, gz] = P3(bd.x, bd.d, bd.hc); if (gz > 1) { c.save(); c.globalCompositeOperation = 'lighter'; const R = 20 * gs * bd.w / 30, g = c.createRadialGradient(gx, gy, 0, gx, gy, R); g.addColorStop(0, 'rgba(120,140,255,.12)'); g.addColorStop(1, 'rgba(120,140,255,0)'); c.fillStyle = g; c.fillRect(gx - R, gy - R, 2 * R, 2 * R); c.restore(); }
    const L4 = [[0, 0], [640, 0], [640, 250], [0, 250]].map(([u, v]) => toCam(...bW(bd, u, v)));
    if (L4.every(p => p[2] > NEAR)) { const S = L4.map(scr); bx(c, 'board', Math.min(...S.map(p => p[0])), Math.min(...S.map(p => p[1])), Math.max(...S.map(p => p[0])), Math.max(...S.map(p => p[1]))); }
  }

  // ---------- the pitch: mowing stripes (light / dark), chalk lines, the spot; floodlight pools ----------
  const POOLS = [[-20, 10], [18, 26], [-12, 48], [20, 66], [-18, 90], [6, 14], [-4, 30], [2, 4]];
  function pitch(c) {
    fillPoly(c, BASE.map(p => [p.x, p.d, 0]), '#0C6E36');
    fillPoly(c, [[-34, 0, 0], [34, 0, 0], [34, 105, 0], [-34, 105, 0]], '#14873F');
    for (let k = 0; k < 20; k += 2) fillPoly(c, [[-34, k * 5.25, 0], [34, k * 5.25, 0], [34, (k + 1) * 5.25, 0], [-34, (k + 1) * 5.25, 0]], '#1FA34F');
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [px, pd] of POOLS) { const [x, y, s, Z] = P3(px, pd, 0); if (Z < 2) continue; const R = 12 * s, fl = flatAt(px, pd); if (x < -R || x > 1080 + R || y < -R * fl || y > 1920 + R * fl) continue;
      c.save(); c.translate(x, y); c.scale(1, fl); const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(200,255,210,.15)'); g.addColorStop(.6, 'rgba(200,255,210,.05)'); g.addColorStop(1, 'rgba(200,255,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); }
    c.restore();
    c.beginPath(); const W2 = 34, w = .14;
    const LQ = (x0, d0, x1, d1) => { const L = Math.hypot(x1 - x0, d1 - d0) || 1, nx = -(d1 - d0) / L * w / 2, nd = (x1 - x0) / L * w / 2; addPoly(c, [[x0 + nx, d0 + nd, .02], [x1 + nx, d1 + nd, .02], [x1 - nx, d1 - nd, .02], [x0 - nx, d0 - nd, .02]]); };
    const PL = pts => { for (let i = 1; i < pts.length; i++) LQ(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); };
    const arc = (cx, cd, R, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + R * cos(a), cd + R * sin(a)]); } PL(p); };
    PL([[-W2, 0], [W2, 0]]); PL([[-W2, 105], [W2, 105]]); PL([[-W2, 0], [-W2, 105]]); PL([[W2, 0], [W2, 105]]); PL([[-W2, 52.5], [W2, 52.5]]);
    PL([[-20.16, 0], [-20.16, 16.5], [20.16, 16.5], [20.16, 0]]); PL([[-9.16, 0], [-9.16, 5.5], [9.16, 5.5], [9.16, 0]]);
    PL([[-20.16, 105], [-20.16, 88.5], [20.16, 88.5], [20.16, 105]]); PL([[-9.16, 105], [-9.16, 99.5], [9.16, 99.5], [9.16, 105]]);
    arc(0, 52.5, 9.15, 0, TAU, 48); arc(0, 11, 9.15, .6446, PI - .6446, 16); arc(0, 94, 9.15, PI + .6446, TAU - .6446, 16);
    for (const D of [11, 52.5, 94]) { const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push([.24 * cos(a), D + .24 * sin(a), .02]); } addPoly(c, p); }
    c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
  }
  // LED hoardings: abstract colour bars with a moving light sweep (no text, no brands); none in front of the tunnel
  const HOARD = [['#E8352E', '#F2A21C', '#14161E'], ['#2766D8', '#22A04B', '#14161E'], ['#F2A21C', '#E8352E', '#2B1E4E'], ['#22A04B', '#FCD116', '#14161E']];
  function hoardings(c, T) {
    const list = [];
    for (let i = 0; i < NSEG; i++) { const p = BASE[i]; if (inTun(p)) continue; const a = at(i, -3.5, .5), b = at(i + 1, -3.5, .5); list.push([toCam((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)[2], i]); }
    list.sort((p, q) => q[0] - p[0]);
    for (const [z, i] of list) { if (z < -8) continue; const set = HOARD[Math.floor(T * .7 + i * .05) % 4];
      if (!fillPoly(c, [at(i, -3.5, 0), at(i + 1, -3.5, 0), at(i + 1, -3.5, 1.0), at(i, -3.5, 1.0)], set[2])) continue;
      c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.2; c.stroke();
      fillPoly(c, [at(i, -3.52, .15), at(i + 1, -3.52, .15), at(i + 1, -3.52, .48), at(i, -3.52, .48)], set[0]);
      fillPoly(c, [at(i, -3.52, .55), at(i + 1, -3.52, .55), at(i + 1, -3.52, .85), at(i, -3.52, .85)], set[1]);
      const sw = ((T * 1.6 + i * .07) % 1); if (sw < .25) { c.save(); c.globalCompositeOperation = 'lighter'; fillPoly(c, [at(i, -3.53, 0), at(i + 1, -3.53, 0), at(i + 1, -3.53, 1), at(i, -3.53, 1)], `rgba(255,255,255,${.25 * sin(PI * sw / .25)})`); c.restore(); } }
  }
  // ---------- the tunnel on the +x side (walls jut out of the stand to the touchline) ----------
  const TUN = { x0: 37.4, x1: 43.5, d0: TUND[0], d1: TUND[1], h: 3.1 };
  const mixC = (a, b, u) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`;
  function tunnelInside(c) {   // concrete walls fading into the dark, ceiling lamps, a walkway with steps going down, handrails, a lit doorway deep in
    const { x0, x1, d0, d1, h } = TUN, dm = (d0 + d1) / 2, N = 7, XD = x1 - .01;
    fillPoly(c, [[x1, d0, -1], [x1, d1, -1], [x1, d1, h], [x1, d0, h]], '#0B0C13');
    { const pts = [[XD, d0 + 1.05, -.9], [XD, d1 - 1.05, -.9], [XD, d1 - 1.05, 2.3], [XD, d0 + 1.05, 2.3]]; c.beginPath(); const q = addPoly(c, pts);
      if (q) { const ys = q.map(p => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, '#FFE9BE'); g.addColorStop(1, '#F0A85A'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2A2420'; c.lineWidth = 3; c.stroke(); } }
    for (let k = 0; k < N; k++) { const xa = lerp(x0, x1, k / N), xb = lerp(x0, x1, (k + 1) / N), u = (k + .5) / N, dk = .12 * (u > .45 ? (u - .45) / .55 : 0) * 8;   // the floor steps down in the back half
      const wall = mixC([96, 102, 120], [22, 24, 34], Math.min(1, u * 1.25)), warm = mixC([22, 24, 34], [92, 70, 52], Math.max(0, (u - .7) / .3));
      for (const dd of [d0, d1]) { fillPoly(c, [[xa, dd, -dk], [xb, dd, -dk], [xb, dd, h], [xa, dd, h]], u > .7 ? warm : wall); }
      fillPoly(c, [[xa, d0, h], [xb, d0, h], [xb, d1, h], [xa, d1, h]], mixC([60, 64, 78], [14, 15, 22], Math.min(1, u * 1.2)));
      fillPoly(c, [[xa, d0, -dk], [xb, d0, -dk], [xb, d1, -dk], [xa, d1, -dk]], mixC([70, 66, 72], [30, 26, 30], u));
      fillPoly(c, [[xa, d0 + .7, -dk + .005], [xb, d0 + .7, -dk + .005], [xb, d1 - .7, -dk + .005], [xa, d1 - .7, -dk + .005]], mixC([120, 46, 40], [60, 24, 22], u));   // the rubber walkway
      if (u > .45) { c.strokeStyle = 'rgba(240,200,80,.85)'; const [, , s] = P3(xa, dm, -dk); c.lineWidth = Math.max(1.5, s * .05); c.beginPath(); line3(c, [[xa, d0, -dk + .01], [xa, d1, -dk + .01]]); c.stroke(); }
      const [, , ss] = P3(xa, dm, h); c.strokeStyle = 'rgba(10,10,16,.5)'; c.lineWidth = Math.max(1, ss * .02); c.beginPath();
      for (const dd of [d0, d1]) { line3(c, [[xa, dd, -dk], [xa, dd, h]]); for (const hh of [.9, 1.8, 2.6]) line3(c, [[xa, dd, hh], [xb, dd, hh]]); } c.stroke();
      fillPoly(c, [[xa + .25, dm - .45, h - .01], [xa + .6, dm - .45, h - .01], [xa + .6, dm + .45, h - .01], [xa + .25, dm + .45, h - .01]], 'rgba(255,240,205,.95)'); }   // ceiling lamps
    for (const dd of [d0 + .18, d1 - .18]) {   // handrails with posts
      const [, , s] = P3(lerp(x0, x1, .3), dd, 1); c.strokeStyle = '#1A1C24'; c.lineWidth = Math.max(2, s * .09); c.beginPath(); line3(c, [[x0 + .3, dd, 1.0], [x1 - .3, dd, 1.0 - .7]]); c.stroke();
      c.strokeStyle = '#C9CED8'; c.lineWidth = Math.max(1.2, s * .05); c.stroke();
      c.lineWidth = Math.max(1, s * .035); c.beginPath(); for (let xx = x0 + .6; xx < x1 - .3; xx += 1.1) { const hh = 1.0 - .7 * (xx - x0 - .3) / (x1 - x0 - .6), fl = -.12 * 8 * Math.max(0, ((xx - x0) / (x1 - x0) - .45) / .55); line3(c, [[xx, dd, fl], [xx, dd, hh]]); } c.stroke(); }
    c.save(); c.globalCompositeOperation = 'lighter';   // the light from the deep end: a glow at the door, a pool on the floor, lamp halos
    const [lx, ly, ls, lz] = P3(XD - .2, dm, .8); if (lz > 1) { const R = 3.2 * ls, g = c.createRadialGradient(lx, ly, 0, lx, ly, R); g.addColorStop(0, 'rgba(255,214,150,.55)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(lx - R, ly - R, 2 * R, 2 * R); }
    const [fx, fy, fs, fz] = P3(x1 - 1.6, dm, -.8); if (fz > 1) { const R = 2.4 * fs; c.fillStyle = 'rgba(255,190,120,.18)'; c.beginPath(); c.ellipse(fx, fy, R, R * .3, 0, 0, TAU); c.fill(); }
    for (let k = 0; k < N; k++) { const [hx, hy, hs, hz] = P3(lerp(x0, x1, (k + .6) / N), dm, h - .05); if (hz < 1) continue; const R = 1.1 * hs, g = c.createRadialGradient(hx, hy, 0, hx, hy, R); g.addColorStop(0, 'rgba(255,236,200,.3)'); g.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = g; c.fillRect(hx - R, hy - R, 2 * R, 2 * R); }
    c.restore();
  }
  function tunnelItems(c, items) {
    const { x0, x1, d0, d1, h } = TUN, W = 1.7, TOP = h + 1.5;
    items.push({ z: toCam(x1, (d0 + d1) / 2, 1.5)[2] + 3, f: () => tunnelInside(c) });
    const panel = (pts, z) => items.push({ z, f: () => { c.beginPath(); const q = addPoly(c, pts); if (!q) return; const ys = q.map(p => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, '#6A7084'); g.addColorStop(1, '#2C3040'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.save(); c.clip(); c.strokeStyle = 'rgba(20,22,32,.45)'; c.lineWidth = 1.5; c.beginPath(); for (let hh = .8; hh < TOP; hh += .8) line3(c, [[pts[0][0] - .01, pts[0][1], hh], [pts[1][0] - .01, pts[1][1], hh]]);
        const dm = (pts[0][1] + pts[1][1]) / 2; line3(c, [[pts[0][0] - .01, dm, 0], [pts[0][0] - .01, dm, TOP]]); c.stroke();
        for (let i = 0; i < 260; i++) { const dd = lerp(pts[0][1], pts[1][1], hash(i * 2.7 + pts[0][1])), hh = TOP * hash(i * 5.9 + pts[0][1]), [sx, sy, ss] = P3(pts[0][0] - .02, dd, hh);   // concrete: pores and light flecks
          c.fillStyle = i % 3 ? 'rgba(10,12,20,.28)' : 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(sx, sy, Math.max(.6, ss * (.008 + .012 * hash(i))), 0, TAU); c.fill(); }
        const [gx, gy, gs] = P3(pts[0][0] - .02, dm, .3); const g2 = c.createLinearGradient(0, gy - gs * .6, 0, gy); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g2; c.fillRect(gx - 2000, gy - gs * .6, 4000, gs * .6 + 4);   // grime at the foot
        c.restore(); } });
    panel([[x0, d0 - W, 0], [x0, d0, 0], [x0, d0, TOP], [x0, d0 - W, TOP]], toCam(x0, d0 - W / 2, 1.5)[2] - .3);
    panel([[x0, d1, 0], [x0, d1 + W, 0], [x0, d1 + W, TOP], [x0, d1, TOP]], toCam(x0, d1 + W / 2, 1.5)[2] - .3);
    items.push({ z: toCam(x0, (d0 + d1) / 2, h + .7)[2] - .35, f: () => {
      if (fillPoly(c, [[x0, d0 - W, h], [x0, d1 + W, h], [x0, d1 + W, TOP], [x0, d0 - W, TOP]], '#3E4456')) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
      fillPoly(c, [[x0 - .02, d0 - W, TOP - .18], [x0 - .02, d1 + W, TOP - .18], [x0 - .02, d1 + W, TOP], [x0 - .02, d0 - W, TOP]], '#C9CDD8');   // the rim
      fillPoly(c, [[x0 - .02, d0 + .2, h + .1], [x0 - .02, d1 - .2, h + .1], [x0 - .02, d1 - .2, h + .26], [x0 - .02, d0 + .2, h + .26]], 'rgba(255,214,150,.95)');   // the lamp strip
      for (const dd of [d0, d1]) { c.strokeStyle = 'rgba(210,215,230,.7)'; c.lineWidth = 2; c.beginPath(); line3(c, [[x0 - .02, dd, 0], [x0 - .02, dd, h]]); c.stroke(); } } });
  }  // ---------- the dugouts on the −x side with the coaches (simple heads: they are tiny and never the subject) ----------
  const DUG = [[45, 'GH'], [60, 'UY']];
  function dugoutItems(c, items, T) {
    for (const [dc, tm] of DUG) { const x0 = -38.2, x1 = -40.2, d0 = dc - 4, d1 = dc + 4;
      items.push({ z: toCam(-39.2, dc, 1)[2], f: () => {
        fillPoly(c, [[x1, d0, 0], [x1, d1, 0], [x1, d1, 2.2], [x0 + .2, d1, 2.4], [x0 + .2, d0, 2.4], [x1, d0, 2.2]], 'rgba(150,170,200,.35)');
        fillPoly(c, [[x1, d0, 2.2], [x1, d1, 2.2], [x0, d1, 2.5], [x0, d0, 2.5]], '#C8CDD8');
        for (let k = 0; k < 4; k++) { const [x, y, s, z] = P3(-39.4, d0 + 1.2 + k * 1.9, 1.15); if (z < 2) continue; const r = .4 * s;
          c.fillStyle = tm === 'GH' ? '#F2F2EE' : '#7CC6EE'; c.beginPath(); c.ellipse(x, y + r, r * 1.1, r * .7, 0, PI, TAU); c.fill();
          c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); (tm === 'GH' ? ghFlag : uyFlag)(c, x - 1.3 * r, y - r, 2.6 * r, 2 * r); c.restore();
          c.strokeStyle = INK; c.lineWidth = Math.max(1, .07 * r); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); } } }); }
  }

  // ---------- goals (cartoon-size, as ps), net bulge, the crossbar that shakes ----------
  const GW = 4.95, GH = 3.8, RD = 1.6, RH = 3.3, ND = 2.6;
  const barShake = T => { const u = T - BAR; return u > 0 && u < 1.2 && scn(T) === 5 ? .16 * exp(-u * 3.2) * sin(u * 52) : 0; };
  function netBulge(T) { const u = T - BAR; return u >= 0 && u < 1.1 && scn(T) === 5 ? { x: 1.2, h: 3.2, a: .5 * exp(-u * 3) * cos(u * 18) } : { a: 0, x: 0, h: 1 }; }
  function tube(c, a, b, rad) {
    const A = toCam(...a), Bq = toCam(...b); let p = A, q = Bq;
    if (p[2] < NEAR && q[2] < NEAR) return;
    if (p[2] < NEAR) { const t = (NEAR - p[2]) / (q[2] - p[2]); p = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]; }
    if (q[2] < NEAR) { const t = (NEAR - q[2]) / (p[2] - q[2]); q = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, NEAR]; }
    const [x0, y0] = scr(p), [x1, y1] = scr(q), w0 = rad * CAM.F / p[2], w1 = rad * CAM.F / q[2], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (const [col, add] of [[INK, 3], ['#F7F7F4', 0]]) { c.fillStyle = col; c.beginPath();
      c.moveTo(x0 + nx * (w0 + add), y0 + ny * (w0 + add)); c.lineTo(x1 + nx * (w1 + add), y1 + ny * (w1 + add)); c.lineTo(x1 - nx * (w1 + add), y1 - ny * (w1 + add)); c.lineTo(x0 - nx * (w0 + add), y0 - ny * (w0 + add)); c.closePath(); c.fill();
      c.beginPath(); c.arc(x0, y0, w0 + add, 0, TAU); c.arc(x1, y1, w1 + add, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(160,170,200,.45)'; c.beginPath(); c.moveTo(x0 - nx * w0 * .2, y0 - ny * w0 * .2); c.lineTo(x1 - nx * w1 * .2, y1 - ny * w1 * .2); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.lineTo(x0 - nx * w0, y0 - ny * w0); c.closePath(); c.fill();
  }
  function goalItems(c, items, d0, dir, bu, shake = 0) {
    const NP = (x, dd, h) => { if (!bu.a) return [x, d0 + dir * dd, h]; const q = exp(-((x - bu.x) ** 2 / 3.0 + (h - bu.h) ** 2 / 1.4)); return [x, d0 + dir * (dd + 1.0 * bu.a * q), h]; };
    const topH = dd => dd <= RD ? lerp(GH, RH, dd / RD) : lerp(RH, 0, (dd - RD) / (ND - RD));
    const SURF = {
      back: [(u, v) => NP(lerp(-GW, GW, u), lerp(RD, ND, v), lerp(RH, 0, v)), [0, (RD + ND) / 2, 1.6], 26, 9],
      roof: [(u, v) => NP(lerp(-GW, GW, u), lerp(0, RD, v), lerp(GH + (1 - v) * shake, RH, v)), [0, RD / 2, 3.5], 26, 6],
      sideL: [(u, v) => NP(-GW, u * ND, v * topH(u * ND)), [-GW, 1.3, 1.6], 9, 9],
      sideR: [(u, v) => NP(GW, u * ND, v * topH(u * ND)), [GW, 1.3, 1.6], 9, 9] };
    for (const k in SURF) { const [surf, ref, nu, nv] = SURF[k], rp = [ref[0], d0 + dir * ref[1], ref[2]];
      items.push({ z: toCam(...rp)[2], f: () => { const zz = Math.max(.6, toCam(...rp)[2]), s = CAM.F / zz, NU = s < 16 ? Math.ceil(nu / 2) : nu, NV = s < 16 ? Math.ceil(nv / 2) : nv;
        c.beginPath(); addPoly(c, [surf(0, 0), surf(1, 0), surf(1, 1), surf(0, 1)]); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
        c.strokeStyle = 'rgba(250,252,255,.62)'; c.lineWidth = cl(.035 * s, .8, 3.2); c.beginPath();
        for (let i = 0; i <= NU; i++) { const p = []; for (let j = 0; j <= NV; j++) p.push(surf(i / NU, j / NV)); line3(c, p); }
        for (let j = 0; j <= NV; j++) { const p = []; for (let i = 0; i <= NU * 2; i++) p.push(surf(i / (NU * 2), j / NV)); line3(c, p); }
        c.stroke(); } }); }
    for (const sx of [-1, 1]) items.push({ z: toCam(sx * GW, d0, 1.6)[2] - .2, f: () => tube(c, [sx * GW, d0, 0], [sx * GW, d0, GH + shake * .3], .13) });
    const field = dir * (CAM.e[1] - d0) < 0, cxb = field ? 0 : cl(CAM.e[0], -GW, GW);
    items.push({ z: toCam(cxb, d0, GH)[2] - .25, f: () => { const pts = []; for (let i = 0; i <= 8; i++) { const x = lerp(-GW, GW, i / 8); pts.push([x, d0, GH + shake * sin(PI * i / 8)]); }
      for (let i = 1; i < pts.length; i++) tube(c, pts[i - 1], pts[i], .13);
      const L = [[-GW, d0, GH], [GW, d0, GH + shake]].map(p => toCam(...p)); if (dir < 0 && L.every(p => p[2] > NEAR)) { const S = L.map(scr); bx(c, 'bar', Math.min(S[0][0], S[1][0]), Math.min(S[0][1], S[1][1]) - 12, Math.max(S[0][0], S[1][0]), Math.max(S[0][1], S[1][1]) + 12); } } });
  }

  // ---------- characters: countryballs in full kit ----------
  const GL = FUF.glove;
  const STAND = [[-.36, 1.2], [.36, 1.2]];
  function boot(c, x, y, a, r, s, col = '#16141C') { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(.05 * r * s, 0, .17 * r, .09 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .022 * r; c.stroke();
    c.fillStyle = '#E8E8EE'; for (const k of [-.1, .02, .14]) { c.beginPath(); c.arc((k + .05 * s) * r, .085 * r, .022 * r, 0, TAU); c.fill(); }   // studs
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .018 * r; c.beginPath(); c.moveTo(-.06 * r, -.03 * r); c.lineTo(.12 * r, -.06 * r); c.stroke(); c.restore(); }
  const legsL = (feet, sock, shorts, bootCol, kickLeg, sockTop) => (c, r) => {
    c.fillStyle = shorts; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.58 * r, .66 * r); c.lineTo(.58 * r, .66 * r); c.lineTo(.53 * r, 1.08 * r); c.lineTo(.06 * r, 1.08 * r); c.lineTo(0, .98 * r); c.lineTo(-.06 * r, 1.08 * r); c.lineTo(-.53 * r, 1.08 * r); c.closePath(); c.fill(); c.stroke();
    for (const [i, [fx, fy]] of feet.entries()) { if (kickLeg && i === kickLeg.i) continue; const hx = (i ? .28 : -.28) * r, hy = .97 * r, x = fx * r, y = fy * r;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .21 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - .06 * r); c.stroke();
      c.strokeStyle = sock; c.lineWidth = .13 * r; c.stroke();
      if (sockTop) { c.strokeStyle = sockTop; c.lineWidth = .13 * r; c.beginPath(); c.moveTo(lerp(hx, x, .35), lerp(hy, y, .35)); c.lineTo(lerp(hx, x, .45), lerp(hy, y, .45)); c.stroke(); }
      boot(c, x, y, Math.atan2(y - hy, x - hx) - PI / 2, r, i ? 1 : -1, bootCol); }
  };
  const kickLegO = (sock, bootCol, hip, knee, foot) => (c, r) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .22 * r; c.beginPath(); c.moveTo(hip[0] * r, hip[1] * r); c.quadraticCurveTo(knee[0] * r, knee[1] * r, foot[0] * r, foot[1] * r); c.stroke(); c.strokeStyle = sock; c.lineWidth = .14 * r; c.stroke();
    boot(c, foot[0] * r, foot[1] * r, Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - PI / 2, r, 1, bootCol); };
  // 4 soft floodlight shadows on the grass (one per mast, pointing away from it) + a dark contact shadow
  function floodShadows(c, X, D, R, a = 1) {
    for (const [mx, md] of MASTS) { const dx = X - mx, dd = D - md, L = Math.hypot(dx, dd), ux = dx / L, ud = dd / L, pts = [];
      for (let k = 0; k < 14; k++) { const t = k / 14 * TAU, lx = cos(t) * R * 1.25, ly = sin(t) * R * .5; pts.push([X + ux * (R * 1.0 + lx) - ud * ly, D + ud * (R * 1.0 + lx) + ux * ly, .025]); }
      fillPoly(c, pts, `rgba(0,12,20,${.15 * a})`); }
  }
  function person(c, o) {
    const r = o.r, lift = (o.air || 0) + (o.lie ? 0 : .2 * r);
    if (o.shadowOn !== false) { floodShadows(c, o.X, o.D, o.R * .8, cl(1 - (o.airM || 0) / 3)); shadow(c, o.gx, o.gy, r * 1.0, .55 * cl(1 - (o.airM || 0) / 3), o.flat ?? .3); }
    const b = Object.assign({}, o, { air: lift, shadow: 0, rim: 'rgba(200,225,255,.6)', deep: .1 });
    b.under = [...(o.underPre || []), ...(o.noLegs ? [] : [legsL(o.feet || STAND, o.sock, o.shorts, o.bootCol, o.kickLeg, o.sockTop)]), ...(o.under || [])];
    const core = () => { const p = toScr(o, 0, 0); ob(c, o.id, p[0], p[1], .6 * o.r); };
    if (o.coreFirst) core();   // the run-up's back core goes first so «3» is not covered   // while the «3» is judged (the run-up) the back's core goes first, so the number is not «covered» by it
    FUF.ball(c, b);
    if (!o.coreFirst) core();   // every body registers (p.4 measures each one's run on screen)
  }
  const toScr = (o, u, v) => { const ro = o.rot || 0, sx = o.sx || 1, sy = o.sy || 1, lx = u * o.r * sx, ly = (v * o.r - o.r) * sy;
    return [o.x + cos(ro) * lx - sin(ro) * ly, o.y - o.air + sin(ro) * lx + cos(ro) * ly]; };
  function place(o, R) {
    const lift = o.lie ? 0 : .2 * R, air = o.airM || 0, hC = R + lift + air;
    const [cx, cy, s, Z] = P3(o.X, o.D, hC), [gx, gy] = P3(o.X, o.D, 0), r = R * s;
    Object.assign(o, { x: cx, y: cy + r + lift * s + air * s, r, air: air * s, Z, gx, gy, R, hC, flat: flatAt(o.X, o.D) });
    if (o.face != null) { const a = o.face * D2R, [fx, , , fZ] = P3(o.X + sin(a), o.D + cos(a), hC);
      if (fZ - Z > .55) o.noFace = true; else o.faceX = cl((fx - cx) / s * .65, -.6, .6); }
    if (o.id === 'REF' && !o.noFace) o.faceOff = [.3, .04];
  }
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  // the kit: the shirt over the lower ball (collar, crest patch, a small chest number); the back = a big number
  const KIT = {
    UY: { shirt: '#7CC6EE', fold: 'rgba(0,40,80,.18)', collar: ['#FFFFFF', '#14141A'], shorts: '#16161C', sock: '#16161C', sockTop: '#7CC6EE', boot: '#1B1B22', num: '#14141A', edge: '#FFFFFF', flag: uyBall },
    GH: { shirt: '#F5F5F0', fold: 'rgba(0,0,30,.1)', collar: ['#CE1126', '#FCD116'], shorts: '#F2F2EE', sock: '#F2F2EE', sockTop: '#FCD116', boot: '#D8A21A', num: '#14141A', edge: '#FCD116', flag: ghBall },
    GK: { shirt: '#A7D93A', fold: 'rgba(0,40,0,.18)', collar: ['#14141A', '#14141A'], shorts: '#14141A', sock: '#14141A', sockTop: '#A7D93A', boot: '#1B1B22', num: '#14141A', edge: '#A7D93A', flag: uyBall },
    REF: { shirt: '#17171C', fold: 'rgba(255,255,255,.07)', collar: ['#F2D21E', '#17171C'], shorts: '#17171C', sock: '#17171C', sockTop: '#F2D21E', boot: '#0E0E12', num: '#F2D21E', edge: '#17171C', flag: ptBall } };
  const crest = (c, K, x, y, s) => { c.save(); c.translate(x, y); c.fillStyle = K === KIT.GH ? '#14141A' : K === KIT.REF ? '#F2D21E' : '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = s * .12;
    c.beginPath(); c.moveTo(-s * .5, -s * .55); c.lineTo(s * .5, -s * .55); c.lineTo(s * .5, s * .1); c.quadraticCurveTo(s * .45, s * .5, 0, s * .7); c.quadraticCurveTo(-s * .45, s * .5, -s * .5, s * .1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = K === KIT.GH ? '#FCD116' : K === KIT.REF ? '#17171C' : '#2F6FD0'; if (K === KIT.GH) { star(c, 0, 0, s * .32); c.fill(); } else { c.beginPath(); c.arc(0, 0, s * .22, 0, TAU); c.fill(); } c.restore(); };
  const kitFront = (K, num, id) => (c, r, b) => { if (b && b.noFace) return; const y0 = .56, fx = fxOf(b) * .7 * r;
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(fx, (y0 - .12) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = K.shirt; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = K.fold; c.fillRect(-r, .9 * r, 2 * r, .12 * r); c.fillRect(.45 * r, (y0 - .2) * r, .55 * r, r);
    c.restore();
    c.strokeStyle = K.collar[0]; c.lineWidth = .065 * r; c.beginPath(); c.moveTo(-.78 * r, y0 * r); c.quadraticCurveTo(fx, (y0 - .12) * r, .78 * r, y0 * r); c.stroke();
    c.strokeStyle = K.collar[1]; c.lineWidth = .022 * r; c.beginPath(); c.moveTo(-.74 * r, (y0 + .05) * r); c.quadraticCurveTo(fx, (y0 - .07) * r, .74 * r, (y0 + .05) * r); c.stroke();
    crest(c, K, fx + .36 * r, .76 * r, .13 * r);
    if (num) { c.font = FONT(.2 * r); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = K.edge; c.lineWidth = .04 * r; c.strokeText(num, fx - .34 * r, .78 * r); c.fillStyle = K.num; c.fillText(num, fx - .34 * r, .78 * r); } };
  const kitBack = (K, num, id) => (c, r, b) => { if (!b || !b.noFace) return; const y0 = .26;
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .12) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    c.fillStyle = K.shirt; c.fillRect(-r, (y0 - .2) * r, 2 * r, (1.2 - y0) * r); c.fillStyle = K.fold; c.fillRect(-r, .9 * r, 2 * r, .12 * r); c.fillRect(-r, (y0 - .2) * r, .35 * r, r);
    c.restore();
    c.strokeStyle = K.collar[0]; c.lineWidth = .065 * r; c.beginPath(); c.moveTo(-.96 * r, y0 * r); c.quadraticCurveTo(0, (y0 - .12) * r, .96 * r, y0 * r); c.stroke();
    if (num) { c.font = FONT(.74 * r); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.strokeStyle = K.edge; c.lineWidth = .1 * r; c.strokeText(num, 0, .64 * r); c.fillStyle = K.num; c.fillText(num, 0, .64 * r); if (window.SG_NUMON) ob(c, 'num' + num, 0, .64 * r, .36 * r); } };
  // the shirt pulled up over the face (Uruguay after the red card): sky-blue cloth up to just under the eyes, folds, tears
  const shirtUp = k => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; const fx = fxOf(b) * .5 * r, y0 = lerp(.56, .02, k);
    c.fillStyle = KIT.UY.shirt; c.beginPath(); c.moveTo(-r, y0 * r); c.quadraticCurveTo(fx, (y0 - .1) * r, r, y0 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,40,80,.28)'; c.lineWidth = .03 * r; for (let i = 0; i < 4; i++) { const x = (-.6 + i * .4) * r + fx; c.beginPath(); c.moveTo(x, (y0 + .08) * r); c.quadraticCurveTo(x + .08 * r, (y0 + .3) * r, x - .02 * r, (y0 + .55) * r); c.stroke(); }
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(-.9 * r, y0 * r); c.quadraticCurveTo(fx, (y0 - .1) * r, .9 * r, y0 * r); c.stroke(); };
  const tears = (k, t) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; c.save(); for (const s of [-1, 1]) { const u = (t * 1.6 + (s > 0 ? .5 : 0)) % 1, x = s * .33 * r + (b.look || [0])[0] * .16 * r, y = .1 * r + .45 * r * u;
    c.globalAlpha = k * (1 - u * .6); c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(x, y - .07 * r); c.quadraticCurveTo(x + .05 * r, y + .02 * r, x, y + .05 * r); c.quadraticCurveTo(x - .05 * r, y + .02 * r, x, y - .07 * r); c.fill(); c.stroke(); } c.restore(); };
  const sweat = (k, t) => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; c.save();
    for (let i = 0; i < 3; i++) { const u = (t * .9 + i * .33) % 1, x = (-.45 + i * .42) * r + fxOf(b) * .5 * r, y = -.62 * r + .22 * r * u; c.globalAlpha = k * (1 - u * .7); c.fillStyle = '#BFE8FF'; c.strokeStyle = INK; c.lineWidth = .014 * r;
      c.beginPath(); c.moveTo(x, y - .07 * r); c.quadraticCurveTo(x + .05 * r, y + .02 * r, x, y + .05 * r); c.quadraticCurveTo(x - .05 * r, y + .02 * r, x, y - .07 * r); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - .015 * r, y - .01 * r, .012 * r, 0, TAU); c.fill(); }
    c.restore(); };
  const whistleMouth = k => (c, r, b) => { if (k <= 0 || (b && b.noFace)) return; const x = fxOf(b) * .5 * r + (b.look || [0])[0] * .12 * r, y = .4 * r;
    c.save(); c.globalAlpha = k; c.strokeStyle = '#E8E8EE'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(x - .1 * r, y); c.quadraticCurveTo(x - .4 * r, y + .3 * r, x - .55 * r, y + .25 * r); c.stroke();
    c.fillStyle = '#C9CDD6'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.roundRect(x - .12 * r, y - .05 * r, .3 * r, .12 * r, .04 * r); c.fill(); c.stroke();
    c.fillStyle = '#2A2A30'; c.beginPath(); c.arc(x + .1 * r, y + .01 * r, .03 * r, 0, TAU); c.fill(); c.restore(); };
  const fearTint = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.2 * r); g.addColorStop(0, `rgba(70,60,110,${.8 * k})`); g.addColorStop(1, 'rgba(70,60,110,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.6 * r); };
  const shakeLines = (k, t) => (c, r) => { if (k <= 0) return; c.strokeStyle = `rgba(30,30,40,${.7 * k})`; c.lineWidth = .04 * r; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = (-.3 + i * .3) * r, x = s * (1.12 + .05 * sin(t * 40 + i)); c.beginPath(); c.moveTo(x * r, y - .08 * r); c.lineTo(x * r + s * .12 * r, y); c.lineTo(x * r, y + .08 * r); c.stroke(); } };

  // ---------- poses ----------
  const P_IDLE = (sl, t = 0) => [hand(-1, -1.0, .5 + .03 * sin(t * 3), -.3, 'fist', sl), hand(1, 1.0, .5 - .03 * sin(t * 3), .3, 'fist', sl)];
  const P_UP = (sl, t) => [hand(-1, -1.05, -1.2 + .1 * sin(t * 13), -.5, 'fist', sl), hand(1, 1.05, -1.2 - .1 * sin(t * 13), .5, 'fist', sl)];
  const P_HEAD = sl => [hand(-1, -.6, -.92, -.5, 'open', sl), hand(1, .6, -.92, .5, 'open', sl)];
  const P_OUT = (sl, t) => [hand(-1, -1.38, .05 + .08 * sin(t * 9), -1.1, 'open', sl), hand(1, 1.38, .05 - .08 * sin(t * 9), 1.1, 'open', sl)];
  const P_PRAY = sl => [hand(-1, -.2, .7, -.3, 'open', sl), hand(1, .2, .7, .3, 'open', sl)];
  const P_HIPS = sl => [hand(-1, -1.05, .72, -.2, 'fist', sl), hand(1, 1.05, .72, .2, 'fist', sl)];
  const runFeet = (t, f = 9, a = .35) => [[-.36 + a * sin(t * f), 1.2 - .12 * Math.max(0, sin(t * f))], [.36 - a * sin(t * f), 1.2 - .12 * Math.max(0, -sin(t * f))]];
  const airFeet = k => [[-.4 - .1 * k, 1.12 - .1 * k], [.3 + .1 * k, 1.05 - .15 * k]];
  const KNEEL = [[-.62, .98], [.62, .98]], WIDE = [[-.7, 1.16], [.7, 1.16]];
  const R_SU = 1.5, R_GY = 1.5, R_PL = 1.42, R_GK = 1.45, R_REF = 1.35, R_E = 1.35, BR = .5;
  const mk = (id, K, extra = {}) => Object.assign({ id, flagDraw: K.flag, mid: [kitFront(K, extra.num, id), kitBack(K, extra.num, id)], sock: K.sock, sockTop: K.sockTop, shorts: K.shorts, bootCol: K.boot, brow: 'flat', squint: .3 }, extra);
  const SL = { UY: { sleeve: KIT.UY.shirt }, GH: { sleeve: KIT.GH.shirt }, GK: { sleeve: KIT.GK.shirt }, REF: { sleeve: KIT.REF.shirt } };

  // ---------- the ball ----------
  const SHOT0 = [-1.25, 6.9, .4], KNEEP = [.95, 1.05, .8], HEADP = [-.25, 5.35, 3.15];
  const SUP = [.8, .5];   // Uruguay on the line
  const suAirA = a => { const u = seg(a, HAND - .34, HAND + .3); return u > 0 && u < 1 ? .32 * sin(PI * u) : 0; };
  const HANDP = (() => { const hC = R_SU + .2 * R_SU + .32 * sin(PI * .34 / .64); return [SUP[0] + .05, SUP[1] + .6, hC + .92 * R_SU]; })();
  const HOLDY = -.58, HOLDR = .38;   // the save: ball centre in his local units (in front of the forehead), its radius
  const heldW = a => a < HAND ? ease.io(seg(a, HAND - .12, HAND)) : 1 - ease.io(seg(a, HAND + .04, HAND + .32));
  const RESTP = [1.55, 1.3, BR], SPOT = [0, 11, BR], BARP = [1.15, .12, GH - .05], UPP = [2.8, -36, 48];
  function hookBall(a) {
    if (a < KNEE) { const u = seg(a, -.6, KNEE); return { X: lerp(SHOT0[0], KNEEP[0], u), D: lerp(SHOT0[1], KNEEP[1], u), H: lerp(SHOT0[2], KNEEP[2], u) + .35 * sin(PI * u), rot: a * 20, fly: true }; }
    if (a < HEAD) { const u = seg(a, KNEE, HEAD); return { X: lerp(KNEEP[0], HEADP[0], u), D: lerp(KNEEP[1], HEADP[1], u), H: lerp(KNEEP[2], HEADP[2], u) + 3.6 * 4 * u * (1 - u), rot: a * 14, fly: true }; }
    if (a < HAND) { const u = seg(a, HEAD, HAND); return { X: lerp(HEADP[0], HANDP[0], u), D: lerp(HEADP[1], HANDP[1], u), H: lerp(HEADP[2], HANDP[2], u) + .35 * sin(PI * u), rot: a * 22, fly: true }; }
    const u = seg(a, HAND, HAND + .55), v = ease.o(u);   // off the hands: down onto the grass and dead at the line
    return { X: lerp(HANDP[0], RESTP[0], v), D: lerp(HANDP[1], RESTP[1], v), H: u < 1 ? lerp(HANDP[2], BR, ease.i(u)) + .4 * sin(PI * cl(u * 1.6 - .6)) * (u > .4 ? 1 : 0) : BR, rot: HAND * 22 + v * 4, fly: u < .9 };
  }
  const kickBall = T => { const u = seg(T, KICK, BAR); return { X: lerp(SPOT[0], BARP[0], u), D: lerp(SPOT[1], BARP[1], u), H: lerp(SPOT[2], BARP[2], u) + .9 * sin(PI * u), rot: T * 26, fly: true }; };
  const upBall = T => { const s = seg(T, BAR, UP1 + .6), p = .35 * s + .65 * s * s; return { X: lerp(BARP[0], UPP[0], p), D: lerp(BARP[1], UPP[1], p), H: lerp(BARP[2], UPP[2], p), rot: T * 30, fly: true, glow: T - BAR < .15 ? pulse(T - BAR, .01, .04) : 0 }; };
  function ballAt(T) {
    const s = scn(T);
    if (s <= 1) return hookBall(act(hookτ(T)));
    if (s === 2) return { X: RESTP[0], D: RESTP[1], H: BR, rot: 0 };
    if (s === 3) { if (T < PLACE1) { const g = stGY(T); const u = seg(T, PLACE0, PLACE1); return { X: g.X * .1, D: lerp(11.55, 11, ease.io(u)), H: lerp(1.45, BR, ease.io(u)), rot: 0, held: true }; } return { X: 0, D: 11, H: BR, rot: 0 }; }
    if (s === 4) return { X: 0, D: 11, H: BR, rot: 0 };
    if (s === 5) { if (T < KICK) return { X: 0, D: 11, H: BR, rot: 0 }; if (T < BAR) return kickBall(T); return T < SB[6] ? upBall(T) : null; }
    return null;
  }
  function drawBall(c, T, b) {
    const [x, y, s] = P3(b.X, b.D, b.H), r = b.fly ? Math.max(BR * s, 46) : BR * s, [gx, gy] = P3(b.X, b.D, 0);
    if (b.H < 8) shadow(c, gx, gy, Math.max(BR * s, 4) * 1.3, .5 * cl(1 - b.H / 8), flatAt(b.X, b.D));
    let trail = null;
    if (b.fly) { trail = []; for (let i = 9; i >= 1; i--) { const t2 = T - i * .028, bb = ballAt(t2); if (!bb || scn(t2) !== scn(T)) continue; const p = P3(bb.X, bb.D, bb.H); if (p[3] > NEAR) trail.push([p[0], p[1]]); } trail.push([x, y]); }
    const sq = scn(T) === 5 ? T - BAR : -1;   // the squash on the bar
    if (sq >= 0 && sq < .09) { const k = sin(PI * sq / .09); c.save(); c.translate(x, y - r * .12 * k); c.scale(1 + .32 * k, 1 - .3 * k); c.translate(-x, -y); jabulani(c, x, y, r, b.rot, 'ball', null, b.glow || 0); c.restore(); }
    else jabulani(c, x, y, r, b.rot, 'ball', trail, b.glow || 0);
  }

  // ---------- the cast, scene by scene ----------
  // MOUTH: per scene, all different (stop-list p.10); open ones only inside SPEECH windows
  function stSU(T) {
    const s = scn(T), τ = hookτ(T), a = s <= 1 ? act(τ) : T, t = s <= 1 ? a : T, [bsx, bsy] = breath(t, 0);
    const o = mk('SU', KIT.UY, { num: '9', lid: blink(t, 1), t }); const sl = SL.UY;
    let X = SUP[0], D = SUP[1], air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 55; const over = [], under = [], props = [], inside = [];
    if (s <= 1) {
      const kn = seg(a, .02, .45);
      if (kn > 0 && kn < 1) { o.kickLeg = { i: 1 }; const k = sin(PI * kn); under.push(kickLegO(KIT.UY.sock, KIT.UY.boot, [.28, .97], [lerp(.4, .7, k), lerp(.95, .45, k)], [lerp(.36, .62, k), lerp(1.2, .95, k)])); rot = -.08 * k; }
      const bl = hookBall(a), look = [cl((bl.X - X) / 3, -1, 1), cl(-(bl.H - 2) / 2.5, -1, 1)];
      air = suAirA(a) / .0132;
      if (s === 0) { face = lerp(55, 25, seg(a, HEAD, HAND)); Object.assign(o, { mouth: 'tightT', brow: a < HEAD ? 'angry' : 'worried', browK: .8, wide: a > HEAD ? 1 : 0, squint: a < HEAD ? .4 : 0, look });
        const up = ease.io(seg(a, HEAD + .25, HAND)); if (up > 0) { sy *= 1 - .05 * sin(PI * up); over.push(hand(-1, lerp(-1.0, -.62, up), lerp(.5, -.78, up), lerp(-.3, -.25, up), up > .5 ? 'open' : 'fist', sl), hand(1, lerp(1.0, .62, up), lerp(.5, -.78, up), lerp(.3, .25, up), up > .5 ? 'open' : 'fist', sl)); }
        else over.push(...P_IDLE(sl, t)); }
      else {   // S2: the save with both hands — the cover frame
        face = 8; const dn = ease.io(seg(a, HAND + .3, HAND + .75));
        Object.assign(o, { mouth: 'tightT', mouthK: 1.15, brow: 'worried', browK: 1.2, wide: 1, squint: 0, look: [.05, -.85] });
        if (air > 0) feet = airFeet(.5);
        const hw = heldW(a); if (hw > .98) { const bl = hookBall(a); over.push((c, r) => jabulani(c, 0, HOLDY * r, HOLDR * r, bl.rot, 'ball', null, 0)); }   // the ball held in front of his face
        over.push(hand(-1, lerp(-.56, -1.0, dn), lerp(HOLDY + .04, .45, dn), lerp(.3, -.3, dn), 'open', Object.assign({ k: 1.18 }, sl)), hand(1, lerp(.56, 1.0, dn), lerp(HOLDY + .04, .45, dn), lerp(-.3, .3, dn), 'open', Object.assign({ k: 1.18 }, sl)));
        sy *= 1 + .04 * (1 - dn); }
    } else if (s === 2) {   // walks off toward the tunnel, the shirt pulled over the face, crying
      const u = ease.io(seg(T, SB[2] + .25, SB[3] + .3)); X = lerp(1.6, 12.5, u); D = lerp(1.7, 6.3, u); face = 66; feet = runFeet(t, 7, .22); air = 6 * abs(sin(t * 7));
      const up = ease.o(seg(T, SB[2] + .1, SB[2] + .55)); inside.push(shirtUp(up)); props.push(tears(up, t));
      Object.assign(o, { mouth: null, brow: 'worried', browK: 1.3, squint: .45, lid: .35, look: [.2, .5] });
      over.push(hand(-1, lerp(-1.0, -.55, up), lerp(.5, .2, up), -.4, 'grip', sl), hand(1, lerp(1.0, .55, up), lerp(.5, .2, up), .4, 'grip', sl));
    } else if (s === 4) {   // peeks out of the tunnel, only half of him beyond the wall
      X = 39.3; D = 13.55; face = 255; rot = .22; Object.assign(o, { mouth: 'pressP', brow: 'worried', browK: 1, wide: .6, look: [-.6, .1], lid: 0 });
      over.push(hand(-1, -1.05, -.1, -.9, 'grip', sl), hand(1, .95, .45, .3, 'fist', sl));
    } else if (s === 6) {   // the twist: at the tunnel, jumping, fists up
      X = 30.0; D = 11.6; face = 280; const j = abs(sin((T - SB[6]) * PI / .62)); air = 55 * j; feet = airFeet(j);
      Object.assign(o, { mouth: 'roarT', mouthK: 1.1 + .15 * j, brow: 'up', browK: 1.3, happy: 0, wide: .6, squint: .2, look: [0, -.2] });
      over.push(...P_UP(sl, t)); sx *= 1 - .05 * j; sy *= 1 + .06 * j;
    } else if (s === 7 || (s === 5 && false)) {   // the finale: turns to the camera, an innocent grin, palms up; «It was worth it.»
      X = 30.0; D = 11.6; const tu = ease.io(seg(T, TURN0, TURN1)); face = lerp(270, 68, tu);
      const talk = T >= VO && T < VO + 1.5 && !(T > VO + .62 && T < VO + .78), grin = T >= TURN1;
      Object.assign(o, { mouth: grin ? 'smirkT' : 'hmP', mouthK: talk ? .9 + .35 * abs(sin((T - VO) * 17)) : 1.05, brow: grin ? 'up' : 'flat', browK: 1.2, squint: grin ? .35 : .2, lid: grin ? .18 : blink(t, 1), look: grin ? [0, -.05] : [-.6, 0] });
      const pu = ease.back(cl((T - PALMS) / .3));
      if (T >= PALMS) over.push(hand(-1, lerp(-1.0, -1.32, pu), lerp(.5, .38, pu), -.2, 'palmUp', sl), hand(1, lerp(1.0, 1.32, pu), lerp(.5, .38, pu), .2, 'palmUp', sl));
      else over.push(...P_IDLE(sl, t));
      sx *= 1 + .02 * sin(T * 2); }
    else return null;
    o.face = face; o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }
  function stGY(T) {
    const s = scn(T), τ = hookτ(T), a = s <= 1 ? act(τ) : T, t = s <= 1 ? a : T, [bsx, bsy] = breath(t, 2);
    const o = mk('GY', KIT.GH, { num: '3', lid: blink(t, 3), t }); const sl = SL.GH;
    let X = 3.6, D = 8.2, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 200; const over = [], under = [], props = [], inside = [];
    if (s === 0) { const ch = a >= CHEER; Object.assign(o, { mouth: ch ? 'laughP' : 'pressP', brow: ch ? 'up' : 'flat', happy: ch ? 1 : 0, look: [-.4, -.4] });
      if (ch) { air = 30 * abs(sin((a - CHEER) * 9)); over.push(...P_UP(sl, t)); } else { feet = runFeet(t, 8, .2); X += .3 * sin(t * 2); over.push(...P_IDLE(sl, t)); } }
    else if (s === 1) { X = -3.1; D = 1.6; face = 165; Object.assign(o, { mouth: 'laughP', brow: 'up', happy: 1, look: [.4, -.4] }); air = 30 * abs(sin((a - CHEER) * 9)); over.push(...P_UP(sl, t)); }
    else if (s === 2) { X = .3; D = 7.0; face = 60; Object.assign(o, { mouth: T < CARD ? 'yellT' : 'roarT', mouthK: 1 + .2 * abs(sin(t * 11)), brow: 'angry', browK: 1.2, squint: .3, look: [.6, -.2] }); air = 14 * abs(sin(t * 8)); over.push(...P_OUT(sl, t)); }
    else if (s === 3 || s === 4 || (s === 5 && T < RUN)) {   // places the ball, steps back, wipes the sweat, stares
      face = 180; const back = ease.io(seg(T, PLACE1 + .05, PLACE1 + .75)); X = lerp(.05, -1.1, back); D = lerp(12.35, 14.7, back);
      if (back > 0 && back < 1) feet = runFeet(t, 7, .2);
      const bend = T < PLACE1 + .2 ? sin(PI * seg(T, PLACE0 - .2, PLACE1 + .2)) : 0; sy *= 1 - .1 * bend; rot = 0;
      const wipe = seg(T, WIPE0, WIPE1), wk = sin(PI * wipe), inh = T > WIPE1 && T < SIL ? sin(PI * seg(T, WIPE1, SIL)) : 0;
      Object.assign(o, { mouth: inh > .1 ? 'puffP' : T < SIL ? 'pressP' : 'tightT', mouthK: inh > .1 ? .7 + .5 * inh : 1, brow: T < SIL ? 'worried' : 'angry', browK: .9, squint: T < SIL ? .25 : .5, look: [0, bend > .2 ? .9 : -.05], lid: blink(t, 3) });
      props.push(sweat(T < WIPE0 + .4 || T > WIPE1 + .3 ? 1 : 0, t)); sx *= 1 + .05 * inh;
      if (T < PLACE1 + .15) over.push(hand(-1, -.42, lerp(.5, 1.05, bend), -.3, 'open', sl), hand(1, .42, lerp(.5, 1.05, bend), .3, 'open', sl));
      else if (wk > 0) over.push(hand(-1, -1.0, .5, -.3, 'fist', sl), hand(1, lerp(1.0, -.15, wk), lerp(.5, -.62, wk), lerp(.3, -1.5, wk), 'open', sl));
      else over.push(...P_IDLE(sl, t));
    } else if (s === 5) {   // the run-up (slow), the kick, then hands on the head
      const u = seg(T, RUN, KICK), w = ease.i(u); X = lerp(-1.1, -.45, w); D = lerp(14.7, 11.75, w); face = 180;
      if (T < KICK) { feet = runFeet(t, 9 + 4 * u, .36); air = 14 * abs(sin(t * (9 + 4 * u))); rot = -.06;
        over.push(hand(-1, -1.15, .3 + .25 * sin(t * 10), -.6, 'fist', sl), hand(1, 1.15, .3 - .25 * sin(t * 10), .6, 'fist', sl));
        if (T > KICK - .18) { const k = seg(T, KICK - .18, KICK); o.kickLeg = { i: 1 }; under.push(kickLegO(KIT.GH.sock, KIT.GH.boot, [.28, .97], [.75, .95], [lerp(.9, .5, k), lerp(.9, 1.25, k)])); } }
      else { const k = seg(T, KICK, KICK + .35); X = -.45; D = 11.75;
        if (k < 1) { o.kickLeg = { i: 1 }; under.push(kickLegO(KIT.GH.sock, KIT.GH.boot, [.28, .97], [.55, .55], [lerp(.5, .35, k), lerp(1.2, -.3, ease.o(k))])); }
        const hh = ease.o(seg(T, BAR + .35, BAR + .8)); if (hh > 0) over.push(...P_HEAD(sl)); else over.push(...P_IDLE(sl, t)); }
      Object.assign(o, { mouth: 'tightT', brow: 'angry', squint: .5, look: [0, -.1], coreFirst: true });
    } else if (s === 6) { X = .6; D = 11.6; face = 83; o.lie = true; feet = KNEEL; sy *= .94;
      Object.assign(o, { mouth: 'wavyP', brow: 'worried', browK: 1.4, squint: .5, lid: .3, look: [0, .6] }); props.push(tears(1, t)); over.push(...P_HEAD(sl)); inside.push(fearTint(.4)); }
    else if (s === 7) { X = 22.4; D = 6.2; face = 60; o.lie = true; feet = KNEEL; sy *= .92; Object.assign(o, { mouth: 'flatP', brow: 'worried', squint: .5, look: [0, .8] }); over.push(...P_HEAD(sl)); }
    else return null;
    o.face = face; o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }
  // the other Ghanas and Uruguayans: [hook, S2, S3, pen, twist, final] positions + mouths
  const CAST = {
    AP: { K: 'GH', pos: [[-1.4, 7.2], [3.5, 1.5], [-1.4, 9.0], [-21.5, 14.0], [-3.0, 14.2], [24.5, 3.6]], mouth: ['smugP', 'yellT', 'ohP', 'lickP', 'hmP', 'wavyP'], s: 4.1 },
    AD: { K: 'GH', pos: [[-.25, 6.55], [-5.6, 2.4], [2.4, 5.0], [21.5, 14.0], [3.6, 15.4], [20.4, 8.6]], mouth: ['hmP', 'roarT', 'gaspP', 'gulpT', 'flatP', 'hmP'], s: 5.2 },
    U2: { K: 'UY', pos: [[-3.1, .7], [-3.7, .8], [-2.6, 2.0], [-4.2, 21.7], [24, 9.5], [28.6, 6.9]], mouth: ['wavyP', 'wavyP', 'wavyP', 'smileT', 'smileT', 'smileT'], s: 6.3 },
    E1: { K: 'UY', pos: [[-8, 12], null, [-7.5, 13], [-13.0, 16.8], [22, 14.5], [24.0, 15.0]], mouth: ['flatP', null, 'hmP', 'hmP', 'tightT', 'tightT'], s: 7.1 },
    E2: { K: 'GH', pos: [[-5, 15], null, [-4.4, 15.5], [-10.3, 18.9], [-6.2, 18.2], [26.2, 6.6]], mouth: ['lickP', null, 'clenchP', 'wavyP', 'pressP', 'smugP'], s: 8.2 },
    E3: { K: 'UY', pos: [[4.5, 14.5], null, [8.5, 15.5], [-7.3, 20.5], [20, 11], [26.2, 14.3]], mouth: ['smirkT', null, 'hmP', 'flatP', 'pressP', 'pressP'], s: 9.3 },
    E4: { K: 'GH', pos: [[9.5, 11], null, [10.5, 10], [5.6, 21.7], [5.2, 19.0], [19.4, 4.4]], mouth: ['sideTongueP', null, 'sideTongueP', 'smugP', 'puffP', 'puffP'], s: 10.4 },
    E5: { K: 'UY', pos: [[12, 16], null, [13, 17.5], [8.7, 20.5], [23.5, 17], [27.0, 4.6]], mouth: ['smileT', null, 'chewT', 'sideTongueP', 'chewT', 'chewT'], s: 11.5 },
    E6: { K: 'GH', pos: [[-11, 17], null, [-12, 16.5], [11.7, 18.9], [9.2, 16.4], [23.0, 9.4]], mouth: ['clenchP', null, 'lickP', 'chewT', 'sideTongueP', 'sideTongueP'], s: 12.6 } };
  const slot = s => s === 0 ? 0 : s === 1 ? 1 : s === 2 ? 2 : s <= 5 ? 3 : s === 6 ? 4 : 5;
  function stCast(id, T) {
    const C = CAST[id], s = scn(T), k = slot(s), p = C.pos[k]; if (!p) return null;
    const τ = hookτ(T), a = s <= 1 ? act(τ) : T, t = (s <= 1 ? a : T) + C.s, [bsx, bsy] = breath(t, C.s), K = KIT[C.K], sl = SL[C.K], gh = C.K === 'GH';
    const o = mk(id, K, { lid: blink(t, C.s), t, mouth: C.mouth[k] }); let [X, D] = p, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 180; const over = [], under = [], props = [], inside = [];
    if (k === 0) {   // the scramble: Ghana pushes in, then arms up when the header goes in; Uruguay ducks
      if (id === 'AP') { const u = ease.o(seg(a, -.6, 1.2)); X = lerp(-1.6, -1.0, u); D = lerp(7.4, 5.9, u); if (a < .1) { o.kickLeg = { i: 1 }; under.push(kickLegO(K.sock, K.boot, [.28, .97], [.55, .55], [.35, -.2])); } }
      if (id === 'AD') { const j = seg(a, HEAD - .4, HEAD + .35); air = j > 0 && j < 1 ? 70 * sin(PI * j) : 0; if (air) feet = airFeet(.6); face = 175; }
      face = gh ? (id === 'AD' ? 175 : 190) : 20;
      const ch = gh && a >= CHEER + C.s * .01; if (ch) { o.mouth = id === 'AP' ? 'yellT' : id === 'AD' ? 'roarT' : C.mouth[0]; o.brow = 'up'; air = Math.max(air, 26 * abs(sin((a - CHEER) * 9 + C.s))); over.push(...P_UP(sl, t)); }
      else if (!gh && a > HEAD + .2) { o.wide = 1; o.brow = 'worried'; over.push(...P_HEAD(sl)); } else { feet = air ? feet : runFeet(t, 6, .15); over.push(...P_IDLE(sl, t)); }
      if (id === 'AD' && a < HEAD + .4) o.look = [0, -1];
    } else if (k === 1) { face = gh ? 160 : 30; if (gh) { o.brow = 'up'; o.happy = 1; air = 26 * abs(sin((a - CHEER) * 9 + C.s)); over.push(...P_UP(sl, t)); } else { o.wide = 1; o.brow = 'worried'; over.push(...P_HEAD(sl)); } }
    else if (k === 2) { face = gh ? 220 : 120; if (T >= CARD) o.squint = .55; if (gh && id !== 'E2' && id !== 'E4' && id !== 'E6') { o.brow = 'angry'; o.browK = 1.1; air = 12 * abs(sin(t * 8)); over.push(...P_OUT(sl, t)); }
      else if (gh) { o.brow = 'up'; over.push(...P_UP(sl, t)); } else { o.brow = 'worried'; over.push(...P_HEAD(sl)); } }
    else if (k === 3) { face = 180; o.brow = 'worried'; o.browK = .9; o.look = [0, .1]; o.squint = .2;   // the semicircle at the edge of the box
      if (T >= SIL) inside.push(fearTint(.3)); if (T >= WIPE1) { o.brow = gh ? 'up' : 'angry'; o.squint = .45; }   /* the tension changes every face after the wipe (p.10) */ if (gh) over.push(...P_PRAY(sl)); else over.push(...P_HIPS(sl));
      if (T >= BAR) { if (gh) over.splice(0, 2, ...P_HEAD(sl)); else { over.splice(0, 2, ...P_UP(sl, t)); air = 30 * abs(sin(t * 9)); } } }
    else if (k === 4) { if (gh) { o.lie = true; feet = KNEEL; face = 83; o.brow = 'worried'; o.browK = 1.3; o.squint = .5; over.push(...P_HEAD(sl)); if (id === 'AP') { rot = -.5; } }
      else { const u = ease.o(seg(T, SB[6], SB[7])), q = C.pos[3]; X = lerp(q[0], p[0], u); D = lerp(q[1], p[1], u); face = 95; feet = runFeet(t, 10, .3); air = 20 * abs(sin(t * 10)); o.brow = 'up'; o.happy = 1; over.push(...P_UP(sl, t)); } }
    else { if (gh) { o.lie = true; feet = KNEEL; face = 90; o.brow = 'worried'; over.push(...P_HEAD(sl)); if (id === 'AP' || id === 'E2') { rot = (id === 'AP' ? -1.35 : 1.3); feet = [[-.9, .4], [-.8, .7]]; } }
      else { face = 100; air = 34 * abs(sin(t * 8.5)); feet = airFeet(abs(sin(t * 8.5))); o.brow = 'up'; o.happy = 1; over.push(...P_UP(sl, t)); } }
    o.face = face; o.under = under; o.over = over; o.props = props; o.inside = inside;
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }
  function stGK(T) {
    const s = scn(T), τ = hookτ(T), a = s <= 1 ? act(τ) : T, t = s <= 1 ? a : T, [bsx, bsy] = breath(t, 7);
    const o = mk('GK', KIT.GK, { lid: blink(t, 9), t }); const sl = SL.GK, glv = { sleeve: KIT.GK.shirt, k: 1.12 };
    let X = -6.6, D = 3.1, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 60; const over = [], under = [], props = [];
    if (s <= 1) { o.lie = true; rot = s === 0 ? 1.3 : .7; feet = [[-.9, .3], [-.95, .65]]; if (s === 1) { [X, D] = window.GK2 || [-5.9, -7.2]; rot = -1.25; face = 300; }   // the save: the keeper lies off his line, in the back at the side, dizzy
      Object.assign(o, { mouth: 'puffP', brow: a > HEAD ? 'flat' : 'worried', squint: .4, look: [.7, -.3], dizzy: s === 1 || a <= HEAD }); over.push(hand(-1, -.9, -.2, -1, 'open', glv), hand(1, .4, .9, .3, 'open', glv)); }
    else if (s === 2) { X = -4.2; D = 1.4; face = 40; Object.assign(o, { mouth: 'flatP', brow: T < CARD ? 'worried' : 'angry', look: [.6, 0] }); over.push(...P_HEAD(glv)); }
    else if (s === 3 || s === 4 || s === 5) { X = .2 + .55 * sin(T * 2.4); D = .9; face = 0; sy *= .95; feet = WIDE;
      const after = s === 5 && T >= BAR; Object.assign(o, { mouth: 'smugP', brow: after ? 'up' : 'angry', browK: .8, squint: after ? .2 : .35, look: [0, .1] });
      if (s === 5 && T > KICK) { const dv = ease.o(seg(T, KICK, KICK + .4)); X = lerp(.2 + .55 * sin(KICK * 2.4), -4.4, dv); rot = -.9 * dv * (T < BAR + .3 ? 1 : 1 - seg(T, BAR + .3, BAR + .6)); air = 60 * sin(PI * cl(dv * 1.2)); const bl = ballAt(T); if (bl) o.look = [cl((bl.X - X) / 3, -1, 1), cl(-(bl.H - 1.8) / 2, -1, 1)]; o.wide = 1; }
      if (after) { air = T > BAR + .5 ? 40 * abs(sin((T - BAR) * 8)) : 0; over.push(...P_UP(glv, t)); } else over.push(hand(-1, -1.25, .15, -.8, 'open', glv), hand(1, 1.25, .15, .8, 'open', glv)); }
    else { X = 0; D = 1.2; face = 30; Object.assign(o, { mouth: 'smugP', brow: 'up', happy: 1 }); air = 40 * abs(sin(T * 8)); over.push(...P_UP(glv, t)); }
    o.face = face; o.under = under; o.over = over; o.props = props; o.inside = [];
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }
  const CARDW = .74, CARDH = 1.04;
  function cardDraw(c, x, y, w, h, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(-w / 2 + w * .05, -h / 2 + w * .05, w, h, w * .08); c.fill();
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#FF3B3B'); g.addColorStop(.5, '#E2141E'); g.addColorStop(1, '#A80A12');
    c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .08); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-w * .42, -h * .44); c.lineTo(-w * .1, -h * .44); c.lineTo(-w * .42, h * .1); c.closePath(); c.fill();
    c.restore(); ob(c, 'card', x, y, Math.min(w, h) / 2);
  }
  function stREF(T) {
    const s = scn(T), τ = hookτ(T), a = s <= 1 ? act(τ) : T, t = s <= 1 ? a : T, [bsx, bsy] = breath(t, 5.1);
    const o = mk('REF', KIT.REF, { lid: blink(t, 6), t }); o.mid = [kitFront(KIT.REF, null, 'REF'), kitBack(KIT.REF, null, 'REF')]; const sl = SL.REF;
    let X = 7.5, D = 17, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, face = 200; const over = [], props = [];
    if (s === 0) { Object.assign(o, { mouth: 'chewT', look: [-.3, -.2] }); feet = runFeet(t, 7, .2); X = 7.5 - .6 * a; over.push(...P_IDLE(sl, t)); }
    else if (s === 1) return null;
    else if (s === 2) {
      const ru = ease.o(seg(T, SB[2], WHISTLE + .3)); X = lerp(8.5, 2.8, ru); D = lerp(17.5, 7.4, ru); face = lerp(200, 25, seg(T, WHISTLE + .2, WHISTLE + .5));
      const blow = T >= WHISTLE - .05 && T < WHISTLE + .45; if (ru < 1) { feet = runFeet(t, 13, .4); air = 14 * abs(sin(t * 13)); }
      Object.assign(o, { mouth: blow ? 'puffP' : 'tightT', mouthK: blow ? 1.2 : 1, brow: 'angry', browK: 1.1, squint: .45, look: [-.2, -.1] }); if (blow) props.push(whistleMouth(1));
      const pt = ease.o(seg(T, POINT0, POINT0 + .2)) * (1 - ease.io(seg(T, CARD - .35, CARD - .15)));
      if (T < CARD - .35) over.push(hand(-1, lerp(-1.0, -1.55, pt), lerp(.5, .35, pt), lerp(-.3, -1.55, pt), pt > .5 ? 'thumb' : 'fist', sl), hand(1, 1.0, .5, .3, 'fist', sl));
      else { const k = ease.o(seg(T, CARD - .35, CARD)), hx = lerp(1.0, .98, k), hy = lerp(.5, -.42, k), an = lerp(.3, -.25, k), sc = lerp(.45, 1, k);
        over.push(hand(-1, -1.0, .55, -.3, 'fist', sl));
        over.push((c, r) => { const w = CARDW * sc * r, h = CARDH * sc * r, cx = hx * r - .3 * r, cy = hy * r - h / 2 + .08 * r;
          GL(c, .82 * r, .22 * r, hx * r, hy * r, .36 * r, an, 'grip', sl); cardDraw(c, cx, cy, w, h, .06 * sin(T * 3) - .05); GL(c, 0, 0, hx * r, hy * r, .36 * r, an, 'grip', { noArm: true });
          if (T > CARD - .02 && T < CARD + .22) { const u = seg(T, CARD - .02, CARD + .2); c.save(); c.globalAlpha = sin(PI * u); c.strokeStyle = '#FFF3B0'; c.lineWidth = Math.max(4, w * .05); c.lineCap = 'round';
            for (let i = 0; i < 10; i++) { const a2 = i / 10 * TAU, r0 = Math.hypot(w, h) * .58, r1 = r0 * (1.15 + .25 * u); c.beginPath(); c.moveTo(cx + cos(a2) * r0, cy + sin(a2) * r0); c.lineTo(cx + cos(a2) * r1, cy + sin(a2) * r1); c.stroke(); } c.restore(); } }); }
    } else if (s <= 5) { X = 9.2; D = 15.0; face = 215; const blow = s === 5 && T > RUN - .2 && T < RUN + .3;
      Object.assign(o, { mouth: blow ? 'puffP' : 'flatP', brow: 'flat', squint: .35, look: [-.4, 0] }); if (blow) props.push(whistleMouth(1)); over.push(...P_IDLE(sl, t)); }
    else { X = 6.0; D = 7.2; face = 250; Object.assign(o, { mouth: s === 6 ? 'hmP' : 'lickP', brow: 'flat', look: [-.4, 0] }); over.push(...P_IDLE(sl, t)); }
    o.face = face; o.under = []; o.over = over; o.props = props; o.inside = [];
    return Object.assign(o, { X, D, airM: air * .0132, sx, sy, rot, feet });
  }

  // ---------- camera keys ----------  L: [px, pd, ph, ax, ad, ah, F, roll]
  function poseOf(k) { const [px, pd, ph, ax, ad, ah, F, roll = 0] = k.L, dx = ax - px, dd = ad - pd, dh = ah - ph;
    return { e: [px, pd, ph], psi: Math.atan2(dx, dd) / D2R, th: Math.atan2(dh, Math.hypot(dx, dd)) / D2R, F, roll }; }
  const C0 = [9.0, 3.3, 1.0, -.6, 2.2, 3.0, 900, 0], BARCAM = [5.0, 3.6, 2.9, 1.15, 0, 3.75, 1250, 0];
  const E = 1e-3;
  const CAMK = [
    { t: 0, L: C0 }, { t: SB[1] - E, L: [8.4, 3.1, 1.05, -.3, 2.0, 3.0, 950, 0], e: 'lin' },
    { t: SB[1], L: [1.2, 4.9, 1.8, .95, .45, 3.0, 860, 0] }, { t: SB[2] - E, L: [1.2, 4.8, 1.8, .95, .45, 3.0, 890, 0], e: 'lin' },
    { t: SB[2], L: [5.4, 15.2, 2.2, 2.8, 7.2, 2.5, 1000, 0] }, { t: PULL, L: [5.6, 15.6, 2.3, 2.8, 7.2, 2.7, 1050, 0], e: 'lin' },
    { t: SB[3] - E, L: [16, 46, 27, 0, 4, 0, 640, 0], e: 'io' },
    { t: SB[3], L: [-.6, 6.6, 1.9, -.3, 12.8, 2.2, 1000, 0] }, { t: SB[4] - E, L: [-.75, 8.0, 2.0, -.7, 14.0, 2.35, 1080, 0], e: 'lin' },
    { t: SB[4], L: [31.4, 17.6, 1.8, 39.0, 12.6, 2.1, 1150, 0] }, { t: SB[5] - E, L: [32.0, 17.1, 1.8, 39.0, 12.6, 2.1, 1250, 0], e: 'lin' },
    { t: SB[5], L: [3.2, 23.5, 3.0, -.9, 7, 1.9, 1150, 0] }, { t: KICK, L: [3.1, 22.8, 3.0, -.8, 6, 2.0, 1200, 0], e: 'lin' },
    { t: BAR - E, L: [3.0, 22.0, 3.0, -.4, 3, 2.4, 1300, 0], e: 'lin' },
    { t: BAR, L: BARCAM }, { t: BAR + .12, L: BARCAM, e: 'lin' }, { t: BAR + .5, L: [5.2, 3.4, 2.6, 1.6, -5, 8.5, 1000, 0], e: 'io' },   // cut on the drop: the bar close
    { t: SB[6] - E, L: [5.2, 3.4, 2.4, 2.6, -26, 34, 860, 0], e: 'o' },
    { t: SB[6], L: [17, 14.5, 2.0, 30.0, 11.6, 2.6, 1750, 0] }, { t: WHIP0, L: [17, 14.5, 2.0, 30.0, 11.6, 2.7, 1850, 0], e: 'lin' },
    { t: WHIP1, L: [17, 14.5, 2.0, .6, 11.8, 1.6, 1750, 0], e: 'io' }, { t: SB[7] - E, L: [17, 14.5, 2.0, .6, 11.8, 1.6, 1980, 0], e: 'o' },
    { t: SB[7], L: [36.9, 14.4, 2.4, 26.0, 10.0, 2.0, 1000, 0] }, { t: LW0, L: [35.6, 13.8, 2.3, 28.0, 10.8, 2.45, 1200, 0], e: 'io' },
    { t: END, L: C0, e: 'io' }];
  function camPose(T) {
    const ks = CAMK; if (T <= ks[0].t) return poseOf(ks[0]);
    for (let i = 1; i < ks.length; i++) if (T <= ks[i].t) { const a = ks[i - 1], b = ks[i], s = seg(T, a.t, b.t), u = b.e === 'lin' ? s : ease[b.e || 'io'](s);
      const p = poseOf(a), q = poseOf(b); let dp = q.psi - p.psi; dp = ((dp % 360) + 540) % 360 - 180;
      return { e: p.e.map((v, j) => lerp(v, q.e[j], u)), psi: p.psi + dp * u, th: lerp(p.th, q.th, u), F: Math.exp(lerp(Math.log(p.F), Math.log(q.F), u)), roll: lerp(p.roll, q.roll, u) }; }
    return poseOf(ks[ks.length - 1]);
  }
  function camAt(T) {
    const pose = camPose(T); let sx = 0, sy = 0;
    for (const [t0, a, d] of [[HAND, 14, .3], [CARD, 8, .2], [KICK, 9, .2], [BAR, 18, .3]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    { const k = seg(T, SIL, KICK) * (T < BAR ? 1 : 0) * 7; sx += k * sin(T * 47) * hash(Math.floor(T * 30)); sy += k * cos(T * 53) * hash(Math.floor(T * 30) + 7); }   // the tension shake grows in the silence
    const z = 1 + .08 * ease.o(seg(T, HAND, HAND + .08)) * (T < SB[2] ? 1 : 0) + .08 * (T >= BAR && T < SB[6] ? pulse(T - BAR, .015, .22) : 0) + .03 * pulse(T - CARD, .03, .12);
    return { pose, sx, sy, z };
  }

  // ---------- screen effects ----------
  const OFF = [];
  const off = (k, W, H) => { let o = OFF[k]; if (!o) o = OFF[k] = document.createElement('canvas'); if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } return o; };
  function darken(c, T, ks) {   // the silence: the picture dims smoothly (1.2 s), a heavy vignette; released on the bar
    const a = ease.io(seg(T, DARK0, DARK1)) * (T < BAR ? 1 : 0) * (scn(T) >= 3 && scn(T) <= 5 ? 1 : 0); if (a <= 0) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(6,8,24,${.38 * a})`; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 900, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,10,${.75 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function glitch(c, T, ks) {   // the hands: a hard white flash, sliced and shifted bands, a cyan / magenta split
    const u = T - HAND; if (u < -.02 || u > .2) return; const k = 1 - cl(u / .2), W = c.canvas.width, H = c.canvas.height, o = off('g', W, H), oc = o.getContext('2d');
    oc.clearRect(0, 0, W, H); oc.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 9; i++) { const y = Math.floor(hash(i * 3.3 + Math.floor(T * 60)) * H), h = Math.floor((.02 + .05 * hash(i * 7.1)) * H), dx = (hash(i * 5.7 + Math.floor(T * 60)) - .5) * 90 * ks * k;
      c.drawImage(o, 0, y, W, h, dx, y, W, h); }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 * k; c.filter = 'none';
    c.fillStyle = 'rgba(255,0,140,.25)'; c.fillRect(0, 0, W, H); c.drawImage(o, 14 * ks * k, 0); c.fillStyle = 'rgba(0,220,255,.2)'; c.fillRect(0, 0, W, H);
    c.globalAlpha = 1; c.fillStyle = `rgba(255,255,255,${.75 * pulse(u, .02, .06)})`; c.fillRect(0, 0, W, H);
    c.restore(); }
  function whipBlur(c, T, ks) {   // motion blur on the whip pans (twist, the loop)
    const k = Math.max(sin(PI * seg(T, WHIP0, WHIP1)), sin(PI * seg(T, LW0, END))) ; if (k < .05) return;
    const W = c.canvas.width, H = c.canvas.height, o = off('w', W, H), oc = o.getContext('2d'); oc.clearRect(0, 0, W, H); oc.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 1; i <= 5; i++) { c.globalAlpha = .22; c.drawImage(o, (T < LW0 ? -1 : 1) * i * 22 * k * ks, 0); } c.restore(); }
  function flash(c, T, ks) { const a = .2 * pulse(T - CARD, .02, .08) + .12 * pulse(T - KICK, .02, .06); if (a < .01) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function impact(c, T, x, y, t0, R0, hot = false) {
    const u = seg(T, t0 - .02, t0 + .25); if (u <= 0 || u >= 1) return; const a = Math.min(1, 2.5 * sin(PI * u)), R = R0 * (1 + .6 * u);
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + .3, r0 = R * .55, r1 = R * (1 + .3 * (i % 2)); c.strokeStyle = hot ? 'rgba(255,170,20,.9)' : INK; c.lineWidth = Math.max(5, R * (hot ? .13 : .1)); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); c.strokeStyle = hot ? '#FFFBE6' : '#FFF3B0'; c.lineWidth = Math.max(2.5, R * (hot ? .06 : .05)); c.stroke(); }
    c.restore(); }
  function sparks(c, T, x, y, s) {   // sparks off the steel bar
    const u = T - BAR; if (u < 0 || u > .6) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const an = -PI * (.1 + .8 * hash(i * 3.7)), v = (.6 + 1.2 * hash(i * 5.1)) * s * 3, px = x + cos(an) * v * u, py = y + sin(an) * v * u + 4 * s * u * u, L = 6 + 10 * hash(i);
      c.strokeStyle = `rgba(255,${200 + 55 * hash(i * 2) | 0},120,${1 - u / .6})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(an) * L, py - sin(an) * L); c.stroke(); }
    c.restore(); }

  // ---------- the words of the finale (Anton, as Greece; WORTH sky-blue) ----------
  const WORDS = [{ s: 'IT', t: VO + .02, row: 0 }, { s: 'WAS', t: VO + .18, row: 0 }, { s: 'WORTH', t: VO + .80, row: 1, key: true }, { s: 'IT.', t: VO + 1.26, row: 1 }];   // word starts in 01_uy_t1.wav
  function words(c, T) {
    if (scn(T) !== 7 || T < VO - .02) return;
    const rows = [{ y: 330, fs: 120 }, { y: 520, fs: 176 }];
    c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
    for (const [ri, R] of rows.entries()) { const ws = WORDS.filter(w => w.row === ri); c.font = FONT(R.fs); const sp = R.fs * .26, ww = ws.map(w => c.measureText(w.s).width), W = ww.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let x = 540 - W / 2;
      ws.forEach((w, i) => { if (T >= w.t - .01) { const u = T - w.t, cx = x + ww[i] / 2, sc = u < .12 ? .6 + .55 * ease.back(cl(u / .12)) : 1, hw = ww[i] / 2 + R.fs * .09, scl = Math.min(sc, (948 - cx) / hw, (cx - 56) / hw);
          c.save(); c.translate(cx, R.y - R.fs * .35); c.scale(scl, scl); c.rotate(w.key ? -.03 : 0);
          c.lineWidth = R.fs * .17; c.strokeStyle = '#000'; c.strokeText(w.s, -ww[i] / 2, R.fs * .35); c.fillStyle = w.key ? '#6CC8FF' : '#FFFFFF'; c.fillText(w.s, -ww[i] / 2, R.fs * .35);
          if (window.TL && c.globalAlpha >= .05) TL.text(c, w.s, -ww[i] / 2 - R.fs * .09, -R.fs * .5, ww[i] / 2 + R.fs * .09, R.fs * .45);
          c.restore(); }
        x += ww[i] + sp; }); }
    c.restore(); }

  // ---------- the frame ----------
  function world(c, T) {
    const s = scn(T), ta = s <= 1 ? act(hookτ(T)) : T;
    window.SG_NUMON = s === 5 && T < BAR;   // the back numbers go to the timeline only on the run-up (p.4: no 0.2 s flashes of «9» on turns)
    sky(c, ta); masts(c); stands(c, ta, ta); lamps(c);
    for (const bd of BOARDS) boardDraw(c, bd);
    pitch(c); hoardings(c, ta);
    beams(c, ease.io(seg(T, DARK0, DARK1)) * (s >= 3 && s <= 5 && T < BAR ? 1 : 0));
    const SU = stSU(T), GY = stGY(T), GK = stGK(T), REF = stREF(T), CS = Object.keys(CAST).map(id => stCast(id, T)).filter(Boolean), bl = ballAt(T);
    const ppl = [[SU, R_SU], [GY, R_GY], [GK, R_GK], [REF, R_REF], ...CS.map(p => [p, /^E/.test(p.id) ? R_E : R_PL])].filter(p => p[0]);
    ppl.forEach(([p, R]) => place(p, R));
    const items = [];
    for (const [P] of ppl) if (P.Z > .8) items.push({ z: P.Z, f: () => person(c, P) });
    if (bl && !bl.held && s === 1 && SU) { const a = act(T), w = heldW(a);   // the save: the ball flies into his palms (held: drawn by SU under his hands)
      if (w <= .98) items.push({ z: w > .02 ? SU.Z - .6 : toCam(bl.X, bl.D, bl.H)[2] - .05, f: () => { const [px, py, ps] = P3(bl.X, bl.D, bl.H), [ax, ay] = toScr(SU, 0, HOLDY), ar = HOLDR * SU.r * (SU.sx || 1);
        jabulani(c, lerp(px, ax, w), lerp(py, ay, w), lerp(Math.max(BR * ps, 22), ar, w), bl.rot, 'ball', null, 0); } }); }
    else if (bl && !bl.held) items.push({ z: toCam(bl.X, bl.D, bl.H)[2] - .05, f: () => drawBall(c, T, bl) });
    if (bl && bl.held) items.push({ z: toCam(bl.X, bl.D, bl.H)[2] - .6, f: () => drawBall(c, T, bl) });
    goalItems(c, items, 0, -1, netBulge(T), barShake(T)); goalItems(c, items, 105, 1, { a: 0, x: 0, h: 1 });
    tunnelItems(c, items); dugoutItems(c, items, T);
    for (const [X, D] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) items.push({ z: toCam(X, D, 1)[2], f: () => { const [x0, y0, s2] = P3(X, D, 0), [x1, y1] = P3(X, D, 1.6), [x2, y2] = P3(X + .7 * (1 + .2 * sin(T * 8)), D, 1.35), [x3, y3] = P3(X, D, 1.1);
      c.strokeStyle = '#EEE'; c.lineWidth = Math.max(1.5, .06 * s2); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.fillStyle = '#FFD21F'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); } });
    items.filter(i => i.z > NEAR).sort((a, b) => b.z - a.z).forEach(i => i.f());
    if (s === 5) { const [x, y, sc, Z] = P3(BARP[0], 0, GH); if (Z > NEAR) { impact(c, T, x, y, BAR, Math.max(60, 1.1 * sc), true); sparks(c, T, x, y, Math.max(12, sc * .4));   // a sharp local flash (<= .15 s), no full-frame veil
       const u = T - BAR; if (u >= 0 && u < .15) { const R = Math.max(90, 2.4 * sc), g = c.createRadialGradient(x, y, 0, x, y, R); c.save(); c.globalCompositeOperation = 'lighter'; g.addColorStop(0, `rgba(255,248,220,${.9 * pulse(u, .01, .035)})`); g.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore(); } } }
    if (s === 1 && SU && act(T) < HAND + .25) { const [x, y] = toScr(SU, 0, HOLDY); impact(c, T, x, y, HAND, 1.15 * HOLDR * SU.r); }
    return { SU, GY, GK, REF, bl };
  }
  function draw(c, T, ks = 1, camOverride = null) {
    T = Math.max(0, Math.min(T, END - 1e-6)); window.SGS_T = T;
    const cam = camOverride ? { pose: poseOf({ L: camOverride }), sx: 0, sy: 0, z: 1 } : camAt(T); setCam(cam.pose);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0A1236'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) TL.cam(cam.z);
    c.save(); c.translate(540 + cam.sx, 960 + cam.sy); c.rotate((cam.pose.roll || 0) * D2R); c.scale(cam.z, cam.z); c.translate(-540, -960);
    world(c, T);
    c.restore();
    darken(c, T, ks); flash(c, T, ks);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,5,25,.32)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    if (!camOverride) { glitch(c, T, ks); whipBlur(c, T, ks); }
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); words(c, T); c.restore();
  }

  const SPEECH = [...['AP', 'AD', 'GY'].map(who => ({ who, start: CHEER - .05, end: SB[2] })), ...['GY', 'AP', 'AD'].map(who => ({ who, start: SB[2], end: SB[3] })),
    { who: 'SU', start: SB[6], end: SB[7] }, { who: 'SU', start: VO, end: VO + 1.5 }];
  const tlMeta = () => ({ end: END, cuts: [SB[1], SB[2], SB[3], SB[4], SB[5], BAR, SB[6], SB[7]], scenes: [SB[1], SB[2], SB[3], SB[4], SB[5], SB[6], SB[7]], firstEvent: KNEE,
    title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: KNEE + .25, name: 'knee_clear' }, { start: HEAD - .45, end: HEAD + .4, name: 'header' }, { start: CHEER, end: SB[1] + .35, name: 'ghana_cheer' },
      { start: HAND - .1, end: FR2, name: 'hands_save' }, { start: WHISTLE, end: CARD - .35, name: 'whistle_points' }, { start: CARD - .35, end: SB[3], name: 'red_card' },
      { start: SB[2] + .1, end: SB[3], name: 'su_walks_off' }, { start: PLACE0, end: PLACE1, name: 'gy_places_ball' }, { start: WIPE0, end: WIPE1, name: 'gy_wipes_sweat' },
      { start: SB[4], end: SB[5], name: 'su_peeks_tunnel' }, { start: RUN, end: BAR, name: 'penalty_runup_kick' }, { start: BAR, end: SB[6], name: 'ball_up_night' },
      { start: SB[6], end: WHIP0, name: 'su_jumps' }, { start: WHIP1, end: SB[7], name: 'ghana_knees' }, { start: TURN0, end: TURN1, name: 'su_turns' }, { start: PALMS, end: WH0, name: 'su_palms_grin' }],
    effects: [{ start: HAND, end: HAND + .2, name: 'glitch_flash' }, { start: PULL, end: SB[3] - .3, name: 'cam_pull_out' },
      { start: BAR, end: BAR + .45, name: 'bar_flash_shake' }, { start: WHIP0, end: WHIP1, name: 'whip' }, { start: LW0, end: END, name: 'whip_loop' }],
    mustSee: [{ id: 'SU', from: .1, to: SB[1] }, { id: 'ball', from: .05, to: SB[1] }, { id: 'SU', from: SB[1], to: SB[2] }, { id: 'ball', from: SB[1], to: FR1 },
      { id: 'card', from: CARD, to: PULL }, { id: 'REF', from: WHISTLE, to: PULL }, { id: 'board', from: SB[3] - .25, to: SB[3], inFrame: true },
      { id: 'GY', from: PLACE1 + .05, to: SB[4] }, { id: 'SU', from: SB[4] + .05, to: SB[5] }, { id: 'num3', from: RUN + .1, to: KICK - .05 }, { id: 'ball', from: KICK + .12, to: BAR + 1.3 }, { id: 'bar', from: BAR - .3, to: BAR + .3 },
      { id: 'SU', from: SB[6] + .05, to: WHIP0 }, { id: 'GY', from: WHIP1 + .05, to: SB[7] }, { id: 'SU', from: SB[7], to: LW0 }] });
  return { draw, END, B, SB, tlMeta, ballAt, camAt, stSU, stGY, stGK, stREF, P3, KICK, BAR, HAND, CARD, VO, scn };
})();
