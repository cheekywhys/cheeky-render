// tools/arena/tug_art.js — long_squid_g2 drawing pieces (world 1920×1080 = the AI background scaled from 2048×1152):
// the background (axe painted out), the concrete + the pit below y 1080 (for the tilt down), the axe on two hydraulic pistons, a thick braided
// rope, the red mark, the chop, the speaker's sound waves, the rails redrawn over the guards, the board (LEFT + 4 team plates), the team draw
// panel, the big «LEFT» card, the view from the bottom of the pit. Needs d2/art.js, fr_art.js, fu_art.js, lib/clib.js, squid_art.js (SQA.label).
window.TGA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { grad, rgrad } = CLIB.U, seg = (t, a, b) => cl((t - a) / (b - a)), K = 1920 / 2048;
  const IMG = {}, load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  const S = x => x * K;   // source px → world px
  // ---------------- background
  function bg(c) { c.drawImage(IMG.bg, 0, 0, 1920, 1080); }
  // below y 1080: the two concrete blocks go on down (panels, bolts, darker with depth), the pit between them: navy → near-black + fog
  const SEAMS = [80, 328, 577, 1345, 1598, 1842];
  function below(c, y0, y1, t) {
    if (y1 <= 1080) return; const a = Math.max(1080, y0), b = y1;
    // 13.12 (owner: «a seam at 64–67 s»): the walls below the platforms continue the picture's own concrete — the band of world y 700…1080 of the
    // background is tiled down, every other copy mirrored, so the texture runs on across y 1080 without a seam; then darker with depth;
    // the pit keeps its dark at the join and goes to near-black.
    { const BY0 = 700, BH = 380, sy = BY0 / K, sh = BH / K;
      c.save(); c.beginPath(); c.rect(-10, a - 1, 1940, b - a + 2); c.clip();
      for (let n = 0, y = 1080; y < b; n++, y += BH) { if (y + BH < a) continue; c.save();
        if (n % 2 === 0) { c.translate(0, 2 * y + BH); c.scale(1, -1); c.drawImage(IMG.bg, 0, sy, 2048, sh, 0, y, 1920, BH); }   // mirrored: its top row = the picture's row at 1080
        else c.drawImage(IMG.bg, 0, sy, 2048, sh, 0, y, 1920, BH);
        c.restore(); }
      c.fillStyle = grad(c, 0, 1080, 0, 1980, [[0, 'rgba(8,10,16,0)'], [.35, 'rgba(8,10,16,.25)'], [1, 'rgba(8,10,16,.62)']]); c.fillRect(-10, a - 1, 1940, b - a + 2);
      c.fillStyle = grad(c, 0, 1080, 0, 1330, [[0, 'rgba(3,5,12,0)'], [1, 'rgba(3,5,12,1)']]); c.fillRect(712, a - 1, 496, b - a + 2);
      c.restore();
      for (let i = 0; i < 8; i++) { const fx = 760 + hash(i * 2.7) * 400 + 30 * sin(t * .3 + i), fy = 1250 + hash(i * 4.1) * 650 - 20 * sin(t * .25 + i * 2);
        c.fillStyle = rgrad(c, fx, fy, 0, 150, [[0, 'rgba(70,90,140,.16)'], [1, 'rgba(70,90,140,0)']]); c.fillRect(fx - 150, fy - 150, 300, 300); }
      return; }
    for (const [x0, x1] of [[0, 722], [1198, 1920]]) {
      c.fillStyle = grad(c, 0, 1080, 0, 1980, [[0, '#6E7076'], [.3, '#55585F'], [1, '#22252B']]); c.fillRect(x0, a - 1, x1 - x0, b - a + 2);
      c.strokeStyle = 'rgba(30,32,38,.55)'; c.lineWidth = 3; for (const sx of SEAMS) if (sx > x0 && sx < x1) { c.beginPath(); c.moveTo(sx, a); c.lineTo(sx, b); c.stroke(); }
      for (let y = 1180; y < b; y += 230) { c.strokeStyle = 'rgba(30,32,38,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
        c.fillStyle = 'rgba(40,42,48,.7)'; for (const sx of SEAMS) if (sx > x0 && sx < x1) for (const dx of [-60, 60]) { c.beginPath(); c.arc(sx + dx, y - 40, 4, 0, TAU); c.fill(); } }
      // cracks + water stains
      c.strokeStyle = 'rgba(25,25,30,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const sx = x0 + 40 + hash(i * 3.1 + x0) * (x1 - x0 - 80), sy = 1150 + hash(i * 5.3 + x0) * 700; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 14, sy + 40); c.lineTo(sx + 6, sy + 80); c.stroke(); } }
    // the inner side faces of the blocks (a thin darker strip along the pit)
    c.fillStyle = 'rgba(20,22,28,.55)'; c.fillRect(716, a - 1, 8, b - a + 2); c.fillRect(1196, a - 1, 10, b - a + 2);
    c.fillStyle = grad(c, 0, 1000, 0, 1900, [[0, '#0E1A3A'], [.5, '#070C1C'], [1, '#03050C']]); c.fillRect(724, a - 1, 472, b - a + 2);
    c.save(); c.beginPath(); c.rect(724, a, 472, b - a); c.clip(); for (let i = 0; i < 10; i++) { const fx = 760 + hash(i * 2.7) * 400 + 30 * sin(t * .3 + i), fy = 1150 + hash(i * 4.1) * 750 - 20 * sin(t * .25 + i * 2);
      c.fillStyle = rgrad(c, fx, fy, 0, 160, [[0, 'rgba(70,90,140,.20)'], [1, 'rgba(70,90,140,0)']]); c.fillRect(fx - 160, fy - 160, 320, 320); } c.restore();
  }
  // ---------------- the axe (blade + bracket) on two pistons: the painted rods end at y 294; the inner rods slide out with the drop
  const AXE = { x: S(806), y: S(306), w: S(436), h: S(226) }, RODS = [S(915), S(1127.5)], ROD_END = S(314);
  function axe(c, drop, shake, t) {
    const jx = shake ? 2.2 * sin(t * 90) : 0, jy = shake ? 1.5 * cos(t * 77) : 0, y = AXE.y + drop + jy;
    if (drop > .5) for (const rx of RODS) { const x = rx + jx, w = 19;
      c.fillStyle = grad(c, x - w / 2, 0, x + w / 2, 0, [[0, '#5E646C'], [.3, '#E6EAEE'], [.55, '#AEB5BD'], [1, '#4A4F56']]); c.fillRect(x - w / 2, ROD_END - 4, w, drop + 10);
      c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - w / 2, ROD_END - 4, w, drop + 10);
      c.fillStyle = '#3A3E44'; c.fillRect(x - w / 2 - 4, ROD_END - 6, w + 8, 6); }   // the collar at the end of the outer rod
    // its own soft shadow on the wall (the painted one was removed with the axe)
    c.save(); c.globalAlpha = .16; c.filter = 'blur(10px)'; c.fillStyle = '#0A1E5A'; c.beginPath(); c.ellipse(AXE.x + AXE.w / 2 + 14 + jx, y + AXE.h * .62 + 12, AXE.w * .44, AXE.h * .34, 0, 0, TAU); c.fill(); c.restore();
    c.drawImage(IMG.axe, AXE.x + jx, y, AXE.w, AXE.h);
    return { edgeY: y + S(528 - 306), x0: AXE.x + S(10), x1: AXE.x + AXE.w - S(10) };
  }
  // ---------------- the rope: a thick twisted rope along a polyline (smoothed), with an ink outline and twist marks
  function ropePath(pts) { const P = new Path2D(); if (pts.length < 2) return P; P.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; P.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    P.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); return P; }
  function rope(c, pts, o = {}) {
    if (!pts || pts.length < 2) return; const w = o.w || 9, P = ropePath(pts);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.shadow !== false) { c.strokeStyle = 'rgba(40,25,10,.25)'; c.lineWidth = w; c.save(); c.translate(0, 5); c.stroke(P); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = w + 3; c.stroke(P);
    c.strokeStyle = '#C89A5A'; c.lineWidth = w; c.stroke(P);
    c.strokeStyle = 'rgba(255,235,190,.55)'; c.lineWidth = w * .28; c.save(); c.translate(0, -w * .22); c.stroke(P); c.restore();
    // twist marks: short slanted dark strokes every ~11 px along the path
    c.strokeStyle = 'rgba(110,70,30,.85)'; c.lineWidth = 1.6;
    let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (L < .5) continue; const ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      for (let d = (11 - acc % 11); d < L; d += 11) { const x = x0 + ux * d, y = y0 + uy * d; c.beginPath(); c.moveTo(x - ux * 2 - uy * w * .45, y - uy * 2 + ux * w * .45); c.lineTo(x + ux * 2 + uy * w * .45, y + uy * 2 - ux * w * .45); c.stroke(); }
      acc += L; }
    c.restore();
  }
  // the red mark tied round the rope's middle: a knot + two short tails that flutter
  function mark(c, x, y, t, k = 1) {
    c.save(); c.translate(x, y);
    for (const s of [-1, 1]) { c.fillStyle = '#E2232E'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 4); const sw = 4 * sin(t * 6 + s);
      c.quadraticCurveTo(s * 8 + sw, 18, s * 6 + sw * 1.5, 34); c.lineTo(s * 13 + sw * 1.5, 31); c.quadraticCurveTo(s * 12 + sw, 16, 4 * s, 2); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#FF3B45'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-8, -9, 16, 18, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-5, -7, 3, 13); c.restore();
  }
  // the chop: a white flash, sparks, rope fibres flying (u 0..1 over .5 s)
  function chop(c, x, y, u) { if (u < 0 || u > 1) return; c.save();
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, 120, [[0, `rgba(255,255,240,${.95 * (1 - u)})`], [1, 'rgba(255,240,200,0)']]); c.fillRect(x - 130, y - 130, 260, 260);
    for (let i = 0; i < 14; i++) { const a = -PI / 2 + (hash(i * 2.1) - .5) * 2.6, d = 20 + 150 * ease.o(u) * (.5 + hash(i * 3.3)); c.strokeStyle = `rgba(255,${200 + 50 * hash(i)},120,${1 - u})`; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x + cos(a) * d * .7, y + sin(a) * d * .7); c.lineTo(x + cos(a) * d, y + sin(a) * d); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 12; i++) { const a = (hash(i * 5.7) - .5) * PI * 1.6 + (i % 2 ? 0 : PI), d = 10 + 70 * ease.o(u) * (.5 + hash(i * 1.9)), g = 120 * u * u; c.strokeStyle = `rgba(200,150,80,${1 - u})`; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x + cos(a) * d, y + sin(a) * d * .5 + g); c.lineTo(x + cos(a) * d + 6, y + sin(a) * d * .5 + g + 4); c.stroke(); }
    c.restore(); }
  // the speaker (top right) talks: three arcs pulse out of the horn
  const HORN = [S(1880), S(150)];
  function speakerWaves(c, t, k) { if (k <= 0) return; c.save(); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const ph = (t * 1.8 + i / 3) % 1, rr = 18 + 46 * ph; c.strokeStyle = `rgba(255,255,255,${.85 * k * (1 - ph)})`; c.lineWidth = 4;
      c.beginPath(); c.arc(HORN[0], HORN[1], rr, PI - .55, PI + .55); c.stroke(); } c.restore(); }
  // the rails of the guard cabins drawn again over the guards (so the guards stand INSIDE the cabin): source rects
  const RAILS = [[56, 430, 162, 40], [1834, 430, 162, 40]];
  function rails(c) { for (const [x, y, w, h] of RAILS) c.drawImage(IMG.bg, x, y, w, h, S(x), S(y), S(w), S(h)); }
  // ---------------- the board: [LEFT: N] [1 + 9 flags] [2 + …] [3 + …] [4 + …]; 5 % from the top (y 54), 58 px high
  const BY = 54, BH = 58, PL = [[96, 286], [302, 674], [682, 1054], [1062, 1434], [1442, 1814]];
  function board(c, t, o) {   // o = { teams, out: {id: t}, active: [teamA, teamB], alpha }
    c.save(); c.globalAlpha = o.alpha ?? 1;
    PL.forEach(([a, b], i) => { const act = i > 0 && o.active && o.active.includes(i); c.fillStyle = 'rgba(14,16,22,.92)'; c.beginPath(); c.roundRect(a, BY, b - a, BH, 10); c.fill();
      c.strokeStyle = act ? 'rgba(255,210,26,.95)' : 'rgba(255,59,48,.55)'; c.lineWidth = act ? 3 : 2; c.stroke(); if (window.TL && TL.box && (o.alpha ?? 1) > .7) TL.box(c, 'opaque:board', a, BY, b, BY + BH); });
    const all = [1, 2, 3, 4].flatMap(n => o.teams[n]), left = all.filter(id => !(o.out[id] != null && t >= o.out[id])).length;
    const last = Math.max(-9, ...all.map(id => o.out[id] != null && t >= o.out[id] ? o.out[id] : -9)), pop = cl(1 - (t - last) / .5), sc = 1 + .2 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(112, BY + BH / 2); c.scale(sc, sc); SQA.label(c, 'LEFT:', 0, 0, 26, { align: 'left', fill: '#FFFFFF' }); SQA.label(c, String(left), 88, 0, 32, { align: 'left', fill: pop > .3 ? '#FF3B30' : '#FFD21A' }); c.restore();
    for (let n = 1; n <= 4; n++) { const [a] = PL[n], act = o.active && o.active.includes(n);
      c.fillStyle = act ? '#FFD21A' : '#3A3E48'; c.beginPath(); c.arc(a + 24, BY + BH / 2, 17, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      SQA.label(c, String(n), a + 24, BY + BH / 2, 22, { fill: act ? '#14161C' : '#FFFFFF', stroke: act ? '#FFE680' : '#14161C' });
      o.teams[n].forEach((id, k) => { const fw = 33, fh = 22, cx = a + 50 + k * 35.5, cy = BY + (BH - fh) / 2, te = o.out[id], u = te != null ? cl((t - te) / .8) : 0;
        c.save(); c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, cy, Math.max(aw, fw), fh, {});
        if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, cy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,16,${.45 * u})`; c.fillRect(cx, cy, fw, fh); }
        c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.1; c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.stroke();
        if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 3.2; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 4;
          c.beginPath(); c.moveTo(cx - 2, cy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(cy - 2, cy + fh + 2, s1)); c.stroke();
          if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, cy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(cy + fh + 2, cy - 2, s2)); c.stroke(); } c.restore(); }
        if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(cx - 3, cy - 3, fw + 6, fh + 6, 4); c.stroke(); } }); }
    c.restore(); }
  // ---------------- the team draw (intro): a panel with 4 columns «TEAM n», the flags drop in one by one, then the panel flies up into the board
  function drawPanel(c, t, teams, T0 = 1.0, T1 = 6.6, T2 = 7.2) {
    if (t < T0 || t >= T2) return; const app = ease.o(seg(t, T0, T0 + .35)), go = ease.io(seg(t, T1, T2));
    const sc = (.85 + .15 * app) * (1 - .55 * go), cy = lerp(520, 90, go), a = app * (1 - seg(t, T1 + .3, T2));
    c.save(); c.globalAlpha = a; c.translate(960, cy); c.scale(sc, sc);
    c.fillStyle = 'rgba(10,11,16,.88)'; c.beginPath(); c.roundRect(-640, -250, 1280, 500, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.85)'; c.lineWidth = 5; c.stroke();
    if (window.TL && TL.box && a > .7) TL.box(c, 'opaque:panel', -640, -250, 640, 250);
    for (let n = 1; n <= 4; n++) { const x0 = -600 + (n - 1) * 305;
      SQA.label(c, `TEAM ${n}`, x0 + 135, -192, 40, { fill: '#FFD21A' });
      teams[n].forEach((id, k) => { const i = k * 4 + (n - 1), ta = T0 + .25 + i * .1, u = seg(t, ta, ta + .28); if (u <= 0) return;
        const fx = x0 + 30 + (k % 3) * 82, fy = -140 + Math.floor(k / 3) * 120, fw = 72, fh = 48, s2 = 1 + .5 * (1 - ease.o(u));
        c.save(); c.translate(fx + fw / 2, fy + fh / 2); c.scale(s2, s2); c.globalAlpha *= u;
        c.save(); c.beginPath(); c.roundRect(-fw / 2, -fh / 2, fw, fh, 5); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, -Math.max(aw, fw) / 2, -fh / 2, Math.max(aw, fw), fh, {}); c.restore();
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-fw / 2, -fh / 2, fw, fh, 5); c.stroke();
        SQA.label(c, String((window.SQUID_NUM || {})[id] || 0).padStart(3, '0'), 0, fh / 2 + 18, 18, { fill: '#FFFFFF' }); c.restore(); }); }
    c.restore(); }
  // ---------------- the big card «LEFT: N» (screen coords)
  function card(c, t, t0, n, x, y, t1 = 1e9) {
    if (t < t0 || t > t1) return; const u = seg(t, t0, t0 + .35), sc = .9 * (.5 + .5 * ease.o(u) + .1 * sin(PI * u)), a = cl(u * 3) * (1 - seg(t, t1 - .4, t1));
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,11,16,.84)'; c.beginPath(); c.roundRect(-280, -95, 560, 190, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.8)'; c.lineWidth = 5; c.stroke();
    if (window.TL && TL.box) TL.box(c, 'opaque:card', -280, -95, 280, 95);
    SQA.label(c, 'LEFT:', -95, 0, 96, { fill: '#FFFFFF' }); SQA.label(c, String(n), 165, 0, 120, { fill: '#FFD21A', glow: 'rgba(255,200,40,.35)' }); c.restore(); }
  // ---------------- the view from the bottom of the pit, looking up: four walls converge to the lit opening; vp = the vanishing point
  // fix1 (13.12): no more «corridor with a window». Looking up from the bottom of the SAME pit: two dark concrete walls (the platforms' blocks,
  // the same panels, seams and bolts as below y 1080 in the side view) rise to a light slit of sky between the platforms (TUGM.SLIT, narrower to
  // the top); the hazard stripes on both lips; in the slit, against the sky: the axe on its two rods and the cut end of the rope hanging over
  // the right lip. Dark at the bottom of the frame (the bottom of the pit), lit near the slit.
  const OPEN = [770, 300, 1150, 580];   // (old) kept for callers
  function pitBack(c, t, shake = 0) {
    const SL = TUGM.SLIT, X = TUGM.slitX, y0 = SL.y0, y1 = SL.y1;
    c.save(); c.translate(shake * sin(t * 70), shake * cos(t * 63));
    const slit = new Path2D(); slit.moveTo(SL.top[0], y0); slit.lineTo(SL.top[1], y0); slit.lineTo(SL.bot[1], y1); slit.lineTo(SL.bot[0], y1); slit.closePath();
    // 1. the sky in the slit: bright blue, light near the top, the painted clouds of the hall's wall, a glow
    c.save(); c.clip(slit);
    c.fillStyle = grad(c, 0, y0, 0, y1, [[0, '#EAF6FF'], [.35, '#9CD3FA'], [1, '#4E9BE0']]); c.fillRect(600, y0, 720, y1 - y0);
    for (let i = 0; i < 7; i++) { const cx = 700 + ((hash(i * 3.7) * 560 + t * 8) % 560), cy = 260 + i * 120 + 30 * hash(i * 5.1), cr = 34 + 26 * hash(i * 1.9); c.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, rr] of [[-1, .2, .7], [0, 0, 1], [1, .15, .75], [.45, -.35, .6]]) { c.beginPath(); c.arc(cx + dx * cr, cy + dy * cr, rr * cr, 0, TAU); c.fill(); } }   // clouds in the sky
    // the axe seen from below, against the sky: two rods up out of the frame, the blade dark with a lit rim (swinging a little after the cut)
    const sw = .04 * sin(t * 2.1), aw = 280, ah = aw * AXE.h / AXE.w, ax = 960, ay = 70;
    c.save(); c.translate(ax, ay); c.rotate(sw);
    for (const rx of [-.25, .24]) { c.fillStyle = '#3B4048'; c.fillRect(rx * aw - 7, -400, 14, 400 + ah * .2); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(rx * aw - 7, -400, 14, 400 + ah * .2); }
    c.filter = 'brightness(.55) saturate(.6)'; c.drawImage(IMG.axe, -aw / 2, 0, aw, ah); c.filter = 'none';
    c.strokeStyle = 'rgba(255,250,235,.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, ah * .55, aw * .43, ah * .42, 0, .15 * PI, .85 * PI); c.stroke();   // the lit edge
    c.restore();
    // a glow from the sky
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 960, 200, 0, 520, [[0, 'rgba(255,255,240,.35)'], [1, 'rgba(255,255,240,0)']]); c.fillRect(600, y0, 720, y1 - y0); c.globalCompositeOperation = 'source-over';
    c.restore();
    // 2. the two walls: concrete, dark far from the slit (the bottom of the pit is near the camera), lit along the lips
    for (const side of [0, 1]) { const outer = side ? 1940 : -20, P = new Path2D(); P.moveTo(outer, y0); P.lineTo(SL.top[side], y0); P.lineTo(SL.bot[side], y1); P.lineTo(outer, y1); P.closePath();
      c.save(); c.clip(P);
      c.fillStyle = grad(c, side ? 1920 : 0, 0, side ? SL.top[1] : SL.top[0], 0, [[0, '#07080C'], [.55, '#24272E'], [.86, '#4B4F57'], [1, '#6E727A']]); c.fillRect(-20, y0, 1960, y1 - y0);
      c.fillStyle = grad(c, 0, y0, 0, y1, [[0, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.6)']]); c.fillRect(-20, y0, 1960, y1 - y0);   // darker toward the bottom of the frame
      // seams along the pit (lines parallel to the lip, closer near the lip) + seams across (to the lip) + bolts + stains
      const along = [.06, .14, .26, .42, .64, .92];
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3;
      for (const f of along) { c.beginPath(); for (let y = y0; y <= y1; y += 40) { const x = lerp(X(y, side), outer, f); y === y0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
      for (let j = 0; j < 7; j++) { const y = 60 + j * 170, x0 = X(y, side); c.beginPath(); c.moveTo(x0, y); c.lineTo(outer, y + (y - 300) * .55); c.stroke(); }
      c.fillStyle = 'rgba(20,22,28,.75)';
      for (let j = 0; j < 7; j++) for (const f of [.1, .2, .34, .53, .78]) { const y = 60 + j * 170 + 30 + 18 * f, x = lerp(X(y, side), outer, f); c.beginPath(); c.arc(x, y + (y - 300) * .55 * f, 2.5 + 6 * f, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(15,15,20,.4)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const y = 120 + hash(i * 4.4 + side) * 850, f = .15 + .6 * hash(i * 2.9 + side), x = lerp(X(y, side), outer, f); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 50); c.lineTo(x + 6, y + 110); c.stroke(); }
      // the light from the slit grazing the wall near the lip
      c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, side ? SL.top[1] : SL.top[0], 0, side ? SL.top[1] + 260 : SL.top[0] - 260, 0, [[0, 'rgba(190,215,255,.22)'], [1, 'rgba(190,215,255,0)']]); c.fillRect(-20, y0, 1960, y1 - y0);
      c.restore();
      // the lip: a hazard stripe along the slit edge (the platform's yellow-black edge seen from below)
      c.save(); const lp = new Path2D(), wT = 14, wB = 34, sg = side ? 1 : -1; lp.moveTo(SL.top[side], y0); lp.lineTo(SL.top[side] + sg * wT, y0); lp.lineTo(SL.bot[side] + sg * wB, y1); lp.lineTo(SL.bot[side], y1); lp.closePath(); c.clip(lp);
      c.fillStyle = '#F2C21B'; c.fillRect(-20, y0, 1960, y1 - y0); c.fillStyle = '#1A1A1A'; for (let y = y0 - 60; y < y1 + 60; y += 44) { c.beginPath(); c.moveTo(600, y); c.lineTo(1320, y + 90); c.lineTo(1320, y + 112); c.lineTo(600, y + 22); c.closePath(); c.fill(); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(SL.top[side], y0); c.lineTo(SL.bot[side], y1); c.stroke(); }
    // 3. the cut end of the rope hanging over the right lip into the slit (the winners' piece), swinging
    { const lx = X(330, 1), sw2 = 26 * sin(t * 2.3); const pts = [[lx + 40, 300], [lx - 4, 335], [lx - 30 + sw2 * .3, 420], [lx - 60 + sw2 * .7, 520], [lx - 70 + sw2, 600]];
      rope(c, pts, { w: 16, shadow: false }); const e = pts[pts.length - 1];
      c.strokeStyle = '#C89A5A'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] + i * 7 + sw2 * .2, e[1] + 18 + 5 * Math.abs(i)); c.stroke(); } }   // frayed end
    // 4. dust in the light + a vignette (the bottom of the pit)
    for (let i = 0; i < 26; i++) { const x = 700 + hash(i * 3.3) * 520 + 20 * sin(t * .7 + i), y = (hash(i * 7.1) * 1100 + t * 30 * (.5 + hash(i))) % 1100; c.fillStyle = `rgba(255,250,230,${.25 + .3 * hash(i * 1.7)})`; c.beginPath(); c.arc(x, y, 1.5 + 2 * hash(i * 9.1), 0, TAU); c.fill(); }
    c.fillStyle = rgrad(c, 960, 420, 500, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]); c.fillRect(-20, -20, 1960, 1120);
    c.restore();
  }
  return { IMG, load, bg, below, axe, AXE, rope, ropePath, mark, chop, speakerWaves, HORN, rails, board, drawPanel, card, pitBack, OPEN, S };
})();
