// d2/db_scenes.js — delete_blue_remake_1 «DELETE BLUE?» (remake of the old Delete Blue on our engine), STORYBOARD_delete_blue_remake_1.md.
// Hook 2 beats (the window «DELETE BLUE?», the cursor clicks YES) + 5 countries × 5 beats: FRANCE · NORWAY · ITALY · ARGENTINA · USA.
// Flags, layout, the window and the jokes are taken from the old code (CheekyWhys/remotion/src/similar/DeleteBlue.tsx); balls = FUF (our engine).
// Grid: MONTAGEM GUERREIRO from track 0:05.5 (music_lib/записи/guerreiro_rec.m4a from 6.66 s), beat 0.6173 s, frame 0 = a strong hit.
// DB.draw(c, T, ks) draws the frame at T s (ks = output width / 1080).
window.DB = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);

  // ================= grid =================
  const END = 1000 / 60, BEAT = END / 27;           // 27 beats = 16.667 s = 1000 frames @60 (beat 0.6173; measured 0.6165–0.6180)
  const HK = 2 * BEAT, SLOT = 5 * BEAT, TRD = .25;  // hook · one country · slide between countries (on the last 0.25 s of a slot)
  const W0 = BEAT, W1 = BEAT + .58;                 // beat 2: the blue turns white (0.58 s, smooth)
  const R3 = 2 * BEAT, R4 = 3 * BEAT, R5 = 4 * BEAT; // beats 3, 4, 5 of a country
  const S = n => HK + n * SLOT;                     // video time of country n's beat 1
  const CLICK = BEAT;                               // the click on YES = beat 2 of the hook (0.617 s)

  // ================= flags (own units, exact; from the old code) =================
  const starP = (c, cx, cy, Rr, rot = 0, ri = .382) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + rot + k * PI / 5, r = k % 2 ? Rr * ri : Rr; c.lineTo(cx + cos(a) * r, cy + sin(a) * r); } c.closePath(); };
  const USA_STARS = (() => { const d = [], sx = 9.88 / 12; for (let i = 0; i < 9; i++) { const n = i % 2 ? 5 : 6; for (let j = 0; j < n; j++) d.push([sx * (i % 2 ? 2 + 2 * j : 1 + 2 * j), .7 * (i + 1)]); } return d; })();
  // the Sun of May with a face (own units: rays to 1.4); mood: 'calm' | 'scared'; run: 0..1 leg phase (legs only when running)
  function sunFace(c, mood = 'calm', legs = -1, T = 0) {
    c.save(); c.lineJoin = 'round';
    if (legs >= 0) { c.strokeStyle = INK; c.lineCap = 'round'; for (const s of [-1, 1]) { const a = sin(legs * TAU + (s > 0 ? PI : 0)) * .6;
      c.lineWidth = .16; c.beginPath(); c.moveTo(s * .28, .5); c.lineTo(s * .28 + sin(a) * .75, .5 + cos(a) * .75); c.stroke();
      c.fillStyle = '#7A3A10'; c.beginPath(); c.ellipse(s * .28 + sin(a) * .75 + .1, .5 + cos(a) * .75, .2, .11, 0, 0, TAU); c.fill(); } }
    for (let k = 0; k < 32; k++) { const a = k * PI / 16, L = k % 2 ? 1.25 : 1.4; c.beginPath(); c.moveTo(cos(a - .07) * .62, sin(a - .07) * .62); c.lineTo(cos(a) * L, sin(a) * L); c.lineTo(cos(a + .07) * .62, sin(a + .07) * .62); c.closePath();
      c.fillStyle = '#F6B40E'; c.fill(); c.lineWidth = .03; c.strokeStyle = '#85340A'; c.stroke(); }
    c.beginPath(); c.arc(0, 0, .66, 0, TAU); c.fillStyle = '#F6B40E'; c.fill(); c.lineWidth = .05; c.strokeStyle = '#85340A'; c.stroke();
    if (mood === 'scared') {
      for (const x of [-.22, .22]) { c.beginPath(); c.ellipse(x, -.12, .17, .21, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = .045; c.stroke(); c.fillStyle = '#3A1500'; c.beginPath(); c.arc(x + .05 * sin(T * 40), -.08, .055, 0, TAU); c.fill(); }
      c.fillStyle = '#5A1A00'; c.beginPath(); c.ellipse(0, .32, .09, .12, 0, 0, TAU); c.fill();
    } else {
      c.fillStyle = '#85340A'; for (const x of [-.22, .22]) { c.beginPath(); c.ellipse(x, -.1, .08, .06, 0, 0, TAU); c.fill(); }
      c.lineWidth = .04; c.beginPath(); c.moveTo(-.04, 0); c.lineTo(0, .14); c.lineTo(.04, 0); c.stroke();
      c.lineWidth = .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.16, .3); c.quadraticCurveTo(0, .4, .16, .3); c.stroke();
    }
    c.restore();
  }
  const vb = (c, W, H, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(W * i / cols.length - (i ? .002 * W : 0), 0, W / cols.length + .004 * W, H); });
  const hb = (c, W, H, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, H * i / cols.length - (i ? .002 * H : 0), W, H / cols.length + .004 * H); });
  const WH = '#FFFFFF', B_ = (col, w) => w ? WH : col;
  // draw(c, w, o): w = the blue already deleted; o = per-frame extras (sun state, stars gone, …)
  const FL = {
    france: { W: 3, H: 2, name: 'FRANCE', stretch: true, draw: (c, w) => vb(c, 3, 2, [B_('#0055A4', w), WH, '#EF4135']) },
    norway: { W: 22, H: 16, name: 'NORWAY', cx: 9.5, draw: (c, w) => { c.fillStyle = '#BA0C2F'; c.fillRect(0, 0, 22, 16); c.fillStyle = WH; c.fillRect(6, 0, 4, 16); c.fillRect(0, 6, 22, 4);
      c.fillStyle = B_('#00205B', w); c.fillRect(7, 0, 2, 16); c.fillRect(0, 7, 22, 2); } },
    denmark: { W: 37, H: 28, name: 'DENMARK', cx: 16.5, draw: c => { c.fillStyle = '#C8102E'; c.fillRect(0, 0, 37, 28); c.fillStyle = WH; c.fillRect(12, 0, 4, 28); c.fillRect(0, 12, 37, 4); } },
    italy: { W: 3, H: 2, name: 'ITALY', stretch: true, draw: c => vb(c, 3, 2, ['#009246', WH, '#CE2B37']) },
    argentina: { W: 14, H: 9, name: 'ARGENTINA', cx: 7, draw: (c, w, o = {}) => { hb(c, 14, 9, [B_('#74ACDF', w), WH, B_('#74ACDF', w)]);
      if (!o.noSun) { c.save(); c.translate(7, 4.5 + (o.sunY || 0)); c.scale(o.sunS || 1, o.sunS || 1); if (o.shiver) c.translate(o.shiver, 0); sunFace(c, o.scared ? 'scared' : 'calm', -1, o.T || 0); c.restore(); } } },
    usa: { W: 24.7, H: 13, name: 'USA', cx: 10.5, draw: (c, w, o = {}) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? WH : '#B22234'; c.fillRect(0, i - (i ? .004 : 0), 24.7, 1.008); }
      c.fillStyle = B_('#3C3B6E', w); c.fillRect(0, 0, 9.88, 7);
      USA_STARS.forEach(([x, y], i) => { if (o.gone && o.gone(i)) return; starP(c, x, y, .4); c.fillStyle = WH; c.fill(); if (w) { c.lineWidth = .06; c.strokeStyle = 'rgba(150,150,175,.9)'; c.stroke(); } }); } },
  };
  const C = [   // the 5 countries in order
    { k: 'france', id: 'FR' }, { k: 'norway', id: 'NO' }, { k: 'italy', id: 'IT', same: true }, { k: 'argentina', id: 'AR' }, { k: 'usa', id: 'US' },
  ];

  // ================= layout (1080 × 1920, as in the old code) =================
  const CARD = { cx: 540, cy: 445, maxW: 820, maxH: 550, b: 16 }, NAME_Y = 832, SUB_Y = 930;
  const R = 300, BX = 540, GY = 1600;
  const cardBox = k => { const f = FL[k], s = Math.min(CARD.maxW / f.W, CARD.maxH / f.H), w = f.W * s, h = f.H * s; return { x: CARD.cx - w / 2, y: CARD.cy - h / 2, w, h, s }; };
  const wipeFront = (n, u) => C[n].same && false ? 0 : lerp(-.04, 1.04, ease.io(seg(u, W0, W1)));   // 0..1 across the flag (Italy: the sweep passes, nothing changes)

  // ================= background (owner 13.12): a dark warm workshop wall, warm light from above, paint splashes (blue ones turn white with the flag) =================
  // fix2 (owner 13.12): real paint splatters — every splat its own shape (noisy blob + rays + satellite drops + some drips), sizes from ~350 px
  // down to drops, partly overlapping (colours mix at the edges), juicy colours with a wet gloss; no repeated silhouettes
  const PCOL = { red: '#FF2D4A', yellow: '#FFD11A', green: '#1FD16A', orange: '#FF7A14', blue: '#1F63FF', lblue: '#2FC6FF', pink: '#FF3DB8' }, PWHITE = '#F4F1EA';
  const NO_CARD = [100, 120, 980, 770], NO_NAME = [250, 770, 830, 995], FACE = [540, 1300, 370];
  const SPLATS = (() => { let sd = 917; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const out = [], cols = ['blue', 'red', 'lblue', 'yellow', 'pink', 'blue', 'green', 'orange', 'lblue', 'red', 'blue', 'yellow', 'green', 'lblue', 'orange', 'pink'];
    const tiers = [[5, 130, 175], [8, 62, 105], [12, 20, 46]];   // [count, r min, r max] (r = core radius; the biggest ≈ 350 px across)
    for (const [cnt, r0, r1] of tiers) for (let i = 0, got = 0; got < cnt && i < 4000; i++) {
      const x = -50 + 1180 * rnd(), y = -40 + 2000 * rnd(), r = r0 + (r1 - r0) * rnd();
      const inR = (R2, m) => x > R2[0] + m && x < R2[2] - m && y > R2[1] + m && y < R2[3] - m;
      if (inR(NO_CARD, -r * .35) || inR(NO_NAME, -r * .6) || Math.hypot(x - FACE[0], y - FACE[1]) < FACE[2] + r * .55) continue;
      if (out.some(s => Math.hypot(s.x - x, s.y - y) < (s.r + r) * .62)) continue;   // overlaps allowed, never on top of each other
      const col = cols[out.length % cols.length], seed = Math.floor(rnd() * 1e6);
      out.push({ x, y, r, col, blue: col === 'blue' || col === 'lblue', s: seed }); got++; }
    return out; })();
  // one splat's geometry (cached): core outline, rays, satellite drops, drips — all from its own seed
  const SHAPE = new Map();
  function splatShape(s) {
    if (SHAPE.has(s)) return SHAPE.get(s);
    let sd = s.s + 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const H = Array.from({ length: 5 }, (_, k) => ({ f: [2, 3, 5, 7, 11][k], a: [.16, .12, .08, .05, .03][k] * (.5 + rnd()), p: rnd() * TAU }));
    const sq = .82 + .3 * rnd(), tilt = rnd() * TAU, core = new Path2D(), N = 72;
    const rad = a => s.r * (.78 + H.reduce((v, h) => v + h.a * sin(h.f * a + h.p), 0));
    for (let k = 0; k <= N; k++) { const a = k / N * TAU, rr = rad(a), px = cos(a) * rr, py = sin(a) * rr * sq, X = s.x + px * cos(tilt) - py * sin(tilt), Y = s.y + px * sin(tilt) + py * cos(tilt); k ? core.lineTo(X, Y) : core.moveTo(X, Y); }
    core.closePath();
    const rays = new Path2D(), drops = new Path2D(), drips = new Path2D(), glints = [];
    const nr = 7 + Math.floor(rnd() * 12);
    for (let k = 0; k < nr; k++) {   // rays: tapered spikes outwards, a bulb at the end, a few drops beyond
      const a = rnd() * TAU, L = s.r * (.95 + 1.3 * rnd() ** 2.2), w0 = s.r * (.035 + .065 * rnd()), b0 = s.r * .7, ca = cos(a), sa = sin(a), nx = -sa, ny = ca;
      const P = (d, w) => [s.x + ca * d + nx * w, s.y + sa * d + ny * w];
      const [x1, y1] = P(b0, w0), [x2, y2] = P(b0, -w0), [xt, yt] = P(L, 0), [xm1, ym1] = P((b0 + L) * .5, w0 * .32), [xm2, ym2] = P((b0 + L) * .5, -w0 * .32);
      rays.moveTo(x1, y1); rays.quadraticCurveTo(xm1, ym1, xt, yt); rays.quadraticCurveTo(xm2, ym2, x2, y2); rays.closePath();
      const bR = w0 * (.7 + .7 * rnd()); rays.moveTo(xt + bR, yt); rays.arc(xt, yt, bR, 0, TAU);
      const nd = Math.floor(rnd() * 4); for (let j = 0; j < nd; j++) { const d = L + s.r * (.15 + .7 * rnd()) * (j + 1) * .6, dr = bR * (.25 + .6 * rnd()) / (j + 1), off = (rnd() - .5) * w0 * 1.5, [dx, dy] = P(d, off); drops.moveTo(dx + dr, dy); drops.arc(dx, dy, dr, 0, TAU); }
    }
    const ns = 6 + Math.floor(rnd() * 16);
    for (let k = 0; k < ns; k++) {   // scattered drops of very different sizes
      const a = rnd() * TAU, d = s.r * (1.0 + 2.2 * rnd() ** 1.3), dr = Math.max(2.2, s.r * .16 * rnd() ** 2.2), dx = s.x + cos(a) * d, dy = s.y + sin(a) * d * .95;
      drops.moveTo(dx + dr, dy); drops.arc(dx, dy, dr, 0, TAU); if (dr > 7) glints.push([dx - dr * .35, dy - dr * .35, dr * .3]);
    }
    if (rnd() < .6 && s.r > 30) { const nd = 1 + Math.floor(rnd() * 3);   // drips running down from the lower edge
      for (let j = 0; j < nd; j++) { const ox = (rnd() - .5) * 1.1 * s.r, y0 = s.y + s.r * .55 * Math.sqrt(Math.max(0, 1 - (ox / s.r) ** 2)), L = s.r * (.5 + 1.8 * rnd()), w = s.r * (.06 + .08 * rnd()), x = s.x + ox;
        drips.moveTo(x - w / 2, y0); drips.bezierCurveTo(x - w * .45, y0 + L * .5, x - w * .35, y0 + L * .8, x - w * .3, y0 + L); drips.lineTo(x + w * .3, y0 + L); drips.bezierCurveTo(x + w * .35, y0 + L * .8, x + w * .45, y0 + L * .5, x + w / 2, y0); drips.closePath();
        drips.moveTo(x + w * .62, y0 + L); drips.arc(x, y0 + L, w * .62, 0, TAU); glints.push([x - w * .22, y0 + L - w * .22, w * .18]); } }
    const g = { core, rays, drops, drips, glints, tilt };
    SHAPE.set(s, g); return g;
  }
  function splat(c, s, col) {
    const g = splatShape(s);
    c.save(); c.fillStyle = col; c.globalAlpha = .93; c.fill(g.core); c.fill(g.rays); c.fill(g.drips); c.fill(g.drops); c.globalAlpha = 1;
    // wet volume: darker lower-right inside the core, a soft light upper-left, a sharp specular streak (wet paint)
    c.save(); c.clip(g.core);
    let gr = c.createRadialGradient(s.x + s.r * .35, s.y + s.r * .4, s.r * .2, s.x + s.r * .35, s.y + s.r * .4, s.r * 1.2); gr.addColorStop(0, 'rgba(30,0,30,.28)'); gr.addColorStop(1, 'rgba(30,0,30,0)'); c.fillStyle = gr; c.fillRect(s.x - 2 * s.r, s.y - 2 * s.r, 4 * s.r, 4 * s.r);
    gr = c.createRadialGradient(s.x - s.r * .3, s.y - s.r * .35, 0, s.x - s.r * .3, s.y - s.r * .35, s.r * .8); gr.addColorStop(0, 'rgba(255,255,255,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(s.x - 2 * s.r, s.y - 2 * s.r, 4 * s.r, 4 * s.r);
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; c.lineWidth = Math.max(2, s.r * .06);
    c.beginPath(); c.arc(s.x - s.r * .05, s.y - s.r * .05, s.r * .5, PI * 1.08 + g.tilt * .1, PI * 1.38 + g.tilt * .1); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(s.x - s.r * .42, s.y - s.r * .1, Math.max(1.5, s.r * .04), 0, TAU); c.fill();
    for (const [x, y, rr] of g.glints) { c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    c.restore();
  }
  let WALL = null;   // { ks, A: normal wall, W: the same with blue / light-blue splashes white }
  function buildWall(ks) {
    const mk = () => { const cv = document.createElement('canvas'); cv.width = Math.round(1080 * ks); cv.height = Math.round(1920 * ks); return cv; };
    const paintLayer = white => { const cv = mk(), o = cv.getContext('2d'); o.setTransform(ks, 0, 0, ks, 0, 0);
      for (const s of SPLATS) splat(o, s, white && s.blue ? PWHITE : PCOL[s.col]); return cv; };
    const wall = white => { const cv = mk(), o = cv.getContext('2d'); o.setTransform(ks, 0, 0, ks, 0, 0);
      o.fillStyle = '#4A1640'; o.fillRect(0, 0, 1080, 1920);   // deep plum plaster
      for (let i = 0; i < 90; i++) { const x = 1080 * hash(i * 5 + 1), y = 1920 * hash(i * 7 + 2), r = 40 + 160 * hash(i * 9 + 3), g = o.createRadialGradient(x, y, 0, x, y, r), lt = hash(i * 11) > .5;   // plaster clouds
        g.addColorStop(0, lt ? 'rgba(255,150,200,.08)' : 'rgba(25,0,20,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = g; o.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 2600; i++) { const x = 1080 * hash(i * 3.17 + 5), y = 1920 * hash(i * 5.31 + 9), lt = hash(i * 7.7) > .5;   // fine plaster grain
        o.fillStyle = lt ? 'rgba(255,190,225,.07)' : 'rgba(20,0,15,.1)'; o.fillRect(x, y, 2 + 3 * hash(i * 1.3), 2 + 3 * hash(i * 2.9)); }
      // warm light from above on the card and the ball: the plum wall lit rose — the wall colour stays visible in the middle
      o.save(); o.translate(540, 960); o.scale(1.2, 1.5); let g = o.createRadialGradient(0, 0, 0, 0, 0, 780);
      g.addColorStop(0, 'rgba(255,218,226,1)'); g.addColorStop(.45, 'rgba(255,200,214,.98)'); g.addColorStop(.62, 'rgba(252,165,195,.93)'); g.addColorStop(.78, 'rgba(225,105,160,.7)'); g.addColorStop(.9, 'rgba(170,50,120,.35)'); g.addColorStop(1, 'rgba(120,30,90,0)'); o.fillStyle = g; o.fillRect(-900, -900, 1800, 1800); o.restore();
      g = o.createRadialGradient(540, -160, 40, 540, -160, 900); g.addColorStop(0, 'rgba(255,200,170,.45)'); g.addColorStop(1, 'rgba(255,200,170,0)'); o.fillStyle = g; o.fillRect(0, 0, 1080, 1920);
      o.filter = `blur(${1.1 * ks}px)`; o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(paintLayer(white), 0, 0); o.filter = 'none'; o.setTransform(ks, 0, 0, ks, 0, 0);
      g = o.createRadialGradient(540, 980, 720, 540, 980, 1350); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(25,0,20,.42)'); o.fillStyle = g; o.fillRect(0, 0, 1080, 1920);
      return cv; };
    WALL = { ks, A: wall(false), W: wall(true) };
  }
  // whiteX: the blue splashes left of this x (px) are white
  function background(c, T, ks, whiteX) {
    if (!WALL || WALL.ks !== ks) buildWall(ks);
    c.drawImage(WALL.A, 0, 0, 1080, 1920);
    if (whiteX > 0) { c.save(); c.beginPath(); c.rect(-200, -200, whiteX + 200, 2320); c.clip(); c.drawImage(WALL.W, 0, 0, 1080, 1920); c.restore(); }
    // a slow breath of the light + floor light under the ball
    c.save(); const a = .06 + .04 * sin(T * .7); const g = c.createRadialGradient(540, 700, 50, 540, 700, 900); g.addColorStop(0, `rgba(255,215,215,${a})`); g.addColorStop(1, 'rgba(255,215,215,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.translate(540, GY + 6); c.scale(1, .2); const rg = c.createRadialGradient(0, 0, 20, 0, 0, 560); rg.addColorStop(0, 'rgba(255,225,230,.6)'); rg.addColorStop(1, 'rgba(255,225,230,0)'); c.fillStyle = rg; c.fillRect(-700, -700, 1400, 1400); c.restore();
  }
  // the wall follows the delete: the same front as the card (screen x), restored as the next country slides in
  function wallWhiteX(list) {
    const m = list[0]; if (m.hook !== null && m.hook !== undefined) return 0;
    let X = C[m.n].same ? 0 : lerp(-60, 1140, cl((wipeFront(m.n, m.u) + .04) / 1.08));
    if (list[1]) X = Math.min(X, list[1].dx);
    return X;
  }

  // ================= the flag card: white border, cloth wave (strips, no seams), shading, the white sweep =================
  let OC = null;
  function card(c, n, u, T, dx, ks, extra) {
    const k = C[n].k, f = FL[k], bx = cardBox(k), B = CARD.b, cw = bx.w + 2 * B, ch = bx.h + 2 * B, x0 = bx.x - B + dx, y0 = bx.y - B;
    const pop = u >= 0 ? 1 : 1, sc = pop;
    // the card content into an offscreen canvas (device px)
    const pw = Math.ceil(cw * ks), ph = Math.ceil(ch * ks);
    if (!OC) OC = document.createElement('canvas'); if (OC.width !== pw || OC.height !== ph) { OC.width = pw; OC.height = ph; }
    const o = OC.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, pw, ph); o.setTransform(ks, 0, 0, ks, 0, 0);
    o.fillStyle = '#FFFFFF'; o.fillRect(0, 0, cw, ch);
    o.save(); o.translate(B, B); o.beginPath(); o.rect(0, 0, bx.w, bx.h); o.clip(); o.scale(bx.s, bx.s);
    const fr = wipeFront(n, u), ex = Object.assign({ T }, extra || {});
    f.draw(o, false, ex);
    if (fr > 0) { o.save(); o.beginPath(); o.rect(-1, -1, fr * f.W + 1, f.H + 2); o.clip(); f.draw(o, true, ex); o.restore(); }
    o.restore();
    // the sweep edge (white glow line with sparkles) while the blue is being deleted
    const ek = fr > -.04 && fr < 1.04 && u > W0 - .02 && u < W1 + .06 ? (u < W1 ? 1 : 1 - seg(u, W1, W1 + .06)) : 0;
    if (ek > 0) { const X = B + cl(fr, 0, 1) * bx.w; o.save(); o.globalAlpha = ek; const g = o.createLinearGradient(X - 40, 0, X + 40, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      o.fillStyle = g; o.fillRect(X - 40, 0, 80, ch); o.fillStyle = '#FFFFFF'; o.fillRect(X - 4, 0, 8, ch);
      for (let i = 0; i < 6; i++) { o.beginPath(); o.arc(X + 16 * sin(i * 2.1 + T * 40), ch * (i + .5) / 6, 7 + 4 * hash(i + n * 7), 0, TAU); o.fill(); } o.restore(); }
    // cloth shading (light / dark folds moving across)
    const A = 7, lam = 760, om = 2.3, dyAt = x => A * (.3 + .7 * cl((x - x0) / cw)) * sin(TAU * (x - x0) / lam - om * T);
    const sg = o.createLinearGradient(0, 0, cw, 0); for (let j = 0; j <= 24; j++) { const xx = x0 + cw * j / 24, cv = (.3 + .7 * j / 24) * cos(TAU * (xx - x0) / lam - om * T); sg.addColorStop(j / 24, cv > 0 ? `rgba(20,0,30,${.13 * cv})` : `rgba(255,255,255,${.16 * -cv})`); }
    o.fillStyle = sg; o.fillRect(0, 0, cw, ch);
    // shadow on the background, then the strips (6 px) bent by the wave
    c.save(); c.translate(CARD.cx + dx, CARD.cy); c.scale(sc, sc); c.translate(-CARD.cx - dx, -CARD.cy);
    c.save(); c.shadowColor = 'rgba(42,0,48,.42)'; c.shadowBlur = 40; c.shadowOffsetY = 22; c.fillStyle = 'rgba(42,0,48,.35)'; c.fillRect(x0 + 6, y0 + 10, cw - 12, ch - 10); c.restore();
    const SW = 6; for (let x = 0; x < cw; x += SW) { const w = Math.min(SW, cw - x); c.drawImage(OC, x * ks, 0, w * ks, ph, x0 + x, y0 + dyAt(x0 + x + w / 2), w + .7, ch); }
    if (window.TL) TL.box(c, 'card', x0, y0 - A, x0 + cw, y0 + ch + A);
    c.restore();
    return { bx, dyAt, x0, y0 };
  }

  // ================= balls =================
  const GLV = FUF.glove;
  const blink = (T, s) => { const u = (T + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };
  const breathe = (T, s) => .016 * sin(T * 2.6 + s * 1.9);
  const sweat = (x, y, a, T, ph = 0) => (c, r) => { if (a <= 0) return; const q = (T * .9 + ph) % 1, yy = y + .12 * q; c.save(); c.globalAlpha *= a * (1 - .5 * q); c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .1 * r;
    c.beginPath(); c.moveTo(x * r, yy * r - s); c.quadraticCurveTo(x * r + s * .75, yy * r + s * .2, x * r, yy * r + s * .55); c.quadraticCurveTo(x * r - s * .75, yy * r + s * .2, x * r, yy * r - s); c.fill(); c.stroke(); c.restore(); };
  const shakeLines = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd > 0 ? -.5 + i * .3 : PI + .5 - i * .3, j = .02 * r * sin(T * 40 + i), r0 = 1.1 * r + j; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * (r0 + .16 * r), sin(a) * (r0 + .16 * r)); c.stroke(); } c.restore(); };
  const fearTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.1 * r); g.addColorStop(0, `rgba(80,50,120,${.75 * k})`); g.addColorStop(1, 'rgba(80,50,120,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .9 * r); };
  const angryTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.05 * r); g.addColorStop(0, `rgba(235,30,20,${.6 * k})`); g.addColorStop(1, 'rgba(235,30,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .95 * r); };
  const blushK = k => (c, r) => { if (k <= 0) return; c.fillStyle = `rgba(255,90,120,${.45 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .5 * r, .14 * r, .13 * r, .075 * r, 0, 0, TAU); c.fill(); } };
  // own closed mouths (not in the shared library) — every ball its own set (stop-list p.10)
  const OWN = new Set(['oSmallP', 'oTinyP', 'oWideP', 'proudP', 'bigSmileP', 'zigP', 'sheepP', 'sadP', 'snarlP']);
  const ownMouth = kind => (c, r, b) => { if (!OWN.has(kind)) return; const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + .04 * r, t = b.t || 0;
    c.save(); c.translate(x0, y0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .045 * r; const D = '#4A0E1C', P = new Path2D();
    if (kind === 'oSmallP') P.ellipse(0, 0, .06 * r, .08 * r, 0, 0, TAU);
    else if (kind === 'oTinyP') P.ellipse(0, 0, .05 * r, .055 * r, 0, 0, TAU);
    else if (kind === 'oWideP') P.ellipse(0, 0, .12 * r, .065 * r, 0, 0, TAU);
    else if (kind === 'proudP') { P.moveTo(-.22 * r, -.05 * r); P.quadraticCurveTo(0, .02 * r, .22 * r, -.05 * r); P.quadraticCurveTo(0, .13 * r, -.22 * r, -.05 * r); }
    else if (kind === 'bigSmileP') { P.moveTo(-.27 * r, -.08 * r); P.quadraticCurveTo(0, .0, .27 * r, -.08 * r); P.quadraticCurveTo(.2 * r, .16 * r, 0, .16 * r); P.quadraticCurveTo(-.2 * r, .16 * r, -.27 * r, -.08 * r); }
    else if (kind === 'zigP') { const j = .012 * r * sin(t * 50); P.moveTo(-.22 * r, j); for (let i = 1; i <= 6; i++) P.lineTo((-.22 + .0733 * i) * r, (i % 2 ? -.05 : .02) * r + j); for (let i = 6; i >= 0; i--) P.lineTo((-.22 + .0733 * i) * r, (i % 2 ? .0 : .07) * r + j); P.closePath(); }
    else if (kind === 'sheepP') { P.moveTo(-.16 * r, .02 * r); P.quadraticCurveTo(-.04 * r, .07 * r, .04 * r, .01 * r); P.quadraticCurveTo(.1 * r, -.04 * r, .17 * r, .02 * r); P.quadraticCurveTo(.1 * r, .04 * r, .04 * r, .05 * r); P.quadraticCurveTo(-.06 * r, .1 * r, -.16 * r, .02 * r); }
    else if (kind === 'sadP') { P.moveTo(-.17 * r, .06 * r); P.quadraticCurveTo(0, -.08 * r, .17 * r, .06 * r); P.quadraticCurveTo(0, -.02 * r, -.17 * r, .06 * r); }
    else if (kind === 'snarlP') { P.moveTo(-.22 * r, .06 * r); P.lineTo(-.12 * r, -.02 * r); P.lineTo(.12 * r, -.02 * r); P.lineTo(.22 * r, .06 * r); P.quadraticCurveTo(0, .04 * r, -.22 * r, .06 * r); }
    c.fillStyle = D; c.fill(P); c.stroke(P); c.restore(); };
  // Italy: glowing red eyes (over the classic eyes; the same eye geometry as FUF)
  const glowEyes = (g, T) => (c, r, b) => { if (g <= 0) return; const look = b.look || [0, 0], wide = b.wide || 0;
    for (const s of [-1, 1]) { const ex = s * .3 * r + look[0] * .05 * r, ey = -.12 * r + look[1] * .03 * r, W = .15 * r * (1 + .18 * wide), H = .19 * r * (1 + .1 * wide), fl = .85 + .15 * sin(T * 31 + s);
      c.save(); c.globalCompositeOperation = 'lighter'; const og = c.createRadialGradient(ex, ey, W * .3, ex, ey, W * 2.6); og.addColorStop(0, `rgba(255,60,20,${.7 * g * fl})`); og.addColorStop(1, 'rgba(255,40,10,0)'); c.fillStyle = og; c.beginPath(); c.arc(ex, ey, W * 2.6, 0, TAU); c.fill(); c.restore();
      c.save(); c.beginPath(); c.ellipse(ex, ey, W, H, 0, 0, TAU); c.clip(); const ig = c.createRadialGradient(ex, ey + .02 * r, 0, ex, ey, H * 1.1); ig.addColorStop(0, `rgba(255,250,220,${g})`); ig.addColorStop(.35, `rgba(255,120,40,${g})`); ig.addColorStop(1, `rgba(200,10,10,${g})`);
      c.fillStyle = ig; c.fillRect(ex - W, ey - H, 2 * W, 2 * H); c.restore();
      c.lineWidth = .036 * r; c.strokeStyle = INK; c.beginPath(); c.ellipse(ex, ey, W, H, 0, 0, TAU); c.stroke(); } };
  // the flag on a ball (with the same sweep as the card)
  const flagOnBall = (k, fr, extra, edge, T) => (c, r) => { const f = FL[k]; c.save();
    if (f.stretch) { c.scale(2.1 * r / f.W, 2.1 * r / f.H); c.translate(-f.W / 2, -f.H / 2); } else { const s = 2.1 * r / f.H; c.scale(s, s); c.translate(-f.cx, -f.H / 2); }
    const ex = Object.assign({ T }, extra || {}); f.draw(c, false, ex);
    if (fr > 0) { c.save(); c.beginPath(); c.rect(-1, -1, fr * f.W + 1, f.H + 2); c.clip(); f.draw(c, true, ex); c.restore(); }
    if (edge > 0) { const X = cl(fr, 0, 1) * f.W, w = f.W * .03; c.globalAlpha = edge; const g = c.createLinearGradient(X - 3 * w, 0, X + 3 * w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - 3 * w, -1, 6 * w, f.H + 2); }
    c.restore(); };
  const ballXY = (k, fx, fy, r) => { const f = FL[k]; if (f.stretch) return [(fx / f.W - .5) * 2.1 * r, (fy / f.H - .5) * 2.1 * r]; const s = 2.1 * r / f.H; return [(fx - f.cx) * s, (fy - f.H / 2) * s]; };

  // a base ball: breathing, a hop on every beat, blinking, pupils up at the card
  function baseBall(n, u, T, dx) {
    const id = C[n].id, br = breathe(T, n), bu = ((u % BEAT) + BEAT) % BEAT, hp = bu < .26 ? sin(PI * bu / .26) : 0, land = pulse(bu - .26, .03, .1);
    return { id, x: BX + dx, y: GY, r: R, t: T, air: 18 * hp, sx: 1 - br - .025 * hp + .05 * land, sy: 1 + br + .035 * hp - .06 * land, rot: 0, look: [.12 * sin(T * 1.3 + n), -.95],
      brow: 'sly', lid: blink(T, n + 1), wide: 0, mouth: 'tightT', inside: [], props: [], over: [], under: [] };
  }
  // common beat-2 behaviour: eyes ride the sweep front, a flinch when it starts
  function sweepEyes(b, n, u) { if (u < W0 - .05 || u >= R3) return; const fr = cl(wipeFront(n, u), 0, 1); b.look = [lerp(-.9, .9, fr), -.9]; b.lid = 0;
    const fl = pulse(u - W0, .04, .14); b.sx += .07 * fl; b.sy -= .07 * fl; }

  // ----- the brush (France): handle along +x from the grip, bristles at the far end; wet white paint -----
  function brush(c, len, T, drip) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#B5651D'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-.45 * len, -11, .95 * len, 22, 10); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-.4 * len, -7, .85 * len, 5);
    c.fillStyle = '#C8C8D2'; c.beginPath(); c.roundRect(.5 * len, -17, 44, 34, 6); c.fill(); c.stroke(); c.strokeStyle = 'rgba(60,60,80,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(.5 * len + 14, -15); c.lineTo(.5 * len + 14, 15); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 5; c.fillStyle = '#FFFFFF'; const x1 = .5 * len + 44; c.beginPath(); c.moveTo(x1, -19); c.quadraticCurveTo(x1 + 60, -24, x1 + 92, 0); c.quadraticCurveTo(x1 + 60, 24, x1, 19); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(170,170,190,.8)'; c.lineWidth = 2.5; for (const y of [-9, 0, 9]) { c.beginPath(); c.moveTo(x1 + 8, y); c.lineTo(x1 + 70, y * .4); c.stroke(); }
    if (drip > 0) { const q = (T * 1.4) % 1; c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(140,140,165,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x1 + 80, 18 + 60 * q, 9, 12, 0, 0, TAU); c.globalAlpha = drip * (1 - q); c.fill(); c.stroke(); }
    if (window.TL) TL.obj(c, 'brush', x1, 0, 70);
    c.restore();
  }
  // France's white paint strokes on its own (whitened) left side: a zigzag path in ball units
  // fix2 (owner 13.12): 3 big wet strokes on the WHITE lower-left third of the ball, below and left of the face (clear of eyes, mouth, blush)
  // the tip runs S1 → (lifted turn) → S2 → (turn) → S3; q = 0..1 along the whole tip path
  const STROKES = [[[-.86, .46], [-.42, .50]], [[-.32, .67], [-.84, .65]], [[-.66, .85], [-.25, .86]]];
  const TIP = (() => { const segs = []; STROKES.forEach((s, i) => { segs.push({ a: s[0], b: s[1], paint: i }); if (STROKES[i + 1]) segs.push({ a: s[1], b: STROKES[i + 1][0], paint: -1 }); });
    let L = 0; for (const g of segs) { g.l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) * (g.paint < 0 ? .6 : 1); g.l0 = L; L += g.l; } for (const g of segs) { g.q0 = g.l0 / L; g.q1 = (g.l0 + g.l) / L; } return segs; })();
  const wob = (i, k) => .012 * sin(k * PI * 2 + i * 1.7);   // a slightly wavy hand
  const strokePt = (i, k) => { const [a, b] = STROKES[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + wob(i, k)]; };
  const PAINT = q => { for (const g of TIP) if (q <= g.q1) { const k = ease.io(seg(q, g.q0, g.q1)); if (g.paint >= 0) return strokePt(g.paint, k); return [lerp(g.a[0], g.b[0], k), lerp(g.a[1], g.b[1], k) - .08 * sin(PI * k)]; } return STROKES[2][1]; };
  const DRIPS = [[0, .7], [1, .3], [2, .55]];   // [stroke, where along it] white paint runs down
  function wetPaint(c, r, q, u0, u) {   // thick wet white paint: soft grey shadow at the edge, the body, a glossy highlight, drips running down
    if (q <= 0) return; const path = new Path2D(), done = [];
    TIP.forEach(g => { if (g.paint < 0 || q <= g.q0) return; const k = ease.io(seg(q, g.q0, g.q1)); done[g.paint] = { k, q0: g.q0, q1: g.q1 };
      for (let i = 0; i <= 24; i++) { const p = strokePt(g.paint, k * i / 24); i ? path.lineTo(p[0] * r, p[1] * r) : path.moveTo(p[0] * r, p[1] * r); } });
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(.012 * r, .022 * r); c.filter = `blur(${.018 * r}px)`; c.strokeStyle = 'rgba(70,60,95,.55)'; c.lineWidth = .17 * r; c.stroke(path); c.restore();
    c.strokeStyle = '#A9A5BB'; c.lineWidth = .165 * r; c.stroke(path);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .14 * r; c.stroke(path);
    // brush texture: thin bristle streaks along each stroke + one wet specular line near its top edge
    c.lineCap = 'butt'; for (const [oy, col, lw] of [[.03, 'rgba(150,145,175,.45)', .008], [-.012, 'rgba(150,145,175,.35)', .007], [.012, 'rgba(255,255,255,1)', .01], [-.036, 'rgba(200,222,255,.95)', .016]]) {
      c.save(); c.translate(0, oy * r); c.strokeStyle = col; c.lineWidth = lw * r; c.stroke(path); c.restore(); }
    c.lineCap = 'round';
    for (const [si, dk] of DRIPS) { const d = done[si]; if (!d || d.k < dk) continue; const p = strokePt(si, dk), tq = lerp(d.q0, d.q1, dk), age = u - (u0 + tq * (R5 - .04 - u0)), L = .2 * r * cl(age / .9), x = p[0] * r + .02 * r, y = p[1] * r + .07 * r;
      if (L <= 0) continue; c.fillStyle = '#B9B6C6'; c.beginPath(); c.roundRect(x - .034 * r, y, .068 * r, L + .01 * r, .034 * r); c.fill(); c.beginPath(); c.arc(x, y + L, .052 * r, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(x - .026 * r, y, .052 * r, L, .026 * r); c.fill(); c.beginPath(); c.arc(x, y + L, .044 * r, 0, TAU); c.fill();
      c.fillStyle = 'rgba(205,225,255,.95)'; c.beginPath(); c.arc(x - .014 * r, y + L - .012 * r, .012 * r, 0, TAU); c.fill(); }
    c.restore();
  }

  // ================= per-country reactions =================
  // mouths (each ball its own set): FR tightT/oSmallP/pressP/wavyP · NO smileT/ohP/oWideP/flatP · DK smugP/sideTongueP · IT hmP/snarlP
  // AR proudP/oTinyP/sadP · US bigSmileP/gaspP/zigP/sheepP
  function france(c, u, T, dx, hookT) {
    const n = 0, b = baseBall(n, u, T, dx), fr = wipeFront(n, u);
    b.mouth = 'tightT'; b.lid = Math.max(b.lid, .22); b.rot = -.03;   // proud, chin up
    if (hookT !== null) {   // the hook: eyes follow the cursor, flinch at the click
      const cp = cursorAt(hookT), dxl = (cp.x - BX) / 420, dyl = (cp.y - (GY - R)) / 500;
      b.look = [cl(dxl, -1, 1), cl(dyl, -1, 1)]; b.brow = 'worried'; b.lid = blink(T, 1) ? 1 : .05; b.rot = .02 * sin(T * 2);
      const fl = pulse(hookT - CLICK, .04, .2); if (hookT > CLICK - .02 && hookT < CLICK + .36) { b.mouth = 'oSmallP'; b.wide = .8; b.brow = 'up'; b.lid = 0; b.look = [.3, -.95]; }
      b.sx += .07 * fl; b.sy -= .07 * fl; b.air += 20 * sin(PI * seg(hookT, CLICK, CLICK + .3));
    }
    sweepEyes(b, n, u);
    if (u >= W0 && u < R3) { b.mouth = 'oSmallP'; b.wide = sm(u, W0, W0 + .2); b.brow = 'up'; b.rot = 0; }
    // b3–b4: the left hand brings a brush, paints the white side — WHITE paint
    const q = seg(u, R3 + .3, R5 - .04), up = sm(u, R3, R3 + .3), lift = sm(u, R5, R5 + .6);
    if (u >= R3) {
      b.inside.push((c2, r) => wetPaint(c2, r, q, R3 + .3, u));
      if (u < R5) { b.mouth = 'pressP'; b.brow = 'angry'; b.browK = .6; b.wide = 0; b.lid = .15; b.look = [-.7, .85 + .1 * sin(T * 5)]; b.rot = -.06 * up; }
      else { b.mouth = 'wavyP'; b.brow = 'worried'; b.wide = .35; b.lid = 0; b.look = u < R5 + .38 ? [-1, -.55] : [0, 0]; b.rot = lerp(-.06, .05, lift); b.over.push(sweat(.62, -.5, sm(u, R5, R5 + .2), T)); }
      // the hand + brush: during painting the bristles follow the stroke; on b5 the brush is lifted beside the face, France stares at it
      const tip = q > 0 && u < R5 ? PAINT(q) : [-.86, .5], hold = u < R5 ? up : 1;
      const tipX = lerp(-1.6, tip[0], up), tipY = lerp(1.0, tip[1], up);
      let ang = -.25 + .12 * sin(q * PI * 6);   // the hand lower left, the bristles up-right at the tip
      let hx = tipX - cos(ang) * .74, hy = tipY - sin(ang) * .74;
      if (u >= R5) { const e = PAINT(1), a0 = -.25 + .12 * sin(PI * 6), h0 = [e[0] - cos(a0) * .74, e[1] - sin(a0) * .74];   // fix2: lift from where painting ended (no jump)
        hx = lerp(h0[0], -1.18, lift); hy = lerp(h0[1], -.05, lift); ang = lerp(a0, -1.2, lift); }
      if (hold > .01) b.over.push((c2, r) => { c2.save(); c2.translate(hx * r, hy * r); c2.rotate(ang); c2.scale(r / 300 * 1.05, r / 300 * 1.05); brush(c2, 150, T, u >= R5 ? sm(u, R5 + .3, R5 + .5) : 0); c2.restore();
        GLV(c2, -.97 * r, .25 * r, hx * r, hy * r, .3 * r, ang, 'fist', { bend: -20 });   /* fix: shoulder low on the left edge, the arm never crosses the cheek */ });
    }
    b.props.push(ownMouth(b.mouth));
    b.flagDraw = flagOnBall('france', fr, {}, fr > 0 && fr < 1 ? 1 : 0, T);
    FUF.ball(c, b);
  }

  function norway(c, u, T, dx) {
    const n = 1, b = baseBall(n, u, T, dx), fr = wipeFront(n, u);
    b.mouth = 'smileT'; b.lid = Math.max(b.lid, .2); b.rot = -.03;
    sweepEyes(b, n, u);
    if (u >= W0 && u < R3) { b.mouth = u < W0 + .42 ? 'ohP' : 'oWideP'; b.wide = sm(u, W0, W0 + .2); b.brow = 'up'; b.rot = 0; }
    // Denmark peeks in from the left (behind Norway), smirking
    const pk = ease.o(seg(u, R3 + .05, R3 + .45)), dk = u >= R5 ? 1 : 0;
    if (u >= R3) {
      const pr = 140, px = lerp(-200, 112, pk) + dx, bu = ((u % BEAT) + BEAT) % BEAT, hp = dk ? abs(sin(PI * bu / BEAT)) : 0;
      const d = { id: 'DK', x: px, y: 1110 + pr, r: pr, t: T, shadow: 0, air: 26 * hp, sx: 1 + breathe(T, 7), sy: 1 - breathe(T, 7), rot: .32 - .08 * pk + .07 * sin((u - R3) * 6) * pk,
        flagDraw: flagOnBall('denmark', 0, {}, 0, T), look: dk ? [.2, 0] : [1, .2], brow: 'sly', browK: 1.3, lid: dk ? 0 : .38, happy: dk && u > R5 + .1 ? 1 : 0, mouth: dk ? 'sideTongueP' : 'smugP', props: [], over: [], inside: [] };
      if (dk) d.inside.push(blushK(.7));
      FUF.ball(c, d);
      // Norway: shock at the card, then turns to Denmark; b5 — shakes its head «no» into the camera
      if (u < R4) { b.mouth = 'oWideP'; b.wide = 1; b.dots = true; b.brow = 'up'; b.lid = 0; b.look = u < R3 + .45 ? [0, -1] : [-1, -.2]; b.over.push(shakeLines(pulse(u - R3, .03, .35), T)); }
      else if (u < R5) { b.mouth = 'flatP'; b.brow = 'angry'; b.browK = .9; b.wide = .2; b.lid = .1; b.look = [-1, -.1]; b.rot = .08 * sm(u, R4, R4 + .3); b.over.push(sweat(.62, -.48, 1, T)); }
      else { b.mouth = 'flatP'; b.brow = 'worried'; b.browK = 1.2; b.wide = .3; b.lid = 0; b.look = [0, 0]; b.rot = .08 * (1 - sm(u, R5, R5 + .2)) + .1 * sin((u - R5) * 13) * sm(u, R5, R5 + .15); b.over.push(sweat(.62, -.48, 1, T)); }
    }
    b.props.push(ownMouth(b.mouth));
    b.flagDraw = flagOnBall('norway', fr, {}, fr > 0 && fr < 1 ? 1 : 0, T);
    FUF.ball(c, b);
  }

  function italy(c, u, T, dx) {
    const n = 2, b = baseBall(n, u, T, dx), fr = wipeFront(n, u);
    b.mouth = 'hmP'; b.lid = Math.max(b.lid, .32); b.rot = -.02;
    if (u >= W0 - .05 && u < R3) { const f2 = cl(fr, 0, 1); b.look = [lerp(-.9, .9, f2), -.9]; b.brow = 'up'; b.browK = .5; }   // watches the sweep, calm
    let glow = 0;
    if (u >= R3 && u < R4) { b.happy = 1; b.brow = 'sly'; b.rot = -.05; b.inside.push(blushK(.5)); }   // b3: pleased, eyes closed («nothing to delete»)
    if (u >= R4) { const a = sm(u, R4, R4 + .5); glow = sm(u, R4 + .25, R4 + .8); b.mouth = 'snarlP'; b.brow = 'angry'; b.browK = 1.3; b.lid = .25; b.wide = 0; b.look = [0, 0];
      b.inside.push(angryTop(a)); b.x += (2 + 4 * glow) * sin(T * 80); b.sy -= .04 * a; b.sx += .04 * a; b.rot = .03 * sin(T * 9) * a; }
    b.props.push(glowEyes(glow, T)); b.props.push(ownMouth(b.mouth));
    b.flagDraw = flagOnBall('italy', fr, {}, fr > 0 && fr < 1 ? .8 : 0, T);
    FUF.ball(c, b);
  }

  // Argentina: the suns run away (card sun first, then the ball's) — positions in world space
  // fix3 (owner, final): no sun ever crosses the eyes, forehead or mouth.
  //  card sun: hops up-right off the card and falls through the air RIGHT of the ball (never above the face);
  //  ball sun: slides out of the flag right-down between the right eye and the mouth, past the ball outline (≥ 0.4 s), hops to the floor;
  //  then both run off the right edge together.
  const SUN_CARD = { jump: R3 + .18, land: R3 + 1.05, gone: R4 + .95, ground: [985, 1555] }, SUN_BALL = { jump: R3 + .35, out: R3 + .75, land: R3 + .98, gone: R4 + .95, ground: [905, 1552] };
  const bez = (p0, p1, p2, p3, k) => { const m = 1 - k; return [m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0], m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1]]; };
  function runOff(s, u) { const k = seg(u, s.land, s.gone); return { x: lerp(s.ground[0], 1260, ease.i(k) * .5 + k * .5), y: s.ground[1] - 22 * abs(sin((u - s.land) * 15)), rot: .12 * sin((u - s.land) * 30), legs: (u - s.land) * 3.2, k: 1 }; }
  function sunPath(s, from, ground, u) {
    if (u < s.jump) return null;
    if (s === SUN_CARD) {
      if (u < s.land) { const k = ease.io(seg(u, s.jump, s.land)), [x, y] = bez(from, [from[0] + 260, from[1] - 230], [1060, 560], s.ground, k); return { x, y, rot: -2.2 * k, legs: -1, k: 1 }; }
      return runOff(s, u);
    }
    const p1 = [870, 1505];   // just outside the ball outline, right-down of the face
    if (u < s.out) { const q = seg(u, s.jump, s.out), k = ease.io(seg(q, .12, 1)), [x, y] = bez(from, [610, 1372], [760, 1422], p1, k); return { x, y, rot: -.9 * k, legs: -1, k: 1 - .45 * Math.min(1, q * 7) * (1 - sm(q, .65, 1)) }; }   // first RIGHT through the gap under the right eye / above the mouth (curled small), then down past the outline
    if (u < s.land) { const k = seg(u, s.out, s.land); return { x: lerp(p1[0], s.ground[0], k), y: lerp(p1[1], s.ground[1], k) - 45 * 4 * k * (1 - k), rot: lerp(-.9, -1.6, k), legs: -1, k: 1 }; }
    return runOff(s, u);
  }
  function argentina(c, u, T, dx) {
    const n = 3, b = baseBall(n, u, T, dx), fr = wipeFront(n, u);
    b.mouth = 'proudP'; b.lid = Math.max(b.lid, .22); b.rot = -.03; b.inside.push(blushK(.35));
    sweepEyes(b, n, u);
    if (u >= W0 && u < R3) { b.mouth = 'oTinyP'; b.wide = sm(u, W0, W0 + .2); b.brow = 'up'; b.rot = 0; }
    const scared = u >= R3, shiv = scared ? .07 * sin(T * 70) : 0;
    if (u >= R3) {
      b.mouth = 'oTinyP'; b.brow = 'up'; b.wide = .9; b.lid = 0; b.dots = true;
      const sx = sunNow(u, dx); b.look = sx ? [cl((sx.x - BX - dx) / 300, -1, 1), cl((sx.y - 1300) / 400, -1, 1)] : [1, .3]; b.rot = .06 * sm(u, R3 + .5, R3 + .9);
      if (u >= R4) { const reach = sm(u, R4 + .15, R4 + .6) * (1 - sm(u, R5 + .2, R5 + .6));   // b4: reaches after them with the right hand
        if (reach > 0) b.over.push((c2, r) => GLV(c2, .84 * r, .2 * r, lerp(.95, 1.32, reach) * r, lerp(.15, -.05, reach) * r, .3 * r, lerp(.2, -.15, reach), 'open', { bend: 20 }));
        b.brow = 'worried'; b.browK = 1.1; b.wide = .4; b.dots = false; b.look = [1, .2]; }
      if (u >= R5) { b.mouth = 'sadP'; b.brow = 'worried'; b.browK = 1.3; b.wide = 0; b.lid = .3; b.look = u < R5 + .35 ? [1, .3] : [0, .05]; b.rot = .06 - .1 * sm(u, R5 + .3, R5 + .6); b.sy -= .03 * sm(u, R5, R5 + .3); b.sx += .02 * sm(u, R5, R5 + .3); }
    }
    b.props.push(ownMouth(b.mouth));
    b.faceOff = [0, -.05];
    b.flagDraw = flagOnBall('argentina', fr, { noSun: u >= SUN_BALL.jump, scared, shiver: shiv, sunY: .25, sunS: .85 }, fr > 0 && fr < 1 ? 1 : 0, T);
    FUF.ball(c, b);
  }
  function sunNow(u, dx) { const bx = cardBox('argentina'); const a = sunPath(SUN_CARD, [bx.x + bx.w / 2 + dx, bx.y + bx.h / 2], [780 + dx, 1520], u), b2 = sunPath(SUN_BALL, [BX + dx, 1330], null, u);
    return b2 && b2.x < 1150 ? b2 : a && a.x < 1150 ? a : null; }
  function argentinaSuns(c, u, T, dx) {
    const bx = cardBox('argentina'), s1 = bx.s * 1.0, s2 = 2.1 * R / 9 * .85;
    const a = sunPath(SUN_CARD, [bx.x + bx.w / 2 + dx, bx.y + bx.h / 2], [780 + dx, 1520], u), b2 = sunPath(SUN_BALL, [BX + dx, 1330], null, u);
    for (const [p, s] of [[a, s1 * 1.25], [b2, s2]]) if (p && p.x < 1300) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(s * p.k, s * p.k); sunFace(c, 'scared', p.legs, T); c.restore(); if (window.TL) TL.obj(c, p === a ? 'sun_card' : 'sun_ball', p.x, p.y, 1.4 * s * p.k); }
  }
  // USA: stars peel off (card + ball) and rain down; the USA dashes catching them, two are caught
  const STAR_T0 = R3 + .02;
  // fix (owner): the stars fan out WIDER than the ball and fall down the sides; a few roll in front of the ball on the floor (below the mouth);
  // nothing crosses the label «USA», the eyes or the mouth
  const cardStars = USA_STARS.map(([x, y], i) => { const L = i % 5 < 3, front = i % 6 === 0;
    return { x, y, i, t: STAR_T0 + .014 * i + .05 * hash(i * 7), side: L ? -1 : 1, lane: L ? 40 + 165 * hash(i * 3) : 880 + 150 * hash(i * 3), p1: .34 + .12 * hash(i * 5),
      sp: 1.6 + 2.4 * hash(i * 5), g: 700 + 260 * hash(i * 11), floor: GY - 10 - 26 * hash(i * 13), front, fx: L ? 300 + 130 * hash(i * 17) : 650 + 130 * hash(i * 17) }; });
  const ballStars = USA_STARS.map(([x, y], i) => ({ x, y, i })).filter(s => { const [bx, by] = ballXY('usa', s.x, s.y, R); return bx * bx + by * by < (.98 * R) ** 2; })
    .map(s => { const [bx, by] = ballXY('usa', s.x, s.y, R); return { ...s, bx, by, outer: bx < -.55 * R || by < -.42 * R }; });
  const CATCH = [R4 + .2, R4 + .3];   // fix2: the right star is caught earlier — in the hand ≥ 0.8 s
  const CAUGHT_L = ballStars.filter(s => s.outer && s.bx < -.55 * R)[0].i, CAUGHT_R = cardStars.find(s => s.side > 0 && s.t > STAR_T0 + .1).i;
  function cardStarPos(s, u, bx, dx) {   // world position of a card star at local time u (null = not peeled yet)
    const d = u - s.t; if (d < 0) return null;
    const x0 = bx.x + s.x * bx.s + dx, y0 = bx.y + s.y * bx.s, ym = Math.min(y0 + 40, 690);
    if (d < s.p1) { const k = ease.io(d / s.p1); return { x: lerp(x0, s.lane + dx, k), y: lerp(y0, ym, k) - 70 * sin(PI * k), rot: k * 3 * s.side, rr: lerp(.4 * bx.s, 24, k), land: false }; }
    const e = d - s.p1; let y = ym + 90 * e + .5 * s.g * e * e, x = s.lane + dx + 22 * sin(e * s.sp * 3 + s.i), rot = 3 * s.side + e * s.sp * 2 * s.side, land = false;
    if (y >= s.floor) { land = true; const tl = e - (-90 + Math.sqrt(8100 + 2 * s.g * (s.floor - ym))) / s.g; y = s.floor; rot = .3 * (hash(s.i) - .5);
      x = s.lane + dx + 22 * sin(s.sp * 3 + s.i); if (s.front) { const k = ease.o(cl(tl / .6)); x = lerp(x, s.fx + dx, k); rot += k * 4 * -s.side; y = s.floor - 26 * abs(sin(PI * k * 2)) * (1 - k); } }
    return { x, y, rot, rr: 24, land };
  }  const usDash = u => u < R3 ? 0 : 85 * sin(TAU * (u - R3) / (2 * BEAT)) * sm(u, R3, R3 + .3) * (1 - sm(u, R5, R5 + .5));
  const usHands = (u, T) => { const t2 = u - R3, sw = sin(TAU * t2 / (2 * BEAT));   // ball units, both hands up and waving
    return [[-1.18 + .1 * sw, -.55 + .25 * sin(t2 * 7)], [1.18 + .1 * sw, -.55 + .25 * sin(t2 * 7 + 2)]]; };
  function usa(c, u, T, dx) {
    const n = 4, b = baseBall(n, u, T, dx), fr = wipeFront(n, u), D = usDash(u);
    b.mouth = 'bigSmileP'; b.lid = Math.max(b.lid, .2); b.rot = -.04; b.x += D;
    sweepEyes(b, n, u);
    if (u >= W0 && u < R3) { b.mouth = 'zigP'; b.wide = sm(u, W0, W0 + .2); b.brow = 'up'; b.rot = 0; }
    const gone = i => u >= STAR_T0 + .012 * i;   // ball stars peel off in order
    if (u >= R3) {
      b.mouth = u < R3 + .42 ? 'gaspP' : 'zigP'; b.wide = 1; b.lid = 0; b.brow = 'up'; b.dots = true; b.inside.push(fearTop(.7 * sm(u, R3, R3 + .3)));
      b.look = [cl(D / 85, -1, 1) * -.6, -.6 + .3 * sin(T * 6)]; b.rot = -.1 * cos(TAU * (u - R3) / (2 * BEAT)) * (1 - sm(u, R5, R5 + .5));
      b.over.push(sweat(.66, -.5, 1, T)); b.over.push(sweat(-.7, -.3, 1, T, .5));
      const H = usHands(u, T), settle = sm(u, R5, R5 + .45);
      const hand = (sd, i) => { const [hx0, hy0] = H[i], hx = lerp(hx0, sd * .95, settle), hy = lerp(hy0, .35, settle), caught = u >= CATCH[i];
        return (c2, r) => { GLV(c2, sd * .84 * r, .2 * r, hx * r, hy * r, .3 * r, settle > .5 ? (sd > 0 ? -.2 : PI + .2) * 0 : sd * (-.4), settle > .5 ? 'palmUp' : 'open', { bend: sd * 20 });
          if (caught) { c2.save(); c2.translate(hx * r, (hy - .16) * r); c2.rotate(.2 * sin(T * 3 + i)); starP(c2, 0, 0, .14 * r, 0, .42); c2.fillStyle = '#FFFFFF'; c2.fill(); c2.lineWidth = .025 * r; c2.strokeStyle = INK; c2.stroke(); if (window.TL) TL.obj(c2, sd > 0 ? 'star_caught_R' : 'star_caught_L', 0, 0, .14 * r); c2.restore(); } }; };
      b.over.push(hand(-1, 0), hand(1, 1));
      if (u >= R5) { b.mouth = 'sheepP'; b.wide = .3; b.dots = false; b.brow = 'worried'; b.browK = 1.2; b.look = u < R5 + .4 ? [.3, .7] : [0, 0]; }
    }
    b.props.push(ownMouth(b.mouth));
    b.flagDraw = flagOnBall('usa', fr, { gone: u >= R3 ? gone : null }, fr > 0 && fr < 1 ? 1 : 0, T);
    FUF.ball(c, b);
    return b;
  }
  function usaStars(c, u, T, dx, ballX) {
    if (u < R3) return;
    const bx = cardBox('usa'), star = (x, y, rr, rot, id) => { c.save(); c.translate(x, y); c.rotate(rot); starP(c, 0, 0, rr, 0, .42); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.restore(); if (window.TL && id) TL.obj(c, id, x, y, rr); };
    const handW = (i, uu) => { const H = usHands(uu, T); return [ballX + H[i][0] * R, GY - R + (H[i][1] - .16) * R]; };
    for (const s of cardStars) { let p = cardStarPos(s, u, bx, dx); if (!p) continue;
      if (s.i === CAUGHT_R) { if (u >= CATCH[1]) continue; const k = seg(u, CATCH[1] - .4, CATCH[1]); if (k > 0) { const [hx, hy] = handW(1, CATCH[1]); p = { ...p, x: lerp(p.x, hx, ease.io(k)), y: lerp(p.y, hy, ease.io(k)) }; } }
      star(p.x, p.y, p.rr, p.rot, s.i % 10 === 0 ? `star${s.i}` : null); }
    for (const s of ballStars) { const t0 = STAR_T0 + .012 * s.i, d = u - t0; if (d < 0) continue;
      if (!s.outer) continue;   // stars at eye level just vanish from the flag (nothing flies over the face)
      if (s.i === CAUGHT_L) { if (u >= CATCH[0]) continue; const k = seg(u, t0, CATCH[0]), [hx, hy] = handW(0, CATCH[0]); star(lerp(ballX + s.bx, hx, ease.io(k)), lerp(GY - R + s.by, hy, ease.io(k)) - 80 * sin(PI * k), 22, k * 6); continue; }
      // outer ball stars: pop up-left off the ball, then down the left side
      const lane = 50 + 150 * hash(s.i * 9), p1 = .3, y0 = GY - R + s.by, ym = Math.min(y0 - 30, 1060);
      let x, y, rot = d * 5 * (hash(s.i) - .5);
      if (d < p1) { const k = ease.io(d / p1); x = lerp(ballX + s.bx, lane + dx, k); y = lerp(y0, ym, k) - 60 * sin(PI * k); }
      else { const e = d - p1; x = lane + dx + 18 * sin(e * 6 + s.i); y = ym + 80 * e + 450 * e * e; const fl = GY - 8 - 20 * hash(s.i * 17); if (y > fl) { y = fl; rot = .2; } }
      star(x, y, 22, rot); }
  }
  // ================= the hook window «DELETE BLUE ?» + cursor (screen space) =================
  const WIN = { cx: 540, cy: 810, w: 860, h: 420 }, YES = { x: 745, y: 915, w: 250, h: 96 }, NO = { x: 335, y: 915, w: 250, h: 96 };
  const IN = -.31;   // the loop: the window starts opening and the cursor flies in 0.31 s before the end
  function cursorAt(tt) {   // tt = hook time (negative = the end of the video)
    const P0 = [1140, 1960], P1 = [980, 1250], P2 = [YES.x + 12, YES.y + 6];
    const k = ease.io(seg(tt, IN, .5)), a = (1 - k) * (1 - k), bq = 2 * (1 - k) * k, cq = k * k;
    const press = tt >= .54 && tt < .7 ? sin(PI * seg(tt, .54, .7)) : 0;
    return { x: a * P0[0] + bq * P1[0] + cq * P2[0], y: a * P0[1] + bq * P1[1] + cq * P2[1] + 8 * press, op: 1 - seg(tt, .74, .86), press };
  }
  const CURSOR = ['B...........', 'BB..........', 'BWB.........', 'BWWB........', 'BWWWB.......', 'BWWWWB......', 'BWWWWWB.....', 'BWWWWWWB....', 'BWWWWWWWB...', 'BWWWWWWWWB..', 'BWWWWWWWWWB.', 'BWWWWWWBBBBB', 'BWWWBWWB....', 'BWWBBWWB....', 'BWB..BWWB...', 'BB...BWWB...', 'B.....BWWB..', '......BWWB..', '.......BB...'];
  function cursor(c, x, y, px = 7) { c.save(); c.translate(x, y); c.globalAlpha *= .35; c.fillStyle = '#000'; CURSOR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') c.fillRect(5 + i * px, 6 + j * px, px, px); })); c.restore();
    c.save(); c.translate(x, y); CURSOR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; c.fillStyle = ch === 'B' ? '#000' : '#fff'; c.fillRect(i * px - .3, j * px - .3, px + .6, px + .6); })); c.restore(); }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function dialog(c, tt) {
    // scale: opens 0.55 → 0.95 over the last 0.31 s of the video, 0.95 → 1 (with a soft overshoot) in the first 0.14 s; collapses 0.66–0.86 after the click
    const open = tt < 0 ? lerp(.55, .95, ease.o(seg(tt, IN, 0))) : lerp(.95, 1, ease.back(seg(tt, 0, .14)));
    const close = seg(tt, .66, .86), s = open * (1 - .65 * ease.i(close)), op = (tt < 0 ? seg(tt, IN, IN + .12) : 1) * (1 - seg(tt, .72, .86));
    if (op <= .01) return;
    const press = tt >= .54 && tt < .7 ? sin(PI * seg(tt, .54, .7)) : 0, hover = seg(tt, .44, .54) * (1 - seg(tt, .7, .8));
    const x0 = WIN.cx - WIN.w / 2, y0 = WIN.cy - WIN.h / 2;
    c.save(); c.globalAlpha *= op; c.translate(WIN.cx, WIN.cy); c.scale(s, s); c.translate(-WIN.cx, -WIN.cy);
    c.save(); c.shadowColor = 'rgba(20,0,40,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 24; rr(c, x0, y0, WIN.w, WIN.h, 22); c.fillStyle = '#EEF0F6'; c.fill(); c.restore();
    rr(c, x0, y0, WIN.w, WIN.h, 22); c.fillStyle = '#EEF0F6'; c.fill();
    c.save(); rr(c, x0, y0, WIN.w, WIN.h, 22); c.clip(); const tg = c.createLinearGradient(x0, 0, x0 + WIN.w, 0); tg.addColorStop(0, '#2F6BFF'); tg.addColorStop(1, '#7A3CFF'); c.fillStyle = tg; c.fillRect(x0, y0, WIN.w, 74); c.fillStyle = '#000'; c.fillRect(x0, y0 + 74, WIN.w, 5); c.restore();
    c.lineWidth = 6; c.strokeStyle = '#000'; rr(c, x0, y0, WIN.w, WIN.h, 22); c.stroke();
    c.font = '700 34px Arial, Helvetica, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('System', x0 + 30, y0 + 50);
    rr(c, x0 + WIN.w - 70, y0 + 14, 50, 46, 8); c.fillStyle = '#E0443A'; c.fill(); c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + WIN.w - 57, y0 + 26); c.lineTo(x0 + WIN.w - 33, y0 + 48); c.moveTo(x0 + WIN.w - 33, y0 + 26); c.lineTo(x0 + WIN.w - 57, y0 + 48); c.stroke();
    ART.txt(c, 'DELETE BLUE ?', WIN.cx, y0 + 152, { size: 78, stroke: 16, ink: '#000', shadow: false });
    const btn = (B, label, col, dark, p, hv) => { c.save(); c.translate(0, p * 8); rr(c, B.x - B.w / 2, B.y - B.h / 2 + 10 - p * 8, B.w, B.h, 16); c.fillStyle = dark; c.fill();
      rr(c, B.x - B.w / 2, B.y - B.h / 2, B.w, B.h, 16); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = '#000'; c.stroke();
      rr(c, B.x - B.w / 2 + 12, B.y - B.h / 2 + 10, B.w - 24, 20, 10); c.fillStyle = `rgba(255,255,255,${.28 + .18 * hv})`; c.fill();
      ART.txt(c, label, B.x, B.y + 2, { size: 54, stroke: 12, ink: '#000', shadow: false }); c.restore(); };
    btn(NO, 'NO', '#E53935', '#8E1C1A', 0, 0); btn(YES, 'YES', '#2EAD4B', '#16692A', press, hover);
    if (window.TL) TL.box(c, 'window', x0, y0, x0 + WIN.w, y0 + WIN.h);
    c.restore();
  }
  function hookOverlay(c, tt) {
    if (tt < IN || tt > 1.0) return;
    dialog(c, tt);
    const ca = tt >= CLICK - .01 ? 1 - seg(tt, CLICK, CLICK + .22) : 0;   // the click ring
    if (ca > 0) { c.save(); c.globalAlpha = ca; c.strokeStyle = '#FFFFFF'; c.lineWidth = 10 * ca; c.beginPath(); c.arc(YES.x + 10, YES.y + 4, 20 + 90 * ease.o(seg(tt, CLICK, CLICK + .22)), 0, TAU); c.stroke(); c.restore(); }
    const cp = cursorAt(tt); if (cp.op > .01) { c.save(); c.globalAlpha = cp.op; cursor(c, cp.x, cp.y); if (window.TL) TL.obj(c, 'cursor', cp.x + 30, cp.y + 60, 50); c.restore(); }
  }

  // ================= labels =================
  function labels(c, n, u, T, dx) {
    const nm = FL[C[n].k].name, pop = u < 0 ? 1 : lerp(.7, 1, ease.back(seg(u, 0, .22))), bump = 1 + .04 * pulse(u - R3, .04, .15);
    ART.txt(c, nm, 540 + dx, NAME_Y, { size: nm.length > 7 ? 92 : 104, stroke: 20, scale: pop * bump });
    if (n === 1 && u >= R3) { const k = ease.back(seg(u, R3 + .02, R3 + .26)), bo = 26 * pulse(u - R3 - .26, .05, .12); ART.txt(c, '= DENMARK?', 540 + dx, SUB_Y - bo, { size: 72, stroke: 16, fill: '#FFD400', scale: k }); }
    if (n === 2 && u >= R3) { const k = ease.back(seg(u, R3, R3 + .22)); ART.txt(c, '*NO CHANGE*', 540 + dx, SUB_Y, { size: 64, stroke: 15, rot: -.05, scale: k }); }
  }

  // ================= which countries are on screen =================
  // during the last TRD of a slot the country slides out left and the next one slides in from the right (USA → France = the loop)
  function onScreen(T) {
    if (T < HK) return [{ n: 0, u: T - HK, dx: 0, hook: T }];
    const g = T - HK, n = Math.min(4, Math.floor(g / SLOT)), u = g - n * SLOT, out = [{ n, u, dx: 0, hook: null }];
    if (u >= SLOT - TRD) { const k = ease.io(seg(u, SLOT - TRD, SLOT)); out[0].dx = -1080 * k;
      out.push(n < 4 ? { n: n + 1, u: u - SLOT, dx: 1080 * (1 - k), hook: null } : { n: 0, u: u - SLOT - HK, dx: 1080 * (1 - k), hook: u - SLOT }); }
    return out;
  }
  // camera: still; the USA finale — a soft push +8 % in ~1 s onto the catching ball (beat 4), back on the loop slide
  const CAMC = [540, 1150];
  function camZ(T) { const g = T - S(4); if (g < R4) return 1; const z = 1 + .08 * sm(g, R4, R4 + 1.0); return g < SLOT - TRD ? z : lerp(z, 1, ease.io(seg(g, SLOT - TRD, SLOT))); }

  // ================= frame =================
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    const z = camZ(T), list = onScreen(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.save(); const zb = 1 + (z - 1) * .3; c.translate(CAMC[0], CAMC[1]); c.scale(zb, zb); c.translate(-CAMC[0], -CAMC[1]); background(c, T, ks, wallWhiteX(list)); c.restore();
    c.save(); c.translate(CAMC[0], CAMC[1]); c.scale(z, z); c.translate(-CAMC[0], -CAMC[1]);
    for (const it of list) {
      const { n, u, dx } = it, k = C[n].k;
      let extra = {};
      if (k === 'argentina') extra = { noSun: u >= SUN_CARD.jump, scared: u >= R3, shiver: u >= R3 ? .08 * sin(T * 70) : 0 };
      if (k === 'usa') extra = { gone: u >= R3 ? i => u >= cardStars[i].t : null };
      card(c, n, u, T, dx, ks * z, extra);
      labels(c, n, u, T, dx);
      if (n === 0) france(c, u, T, dx, it.hook);
      else if (n === 1) norway(c, u, T, dx);
      else if (n === 2) italy(c, u, T, dx);
      else if (n === 3) { argentina(c, u, T, dx); argentinaSuns(c, u, T, dx); }
      else { const b = usa(c, u, T, dx); usaStars(c, u, T, dx, b.x); }
    }
    c.restore();
    // soft vignette
    c.save(); const g = c.createRadialGradient(540, 960, 640, 540, 960, 1240); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,6,60,.3)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    // the hook window (screen space): frame 0 … 1.0 s and the last 0.31 s (the loop)
    const hookT = T < HK ? T : T - END; hookOverlay(c, hookT);
  }

  const tlMeta = () => {
    const scenes = [HK, ...[1, 2, 3, 4].map(n => +(S(n) - TRD / 2).toFixed(3)), +(END + IN).toFixed(3)]   /* fix2: the last 0.31 s = the next loop's hook (window opens, cursor flies in) */, actions = [], effects = [];
    C.forEach((cc, n) => { const t0 = S(n);
      effects.push({ start: +(t0 + W0).toFixed(3), end: +(t0 + W1).toFixed(3), name: `blue_to_white_${cc.id}` });
      if (n < 4) effects.push({ start: +(t0 + SLOT - TRD).toFixed(3), end: +(t0 + SLOT).toFixed(3), name: `slide_${n + 1}` }); });
    effects.push({ start: +(END - TRD).toFixed(3), end: +END.toFixed(3), name: 'slide_loop' }, { start: +(CLICK - .05).toFixed(3), end: +(CLICK + .25).toFixed(3), name: 'click' }, { start: .66, end: .86, name: 'window_close' });
    actions.push({ start: 0, end: .54, loopFrom: +(END + IN).toFixed(3), name: 'cursor_to_yes' });   // the cursor flies in at END-0.31 and goes on from frame 0: 0.85 s
    actions.push({ start: +(S(0) + R3 + .3).toFixed(3), end: +(S(0) + R5).toFixed(3), name: 'FR_paints_white' });
    actions.push({ start: +(S(1) + R3 + .05).toFixed(3), end: +(S(1) + R3 + 1.25).toFixed(3), name: 'DK_peeks' });
    actions.push({ start: +(S(2) + R4).toFixed(3), end: +(S(2) + R4 + .8).toFixed(3), name: 'IT_eyes_glow' });
    actions.push({ start: +(S(3) + SUN_CARD.jump).toFixed(3), end: +(S(3) + SUN_CARD.gone).toFixed(3), name: 'AR_sun_runs' });
    actions.push({ start: +(S(4) + R3).toFixed(3), end: +(S(4) + R5 + .5).toFixed(3), name: 'US_catches_stars' });
    return { end: +END.toFixed(4), cuts: [], scenes, firstEvent: .05, title: { present: true, required: true }, speech: [], actions, effects,
      mustSee: [{ id: 'card', from: 0, to: END }, { id: 'window', from: 0, to: .6 }] };
  };
  return { draw, END, tlMeta, BEAT, HK, SLOT, TRD, W0, W1, R3, R4, R5, S, CLICK, C, FL, onScreen, camZ, cardBox };
})();
