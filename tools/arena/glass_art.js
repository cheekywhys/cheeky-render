// tools/arena/glass_art.js — long_squid_g3 drawing pieces (world 1920×1080 = notes/refs/squid/squid_glass_ai.png scaled from 2048×1152):
// the background + life (fog drifting under the bridge, dust in the spotlight beams), the bridge (20 rows × 2 panes, steel beams at the back,
// the middle and the front, thin cross members), light transparent panes with the spotlights' glare, the crack that runs over a pane,
// the shatter (shards fly and fall), the broken frame with its jagged teeth, the board (LEFT + 18 flags in the order + the timer 03:00),
// the draw panel, the big «LEFT» card, the cabin rails redrawn over the guards. Needs d2/art.js, fr_art.js, fu_art.js, lib/clib.js, squid_art.js, glass_model.js.
window.GLA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { grad, rgrad } = CLIB.U, seg = (t, a, b) => cl((t - a) / (b - a)), M = GLM, K = M.K;
  const IMG = {}, load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  const S = x => x * K;
  // ---------------- background + life
  const BEAMS = [S(620), S(1022), S(1428)];   // the three middle spotlights (source x) — their light falls on the bridge
  function bg(c, t) {
    c.drawImage(IMG.bg, 0, 0, 1920, 1080);
    // fog drifting slowly under the bridge (the abyss), dust motes in the beams
    c.save(); c.beginPath(); c.rect(240, 620, 1440, 460); c.clip();
    for (let i = 0; i < 9; i++) { const fx = 330 + hash(i * 2.7) * 1260 + 40 * sin(t * .21 + i * 1.7), fy = 760 + hash(i * 4.1) * 280 + 14 * sin(t * .17 + i);
      c.fillStyle = rgrad(c, fx, fy, 0, 190, [[0, 'rgba(90,110,200,.12)'], [1, 'rgba(90,110,200,0)']]); c.fillRect(fx - 190, fy - 190, 380, 380); }
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const bx = BEAMS[i % 3], h = hash(i * 3.17), y = 140 + ((h * 900 + t * (8 + 10 * hash(i * 1.3))) % 420), spread = (y - 110) * .32, x = bx + (hash(i * 5.3) - .5) * 2 * spread + 6 * sin(t * .7 + i);
      const a = .25 + .35 * (.5 + .5 * sin(t * 1.3 + i * 2.1)); c.fillStyle = `rgba(220,235,255,${a * .55})`; c.beginPath(); c.arc(x, y, 1.1 + hash(i * 7.7) * 1.3, 0, TAU); c.fill(); }
    c.restore();
  }
  const RAILS = [[48, 430, 154, 38], [1851, 430, 152, 38]];
  function rails(c) { for (const [x, y, w, h] of RAILS) c.drawImage(IMG.bg, x, y, w, h, S(x), S(y), S(w), S(h)); }
  // ---------------- the bridge geometry: lane 0 (far) y 568…588, lane 1 (near) y 592…612; beams 564/588/612 (+ the front face to 621)
  const LANE = [[568.5, 587.5], [592.5, 611.5]], ex = (i, y) => lerp(M.xL(y), M.xR(y), i / M.ROWS);
  const corners = (r, lane, ins = 1.6) => { const [y0, y1] = LANE[lane]; return [[ex(r, y0) + ins, y0], [ex(r + 1, y0) - ins, y0], [ex(r + 1, y1) - ins, y1], [ex(r, y1) + ins, y1]]; };
  const map = (P, s, u) => { const top = [lerp(P[0][0], P[1][0], s), lerp(P[0][1], P[1][1], s)], bot = [lerp(P[3][0], P[2][0], s), lerp(P[3][1], P[2][1], s)]; return [lerp(top[0], bot[0], u), lerp(top[1], bot[1], u)]; };
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const spot = x => BEAMS.reduce((a, b) => a + Math.exp(-Math.pow((x - b) / 130, 2)), 0);
  function beam(c, y, x0, x1, th, face = 0) {   // a steel beam along the bridge at depth y: top strip + (front) face
    c.fillStyle = grad(c, 0, y - th / 2, 0, y + th / 2, [[0, '#C9D2DE'], [.5, '#7D8796'], [1, '#4A5260']]); c.fillRect(x0, y - th / 2, x1 - x0, th);
    if (face) { c.fillStyle = grad(c, 0, y + th / 2, 0, y + th / 2 + face, [[0, '#5B6473'], [1, '#2C313B']]); c.fillRect(x0, y + th / 2, x1 - x0, face);
      c.fillStyle = 'rgba(200,210,225,.55)'; for (let x = x0 + 14; x < x1; x += 34) { c.beginPath(); c.arc(x, y + th / 2 + face / 2, 1.3, 0, TAU); c.fill(); } }   // rivets
    c.strokeStyle = 'rgba(10,12,20,.8)'; c.lineWidth = 1; c.strokeRect(x0, y - th / 2, x1 - x0, th + face); }
  function paneGlass(c, P, r, lane, t) {
    const cx = (P[0][0] + P[2][0]) / 2, sh = spot(cx);
    poly(c, P); c.fillStyle = grad(c, P[0][0], P[0][1], P[2][0], P[2][1], [[0, `rgba(215,242,255,${.40 + .18 * sh})`], [.55, `rgba(160,215,255,${.24 + .12 * sh})`], [1, `rgba(120,190,255,${.30 + .1 * sh})`]]); c.fill();
    // the spotlight glare: a soft white bloom on the panes under the beams
    if (sh > .05) { c.save(); poly(c, P); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${.22 * sh})`; c.fill(); c.restore(); }
    // two thin diagonal glints, shimmering a little
    c.save(); poly(c, P); c.clip(); const g0 = .18 + .5 * hash(r * 3.1 + lane), a = .55 + .25 * sin(t * 1.6 + r * .9 + lane * 2);
    c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2.2; c.beginPath(); const p1 = map(P, g0, -.1), p2 = map(P, g0 + .16, 1.1); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
    c.lineWidth = 1; c.beginPath(); const q1 = map(P, g0 + .12, -.1), q2 = map(P, g0 + .22, 1.1); c.moveTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.stroke(); c.restore();
    poly(c, P); c.strokeStyle = 'rgba(235,250,255,.85)'; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = 'rgba(140,210,255,.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(P[3][0], P[3][1] + 1); c.lineTo(P[2][0], P[2][1] + 1); c.stroke(); }   // the near edge: the glass thickness
  // the crack: rays from the impact (unit square of the pane), each a polyline with kinks; rings after half way
  function rays(seed, imp) { const out = []; const n = 9;
    for (let i = 0; i < n; i++) { const a = (i + .3 * hash(seed + i * 1.7)) / n * TAU, pts = [imp]; let p = imp;
      for (let k = 1; k <= 4; k++) { const aa = a + (hash(seed + i * 3.3 + k) - .5) * .6, d = .16 + .06 * hash(seed + i + k * 2.2); p = [p[0] + cos(aa) * d, p[1] + sin(aa) * d * 2.4]; pts.push(p); }
      out.push(pts); } return out; }
  const inUnit = p => [cl(p[0], -.02, 1.02), cl(p[1], -.05, 1.05)];
  function crack(c, P, att, u, t) {
    const imp = [.5 + .12 * (hash(att.row * 1.9) - .5), .5], R = rays(att.row * 7.7 + att.lane, imp);
    c.save(); poly(c, P); c.clip();
    c.fillStyle = `rgba(255,255,255,${.16 * u})`; poly(c, P); c.fill();   // the glass goes milky with stress
    const draw = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
      for (const pts of R) { const L = pts.length - 1, upto = ease.o(u) * L; c.beginPath(); let q = map(P, ...inUnit(pts[0])); c.moveTo(q[0], q[1]);
        for (let k = 1; k <= Math.ceil(upto); k++) { const f = Math.min(1, upto - (k - 1)), a = pts[k - 1], b = pts[k], m = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; q = map(P, ...inUnit(m)); c.lineTo(q[0], q[1]); } c.stroke(); }
      if (u > .45) { const rr = .2 * seg(u, .45, 1); for (let i = 0; i < R.length; i++) { const a = R[i][1], b = R[(i + 1) % R.length][1]; if (hash(i * 4.4 + att.row) < .35) continue;
          const pa = map(P, ...inUnit([lerp(imp[0], a[0], rr / .2), lerp(imp[1], a[1], rr / .2)])), pb = map(P, ...inUnit([lerp(imp[0], b[0], rr / .2), lerp(imp[1], b[1], rr / .2)])); c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke(); } } };
    // fix1: thicker and brighter — a dark edge, a soft white glow, a bright white core (reads at ×3)
    draw('rgba(15,30,60,.6)', 3.6); c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(1.5px)'; draw(`rgba(200,235,255,${.55 + .2 * sin(t * 30)})`, 4.2); c.restore(); draw(`rgba(255,255,255,${.9 + .1 * sin(t * 40)})`, 1.9);
    c.restore();
    // a tiny white flash at the impact on the first frames
    const ip = map(P, ...imp); if (u < .15) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, ip[0], ip[1], 0, 26, [[0, `rgba(255,255,255,${.8 * (1 - u / .15)})`], [1, 'rgba(255,255,255,0)']]); c.fillRect(ip[0] - 26, ip[1] - 26, 52, 52); c.restore(); }
  }
  // the shards: pieces between the rays (inner + outer ring), flying out and down; w = time since the shatter
  function shardsOf(P, att) { const imp = [.5 + .12 * (hash(att.row * 1.9) - .5), .5], R = rays(att.row * 7.7 + att.lane, imp), out = [];
    for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length];
      for (const [k0, k1] of [[0, 2], [2, 4]]) { const pts = [a[k0], a[k1], b[k1], b[k0]].map(p => map(P, ...inUnit(p))); const cx = pts.reduce((s, p) => s + p[0], 0) / 4, cy = pts.reduce((s, p) => s + p[1], 0) / 4;
        const h1 = hash(i * 3.7 + k0 + att.row), h2 = hash(i * 5.1 + k1 + att.lane * 3); out.push({ pts: pts.map(p => [p[0] - cx, p[1] - cy]), cx, cy, vx: (cx - map(P, ...imp)[0]) * 2.2 + (h1 - .5) * 50, vy: -60 - 90 * h2, spin: (h1 - .5) * 9, g: 900 + 300 * h2 }); } }
    return out; }
  const SH = new Map();
  function shards(c, P, att, w) { if (w < 0 || w > 2.2) return; let L = SH.get(att); if (!L) { L = shardsOf(P, att); SH.set(att, L); }
    for (const s of L) { const x = s.cx + s.vx * w, y = s.cy + s.vy * w + .5 * s.g * w * w; if (y > 1500) continue;
      c.save(); c.translate(x, y); c.rotate(s.spin * w); c.scale(1, .55 + .45 * Math.abs(sin(s.spin * w * .7 + 1)));
      poly(c, s.pts); c.fillStyle = 'rgba(200,235,255,.55)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.2; c.stroke();
      if (Math.abs(sin(s.spin * w * 2)) > .8) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.7)'; poly(c, s.pts); c.fill(); }
      c.restore(); }
    if (w < .35) { c.save(); c.globalCompositeOperation = 'lighter'; const ip = map(P, .5, .5);   // glitter burst
      for (let i = 0; i < 26; i++) { const a = hash(i * 2.3 + att.row) * TAU, d = 10 + 90 * ease.o(w / .35) * hash(i * 4.1), x = ip[0] + cos(a) * d, y = ip[1] + sin(a) * d * .6 + 120 * w * w;
        c.fillStyle = `rgba(230,250,255,${1 - w / .35})`; c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
      c.fillStyle = rgrad(c, ip[0], ip[1], 0, 70, [[0, `rgba(255,255,255,${.7 * (1 - w / .35)})`], [1, 'rgba(255,255,255,0)']]); c.fillRect(ip[0] - 70, ip[1] - 70, 140, 140); c.restore(); } }
  function brokenFrame(c, P, r, lane) {   // the empty frame: a few jagged teeth of glass left along the edges
    c.fillStyle = 'rgba(205,238,255,.6)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .8;
    const edges = [[P[0], P[1]], [P[1], P[2]], [P[2], P[3]], [P[3], P[0]]], ctr = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2];
    edges.forEach(([a, b], e) => { const n = e % 2 ? 2 : 5; for (let i = 0; i < n; i++) { const h = hash(r * 9.1 + lane * 3 + e * 1.7 + i), s0 = (i + .1) / n, s1 = (i + .9) / n, sm = (s0 + s1) / 2, dep = (.06 + .16 * h);
      const p0 = [lerp(a[0], b[0], s0), lerp(a[1], b[1], s0)], p1 = [lerp(a[0], b[0], s1), lerp(a[1], b[1], s1)], pm = [lerp(a[0], b[0], sm), lerp(a[1], b[1], sm)], tip = [lerp(pm[0], ctr[0], dep), lerp(pm[1], ctr[1], dep)];
      poly(c, [p0, tip, p1]); c.fill(); c.stroke(); } }); }
  // the whole bridge plane (panes + beams); P = GLM.panes(t)
  function bridge(c, t, P) {
    const x0 = M.xL(564), x1 = M.xR(564);
    // the bridge's soft shadow/under-glow on the fog below
    c.save(); c.globalAlpha = .22; c.translate(960, 618); c.scale(1, .09); c.fillStyle = rgrad(c, 0, 0, 0, 760, [[0, 'rgba(150,210,255,.6)'], [1, 'rgba(150,210,255,0)']]); c.fillRect(-760, -760, 1520, 1520); c.restore();
    for (let r = 0; r < M.ROWS; r++) for (const lane of [0, 1]) { const Q = corners(r, lane), st = P[r][lane];
      if (st.st === 'broken') brokenFrame(c, Q, r, lane); else { paneGlass(c, Q, r, lane, t); if (st.st === 'crack') crack(c, Q, st.att, st.u, t); } }
    // cross members between the rows (thin), then the three long beams
    c.strokeStyle = '#3B4250'; c.lineWidth = 2.6; for (let i = 0; i <= M.ROWS; i++) { c.beginPath(); c.moveTo(ex(i, 564), 564); c.lineTo(ex(i, 614), 614); c.stroke(); }
    c.strokeStyle = 'rgba(200,210,225,.6)'; c.lineWidth = .8; for (let i = 0; i <= M.ROWS; i++) { c.beginPath(); c.moveTo(ex(i, 564) - 1, 564); c.lineTo(ex(i, 614) - 1, 614); c.stroke(); }
    beam(c, 566, x0 - 4, x1 + 4, 4); beam(c, 590, M.xL(590) - 4, M.xR(590) + 4, 4); beam(c, 613.5, M.xL(614) - 4, M.xR(614) + 4, 5, 7);
  }
  // ---------------- the board: one plate [LEFT: N] [18 flags in the order, numbers under] [the timer]; 5 % from the top (y 54), 62 high
  const BY = 54, BH = 62, PX = [96, 1824];
  const fmtTime = s => { s = Math.max(0, Math.ceil(s - 1e-6)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  function board(c, t, o) {   // o = { order, out: {id: t}, alpha, timer (s left) }
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(14,16,22,.9)'; c.beginPath(); c.roundRect(PX[0], BY, PX[1] - PX[0], BH, 10); c.fill(); c.strokeStyle = 'rgba(255,59,48,.55)'; c.lineWidth = 2; c.stroke();
    if (window.TL && TL.box && (o.alpha ?? 1) > .7) TL.box(c, 'opaque:board', PX[0], BY, PX[1], BY + BH);
    const ids = o.order, left = ids.filter(id => !(o.out[id] != null && t >= o.out[id])).length, last = Math.max(-9, ...ids.map(id => o.out[id] != null && t >= o.out[id] ? o.out[id] : -9)), pop = cl(1 - (t - last) / .5);
    const sc = 1 + .2 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(114, BY + BH / 2); c.scale(sc, sc); SQA.label(c, 'LEFT:', 0, 0, 26, { align: 'left', fill: '#FFFFFF' }); SQA.label(c, String(left), 88, 0, 32, { align: 'left', fill: pop > .3 ? '#FF3B30' : '#FFD21A' }); c.restore();
    const fw = 46, fh = 28, gx = 9.5, X0 = 296, fy = BY + 6;
    ids.forEach((id, i) => { const cx = X0 + i * (fw + gx), te = o.out[id], u = te != null ? cl((t - te) / .8) : 0;
      c.save(); c.beginPath(); c.roundRect(cx, fy, fw, fh, 3); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, fy, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, fy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,16,${.45 * u})`; c.fillRect(cx, fy, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.1; c.beginPath(); c.roundRect(cx, fy, fw, fh, 3); c.stroke();
      SQA.label(c, String(i + 1), cx + fw / 2, BY + BH - 13, 15, { fill: u > 0 ? '#8A8E98' : '#FFE6A0' });
      if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 3.4; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 4;
        c.beginPath(); c.moveTo(cx - 2, fy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(fy - 2, fy + fh + 2, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, fy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(fy + fh + 2, fy - 2, s2)); c.stroke(); } c.restore(); }
      if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(cx - 3, fy - 3, fw + 6, fh + 6, 4); c.stroke(); }
      if (o.lead === id) { c.strokeStyle = 'rgba(255,210,26,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 6, BY + BH - 3); c.lineTo(cx + fw - 6, BY + BH - 3); c.stroke(); } });
    // the timer: red LED digits; under 30 s it blinks brighter
    const px = 1652, py = BY + 7, pw = 156, ph = 48, s = o.timer, hot = s < 30.5 && s > 0, blink = hot ? .55 + .45 * (sin(t * 9) > 0 ? 1 : 0) : 1;
    c.fillStyle = '#0A0B0E'; c.beginPath(); c.roundRect(px, py, pw, ph, 6); c.fill(); c.strokeStyle = hot ? 'rgba(255,59,48,.95)' : 'rgba(255,59,48,.55)'; c.lineWidth = hot ? 2.5 : 1.5; c.stroke();
    c.save(); c.globalAlpha *= blink; c.shadowColor = 'rgba(255,40,30,.8)'; c.shadowBlur = hot ? 14 : 8; SQA.seven(c, px + 16, py + 7, 34, fmtTime(s)); c.restore();
    if (window.TL && TL.text) TL.text(c, fmtTime(s), px, py, px + pw, py + ph);
    c.restore(); }
  // ---------------- the draw (intro): 18 numbered cells, the flags drop in one by one (the order of going out), then the panel flies up into the board
  function drawPanel(c, t, order, T0 = .6, T1 = 5.4, T2 = 6.0) {   // fix2: 0.6–6.0 s (was 1.0–7.2)
    if (t < T0 || t >= T2) return; const app = ease.o(seg(t, T0, T0 + .35)), go = ease.io(seg(t, T1, T2));
    const sc = (.85 + .15 * app) * (1 - .55 * go), cy = lerp(520, 90, go), a = app * (1 - seg(t, T1 + .3, T2));
    c.save(); c.globalAlpha = a; c.translate(960, cy); c.scale(sc, sc);
    c.fillStyle = 'rgba(10,11,16,.88)'; c.beginPath(); c.roundRect(-640, -260, 1280, 520, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.85)'; c.lineWidth = 5; c.stroke();
    if (window.TL && TL.box && a > .7) TL.box(c, 'opaque:panel', -640, -260, 640, 260);
    SQA.label(c, 'THE ORDER', 0, -205, 46, { fill: '#FFD21A' });
    order.forEach((id, i) => { const col = i % 6, row = Math.floor(i / 6), x = -540 + col * 216, y = -110 + row * 130, ta = T0 + .4 + i * .22, u = seg(t, ta, ta + .28);
      c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(x - 92, y - 52, 184, 108, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke();
      SQA.label(c, String(i + 1), x - 52, y + 2, 44, { fill: u > 0 ? '#FFFFFF' : 'rgba(255,255,255,.35)' });
      if (u <= 0) return; const fw = 78, fh = 52, s2 = 1 + .5 * (1 - ease.o(u));
      c.save(); c.translate(x + 30, y + 2); c.scale(s2, s2); c.globalAlpha *= u;
      c.save(); c.beginPath(); c.roundRect(-fw / 2, -fh / 2, fw, fh, 5); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, -Math.max(aw, fw) / 2, -fh / 2, Math.max(aw, fw), fh, {}); c.restore();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-fw / 2, -fh / 2, fw, fh, 5); c.stroke(); c.restore(); });
    c.restore(); }
  function card(c, t, t0, n, x, y, t1 = 1e9) {
    if (t < t0 || t > t1) return; const u = seg(t, t0, t0 + .35), sc = .9 * (.5 + .5 * ease.o(u) + .1 * sin(PI * u)), a = cl(u * 3) * (1 - seg(t, t1 - .4, t1));
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,11,16,.84)'; c.beginPath(); c.roundRect(-280, -95, 560, 190, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.8)'; c.lineWidth = 5; c.stroke();
    if (window.TL && TL.box) TL.box(c, 'opaque:card', -280, -95, 280, 95);
    SQA.label(c, 'LEFT:', -95, 0, 96, { fill: '#FFFFFF' }); SQA.label(c, String(n), 165, 0, 120, { fill: '#FFD21A', glow: 'rgba(255,200,40,.35)' }); c.restore(); }
  return { IMG, load, bg, rails, bridge, corners, shards, board, drawPanel, card, fmtTime, map };
})();
