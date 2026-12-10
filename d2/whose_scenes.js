// d2/whose_scenes.js — flags_whose_1 «WHOSE FLAG IS THIS?» (Zoomed In 2.0), STORYBOARD_flags_whose_1.md.
// 4 scenes, each: the camera starts RIGHT ON a living detail of a flag (macro, z ≈ 4–6.5) → slow pull-out (1.2–1.3 s, easeInOut) to the whole
// flag (a big waving panel behind the ball) and its owner ball → the ball's own mini-scene with the detail.
//   MX 0–4.6 eagle + snake · BZ 4.6–8.8 woodcutters · DM 8.8–13.4 sisserou parrot · MZ 13.4–18.0 book + hoe → AK (twist, dive into the barrel).
// World = 1080×1920 px at z 1. WHO.draw(c, T, ks) draws the frame at T s (ks = output width / 1080). No music grid (owner adds music in the app).
// Mouths (stop-list p.10) — every ball its OWN set: MX smileT/smugP/pressP, BZ chewT/puffP/sideTongueP, DM hmP/wavyP/gaspP («ой», SPEECH),
// MZ flatP/ohP (≤0.45 s)/tightT/o (whistle). Open mouths only inside SPEECH.
window.WHO = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  const END = 18, SB = [0, 4.6, 8.8, 13.4, END];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  let QUIET = false;   // flags drawn ON a ball do not register must_see boxes
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL && !QUIET) TL.box(c, id, x0, y0, x1, y1); };
  const onBall = (fn, x0, w, o = {}) => (c, r, b) => { QUIET = true; fn(c, x0 * r, -r, w * r, 2 * r, 0, Object.assign({ static: true }, o)); QUIET = false; };
  const K = (T, keys) => { if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = 'io'] = keys[i], s = seg(T, t0, t1), u = e === 'lin' ? s : ease[e](s);
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); }
    return keys[keys.length - 1][1]; };
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const win = (T, a, b) => T >= a && T < b;
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.7 + s % .8); return u < .08 ? 1 : 0; };
  const GL = FUF.glove;
  const BX = 540, BY = 1367, BR = 260;            // the owner ball: contact point (centre 540, 1107 = middle of title bottom ≈294 … 1920), Ø 520
  const FX = 60, FY = 300, FW = 960;               // the big flag panel (pole on the left)
  const FH = { MX: 549, BZ: 576, DM: 480, MZ: 640 };

  // ================= flag panel: waving edges, folds shading, pole =================
  const waveY = (x, T) => 10 * cl((x - FX) / FW) * sin((x - FX) * TAU / 430 - 3.1 * T);
  function panelPath(c, T, h) {
    c.beginPath(); c.moveTo(FX, FY + waveY(FX, T));
    for (let x = FX; x <= FX + FW; x += 24) c.lineTo(x, FY + waveY(x, T));
    c.lineTo(FX + FW, FY + waveY(FX + FW, T)); c.lineTo(FX + FW, FY + h + waveY(FX + FW, T));
    for (let x = FX + FW; x >= FX; x -= 24) c.lineTo(x, FY + h + waveY(x, T));
    c.closePath();
  }
  function pole(c, T, light) {
    c.save(); const g = c.createLinearGradient(36, 0, 58, 0); g.addColorStop(0, '#6B4A1E'); g.addColorStop(.45, '#F2CF7A'); g.addColorStop(1, '#7A5522');
    c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.rect(38, FY - 30, 18, BY - FY + 40); c.fill(); c.stroke();
    const f = c.createRadialGradient(42, FY - 50, 3, 47, FY - 44, 22); f.addColorStop(0, '#FFF6C8'); f.addColorStop(.5, '#F2B630'); f.addColorStop(1, '#8A5A10');
    c.fillStyle = f; c.beginPath(); c.arc(47, FY - 44, 20, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  function panel(c, T, id, draw, o = {}) {
    const h = FH[id];
    pole(c, T);
    // soft drop shadow on the background
    for (const [dx, dy, a] of [[26, 30, .16], [16, 20, .2]]) { c.save(); c.translate(dx, dy); panelPath(c, T, h); c.fillStyle = `rgba(15,5,35,${a})`; c.fill(); c.restore(); }
    c.save(); panelPath(c, T, h); c.clip();
    draw(c, FX, FY, FW, h, T, o);
    // folds: light / dark vertical bands moving to the fly end
    const g = c.createLinearGradient(FX, 0, FX + FW, 0);
    for (let i = 0; i <= 40; i++) { const x = FX + FW * i / 40, s = cos((x - FX) * TAU / 430 - 3.1 * T) * (.25 + .75 * i / 40);
      g.addColorStop(i / 40, s > 0 ? `rgba(255,255,255,${.13 * s})` : `rgba(25,8,50,${.2 * -s})`); }
    c.fillStyle = g; c.fillRect(FX, FY - 30, FW, h + 60);
    if (o.fine) { c.save(); c.globalCompositeOperation = 'multiply';
      c.fillStyle = `rgba(255,214,160,${.55 * o.fine})`; c.fillRect(FX, FY - 30, FW, h + 60);
      const g2 = c.createLinearGradient(FX, 0, FX + FW, 0);
      for (let i = 0; i <= 80; i++) { const x = FX + FW * i / 80, v = sin((x - FX) * TAU / 130 - 2.4 * T + .6 * sin(x * .01)); g2.addColorStop(i / 80, `rgba(${v < 0 ? '190,120,80' : '255,255,255'},${v < 0 ? .5 * -v * o.fine : 0})`); }
      c.fillStyle = g2; c.fillRect(FX, FY - 30, FW, h + 60);
      c.globalCompositeOperation = 'screen'; const g3 = c.createLinearGradient(FX, 0, FX + FW, 0);
      for (let i = 0; i <= 80; i++) { const x = FX + FW * i / 80, v = sin((x - FX) * TAU / 130 - 2.4 * T + .6 * sin(x * .01)); g3.addColorStop(i / 80, `rgba(255,236,200,${v > 0 ? .28 * v * o.fine : 0})`); }
      c.fillStyle = g3; c.fillRect(FX, FY - 30, FW, h + 60); c.restore(); }    if (o.tint) { c.fillStyle = o.tint; c.fillRect(FX, FY - 30, FW, h + 60); }
    const gl = c.createLinearGradient(0, FY, 0, FY + h); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(.3, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,30,.14)');
    c.fillStyle = gl; c.fillRect(FX, FY - 30, FW, h + 60);
    c.restore();
    c.save(); panelPath(c, T, h); c.lineWidth = 5; c.strokeStyle = 'rgba(20,12,40,.7)'; c.stroke(); c.restore();
    // rings on the pole
    c.fillStyle = '#D9D9E0'; c.strokeStyle = INK; c.lineWidth = 3; for (const y of [FY + 30, FY + h - 30]) { c.beginPath(); c.ellipse(47, y, 15, 7, 0, 0, TAU); c.fill(); c.stroke(); }
  }

  // ================= MEXICO: eagle on a nopal devouring a snake =================
  // emblem units: ~[-45..45] × [-52..52], the eagle faces left, feet on the top pad at (4, 12)
  function featherWing(c, sx, sy, a0, a1, L0, L1, n, base, light, flap) {
    c.save(); c.translate(sx, sy); c.rotate(flap);
    for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), a = lerp(a0, a1, u), L = lerp(L0, L1, u);
      c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, -2.2); c.quadraticCurveTo(L * .6, -4.2, L, -.6); c.quadraticCurveTo(L * .6, 3.2, 0, 2.2); c.closePath();
      c.fillStyle = i % 2 ? base : light; c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
      c.lineWidth = .4; c.strokeStyle = 'rgba(30,10,0,.55)'; c.beginPath(); c.moveTo(2, 0); c.lineTo(L * .9, -.5); c.stroke(); c.restore(); }
    // coverts
    c.beginPath(); c.ellipse(4, -2, 9, 6, (a0 + a1) / 2, 0, TAU); c.fillStyle = light; c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 5; i++) { const a = (a0 + a1) / 2; c.beginPath(); c.arc(cos(a) * (3 + i * 2.2), sin(a) * (3 + i * 2.2), 2.4, a - 1.2, a + 1.2); c.lineWidth = .45; c.stroke(); }
    c.restore();
  }
  // snake points: from the beak, head end hanging (wriggling), body end looping to the raised talon
  function snakePts(T, o) {
    const hiss = o.hiss || 0, P = [];
    const H = [[-22, -21], [-35, -15 + hiss * 4], [-38, 2 + hiss * 10], lerp(-30, -24, hiss) === 0 ? [-30, 8] : [lerp(-30, -22, hiss), 8 + hiss * 16]];
    for (let i = 20; i >= 0; i--) { const s = i / 20, v = 1 - s, bz = k => v * v * v * H[0][k] + 3 * v * v * s * H[1][k] + 3 * v * s * s * H[2][k] + s * s * s * H[3][k];
      const lash = 1 + 1.3 * (1 - seg(T, 1.6, 2.4)), w = 3.4 * lash * s * sin(s * 7 - T * (11 + 4 * hiss)) + 2.2 * (1 - seg(T, 1.6, 2.4)) * s * s * sin(T * 6.5);
      P.push([bz(0) + w * .8, bz(1) + w * .5]); }
    const B = [[-20, -19], [-17, -9], [-19, 0], [-12, 6], [-5, 9], [-7, 14], [-12, 13]];
    for (let i = 1; i < B.length; i++) for (let j = 1; j <= 4; j++) { const u = j / 4, w = (.8 + 1.6 * (1 - seg(T, 1.6, 2.4))) * sin(i * 1.3 + u * 2 - T * 8); P.push([lerp(B[i - 1][0], B[i][0], u) + w, lerp(B[i - 1][1], B[i][1], u)]); }
    return P;
  }
  function snake(c, T, o, sil) {
    const P = snakePts(T, o), path = () => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (sil) { path(); c.strokeStyle = sil; c.lineWidth = 3.6; c.stroke(); return P; }
    path(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#3E9A3E'; c.lineWidth = 2.8; c.stroke();
    c.strokeStyle = '#B9E27A'; c.lineWidth = .9; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x + .5, y + .7) : c.moveTo(x + .5, y + .7)); c.stroke();
    c.fillStyle = '#1F5E22'; for (let i = 2; i < P.length - 1; i += 2) { const [x, y] = P[i]; c.beginPath(); c.moveTo(x - .8, y); c.lineTo(x, y - .8); c.lineTo(x + .8, y); c.lineTo(x, y + .8); c.closePath(); c.fill(); }
    // head at P[0], heading away from P[1]
    const [hx, hy] = P[0], a = Math.atan2(hy - P[2][1], hx - P[2][0]), op = (o.hiss || 0) * (.6 + .4 * sin(T * 26)) + .15 * (1 - (o.hiss || 0)) * (sin(T * 5) > .6 ? 1 : 0);
    c.save(); c.translate(hx, hy); c.rotate(a); const hs = 1 + .5 * (o.hiss || 0); c.scale(hs, hs);
    // forked tongue (flicks)
    const tl = 2.5 + 2.5 * abs(sin(T * 17)); c.strokeStyle = '#E0303A'; c.lineWidth = .6; c.beginPath(); c.moveTo(2.6, 0); c.lineTo(2.6 + tl, 0); c.lineTo(3.6 + tl, -.9); c.moveTo(2.6 + tl, 0); c.lineTo(3.6 + tl, .9); c.stroke();
    c.fillStyle = '#3E9A3E'; c.strokeStyle = INK; c.lineWidth = .7;
    c.beginPath(); c.moveTo(-2, -1.9); c.quadraticCurveTo(2.5, -2.3 - op, 3.4, -.3 - op * .6); c.lineTo(1, 0); c.lineTo(3.4, .3 + op * .6); c.quadraticCurveTo(2.5, 2.3 + op, -2, 1.9); c.closePath(); c.fill(); c.stroke();
    if (op > .2) { c.fillStyle = '#E2566B'; c.beginPath(); c.moveTo(1, 0); c.lineTo(3.3, -.3 - op * .55); c.lineTo(3.3, .3 + op * .55); c.closePath(); c.fill(); }
    c.fillStyle = '#FFE14D'; c.beginPath(); c.ellipse(.6, -1.15, .75, .55, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(.45, -1.6, .3, .9);
    c.restore();
    return P;
  }
  function eagle(c, T, o, sil) {
    const big = sin(PI * seg(T, 0, 1.0)), col = a => sil || a, flap = (o.flap ?? 1) * (sin(T * 8) * .2 - .42 * big * sin(PI * 2 * seg(T, 0, 1.0)) - .18 * big);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // far wing (up-left, behind the head)
    featherWing(c, 0, -12, -2.25, -1.5, 30, 36, 8, col('#5A2F0E'), col('#6E3B13'), -flap * .8);
    // tail fan
    for (let i = 0; i < 5; i++) { const a = .55 + i * .16; c.save(); c.translate(15, 9); c.rotate(a); c.beginPath(); c.moveTo(0, -2); c.lineTo(15, -1.6); c.lineTo(17, 0); c.lineTo(15, 1.6); c.lineTo(0, 2); c.closePath();
      c.fillStyle = col(i % 2 ? '#6A3810' : '#8A4D18'); c.fill(); c.lineWidth = .6; c.strokeStyle = INK; c.stroke(); c.restore(); }
    // body
    c.beginPath(); c.moveTo(-7, -16); c.bezierCurveTo(0, -22, 14, -18, 17, -6); c.bezierCurveTo(20, 4, 16, 13, 8, 14); c.bezierCurveTo(0, 15, -8, 8, -9, -2); c.closePath();
    if (sil) { c.fillStyle = sil; c.fill(); } else { const g = c.createLinearGradient(-8, -16, 16, 14); g.addColorStop(0, '#B06A2C'); g.addColorStop(.5, '#7B4518'); g.addColorStop(1, '#4E2A0C'); c.fillStyle = g; c.fill(); c.lineWidth = .9; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(40,15,0,.6)'; c.lineWidth = .45; for (let i = 0; i < 9; i++) { const x = -5 + (i % 3) * 6 + (i > 5 ? 3 : 0), y = -10 + Math.floor(i / 3) * 6; c.beginPath(); c.arc(x, y, 2.2, .3, PI - .3); c.stroke(); } }
    // legs: standing leg + raised leg clutching the snake
    for (const [hx, hy, fx, fy, raised] of [[7, 9, 5, 14, 0], [-3, 4, -11, 6, 1]]) {
      c.fillStyle = col('#6E3B13'); c.beginPath(); c.ellipse(hx, hy, 4, 3.2, raised ? -.6 : .2, 0, TAU); c.fill(); if (!sil) { c.lineWidth = .6; c.strokeStyle = INK; c.stroke(); }
      c.strokeStyle = sil || INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx, hy + 1); c.lineTo(fx, fy); c.stroke(); if (!sil) { c.strokeStyle = '#F2B630'; c.lineWidth = 1.6; c.stroke(); }
      for (const d of [-1, 0, 1]) { c.strokeStyle = sil || INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + d * 2.2 + (raised ? -1.5 : 0), fy + 2, fx + d * 2.6 + (raised ? -2 : 0), fy + 3.2); c.stroke(); }
    }
    // near wing (raised, front, flapping)
    featherWing(c, 7, -10, -1.75, -.42, 38, 27, 9, col('#6A3810'), col('#9A5820'), flap);
    // neck + head
    c.fillStyle = col('#8A4B16'); c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(-12, -20, -10, -27); c.lineTo(-3, -23); c.quadraticCurveTo(-1, -17, 0, -13); c.closePath(); c.fill();
    c.save(); c.translate(-11, -25); c.rotate((o.nod || 0) * .25 + (o.hiss || 0) * .2);
    c.fillStyle = col('#C98A2E'); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(2 + i * .8, -4 + i * 1.6); c.lineTo(9 + i * .5, -3 + i * 2.2); c.lineTo(3 + i * .8, -1 + i * 1.6); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fillStyle = col('#9A5A1E'); c.fill(); if (!sil) { c.lineWidth = .9; c.strokeStyle = INK; c.stroke(); }
    if (!sil) { c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(-2.6, -1.6, 2.3, 0, TAU); c.fill(); c.lineWidth = .5; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-3, -1.6, 1.15, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-3.3, -2, .4, 0, TAU); c.fill();
      c.lineWidth = 1.1; c.strokeStyle = '#3A1A05'; c.beginPath(); c.moveTo(-5.4, -3.8); c.lineTo(.2, -3.4); c.stroke(); }
    // beak: hooked, holds the snake
    const ope = (o.beakOpen || 0) * 1.5;
    c.fillStyle = col('#F0B429'); c.beginPath(); c.moveTo(-5, -3); c.quadraticCurveTo(-13, -4.5, -15.5, 1); c.quadraticCurveTo(-15, 3.4, -13.2, 4); c.lineTo(-12, 1.6 - ope * .3); c.quadraticCurveTo(-9, .4, -5, 1.6); c.closePath(); c.fill(); if (!sil) { c.lineWidth = .8; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(-5, 2.4); c.lineTo(-11.4, 3 + ope); c.lineTo(-5, 4.2); c.closePath(); c.fill(); if (!sil) c.stroke();
    c.restore();
  }
  function cactus(c) {
    c.lineJoin = 'round';
    // water + rock
    c.fillStyle = '#3B7DD8'; c.beginPath(); c.ellipse(2, 40, 18, 4.8, 0, 0, TAU); c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .6; for (const x of [-10, -2, 7]) { c.beginPath(); c.arc(x, 40, 2.4, PI + .5, TAU - .5); c.stroke(); }
    c.fillStyle = '#A8967E'; c.beginPath(); c.ellipse(2, 35.5, 10.5, 4.2, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .7; c.stroke();
    for (const [x, y, rx, ry, a] of [[2, 27, 6.5, 8, 0], [-8, 21, 5, 6.5, -.5], [11, 20, 5, 6.5, .5], [-13, 12, 4.2, 5.5, -.3], [15, 11, 4, 5.2, .4], [4, 15.5, 5.5, 4.2, .1]]) {
      c.fillStyle = '#4E9A2F'; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); c.strokeStyle = '#21470F'; c.lineWidth = .7; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(x - rx * .3, y - ry * .3, rx * .35, ry * .25, a, 0, TAU); c.fill();
      c.fillStyle = '#E9F2C0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + cos(i * 1.9 + x) * rx * .55, y + sin(i * 1.9 + x) * ry * .55, .32, 0, TAU); c.fill(); } }
    c.fillStyle = '#D62839'; for (const [x, y] of [[-15, 5.6], [17, 4.6], [-9, 14], [12, 13]]) { c.beginPath(); c.ellipse(x, y, 1.5, 2, 0, 0, TAU); c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke(); }
  }
  function wreathMX(c) {
    for (const sd of [-1, 1]) {
      c.strokeStyle = '#3D6B1F'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 6, 41, sd < 0 ? PI * .52 : PI * .48, sd < 0 ? PI * 1.12 : -PI * .12, sd > 0); c.stroke();
      for (let i = 0; i < 13; i++) { const a = PI / 2 - sd * (PI * .04 + i * PI * .05), x = cos(a) * 41, y = 6 + sin(a) * 41;
        c.save(); c.translate(x, y); c.rotate(a + sd * (PI / 2 + .9)); c.scale(1.35, 1.35); c.fillStyle = sd < 0 ? (i % 2 ? '#5E9E3C' : '#78B347') : (i % 2 ? '#6DBA4A' : '#86CC5C');
        c.beginPath(); if (sd < 0) { c.moveTo(-3.8, 0); for (let k = 0; k < 3; k++) { const x0 = -3.8 + k * 2.5; c.quadraticCurveTo(x0 + 1.25, -2.7, x0 + 2.5, -.7); } c.lineTo(3.9, 0); for (let k = 2; k >= 0; k--) { const x0 = -3.8 + k * 2.5; c.quadraticCurveTo(x0 + 1.25, 2.7, x0, .7); } c.closePath(); }
        else c.ellipse(0, 0, 4, 1.6, 0, 0, TAU);
        c.fill(); c.lineWidth = .45; c.strokeStyle = INK; c.stroke(); c.restore();
        if (sd > 0 && i % 3 === 1) { c.fillStyle = '#C62828'; c.beginPath(); c.arc(x * .93, y * .93 + .4, 1.1, 0, TAU); c.fill(); } }
    }
    // tricolour ribbon
    for (const [i, col] of [[0, '#006847'], [1, '#FFFFFF'], [2, '#CE1126']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-14, 45 + i * 1.6); c.quadraticCurveTo(0, 49 + i * 1.6, 14, 45 + i * 1.6); c.lineTo(14, 46.6 + i * 1.6); c.quadraticCurveTo(0, 50.6 + i * 1.6, -14, 46.6 + i * 1.6); c.closePath(); c.fill(); }
    c.lineWidth = .6; c.strokeStyle = INK; c.beginPath(); c.moveTo(-14, 45); c.quadraticCurveTo(0, 49, 14, 45); c.lineTo(14, 49.8); c.quadraticCurveTo(0, 53.8, -14, 49.8); c.closePath(); c.stroke();
  }
  // o: pop 0..1 (the eagle climbs out of the flag), hiss 0..1, nod, flap, ghost (draw only the empty pad)
  function mxEmblem(c, cx, cy, s, T, o = {}) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    { const dim = o.ball ? 0 : 1 - seg(T, 1.5, 2.5); c.save(); c.globalAlpha *= 1 - .72 * dim; wreathMX(c); c.restore(); } cactus(c);
    const pop = o.pop || 0, ps = 1 + .55 * pop;
    if (pop > 0) { c.save(); c.globalAlpha *= .38 * pop; c.translate(4 + 4 * pop, 14 + 6 * pop); c.scale(ps, ps); c.translate(-4, -14); eagle(c, T, o, 'rgba(20,5,30,1)'); snake(c, T, o, 'rgba(20,5,30,1)'); c.restore(); }
    c.save(); c.translate(4, 14 + 2 * pop); c.scale(ps, ps); c.translate(-4, -14);
    eagle(c, T, o);
    const P = snake(c, T, o);
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]); bx(c, 'snake', Math.min(...xs) - 3, Math.min(...ys) - 3, Math.max(...xs) + 3, Math.max(...ys) + 3);
    c.restore();
    c.restore();
  }
  function mxFlag(c, x, y, w, h, T, o = {}) {
    c.fillStyle = '#006847'; c.fillRect(x, y, w / 3 + 1, h); c.fillStyle = '#FFFFFF'; c.fillRect(x + w / 3, y, w / 3 + 1, h); c.fillStyle = '#CE1126'; c.fillRect(x + 2 * w / 3, y, w / 3, h);
    if (o.noArms) return;
    if (o.ball) { mxEmblem(c, x + w / 2, y + h * .5, h * .0042, 0, { flap: 0 }); return; }
    mxEmblem(c, x + w / 2, y + h * .48, h * .0054, T, o);
  }

  // the MX ball: tricolour, the arms small on the forehead (between the brim and the eyes) — the face stays clean
  function mxBallFlag(c, r) { QUIET = true; mxFlag(c, -r, -r, 2 * r, 2 * r, 0, { static: true, noArms: true });
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(0, -.5 * r, .15 * r, .12 * r, 0, 0, TAU); c.fill();
    mxEmblem(c, 0, -.5 * r, .0022 * r, 0, { ball: true, flap: 0 }); QUIET = false; }
  // ================= BELIZE: two woodcutters, a shield, a mahogany tree =================
  // man: feet at (x, fy), height ≈ 34 units; tool 'axe' | 'paddle'; a = tool swing angle (rad)
  function man(c, x, fy, o) {
    const sk = o.skin, dir = o.dir || 1;
    c.save(); c.translate(x, fy); c.scale(dir, 1); c.lineCap = 'round'; c.lineJoin = 'round';
    // legs (white trousers)
    for (const [hx, fx] of [[-2, -3.4], [2, 3.4]]) { c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(hx, -14); c.lineTo(fx, -1); c.stroke(); c.strokeStyle = '#F3F1EA'; c.lineWidth = 3.2; c.stroke();
      c.fillStyle = '#3A2414'; c.beginPath(); c.ellipse(fx + 1, -.6, 2.4, 1.2, 0, 0, TAU); c.fill(); }
    // torso
    c.fillStyle = sk; c.strokeStyle = INK; c.lineWidth = .8; c.beginPath(); c.moveTo(-5.4, -26); c.lineTo(5.4, -26); c.lineTo(3.8, -13.5); c.lineTo(-3.8, -13.5); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .5; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -17); c.moveTo(-3, -22); c.quadraticCurveTo(-1, -21, 0, -22); c.moveTo(3, -22); c.quadraticCurveTo(1, -21, 0, -22); c.stroke();
    c.fillStyle = '#F3F1EA'; c.fillRect(-4, -15.2, 8, 2); c.strokeStyle = INK; c.strokeRect(-4, -15.2, 8, 2);
    // head
    c.fillStyle = sk; c.beginPath(); c.arc(0, -30.5, 4.3, 0, TAU); c.fill(); c.lineWidth = .8; c.strokeStyle = INK; c.stroke();
    c.fillStyle = o.hair; c.beginPath(); c.arc(0, -31.3, 4.5, PI * 1.02, TAU * .99); c.closePath(); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(1.5, -30.6, .55, 0, TAU); c.fill(); c.beginPath(); c.arc(3.4, -30.6, .5, 0, TAU); c.fill();
    c.lineWidth = .55; c.beginPath(); c.arc(2.3, -29.2, 1.3, .3, PI - .3); c.stroke();
    // tool + arms (shoulders at (±4.6, -25))
    const a = o.a || 0;
    c.save(); c.translate(3.5, -22); c.rotate(a);
    if (o.tool === 'axe') {   // handle along -y (up) at a = 0 → over the shoulder
      c.strokeStyle = INK; c.lineWidth = 2.1; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -16); c.stroke(); c.strokeStyle = '#B07A3E'; c.lineWidth = 1.3; c.stroke();
      c.fillStyle = '#C9D1DA'; c.beginPath(); c.moveTo(-.8, -12); c.lineTo(-.8, -16.5); c.lineTo(5.5, -18.5); c.quadraticCurveTo(6.6, -14.2, 5.5, -10); c.closePath(); c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = .5; c.beginPath(); c.moveTo(5, -17.5); c.quadraticCurveTo(5.9, -14.2, 5, -11); c.stroke();
    } else {   // paddle: long shaft, oval blade at the bottom
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 13); c.stroke(); c.strokeStyle = '#C98F4E'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#C98F4E'; c.beginPath(); c.ellipse(0, 17, 2.6, 6, 0, 0, TAU); c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#B07A3E'; c.fillRect(-1.6, -13.4, 3.2, 1.4);
    }
    c.restore();
    // arms to the handle
    const hp = (d) => { const ca = cos(a), sa = sin(a); return [3.5 - sa * d, -22 + ca * d]; };
    for (const [sx, d] of [[-4.6, o.tool === 'axe' ? 3 : -6], [4.6, o.tool === 'axe' ? -2 : 3]]) { const [hx, hy] = hp(d);
      c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(sx, -25); c.quadraticCurveTo((sx + hx) / 2 - 1.5, (hy - 25) / 2 + 2, hx, hy); c.stroke(); c.strokeStyle = sk; c.lineWidth = 1.7; c.stroke();
      c.fillStyle = sk; c.beginPath(); c.arc(hx, hy, 1.3, 0, TAU); c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke(); }
    c.restore();
  }
  function bzEmblem(c, cx, cy, s, T, o = {}) {
    c.save(); c.translate(cx, cy); c.scale(s, s); c.lineJoin = 'round';
    // wreath of 50 leaves
    for (let i = 0; i < 50; i++) { const a = i / 50 * TAU, x = cos(a) * 45, y = sin(a) * 45; c.save(); c.translate(x, y); c.rotate(a + PI / 2 + .35);
      c.fillStyle = i % 2 ? '#2E7D32' : '#43A047'; c.beginPath(); c.ellipse(0, 0, 3.3, 1.5, 0, 0, TAU); c.fill(); c.lineWidth = .35; c.strokeStyle = '#1B4D1E'; c.stroke(); c.restore(); }
    // mahogany tree (behind the shield): trunk, branches, canopy; o.notch = the cut in the trunk (0..1)
    c.fillStyle = '#6B3B1C'; c.strokeStyle = INK; c.lineWidth = .7;
    c.beginPath(); c.moveTo(-2.2, -4); c.lineTo(-1.4, -24); c.lineTo(1.4, -24); c.lineTo(2.2, -4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#6B3B1C'; c.lineWidth = 1.2; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(sd * 4, -25, sd * 7, -28); c.stroke(); }
    const notch = o.notch || 0; if (notch > 0) { c.fillStyle = '#F0D2A0'; c.beginPath(); c.moveTo(-2, -15 - 2 * notch); c.lineTo(-2 + 2.6 * notch, -14); c.lineTo(-2, -13 + 2 * notch); c.closePath(); c.fill(); c.lineWidth = .4; c.strokeStyle = INK; c.stroke(); }
    const shake = (o.shakeTree || 0) * sin(T * 40) * .8;
    for (const [x, y, r, col] of [[-10, -30, 6, '#2F7D32'], [10, -30, 6, '#2F7D32'], [-6, -37, 6.5, '#3F9A3F'], [6, -37, 6.5, '#3F9A3F'], [0, -32, 8, '#378C38'], [0, -40, 5.5, '#4CAF50']]) {
      c.fillStyle = col; c.beginPath(); c.arc(x + shake, y, r, 0, TAU); c.fill(); c.lineWidth = .5; c.strokeStyle = '#1B4D1E'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x - r * .3 + shake, y - r * .3, r * .4, 0, TAU); c.fill(); }
    // shield
    const sh = () => { c.beginPath(); c.moveTo(-11, -5); c.lineTo(11, -5); c.lineTo(11, 9); c.quadraticCurveTo(10, 17, 0, 21); c.quadraticCurveTo(-10, 17, -11, 9); c.closePath(); };
    sh(); c.fillStyle = '#F4F1E6'; c.fill();
    c.save(); sh(); c.clip();
    c.fillStyle = '#2F80C0'; c.fillRect(-12, 4, 24, 18); c.strokeStyle = '#FFFFFF'; c.lineWidth = .5; for (const y of [13, 16]) { c.beginPath(); for (let x = -11; x <= 11; x += 1) c.lineTo(x, y + .5 * sin(x * 1.3 + T * 4)); c.stroke(); }
    // ship: hull + 3 masts with sails + red ensign
    c.fillStyle = '#6B3B1C'; c.beginPath(); c.moveTo(-6, 12); c.lineTo(6, 12); c.lineTo(4.5, 14.2); c.lineTo(-4.5, 14.2); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; for (const mx of [-3.5, 0, 3.5]) { c.fillRect(mx - .15, 6, .3, 6); c.beginPath(); c.moveTo(mx - 1.7, 7); c.quadraticCurveTo(mx, 8, mx + 1.7, 7); c.lineTo(mx + 1.6, 11); c.lineTo(mx - 1.6, 11); c.closePath(); c.fill(); }
    c.fillStyle = '#CE1126'; c.fillRect(5, 9.8, 2, 1.2);
    // top fields: paddle + squaring axe | saw + beating axe (tiny tools)
    c.strokeStyle = '#3A2414'; c.lineWidth = .7; c.beginPath(); c.moveTo(-9, 2.5); c.lineTo(-3, -3.5); c.moveTo(-3, 2.5); c.lineTo(-9, -3.5); c.stroke();
    c.fillStyle = '#3A2414'; c.beginPath(); c.ellipse(-8.6, 2, .9, 1.8, -.8, 0, TAU); c.fill(); c.fillRect(-4.4, -4, 2, 1.6);
    c.beginPath(); c.moveTo(2.5, -3); c.lineTo(9, -1); c.lineTo(9, 1); c.lineTo(2.5, -1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(3, 2.8); c.lineTo(8.5, -3.6); c.stroke(); c.fillRect(7.6, -4.4, 2, 1.8);
    c.restore();
    c.lineWidth = .8; c.strokeStyle = INK; sh(); c.stroke(); c.beginPath(); c.moveTo(-11, 4); c.lineTo(11, 4); c.moveTo(0, -5); c.lineTo(0, 4); c.stroke();
    // the men
    const L = { skin: '#D8A06A', hair: '#2A1A10', tool: 'axe', a: o.aL || 0, dir: 1 }, R = { skin: '#7A4A2A', hair: '#140C08', tool: 'paddle', a: o.aR || 0, dir: -1 };
    man(c, -21, 29, L); man(c, 21, 29, R);
    bx(c, 'woodcutters', -27, -6, 27, 30);
    // ground + scroll with the motto
    c.fillStyle = '#5D8C3A'; c.beginPath(); c.ellipse(0, 29.5, 31, 2.4, 0, 0, TAU); c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#F4F1E6'; c.beginPath(); c.moveTo(-20, 33); c.quadraticCurveTo(0, 37, 20, 33); c.lineTo(20, 38.5); c.quadraticCurveTo(0, 42.5, -20, 38.5); c.closePath(); c.fill(); c.lineWidth = .6; c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 20, 33); c.lineTo(sd * 24, 34); c.lineTo(sd * 22.5, 36.6); c.lineTo(sd * 24, 39.5); c.lineTo(sd * 20, 38.5); c.closePath(); c.fillStyle = '#E2DCC8'; c.fill(); c.stroke(); }
    c.fillStyle = '#1A2A55'; c.font = '900 2.7px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUB UMBRA FLOREO', 0, 37.4);
    c.restore();
  }
  function bzFlag(c, x, y, w, h, T, o = {}) {
    c.fillStyle = '#003F87'; c.fillRect(x, y, w, h); c.fillStyle = '#CE1126'; c.fillRect(x, y, w, h * .1); c.fillRect(x, y + h * .9, w, h * .1);
    const R = h * .33, cx = x + w / 2, cy = y + h / 2;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    if (o.static) { c.strokeStyle = '#2E7D32'; c.lineWidth = R * .12; c.setLineDash([R * .1, R * .05]); c.beginPath(); c.arc(cx, cy, R * .86, 0, TAU); c.stroke(); c.setLineDash([]); return; }
    bzEmblem(c, cx, cy, R / 50, T, o);
  }

  // ================= DOMINICA: sisserou parrot on a red disc =================
  // parrot units: feet on a branch at y 22, head at (-4, -16), faces left (dir = 1) / right (dir = -1)
  function parrot(c, T, o = {}) {
    const op = o.open || 0, fly = o.fly || 0, fl = sin(T * 15);
    c.save(); c.scale(o.dir || 1, 1); c.lineJoin = 'round'; c.lineCap = 'round';
    // tail
    for (let i = 0; i < 4; i++) { c.save(); c.translate(6, 12); c.rotate(o.tailUp ? -1.95 + i * .09 : .25 + i * .09 - fly * .3); c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(-1.2, 22); c.lineTo(1.2, 23); c.lineTo(1.6, 0); c.closePath();
      c.fillStyle = i % 2 ? '#2F8F46' : '#5E2D8C'; c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke(); c.restore(); }
    // far wing when flying
    if (fly > 0) { c.save(); c.translate(4, -6); c.rotate(-1.9 - fl * .55); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * .13); c.beginPath(); c.ellipse(13, 0, 13, 2.4, 0, 0, TAU); c.fillStyle = i % 2 ? '#24753A' : '#2F8F46'; c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke(); c.restore(); } c.restore(); }
    // body
    c.beginPath(); c.ellipse(2, 2, 10.5, 15, .25, 0, TAU); const g = c.createLinearGradient(-8, -10, 10, 16); g.addColorStop(0, '#8A55B8'); g.addColorStop(.6, '#5E2D8C'); g.addColorStop(1, '#3D1A60'); c.fillStyle = g; c.fill(); c.lineWidth = .8; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(30,5,50,.5)'; c.lineWidth = .4; for (let i = 0; i < 8; i++) { const x = -5 + (i % 2) * 3, y = -6 + i * 2.4; c.beginPath(); c.arc(x, y, 2, .4, PI - .4); c.stroke(); }
    // folded wing (or the near wing spread when flying)
    if (fly > 0) { c.save(); c.translate(2, -4); c.rotate(-1.4 + fl * .6); for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * .14); c.beginPath(); c.ellipse(15, 0, 15, 2.8, 0, 0, TAU); c.fillStyle = i === 2 ? '#B3202E' : i % 2 ? '#2F8F46' : '#3DAA55'; c.fill(); c.lineWidth = .55; c.strokeStyle = INK; c.stroke(); c.restore(); } c.restore(); }
    else { c.beginPath(); c.moveTo(-1, -8); c.quadraticCurveTo(10, -9, 12, 0); c.quadraticCurveTo(12, 14, 9, 24); c.quadraticCurveTo(2, 12, -1, -8); c.closePath(); c.fillStyle = '#2F8F46'; c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#B3202E'; c.beginPath(); c.ellipse(7, 0, 2.2, 3.2, .3, 0, TAU); c.fill(); c.lineWidth = .4; c.stroke();
      c.strokeStyle = '#1D5E2C'; c.lineWidth = .5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(4 + i, 4 + i * 2.5); c.quadraticCurveTo(8 + i * .5, 8 + i * 2.5, 9.5, 16 + i * 1.5); c.stroke(); } }
    // feet on the branch
    if (!o.noBranch) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 25); c.quadraticCurveTo(0, 21, 18, 23); c.stroke(); c.strokeStyle = '#7A4E2A'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#3F9A3F'; for (const [x, y, a] of [[-15, 23, -.6], [14, 21.5, .6]]) { c.beginPath(); c.ellipse(x, y - 2, 3.4, 1.4, a, 0, TAU); c.fill(); c.lineWidth = .4; c.strokeStyle = INK; c.stroke(); } }
    if (fly < .5) { c.strokeStyle = '#E0A82A'; c.lineWidth = 1.4; for (const x of [-2, 4]) { c.beginPath(); c.moveTo(x, 15); c.lineTo(x, 21); c.stroke(); for (const d of [-1.4, 1.4]) { c.beginPath(); c.moveTo(x, 21); c.quadraticCurveTo(x + d, 22.5, x + d * 1.6, 24); c.stroke(); } } }
    // head (rotates for screams / pecks)
    c.save(); c.translate(-4, -14); c.rotate(o.headA || 0); c.translate(0, -2);
    c.beginPath(); c.arc(0, 0, 8.2, 0, TAU); const hg = c.createRadialGradient(-2, -3, 1, 0, 0, 8.4); hg.addColorStop(0, '#9A63C8'); hg.addColorStop(1, '#55237F'); c.fillStyle = hg; c.fill(); c.lineWidth = .8; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(30,5,50,.45)'; c.lineWidth = .4; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(2 + i * 1.2, -3 + i * 1.8, 2, .3, PI - .3); c.stroke(); }
    // eye: orange ring, black pupil
    c.fillStyle = '#F08A1C'; c.beginPath(); c.arc(-3.4, -2, 2.5, 0, TAU); c.fill(); c.lineWidth = .5; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-3.7, -2, 1.2, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-4.1, -2.5, .4, 0, TAU); c.fill();
    if (o.angry) { c.lineWidth = 1; c.strokeStyle = INK; c.beginPath(); c.moveTo(-6.4, -5); c.lineTo(-1.4, -3.8); c.stroke(); }
    // beak: big hooked grey; the lower jaw opens
    c.fillStyle = '#E8B42A'; c.beginPath(); c.moveTo(-6, -3.2 - op * .6); c.quadraticCurveTo(-13.5, -4 - op, -13.5, 2 - op); c.quadraticCurveTo(-13, 5 - op, -11, 5.4 - op); c.quadraticCurveTo(-11, 2 - op, -6.5, 2 - op * .3); c.closePath(); c.fill(); c.lineWidth = .7; c.strokeStyle = INK; c.stroke();
    if (op > .05) { c.fillStyle = '#3A0A18'; c.beginPath(); c.moveTo(-6.5, 1.8); c.lineTo(-11, 4.4 - op * .6); c.lineTo(-9.5, 4 + op * 3); c.lineTo(-6.5, 3.4 + op * 1.2); c.closePath(); c.fill(); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(-8, 3.4 + op * 1.4, 1.4, .8, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#C9921C'; c.beginPath(); c.moveTo(-6.5, 3 + op * 1.2); c.quadraticCurveTo(-10, 4.6 + op * 3, -11.4, 3.6 + op * 3.4); c.quadraticCurveTo(-9, 6.4 + op * 3, -6.2, 5.4 + op * 1.2); c.closePath(); c.fill(); c.lineWidth = .6; c.strokeStyle = INK; c.stroke();
    c.restore();
    c.restore();
  }
  function dmFlag(c, x, y, w, h, T, o = {}) {
    c.fillStyle = '#006B3F'; c.fillRect(x, y, w, h);
    const sw = h / 16, cx = x + w / 2, cy = y + h / 2;
    [['#FCD116', -1.5], ['#000000', -.5], ['#FFFFFF', .5]].forEach(([col, k]) => { c.fillStyle = col; c.fillRect(cx + (k - .5) * sw, y, sw + .5, h); c.fillRect(x, cy + (k - .5) * sw, w, sw + .5); });
    const R = h * .3; c.fillStyle = '#D41C30'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * TAU / 10, sx = cx + cos(a) * R * .8, sy = cy + sin(a) * R * .8; c.fillStyle = '#006B3F'; star(c, sx, sy, R * .11, a + PI / 2); c.fill(); c.lineWidth = R * .018; c.strokeStyle = '#FCD116'; c.stroke(); }
    if (o.static) return;
    if (!o.parrotGone) { c.save(); c.translate(cx, cy + R * .06); const s = R / 50 * .95; c.scale(s, s); parrot(c, T, o);
      bx(c, 'parrot', -18, -28, 14, 26); c.restore(); }
    else { c.save(); c.translate(cx, cy + R * .06); const s = R / 50 * .95; c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 25); c.quadraticCurveTo(0, 21, 18, 23); c.stroke(); c.strokeStyle = '#7A4E2A'; c.lineWidth = 2; c.stroke();
      c.setLineDash([2, 2]); c.strokeStyle = 'rgba(255,240,240,.75)'; c.lineWidth = .8; c.beginPath(); c.ellipse(2, 2, 10.5, 15, .25, 0, TAU); c.stroke(); c.beginPath(); c.arc(-4, -16, 8.2, 0, TAU); c.stroke(); c.setLineDash([]); c.restore(); }
  }

  // ================= MOZAMBIQUE: star, book, hoe, AK-47 with a bayonet =================
  // AK along +x from the butt (0, 0) to the bayonet tip (104, 1.5); units; fill = silhouette colour, gloss on
  function ak(c, o = {}) {
    const F = o.fill || '#111114', G = o.gloss ?? 'rgba(255,255,255,.28)', ink = o.ink || INK;
    c.lineJoin = 'round'; c.lineCap = 'round';
    const RE = o.real ? { wood: '#9A5428', metal: '#4A4F5A', mag: '#33363F', steel: '#C9D1DA' } : null;
    const part = (pts, kind) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      if (o.halo) { c.save(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.restore(); }
      c.fillStyle = RE ? RE[kind] : F; c.fill(); c.lineWidth = .7; c.strokeStyle = ink; c.stroke(); };
    part([[0, -3.6], [2, -4.2], [21, -2.4], [21, 2.4], [16, 3.2], [0, 6.4]], 'wood');                     // butt stock
    part([[34, 2], [40, 2], [37.5, 12], [33.5, 11.4]], 'wood');                                            // pistol grip
    part([[45.5, 2.4], [51.5, 2.4], [57.5, 15.5], [55.5, 18], [50, 18.6]], 'mag');                        // banana magazine
    part([[20, -3.4], [47, -3.4], [47, 3], [20, 3]], 'metal');                                             // receiver
    part([[46, -3.2], [61, -3.2], [61, 2.6], [46, 2.6]], 'wood');                                         // handguard
    part([[46, -5.2], [71, -5.2], [71, -3.2], [46, -3.2]], 'metal');                                       // gas tube
    part([[60, -1.6], [86, -1.6], [86, .6], [60, .6]], 'metal');                                           // barrel
    part([[79, -4.8], [81.5, -4.8], [81.5, -1.6], [79, -1.6]], 'metal');                                   // front sight
    part([[85, -2.3], [90.5, -2.3], [90.5, 1.3], [85, 1.3]], 'metal');                                     // muzzle brake
    part([[79, .7], [100, 1], [105, 2.2], [100, 3.4], [79, 3.2]], 'steel');                                // bayonet blade
    part([[76, .3], [80, .3], [80, 3.8], [76, 3.8]], 'metal');                                             // bayonet hilt
    // trigger guard + gloss
    c.lineWidth = .8; c.strokeStyle = F === '#111114' ? '#111114' : F; c.beginPath(); c.arc(33, 4.4, 2.4, 0, PI); c.stroke();
    c.strokeStyle = G; c.lineWidth = .6; for (const [x0, y0, x1, y1] of [[3, -2.8, 19, -1.6], [21, -2.2, 45, -2.2], [47, -4.5, 70, -4.5], [61, -1, 85, -1], [80, 1.4, 101, 1.8], [46.5, 3.5, 51, 15]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    // muzzle hole (end view, used by the final dive)
    if (o.hole) { c.fillStyle = '#000'; c.beginPath(); c.arc(90.5, -.5, 1.25, 0, TAU); c.fill(); }
  }
  const AKS = [-36, 30], AKA = Math.atan2(-58, 70);   // in the MZ emblem: butt at AKS, angle up-right
  function hoe(c) {
    c.save(); c.translate(32, 32); c.rotate(Math.atan2(-56, -56)); c.lineJoin = 'round';
    c.fillStyle = '#111114'; c.strokeStyle = INK; c.lineWidth = .7; c.beginPath(); c.rect(0, -1.4, 78, 2.8); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(74, -1.4); c.lineTo(78, -11); c.lineTo(88, -12.5); c.lineTo(86, -1.4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(4, -.6); c.lineTo(73, -.6); c.moveTo(79, -9.8); c.lineTo(86, -10.8); c.stroke();
    c.restore();
  }
  function mzEmblem(c, cx, cy, s, T, o = {}) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    c.fillStyle = '#FCE100'; star(c, 0, 0, 50); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(120,80,0,.5)'; c.stroke();
    if (!o.akGone && (o.akIn ?? 1) > 0) { c.save(); c.translate(...AKS); c.rotate(AKA); c.translate(150 * (1 - ease.o(o.akIn ?? 1)), 0); ak(c); if (o.glint > 0) glint(c, 101, 1.5, o.glint * 9); bx(c, 'barrel', 60, -6, 106, 5); c.restore(); }
    else if (o.akGone) { c.save(); c.translate(...AKS); c.rotate(AKA); c.setLineDash([2.2, 2.2]); ak(c, { fill: 'rgba(0,0,0,0)', ink: 'rgba(40,20,0,.6)', gloss: 'rgba(0,0,0,0)' }); c.setLineDash([]); c.restore(); }
    hoe(c);
    // the open book in front
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .9;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(sd * 12, -5, sd * 24, -2); c.lineTo(sd * 24, 19); c.quadraticCurveTo(sd * 12, 16, 0, 21); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke();
      c.strokeStyle = 'rgba(60,60,80,.55)'; c.lineWidth = .55; for (let i = 0; i < 6; i++) { const y = 2.5 + i * 2.6; c.beginPath(); c.moveTo(sd * 3, y); c.quadraticCurveTo(sd * 12, y - 3, sd * 21, y - .4); c.stroke(); } c.strokeStyle = INK; c.lineWidth = .9; }
    c.beginPath(); c.moveTo(0, -1); c.lineTo(0, 21); c.stroke();
    c.restore();
  }
  function glint(c, x, y, R) { if (R <= .1) return; c.save(); c.translate(x, y); c.fillStyle = '#FFFFFF'; c.globalAlpha *= .95; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? R * .22 : R; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
  function mzFlag(c, x, y, w, h, T, o = {}) {
    const s = h / 15;
    c.fillStyle = '#007168'; c.fillRect(x, y, w, 5 * s); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + 5 * s, w, 5 * s); c.fillStyle = '#000000'; c.fillRect(x, y + 5.5 * s, w, 4 * s);
    c.fillStyle = '#FCE100'; c.fillRect(x, y + 10 * s, w, 5 * s); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + 10 * s, w, .5 * s);
    c.fillStyle = '#D21034'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .46, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill();
    if (!o.noEmblem) mzEmblem(c, x + w * .16, y + h / 2, h * .2 / 50, T, o);
  }
  // the MZ ball: stripes + triangle, the emblem small up-left in the triangle (beside the hat brim) — eyes stay clean (as MX)
  const mzBallFlag = o => (c, r) => { QUIET = true; mzFlag(c, -1.05 * r, -r, 3 * r, 2 * r, 0, Object.assign({ static: true, noEmblem: true }, o));
    mzEmblem(c, -.62 * r, -.42 * r, .0026 * r, 0, o); QUIET = false; };

  // ================= backgrounds (world coords, drawn with a parallax camera) =================
  const rect = (c, col) => { c.fillStyle = col; c.fillRect(-1500, -1500, 4080, 4920); };
  function sun(c, x, y, R, core, glow) { const g = c.createRadialGradient(x, y, R * .2, x, y, R * 3); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R * 3, y - R * 3, R * 6, R * 6);
    c.fillStyle = core; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
  function birds(c, T, n, col, y0, sp, seed) { c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = ((hash(i + seed) * 1400 + T * sp * (.8 + .4 * hash(i * 7 + seed))) % 1500) - 200, y = y0 + hash(i * 3 + seed) * 160 + 10 * sin(T * 2 + i), f = sin(T * 9 + i * 2) * 8, s = .8 + .5 * hash(i * 11 + seed);
      c.beginPath(); c.moveTo(x - 14 * s, y - f * s); c.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y); c.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 14 * s, y - f * s); c.stroke(); } }
  function saguaro(c, x, y, h, col) { c.fillStyle = col; const w = h * .12; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, w / 2); c.fill();
    c.beginPath(); c.roundRect(x - w * 2.2, y - h * .62, w * .8, h * .36, w * .4); c.fill(); c.fillRect(x - w * 2.2, y - h * .32, w * 1.8, w * .7);
    c.beginPath(); c.roundRect(x + w * 1.4, y - h * .78, w * .8, h * .4, w * .4); c.fill(); c.fillRect(x + w * .3, y - h * .44, w * 1.9, w * .7); }
  function bgMX(c, T) {
    const g = c.createLinearGradient(0, -400, 0, 1350); g.addColorStop(0, '#2A0E52'); g.addColorStop(.35, '#8E2A78'); g.addColorStop(.62, '#F0596A'); g.addColorStop(.85, '#FF9A48'); g.addColorStop(1, '#FFD27A');
    c.fillStyle = g; c.fillRect(-1500, -1500, 4080, 2900);
    sun(c, 830, 1160, 210, '#FFE49A', 'rgba(255,200,120,.75)');
    // mesas
    c.fillStyle = '#7E2F63'; c.beginPath(); c.moveTo(-300, 1330); c.lineTo(-300, 1130); c.lineTo(90, 1120); c.lineTo(140, 1180); c.lineTo(330, 1190); c.lineTo(360, 1240); c.lineTo(700, 1250); c.lineTo(760, 1160); c.lineTo(1000, 1150); c.lineTo(1050, 1210); c.lineTo(1400, 1220); c.lineTo(1400, 1330); c.closePath(); c.fill();
    c.fillStyle = '#5B1F4E'; c.beginPath(); c.moveTo(-300, 1340); c.lineTo(-300, 1240); c.lineTo(200, 1250); c.lineTo(260, 1290); c.lineTo(820, 1290); c.lineTo(880, 1250); c.lineTo(1400, 1255); c.lineTo(1400, 1340); c.closePath(); c.fill();
    for (const [x, h] of [[-10, 300], [170, 210], [980, 330], [1110, 220]]) saguaro(c, x, 1345, h, '#3E1440');
    // papel picado over the top
    for (let row = 0; row < 2; row++) { const y0 = 205 + row * 55, cols = ['#FF3B6B', '#FFD23F', '#2EC4B6', '#9B5DE5', '#FF8C42', '#3A86FF'];
      c.strokeStyle = '#2A1030'; c.lineWidth = 3; c.beginPath(); for (let x = -100; x <= 1180; x += 30) c.lineTo(x, y0 + 30 * Math.pow((x - 540) / 640, 2) * -1 + 30); c.stroke();
      for (let i = 0; i < 18; i++) { const x = -60 + i * 70 + row * 35, y = y0 + 30 - 30 * Math.pow((x - 540) / 640, 2), sw = sin(T * 3 + i * .9) * .12;
        c.save(); c.translate(x, y); c.rotate(sw); c.fillStyle = cols[(i + row) % 6]; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(26, 44); for (let k = 0; k <= 6; k++) c.lineTo(26 - k * 52 / 6, 44 + (k % 2 ? 8 : 0)); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(0, 18, 7, 0, TAU); c.fill(); c.restore(); } }
    birds(c, T, 4, 'rgba(60,15,50,.7)', 1000, 60, 3);
    // ground: sand
    const gg = c.createLinearGradient(0, 1330, 0, 1920); gg.addColorStop(0, '#E8955A'); gg.addColorStop(1, '#B9612F'); c.fillStyle = gg; c.fillRect(-1500, 1330, 4080, 3000);
    c.strokeStyle = 'rgba(120,50,20,.25)'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = 1400 + i * 60; c.beginPath(); c.moveTo(-100, y); c.quadraticCurveTo(540, y - 18 + 8 * sin(i), 1180, y); c.stroke(); }
    // foreground: prickly pears + rocks + tumbleweed
    for (const [x, y, s] of [[110, 1720, 1], [980, 1640, .8]]) { for (const [dx, dy, rx, ry, a] of [[0, 0, 60, 74, 0], [-62, -40, 46, 56, -.5], [58, -52, 44, 54, .5]]) { c.fillStyle = '#4F8F34'; c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, a, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#21470F'; c.stroke(); }
      c.fillStyle = '#E63946'; for (const [dx, dy] of [[-70, -95], [60, -108], [8, -72]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, 11 * s, 14 * s, 0, 0, TAU); c.fill(); } }
    const tx = 1250 - ((T * 210) % 1700), ty = 1560 - abs(sin(T * 4.2)) * 40; c.save(); c.translate(tx, ty); c.rotate(-T * 4); c.strokeStyle = '#8A5A2B'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(0, 0, 30 + i * 2, i, i + 3.6); c.stroke(); } c.restore();
  }
  function bgBZ(c, T) {
    const g = c.createLinearGradient(0, -400, 0, 1150); g.addColorStop(0, '#1C7FD6'); g.addColorStop(.6, '#5CC2F2'); g.addColorStop(1, '#CDEFFF'); c.fillStyle = g; c.fillRect(-1500, -1500, 4080, 2700);
    sun(c, 180, 330, 90, '#FFF6C2', 'rgba(255,250,200,.7)');
    for (const [x0, y, s] of [[100, 980, 1], [700, 1040, .8], [1150, 940, 1.1]]) { const x = ((x0 + T * 18) % 1500) - 150; c.fillStyle = 'rgba(255,255,255,.95)'; for (const [dx, dy, r] of [[0, 0, 50], [45, -18, 42], [85, 0, 46], [40, 14, 44]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } }
    // jungle hills + sea
    c.fillStyle = '#2E8B57'; c.beginPath(); c.moveTo(-300, 1150); for (let x = -300; x <= 1400; x += 40) c.lineTo(x, 1100 - 40 * sin(x * .008) - 22 * sin(x * .023)); c.lineTo(1400, 1150); c.closePath(); c.fill();
    const sea = c.createLinearGradient(0, 1140, 0, 1300); sea.addColorStop(0, '#1FB5C9'); sea.addColorStop(1, '#5FE0D0'); c.fillStyle = sea; c.fillRect(-1500, 1140, 4080, 180);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = 1165 + i * 34; c.beginPath(); for (let x = -100; x <= 1200; x += 30) c.lineTo(x, y + 6 * sin(x * .03 + T * 3 + i)); c.stroke(); }
    // sailboat
    const sx = 760 + 60 * sin(T * .4), sy = 1175 + 4 * sin(T * 2); c.fillStyle = '#8B4A2B'; c.beginPath(); c.moveTo(sx - 40, sy); c.lineTo(sx + 40, sy); c.lineTo(sx + 28, sy + 16); c.lineTo(sx - 28, sy + 16); c.closePath(); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(sx, sy - 80); c.lineTo(sx + 36, sy - 6); c.lineTo(sx, sy - 6); c.closePath(); c.fill(); c.fillStyle = '#CE1126'; c.beginPath(); c.moveTo(sx - 4, sy - 70); c.lineTo(sx - 34, sy - 8); c.lineTo(sx - 4, sy - 8); c.closePath(); c.fill();
    birds(c, T, 5, 'rgba(255,255,255,.95)', 860, 90, 9);
    // ground: wooden dock
    const gg = c.createLinearGradient(0, 1300, 0, 1920); gg.addColorStop(0, '#C98B4E'); gg.addColorStop(1, '#8A5528'); c.fillStyle = gg; c.fillRect(-1500, 1300, 4080, 3000);
    c.strokeStyle = 'rgba(70,35,10,.55)'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const y = 1330 + i * i * 4.6 + i * 18; c.beginPath(); c.moveTo(-100, y); c.lineTo(1180, y); c.stroke(); }
    // mahogany log stacks (ends)
    for (const [x0, y0] of [[-20, 1520], [920, 1560]]) for (let row = 0; row < 3; row++) for (let k = 0; k < 3 - row; k++) { const x = x0 + k * 92 + row * 46, y = y0 - row * 80;
      c.fillStyle = '#8B3A1E'; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#3E1A0A'; c.stroke(); c.fillStyle = '#D9895A'; c.beginPath(); c.arc(x, y, 36, 0, TAU); c.fill();
      c.strokeStyle = '#A8552E'; c.lineWidth = 2.5; for (const r of [10, 20, 29]) { c.beginPath(); c.arc(x + 2, y - 1, r, 0, TAU); c.stroke(); } }
  }
  function bgDM(c, T) {
    const g = c.createLinearGradient(0, -400, 0, 1350); g.addColorStop(0, '#0B3B2C'); g.addColorStop(.45, '#1E7A4C'); g.addColorStop(.8, '#5FBF7A'); g.addColorStop(1, '#BDEB9E'); c.fillStyle = g; c.fillRect(-1500, -1500, 4080, 2900);
    // light rays
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 200 + i * 190 + 30 * sin(T * .7 + i), a = .07 + .04 * sin(T * 1.3 + i * 2); c.fillStyle = `rgba(255,255,200,${a})`; c.beginPath(); c.moveTo(x, -200); c.lineTo(x + 90, -200); c.lineTo(x - 140, 1400); c.lineTo(x - 300, 1400); c.closePath(); c.fill(); } c.restore();
    // canopy layers
    for (const [y, col, amp] of [[1050, '#17603D', 50], [1170, '#0F4A2F', 40]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-300, 1400); for (let x = -300; x <= 1400; x += 30) c.lineTo(x, y - amp * abs(sin(x * .012 + y)) - 20 * sin(x * .05)); c.lineTo(1400, 1400); c.closePath(); c.fill(); }
    // waterfall (right)
    const wx = 860, wy0 = 820; const wg = c.createLinearGradient(wx, 0, wx + 150, 0); wg.addColorStop(0, '#BFEFFF'); wg.addColorStop(.5, '#FFFFFF'); wg.addColorStop(1, '#A8E2F5'); c.fillStyle = wg; c.fillRect(wx, wy0, 150, 520);
    c.strokeStyle = 'rgba(120,190,220,.7)'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { const x = wx + 12 + i * 21, off = (T * 520 + i * 70) % 120; for (let y = wy0 - 120 + off; y < wy0 + 520; y += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(wx + 20 + i * 24, 1330 + 10 * sin(T * 3 + i), 34, 0, TAU); c.fill(); }
    // ground: mossy rocks
    const gg = c.createLinearGradient(0, 1320, 0, 1920); gg.addColorStop(0, '#4E8C3A'); gg.addColorStop(1, '#2A5A22'); c.fillStyle = gg; c.fillRect(-1500, 1320, 4080, 3000);
    for (const [x, y, rx, ry] of [[160, 1500, 170, 70], [930, 1470, 160, 62], [520, 1760, 230, 70], [-20, 1820, 160, 80], [1090, 1820, 170, 80]]) { c.fillStyle = '#6F7C72'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#2D3A30'; c.stroke(); c.fillStyle = '#5FA34A'; c.beginPath(); c.ellipse(x - rx * .1, y - ry * .55, rx * .8, ry * .45, 0, PI, TAU); c.fill(); }
    // big leaves in the corners (sway)
    for (const [x, y, a, s] of [[-40, 1460, -.4, 1], [1120, 1380, PI + .4, -1]]) { c.save(); c.translate(x, y); c.rotate(a + .05 * sin(T * 1.6)); c.fillStyle = '#2E9B4E'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(160, -130 * s, 330, 0); c.quadraticCurveTo(160, 130 * s, 0, 0); c.fill(); c.lineWidth = 5; c.strokeStyle = '#13532B'; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(320, 0); c.stroke(); c.restore(); }
    // butterflies
    for (let i = 0; i < 3; i++) { const x = 160 + i * 380 + 60 * sin(T * 1.1 + i * 2), y = 1230 + 40 * sin(T * 1.7 + i), f = abs(sin(T * 14 + i)); c.fillStyle = ['#FFD23F', '#FF6B9A', '#5EC8FF'][i]; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(x + sd * 10 * f, y, 12 * f + 2, 14, sd * .4, 0, TAU); c.fill(); } }
  }
  function baobab(c, x, y, h, col) { c.fillStyle = col; const w = h * .32; c.beginPath(); c.moveTo(x - w * .6, y); c.quadraticCurveTo(x - w * .5, y - h * .5, x - w * .35, y - h * .8); c.lineTo(x + w * .35, y - h * .8); c.quadraticCurveTo(x + w * .5, y - h * .5, x + w * .6, y); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = h * .05; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w * .1, y - h * .78); c.quadraticCurveTo(x + i * w * .3, y - h * .95, x + i * w * .45, y - h * (1.02 - abs(i) * .04)); c.stroke(); } }
  function bgMZ(c, T) {
    const g = c.createLinearGradient(0, -400, 0, 1330); g.addColorStop(0, '#24124F'); g.addColorStop(.4, '#7A2A7A'); g.addColorStop(.7, '#E0566A'); g.addColorStop(.9, '#FF9A52'); g.addColorStop(1, '#FFD27A'); c.fillStyle = g; c.fillRect(-1500, -1500, 4080, 2900);
    sun(c, 700, 1240, 170, '#FFE7A0', 'rgba(255,170,90,.75)');
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(hash(i * 5) * 1080, hash(i * 9) * 500 - 100, 2 + 2 * hash(i), 0, TAU); c.fill(); }
    c.fillStyle = '#5A1F4A'; c.beginPath(); c.moveTo(-300, 1330); for (let x = -300; x <= 1400; x += 40) c.lineTo(x, 1270 - 14 * sin(x * .01)); c.lineTo(1400, 1330); c.closePath(); c.fill();
    for (const [x, h] of [[90, 420], [1010, 360], [300, 180]]) baobab(c, x, 1340, h, '#2B0F2E');
    c.fillStyle = '#2B0F2E'; c.beginPath(); c.ellipse(820, 1180, 110, 22, 0, 0, TAU); c.fill(); c.fillRect(815, 1180, 10, 150);
    birds(c, T, 6, 'rgba(40,10,40,.8)', 950, 70, 17);
    const gg = c.createLinearGradient(0, 1330, 0, 1920); gg.addColorStop(0, '#C0562C'); gg.addColorStop(1, '#7E2E18'); c.fillStyle = gg; c.fillRect(-1500, 1330, 4080, 3000);
    c.strokeStyle = '#E7B04A'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = hash(i * 3) * 1080, y = 1420 + hash(i * 7) * 480, sw = 6 * sin(T * 2 + i); for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 7, y); c.quadraticCurveTo(x + k * 10 + sw, y - 30, x + k * 16 + sw * 1.5, y - 52 + abs(k) * 8); c.stroke(); } }
  }

  // ================= outfits (ball coords: centre 0, 0, radius r) =================
  function sombrero(c, r, b) { const t = b.t || 0, w = 1.38 * r, y = -.86 * r;
    c.save(); c.translate(0, y); c.rotate(.06 * sin(t * 2.2)); c.lineJoin = 'round';
    c.fillStyle = '#E2B04A'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.beginPath(); c.ellipse(0, .04 * r, w, .2 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#C98F2C'; c.beginPath(); c.ellipse(0, .02 * r, w * .8, .12 * r, 0, PI, TAU); c.fill();
    c.fillStyle = '#E8BC58'; c.beginPath(); c.moveTo(-.46 * r, 0); c.quadraticCurveTo(-.5 * r, -.62 * r, 0, -.66 * r); c.quadraticCurveTo(.5 * r, -.62 * r, .46 * r, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,70,10,.5)'; c.lineWidth = .018 * r; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-.46 * r + i * .18 * r, -.02 * r); c.quadraticCurveTo(-.4 * r + i * .16 * r, -.4 * r, -.2 * r + i * .1 * r, -.62 * r); c.stroke(); }
    c.fillStyle = '#C21E3A'; c.fillRect(-.47 * r, -.17 * r, .94 * r, .12 * r); c.strokeStyle = INK; c.lineWidth = .025 * r; c.strokeRect(-.47 * r, -.17 * r, .94 * r, .12 * r);
    c.fillStyle = '#FFD23F'; for (let i = 0; i < 7; i++) { const x = -.4 * r + i * .133 * r; c.beginPath(); c.moveTo(x - .04 * r, -.11 * r); c.lineTo(x, -.155 * r); c.lineTo(x + .04 * r, -.11 * r); c.lineTo(x, -.065 * r); c.closePath(); c.fill(); }
    // pompoms on the brim edge (swing)
    for (let i = 0; i < 9; i++) { const a = PI * (.08 + i * .105), px = cos(a) * w * .98, py = .04 * r + sin(a) * .2 * r + .07 * r, sw = .03 * r * sin(t * 6 + i);
      c.strokeStyle = INK; c.lineWidth = .012 * r; c.beginPath(); c.moveTo(px, py - .06 * r); c.lineTo(px + sw, py); c.stroke(); c.fillStyle = i % 2 ? '#2EC46A' : '#E63946'; c.beginPath(); c.arc(px + sw, py + .02 * r, .045 * r, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.stroke(); }
    c.restore(); }
  function serape(c, r, b) { const t = b.t || 0; c.save(); c.beginPath(); c.arc(0, 0, r * 1.002, 0, TAU); c.clip();
    const cols = ['#E63946', '#FFD23F', '#2EC4B6', '#9B5DE5', '#FF8C42', '#1D3557', '#E63946', '#2EC46A'];
    for (let i = 0; i < 8; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(-r, .62 * r + i * .05 * r); c.lineTo(r, .5 * r + i * .05 * r); c.lineTo(r, .55 * r + i * .05 * r); c.lineTo(-r, .67 * r + i * .05 * r); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 10; i++) { const x = -.9 * r + i * .2 * r, y = .655 * r - (x / r) * .06 * r; c.beginPath(); c.moveTo(x - .04 * r, y); c.lineTo(x, y - .035 * r); c.lineTo(x + .04 * r, y); c.lineTo(x, y + .035 * r); c.closePath(); c.fill(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.79 * r, .62 * r); c.lineTo(.86 * r, .5 * r); c.stroke();
    c.strokeStyle = '#FFD23F'; c.lineWidth = .02 * r; for (let i = 0; i < 9; i++) { const x = -.7 * r + i * .17 * r, sw = .02 * r * sin(t * 5 + i); c.beginPath(); c.moveTo(x, .615 * r - (x / r) * .06 * r); c.lineTo(x + sw, .7 * r - (x / r) * .06 * r); c.stroke(); } }
  function moustache(c, r, b) { const t = b.t || 0, w = .06 * sin(t * 3); c.save(); c.translate(0, .17 * r); c.scale(.85, .8); c.fillStyle = '#1C120C'; c.strokeStyle = INK; c.lineWidth = .02 * r;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -.02 * r); c.quadraticCurveTo(sd * .16 * r, -.1 * r, sd * .3 * r, -.02 * r); c.quadraticCurveTo(sd * .4 * r, .02 * r, sd * .42 * r, -.08 * r + w * r * sd);
      c.quadraticCurveTo(sd * .38 * r, .08 * r, sd * .24 * r, .06 * r); c.quadraticCurveTo(sd * .1 * r, .05 * r, 0, .04 * r); c.closePath(); c.fill(); c.stroke(); }
    c.restore(); }
  function hardhat(c, r, b) { c.save(); c.translate(0, -.64 * r); c.rotate(b.hatRot || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    const g = c.createLinearGradient(-.6 * r, -.5 * r, .6 * r, 0); g.addColorStop(0, '#FFE45C'); g.addColorStop(1, '#E7A51A'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-.68 * r, .02 * r); c.quadraticCurveTo(-.66 * r, -.52 * r, 0, -.56 * r); c.quadraticCurveTo(.66 * r, -.52 * r, .68 * r, .02 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#F2B82A'; c.beginPath(); c.ellipse(0, .04 * r, .84 * r, .1 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#FFD23F'; c.beginPath(); c.roundRect(-.09 * r, -.58 * r, .18 * r, .58 * r, .06 * r); c.fill(); c.lineWidth = .025 * r; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.32 * r, -.32 * r, .12 * r, .05 * r, -.7, 0, TAU); c.fill(); c.restore(); }
  function plaidCollar(c, r, colA, colB) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.002, 0, TAU); c.clip(); c.fillStyle = colA; c.fillRect(-r, .7 * r, 2 * r, .3 * r);
    c.fillStyle = colB; for (let i = 0; i < 12; i++) { c.fillRect(-r + i * .18 * r, .7 * r, .06 * r, .3 * r); } c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 2; k++) c.fillRect(-r, .76 * r + k * .1 * r, 2 * r, .035 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.71 * r, .7 * r); c.lineTo(.71 * r, .7 * r); c.stroke();
    c.fillStyle = colA; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * .05 * r, .7 * r); c.lineTo(sd * .3 * r, .7 * r); c.lineTo(sd * .12 * r, .88 * r); c.closePath(); c.fill(); c.stroke(); } }
  function madras(c, r, b) { const t = b.t || 0; c.save(); c.translate(0, -.78 * r); c.lineJoin = 'round';
    const pat = () => { c.save(); c.clip(); c.fillStyle = '#F7B32B'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = 'rgba(230,57,70,.75)'; for (let i = -6; i < 6; i++) c.fillRect(i * .16 * r, -r, .06 * r, 2 * r); c.fillStyle = 'rgba(46,196,106,.55)'; for (let i = -6; i < 6; i++) c.fillRect(-r, i * .16 * r, 2 * r, .05 * r); c.restore(); };
    c.beginPath(); c.moveTo(-.74 * r, .16 * r); c.quadraticCurveTo(-.8 * r, -.32 * r, -.2 * r, -.4 * r); c.quadraticCurveTo(.5 * r, -.46 * r, .74 * r, .14 * r); c.quadraticCurveTo(0, .02 * r, -.74 * r, .16 * r); c.closePath(); pat(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke();
    // knot + two points up (Dominican madras tie)
    for (const [a, l] of [[-.5, 1], [.35, .9]]) { c.save(); c.translate(.32 * r, -.3 * r); c.rotate(a + .05 * sin(t * 3 + a)); c.beginPath(); c.moveTo(-.07 * r, 0); c.quadraticCurveTo(-.02 * r, -.3 * r * l, .03 * r, -.36 * r * l); c.quadraticCurveTo(.1 * r, -.2 * r * l, .08 * r, 0); c.closePath(); pat(); c.stroke(); c.restore(); }
    c.beginPath(); c.arc(.32 * r, -.28 * r, .08 * r, 0, TAU); pat(); c.stroke(); c.restore(); }
  function strawHat(c, r, b) { const t = b.t || 0; c.save(); c.translate(0, -.8 * r); c.rotate(b.hatRot || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    c.fillStyle = '#E9C77B'; c.beginPath(); c.ellipse(0, .05 * r, 1.0 * r, .16 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.5 * r, .04 * r); c.quadraticCurveTo(-.48 * r, -.4 * r, 0, -.42 * r); c.quadraticCurveTo(.48 * r, -.4 * r, .5 * r, .04 * r); c.closePath(); c.fillStyle = '#F0D38E'; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(140,95,30,.55)'; c.lineWidth = .014 * r; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-.48 * r + i * .12 * r, 0); c.lineTo(-.4 * r + i * .1 * r, -.38 * r); c.stroke(); }
    c.fillStyle = '#E63946'; c.fillRect(-.5 * r, -.13 * r, r, .1 * r); c.fillStyle = '#2B59C3'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-.43 * r + i * .123 * r, -.08 * r, .025 * r, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .02 * r; c.strokeRect(-.5 * r, -.13 * r, r, .1 * r); c.restore(); }
  function capulana(c, r) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.002, 0, TAU); c.clip(); c.fillStyle = '#F26419'; c.fillRect(-r, .68 * r, 2 * r, .32 * r);
    for (let i = 0; i < 9; i++) { const x = -r + i * .25 * r; c.fillStyle = '#2B59C3'; c.beginPath(); c.arc(x, .82 * r, .07 * r, 0, TAU); c.fill(); c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(x, .82 * r, .03 * r, 0, TAU); c.fill(); c.fillStyle = '#1B998B'; c.beginPath(); c.moveTo(x + .12 * r, .72 * r); c.lineTo(x + .16 * r, .78 * r); c.lineTo(x + .12 * r, .84 * r); c.lineTo(x + .08 * r, .78 * r); c.closePath(); c.fill(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.73 * r, .68 * r); c.quadraticCurveTo(0, .74 * r, .73 * r, .68 * r); c.stroke(); }
  const sweat = (x, y, a) => (c, r) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .09 * r; c.beginPath(); c.moveTo(x * r, y * r - s); c.quadraticCurveTo(x * r + s * .7, y * r, x * r, y * r + s * .5); c.quadraticCurveTo(x * r - s * .7, y * r, x * r, y * r - s); c.fill(); c.stroke(); c.restore(); };
  const blush = k => (c, r) => { if (k <= 0) return; c.fillStyle = `rgba(255,90,120,${.5 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .48 * r, .14 * r, .14 * r, .08 * r, 0, 0, TAU); c.fill(); } };
  const fearTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.1 * r); g.addColorStop(0, `rgba(80,50,120,${.8 * k})`); g.addColorStop(1, 'rgba(80,50,120,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .9 * r); };
  const shakeLines = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round'; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd * (.6 + i * .25), j = .02 * r * sin(t * 40 + i); c.beginPath(); c.arc(0, 0, r * (1.12 + i * .02) + j, -PI / 2 + a - .12, -PI / 2 + a + .12); c.stroke(); } c.restore(); };
  // a hand at (hx, hy) (× r) from the shoulder on side sd
  const hand = (sd, hx, hy, a, kind, o = {}) => (c, r) => GL(c, sd * .84 * r, (o.ay ?? .2) * r, hx * r, hy * r, .3 * r * (o.k || 1), a, kind, o);
  const breathe = (T, s = 0) => .018 * sin(T * 2.7 + s);

  // ================= camera =================
  const MXC = [540 + (-16) * 549 * .0054, 300 + 549 * .48 + (-13) * 549 * .0054];   // eagle head + snake
  const BZS = 576 * .33 / 50, BZC = [540, 300 + 288 - 9 * BZS];
  const DMS = 480 * .3 / 50 * .95, DMC = [540 - 7 * DMS, 300 + 240 + 480 * .3 * .06 - 14 * DMS];
  const MZS = 640 * .2 / 50, MZO = [60 + 960 * .16, 300 + 320], MZ1 = [MZO[0] - 30 * MZS, MZO[1] + 4 * MZS], MZ2 = [MZO[0] + 30 * MZS, MZO[1] - 28 * MZS];
  const SCN = [
    { id: 'MX', t0: 0, t1: 4.6, M: [536, 572], z: 3.7, p0: 1.4, p1: 2.8 },
    { id: 'BZ', t0: 4.6, t1: 8.8, M: BZC, z: 4.3, p0: 5.8, p1: 7.1 },
    { id: 'DM', t0: 8.8, t1: 13.4, M: DMC, z: 5.4, p0: 10.0, p1: 11.3 },
    { id: 'MZ', t0: 13.4, t1: 18.0, M: MZ1, z: 6.2, p0: 14.4, p1: 15.6 },
  ];
  const sceneAt = T => SCN.find(s => T < s.t1) || SCN[3];
  const DIVE = 17.4;
  function camAt(T) {
    const s = sceneAt(T);
    let M = s.M;
    if (s.id === 'MZ') M = [lerp(MZ1[0], MZ2[0], sm(T, 13.55, 14.3)), lerp(MZ1[1], MZ2[1], sm(T, 13.55, 14.3))];
    const zm = s.z * (1 + (s.id === 'MX' ? .1 : .06) * seg(T, s.t0, s.p0)), u = sm(T, s.p0, s.p1);
    let z = exp(lerp(Math.log(zm), 0, u)), cx = lerp(M[0], 540, ease.io(Math.pow(u, .8))), cy = lerp(M[1], 960, ease.io(Math.pow(u, .8)));
    if (T >= s.p1) { z = 1 + .035 * seg(T, s.p1, s.t1); cx = 540; cy = 960 + 25 * seg(T, s.p1, s.t1); }
    if (s.id === 'MZ' && T >= DIVE) { const m = muzzleAt(T), v = seg(T, DIVE, END), k = Math.pow(v, 1.6);
      z = exp(lerp(Math.log(1.03), Math.log(240), k)); cx = lerp(540, m[0], ease.o(seg(T, DIVE, DIVE + .35))); cy = lerp(960, m[1], ease.o(seg(T, DIVE, DIVE + .35))); }
    // keep the frame inside the world at small zooms
    const hw = 540 / z, hh = 960 / z; cx = cl(cx, hw, 1080 - hw); cy = cl(cy, hh, 1920 - hh);
    return { cx, cy, z };
  }

  // ================= scene 1: MEXICO =================
  function sMX(c, T) {
    const nod = K(T, [[2.75, 0], [2.95, 1], [3.15, 0], [3.35, 1], [3.55, 0]]), pop = sm(T, 2.85, 3.95), hiss = sm(T, 3.6, 3.85) * (1 - .3 * seg(T, 4.3, 4.6));
    panel(c, T, 'MX', mxFlag, { pop, hiss, flap: 1, tint: 'rgba(255,120,60,.08)', fine: 1 - .6 * seg(T, 1.4, 2.8) });
    if (hiss > .1) { c.save(); c.strokeStyle = `rgba(255,255,255,${.85 * hiss})`; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = ((T * 2.4 + i / 3) % 1); c.globalAlpha = (1 - k); c.beginPath(); c.arc(400, 690, 40 + 90 * k, .5, 1.6); c.stroke(); } c.restore(); }
    // the ball
    const rec = K(T, [[3.65, 0], [3.85, 1, 'o'], [4.6, .7]]), br = breathe(T), sq = .05 * pulse(T - 3.65, .04, .12);
    const ph = T < 2.7 ? 0 : T < 3.65 ? 1 : 2;
    const rise = 1 - ease.o(seg(T, 1.7, 2.45)), land = pulse(T - 2.45, .04, .14);
    const b = { id: 'MX', x: BX - rec * 46, y: BY + 760 * rise, r: BR, t: T, sx: 1 - br + sq + .08 * land - .06 * rise, sy: 1 + br - sq - nod * .035 - .1 * land + .1 * rise, rot: -rec * .17 + nod * .03, rim: 'rgba(255,150,70,.45)', flagDraw: mxBallFlag,
      look: ph === 0 ? [-.1, -.85] : ph === 1 ? [.15, -.35 + nod * .3] : [-.35, -.85], brow: ph === 2 ? 'up' : 'sly', browK: 1, wide: ph === 2 ? .5 * (1 - seg(T, 3.9, 4.2)) : 0,
      lid: ph === 1 ? .35 : blink(T, 1), happy: ph === 1 && nod > .5 ? 1 : 0, mouth: ph === 0 ? 'smileT' : ph === 1 ? 'smugP' : 'pressP', mouthK: 1,
      props: [moustache], over: [serape, sombrero, hand(-1, -1.05, .42, -.5, 'fist', { bend: -18 }), hand(1, 1.05, .42, .5, 'fist', { bend: 18 }), sweat(.62, -.42, seg(T, 3.9, 4.1)), shakeLines(pulse(T - 3.65, .05, .3), T)] };
    if (ph === 2) b.over.splice(2, 2, hand(-1, -1.05, .42, -.5, 'fist', { bend: -18 }), hand(1, 1.0 - .15 * rec, .1 - .3 * rec, .2, 'open'));
    FUF.ball(c, b);
    return b;
  }
  // ================= scene 2: BELIZE =================
  const HITS = [6.95, 7.35, 7.75];
  const CHIPS = Array.from({ length: 9 }, (_, i) => ({ t0: HITS[i % 3] + .02 * (i / 3 | 0), tx: [-.7, .65, -.35, .72, -.76, .3, .62, -.6, .05][i], ty: [-.95, -.9, -1.05, .2, .05, -1.0, -.4, -.62, -1.12][i], rot: hash(i * 7) * 6, sz: 9 + 5 * hash(i * 3) }));
  function chipWorld(ch, T, bxc, byc) { // flight: from the trunk on the flag to the ball face, then stuck, then falls after the dusting
    const tr = [540 - 2 * BZS, 300 + 288 - 14 * BZS], tg = [bxc + ch.tx * BR, byc + ch.ty * BR], u = seg(T, ch.t0, ch.t0 + .85), f0 = Math.max(8.0 + ch.tx * .15, ch.t0 + .6), fall = seg(T, f0, f0 + .55);   // late chips stick ≥ 0.6 s (stop-list p.4: small objects ≥ 0.8 s)
    if (T < ch.t0) return null;
    if (fall > 0) return { x: tg[0] + fall * 160 * Math.sign(ch.tx || 1), y: tg[1] + 700 * fall * fall, s: 2.6, a: ch.rot + fall * 6, al: 1 - seg(fall, .7, 1) };
    const e = ease.io(u); return { x: lerp(tr[0], tg[0], e), y: lerp(tr[1], tg[1], e) - 220 * sin(PI * u), s: lerp(.8, 2.6, e), a: ch.rot + u * 9, al: 1 };
  }
  function chip(c, p, id) { if (!p || p.al <= 0) return; c.save(); c.globalAlpha *= p.al; c.translate(p.x, p.y); c.rotate(p.a); const s = p.s * 11; ob(c, id, 0, 0, s * 1.4);
    c.fillStyle = '#E7B98A'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-s * 1.3, -s * .4); c.lineTo(s * 1.2, -s * .6); c.lineTo(s * 1.4, s * .3); c.lineTo(-s * 1.1, s * .55); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#A8552E'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, -.1 * s); c.stroke(); c.restore(); }
  function sBZ(c, T) {
    const chopOn = T > 6.85, cph = ((T - 6.55) / .4) % 1, hitK = chopOn ? Math.pow(abs(sin(PI * cph)), .6) : 0;
    const aL = chopOn ? lerp(-.9, .95, 1 - hitK) : -.35 + .55 * (.5 + .5 * sin(T * 4.2)), aR = chopOn ? .6 * sin(T * 9) - .9 : .45 * sin(T * 3.6 + 1);
    const notch = cl((T - 6.9) / 1.2);
    panel(c, T, 'BZ', bzFlag, { aL, aR, notch, shakeTree: chopOn ? pulse(((T - 6.95) % .4), .02, .12) : 0 });
    // the ball: hard hat, plaid work shirt
    const br = breathe(T, 1), hitBall = Math.max(...CHIPS.map(ch => pulse(T - ch.t0 - .85, .03, .1))) * (T < 8 ? 1 : 0);
    const dust = sm(T, 7.85, 8.5), wipe = K(T, [[7.95, 0], [8.15, 1], [8.35, 0]]), thumb = sm(T, 8.3, 8.6);
    const ph = T < 7.25 ? 0 : T < 8.3 ? 1 : 2;
    const b = { id: 'BZ', flagDraw: onBall(bzFlag, -1.7, 3.4), x: BX + 8 * sin(T * 1.3), y: BY, r: BR, t: T, sx: 1 - br + hitBall * .04, sy: 1 + br - hitBall * .04, rot: .05 * sin(T * 1.7) - hitBall * .05 + thumb * .06,
      look: ph === 0 ? [0, -.9] : ph === 1 ? [.2 * sin(T * 6), -.2] : [.35, -.1], brow: ph === 1 ? 'angry' : 'flat', lid: ph === 1 ? .45 : blink(T, 2), happy: ph === 2 ? 1 : 0,
      mouth: ph === 0 ? 'chewT' : ph === 1 ? 'puffP' : 'sideTongueP', mouthK: ph === 1 ? 1.2 : 1, hatRot: -.05 * hitBall,
      over: [(c, r) => plaidCollar(c, r, '#C0392B', '#7B1E14'), hardhat, sweat(-.6, -.38, seg(T, 7.4, 7.6) * (1 - wipe)), sweat(.66, -.25, seg(T, 7.6, 7.8) * (1 - seg(T, 8.2, 8.3))),
        hand(-1, dust < .5 ? lerp(-1.1, -.86, dust * 2) : lerp(-.86, -.5, dust * 2 - 1), dust < .5 ? lerp(.4, -.98, dust * 2) : lerp(-.98, -1.12, dust * 2 - 1) + .04 * sin(T * 22), lerp(-.4, 1.2, dust), 'open', { bend: -20 }),
        thumb > 0 ? hand(1, lerp(.95, 1.15, thumb), lerp(-.62, -.4, thumb), lerp(-1.2, -.2, thumb), 'thumb') : hand(1, lerp(1.05, .86, wipe), lerp(.4, -.62, wipe), lerp(.3, -1.4, wipe), 'fist', { bend: 25 })] };
    FUF.ball(c, b);
    const bcx = b.x, bcy = BY - BR;
    CHIPS.forEach((ch, i) => chip(c, chipWorld(ch, T, bcx, bcy), 'chip' + i));
    return b;
  }
  // ================= scene 3: DOMINICA =================
  const LAND = 12.1, FLY0 = 10.9;
  function headTop(b) { return [b.x + sin(b.rot || 0) * BR * 2 * (b.sy || 1), b.y - (b.air || 0) - BR * 2 * (b.sy || 1) * cos(b.rot || 0) + .1 * BR]; }
  function sDM(c, T) {
    const flying = T >= FLY0, onHead = T >= LAND;
    const beak = T < FLY0 ? .45 + .45 * sin(T * 5.5) : 0;
    panel(c, T, 'DM', dmFlag, { open: beak, headA: .08 * sin(T * 2.2), parrotGone: flying, tint: 'rgba(40,120,60,.05)' });
    const br = breathe(T, 2), land = pulse(T - LAND, .04, .14), peck = 12.95, ouch = pulse(T - peck, .03, .25), shake = T > peck ? sin(T * 50) * 6 * exp(-(T - peck) / .25) : 0;
    const scream = win(T, 12.15, 12.9), cover = K(T, [[12.4, 0], [12.8, 1], [12.95, 1], [13.03, .62, 'o'], [13.4, .45]]), recoilJ = T > peck ? exp(-(T - peck) / .2) : 0;
    const ph = T < LAND ? 0 : T < peck ? 1 : 2;
    const fl = T >= FLY0 && T < LAND ? seg(T, FLY0, LAND) : 0;
    const b = { id: 'DM', flagDraw: onBall(dmFlag, -2, 4), x: BX + shake, y: BY, r: BR, t: T, sx: 1 - br + land * .07, sy: 1 + br - land * .09, rot: ph === 2 ? -.08 * ouch : .03 * sin(T * 1.4),
      look: ph === 0 ? (fl > 0 ? [lerp(.1, -.4, fl) + .5 * sin(fl * PI) * -1, -.9] : [-.05, -.9]) : ph === 1 ? [.55, -.7] : [.7, -.2], brow: ph === 0 ? 'flat' : 'worried', wide: ph === 2 ? cl(1.4 * ouch) : 0, jit: ph === 2 ? [3 * sin(T * 70) * ouch, 2 * cos(T * 60) * ouch] : [0, 0],
      lid: ph === 1 ? .3 : blink(T, 3), mouth: ph === 0 ? 'hmP' : ph === 1 ? 'wavyP' : (T < peck + .4 ? 'gaspP' : 'wavyP'), mouthK: ph === 2 && T < peck + .4 ? .8 + .3 * ouch : 1,
      inside: [blush(ph >= 1 ? .9 : 0)], over: [madras, sweat(-.62, -.35, ph >= 1 ? 1 : 0), shakeLines(ph === 2 ? ouch : 0, T)] };
    // the right hand comes up to pinch the beak shut (route outside the eyes)
    if (cover > 0) b.over.push(hand(1, lerp(1.0, .82, cover) + .07 * recoilJ * sin(T * 48), lerp(.3, -2.36, cover), lerp(.4, -.5, cover) + .5 * recoilJ * sin(T * 40), recoilJ > .3 ? 'open' : 'pinch', { ay: -.05, bend: 30 }));
    else b.over.push(hand(1, 1.02, .38, .4, 'open'));
    if (ph === 2) b.over.push((c, r) => { const k = ouch; if (k < .05) return; c.save(); c.translate(.78 * r, -2.38 * r); glint(c, 0, 0, .3 * r * k); c.restore(); });
    FUF.ball(c, b);
    // the parrot: flies out of the flag (wings flapping, grows), lands on the head, screams, pecks
    if (flying) {
      let x, y, s, dir = 1, o = { fly: 0 };
      if (!onHead) { const u = ease.io(fl), P0 = [DMC[0] + 4 * DMS, DMC[1] + 18 * DMS], P1 = [880, 380], P2 = [900, 860], P3 = headTop(b), v = 1 - u;
        x = v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0]; y = v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1];
        s = lerp(DMS, 13, u); dir = u > .3 ? -1 : 1; o = { fly: 1 - seg(u, .9, 1), noBranch: true, open: .3 };
        y -= 22 * s; }
      else { const ht = headTop(b); x = ht[0]; y = ht[1] - 22 * 13 + 40 + land * 10; s = 13; dir = -1;
        const op = scream ? .55 + .45 * abs(sin(T * 24)) : T < peck - .05 ? (cover > .9 ? 0 : .2) : T < peck + .15 ? .7 : .1;
        o = { noBranch: true, tailUp: true, open: op, angry: T > 12.5, headA: T >= peck - .08 && T < peck + .2 ? .55 * sin(PI * seg(T, peck - .08, peck + .2)) : scream ? .15 * sin(T * 20) : 0 };
        if (scream) { c.save(); c.translate(x - 14 * s * dir * -1, y - 18 * s); for (let i = 0; i < 3; i++) { const k = ((T * 3 + i / 3) % 1); c.strokeStyle = `rgba(255,236,120,${.95 * (1 - k)})`; c.lineWidth = 9; c.lineCap = 'round';
          c.beginPath(); c.arc(0, 0, 50 + 150 * k, -2.2, -.9); c.stroke(); c.beginPath(); c.moveTo(-60 - 80 * k, -20); c.lineTo(-90 - 110 * k, -40); c.stroke(); } c.restore(); } }
      c.save(); c.translate(x, y); c.scale(s, s); parrot(c, T, Object.assign({ dir }, o)); bx(c, 'parrot', -20, -28, 16, 26); c.restore();
    }
    return b;
  }
  // ================= scene 4: MOZAMBIQUE =================
  const GRAB0 = 15.4, GRAB1 = 15.78, BACK0 = 16.22, BACK1 = 16.62, AKK = 1.8, WH0 = 16.5;   // AK scale in the ball's hands: AKK × emblem scale
  function mzBall(T) {
    const br = breathe(T, 3), panic = T >= 15.15, shock = panic ? pulse(T - 15.15, .04, .25) : 0;
    const tremble = win(T, 15.15, 16.6) ? sin(T * 95) * 5 : 0, hide = sm(T, BACK0, BACK1);
    const ph = T < 15.15 ? 0 : T < 15.6 ? 1 : T < WH0 ? 2 : 4;   // whistle from WH0 (notes need ≥ 0.8 s before the dive)
    return { id: 'MZ', x: BX + tremble - 20 * sm(T, GRAB0, GRAB1) * (1 - hide), y: BY, r: BR, t: T >= DIVE - .05 ? null : T, sx: 1 - br + shock * .06, sy: 1 + br - shock * .08, rot: -.08 * sm(T, GRAB0, GRAB1) * (1 - hide) + .05 * hide,
      look: ph === 0 ? [-.6, -.8] : ph === 1 ? [-.7, -.7] : ph === 2 ? [-.6, -.6] : [.75, -.65], brow: ph <= 2 && ph >= 1 ? 'worried' : ph >= 3 ? 'up' : 'flat', wide: ph === 1 ? .9 : ph === 2 ? .4 : 0,
      lid: ph >= 3 ? .45 : blink(T, 4), mouth: ph === 0 ? 'flatP' : ph === 1 ? 'ohP' : ph === 2 || ph === 3 ? 'tightT' : 'o', mouthK: ph === 4 ? .45 : 1, ph, hide };
  }
  // muzzle (bayonet ring) of the hidden AK in world coords — same transform as FUF.ball (rot incl. its idle sway when t != null)
  function akHidePose(r) { return { x: -.1 * r, y: .25 * r, a: -.55, k: AKK * MZS }; }
  function muzzleAt(T) {
    const b = mzBall(T), r = BR, rot = (b.rot || 0) + (b.t != null ? .014 * sin(b.t * 2.6 + b.x * .013) + .007 * sin(b.t * 4.3 + 1.7) : 0), p = akHidePose(r);
    const lx = p.x + p.k * (90.5 * cos(p.a) + .5 * sin(p.a)), ly = p.y + p.k * (90.5 * sin(p.a) - .5 * cos(p.a));
    const X = b.sx * lx, Y = b.sy * (ly - r); return [b.x + cos(rot) * X - sin(rot) * Y, b.y + sin(rot) * X + cos(rot) * Y];
  }
  function sMZ(c, T) {
    const B = mzBall(T), r = BR, grabbed = T >= GRAB1;
    panel(c, T, 'MZ', mzFlag, { akGone: grabbed, akIn: sm(T, 13.72, 14.08), glint: pulse(T - 14.08, .05, .3) });
    // the stretchy arm + AK carried in front (before it goes behind the back)
    const reach = sm(T, GRAB0, GRAB1), back = sm(T, GRAB1, BACK0);
    const flagAK = [MZO[0] + AKS[0] * MZS, MZO[1] + AKS[1] * MZS];
    const hid = akHidePose(r);
    const b = { id: 'MZ', flagDraw: mzBallFlag({ akGone: grabbed }), x: B.x, y: B.y, r, t: B.t, sx: B.sx, sy: B.sy, rot: B.rot, look: B.look, brow: B.brow, wide: B.wide, lid: B.lid, mouth: B.mouth, mouthK: B.mouthK,
      inside: [fearTop(B.ph >= 1 && B.ph <= 2 ? 1 : B.ph === 3 ? 1 - seg(T, BACK1, 16.8) : 0)], under: [], over: [capulana, strawHat, sweat(.62, -.4, B.ph >= 1 && B.ph <= 3 ? 1 : 0), shakeLines(B.ph === 1 ? 1 : 0, T)] };
    // AK behind the back (under the ball) once hidden; the muzzle + bayonet stick out up-right
    if (T >= BACK0) b.under.push((c, rr) => { const u = B.hide, kk = AKK * MZS, p0 = { x: -1.15 * rr - 36 * kk * cos(-2.2), y: .35 * rr - 36 * kk * sin(-2.2), a: -2.2, k: kk };
      const x = lerp(p0.x, hid.x, u), y = lerp(p0.y, hid.y, u), a = lerp(p0.a, hid.a, u), k = hid.k;
      c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); ak(c, { hole: T >= DIVE, real: true, halo: T < DIVE }); if (T < DIVE) ob(c, 'ak', 80, 0, 22); if (T >= DIVE) diveHole(c, T); bx(c, 'barrel', 60, -6, 106, 5); c.restore();
      GL(c, -.6 * rr, .55 * rr, x + cos(a) * 36 * k, y + sin(a) * 36 * k, .3 * rr, a, 'grip', { noArm: false }); });
    // hands: idle / reach / carry
    const ballC = [B.x, B.y - r];
    if (T < BACK0 && T >= GRAB0) {
      const tgt = [(flagAK[0] + cos(AKA) * 30 * MZS - ballC[0]) / r, (flagAK[1] + sin(AKA) * 30 * MZS - ballC[1]) / r], side = [-1.15, .35];
      const hx = T < GRAB1 ? lerp(-.95, tgt[0], ease.o(reach)) : lerp(tgt[0], side[0], back), hy = T < GRAB1 ? lerp(.3, tgt[1], ease.o(reach)) : lerp(tgt[1], side[1], back);
      b.over.push(hand(-1, hx, hy, -.6, 'grip', { bend: -30 }));
      b.over.push(hand(1, 1.05, .1 - .4 * B.wide, .9, 'open'));
      if (grabbed) b.over.push((c, rr) => { const k = lerp(MZS, AKK * MZS, back), a = lerp(AKA, -2.2, back);
        c.save(); c.translate(hx * rr, hy * rr); c.rotate(a); c.scale(k, k); c.translate(-36, 0); ak(c, { real: back > .25, halo: true }); ob(c, 'ak', 52, 0, 50); c.restore(); });
    } else if (T < GRAB0) { b.over.push(hand(-1, -1.0, .35, -.4, 'open'), hand(1, 1.0, .35, .4, 'open')); }
    else b.over.push((c, rr) => { /* both hands behind the back: little arm stubs */ });
    // whistle notes
    FUF.ball(c, b);
    if (T >= WH0) { for (let i = 0; i < 3; i++) { const t0 = WH0 + i * .05, u = (T - t0) / 1.1; if (u < 0 || u > 1) continue; const x = B.x - .95 * r - 50 * u - 30 * sin(u * 6 + i) + (1 - i) * 55, y = B.y - 1.1 * r - 200 * u - i * 45;
      c.save(); c.globalAlpha = 1 - seg(u, .8, 1); c.translate(x, y); c.rotate(-.2 + .2 * sin(T * 6 + i)); ob(c, 'note' + i, 0, 0, 30); note(c, i % 2); c.restore(); } }
    return b;
  }
  function note(c, two) { c.fillStyle = '#1A1030'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3;
    const head = x => { c.beginPath(); c.ellipse(x, 22, 13, 9.5, -.4, 0, TAU); c.fill(); c.stroke(); c.fillRect(x + 9, -24, 5, 46); };
    head(0); if (two) { head(34); c.fillRect(9, -26, 39, 9); } else { c.beginPath(); c.moveTo(14, -24); c.quadraticCurveTo(30, -14, 24, 0); c.lineWidth = 5; c.strokeStyle = '#1A1030'; c.stroke(); } }
  function diveHole(c, T) {   // inside the muzzle: dark bore + rotating rifling (the frame keeps moving to the very end)
    const u = seg(T, DIVE, END); c.save(); c.translate(90.5, -.5); c.beginPath(); c.arc(0, 0, 1.3, 0, TAU); c.fillStyle = '#050508'; c.fill();
    c.clip(); c.strokeStyle = `rgba(90,90,110,${.5 + .4 * u})`; c.lineWidth = .06; for (let i = 0; i < 6; i++) { c.beginPath(); for (let k = 0; k <= 30; k++) { const rr = 1.3 * (1 - k / 32), a = i * TAU / 6 + k * .18 + T * 5; c.lineTo(cos(a) * rr, sin(a) * rr); } c.stroke(); }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, .3); g.addColorStop(0, `rgba(255,200,120,${.5 * u})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, .3, 0, TAU); c.fill();
    c.restore(); c.lineWidth = .25; c.strokeStyle = '#7A7A88'; c.beginPath(); c.arc(90.5, -.5, 1.3, 0, TAU); c.stroke(); }

  // ================= labels, title =================
  const NAMES = { MX: 'MEXICO', BZ: 'BELIZE', DM: 'DOMINICA', MZ: 'MOZAMBIQUE' };
  function label(c, T, s) {
    const a = seg(T, s.p1 - .1, s.p1 + .2); if (a <= 0 || (s.id === 'MZ' && T > DIVE + .15)) return;
    const k = ease.back(a), [x, y] = { MX: [800, 775], BZ: [800, 800], DM: [250, 885], MZ: [610, 725] }[s.id];
    c.save(); c.translate(x, y); c.scale(k, k); const w = NAMES[s.id].length * 34 + 60;
    c.fillStyle = 'rgba(20,10,40,.72)'; c.beginPath(); c.roundRect(-w / 2, -40, w, 80, 40); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
    ART.txt(c, NAMES[s.id], 0, 0, { size: 52, stroke: 9 }); c.restore();
  }
  function title(c, ks) {
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    ART.txt(c, 'WHOSE FLAG', 540, 156, { size: 96, stroke: 19, fill: '#FFFFFF' });
    ART.txt(c, 'IS THIS?', 476, 258, { size: 96, stroke: 19, fill: '#FFE14D' });
    // magnifier (vector — no emoji font in the cloud)
    c.save(); c.translate(830, 250); c.rotate(-.25); c.scale(.93, .93); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(36, 36); c.lineTo(78, 78); c.stroke(); c.strokeStyle = '#8A4B16'; c.lineWidth = 18; c.stroke();
    c.fillStyle = 'rgba(170,220,255,.55)'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#E8EEF5'; c.lineWidth = 11; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-16, -16, 13, 7, -.8, 0, TAU); c.fill(); c.restore();
    if (window.TL) TL.overlay(c, 'magnifier', 772, 190, 922, 342);
    c.restore();
  }

  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const s = sceneAt(T), cam = camAt(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(cam.z);
    // background with parallax
    const zb = 1 + (cam.z - 1) * .25, bcx = lerp(540, cam.cx, .6), bcy = lerp(960, cam.cy, .6);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.translate(540, 960); c.scale(zb, zb); c.translate(-bcx, -bcy);
    ({ MX: bgMX, BZ: bgBZ, DM: bgDM, MZ: bgMZ })[s.id](c, T); c.restore();
    c.save(); c.translate(540, 960); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy);
    const W = { MX: sMX, BZ: sBZ, DM: sDM, MZ: sMZ }[s.id];
    W(c, T);
    label(c, T, s);
    c.restore();
    // soft vignette (+ closing in during the dive)
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const dv = s.id === 'MZ' ? seg(T, END - .35, END) : 0;
    const g = c.createRadialGradient(540, 960, 650 * (1 - .6 * dv), 540, 960, 1250 * (1 - .45 * dv)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,5,25,${.3 + .6 * dv})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    if (T > END - .22) { const a = Math.pow(seg(T, END - .22, END), 1.5); c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const wg = c.createRadialGradient(540, 960, 50, 540, 960, 1300);
      wg.addColorStop(0, `rgba(255,246,228,${a})`); wg.addColorStop(1, `rgba(255,214,160,${a * .92})`); c.fillStyle = wg; c.fillRect(0, 0, 1080, 1920); c.restore(); }
    title(c, ks);
  }

  const SPEECH = [{ who: 'DM', start: 12.95, end: 13.35 }];
  const tlMeta = () => ({ end: END, cuts: SB.slice(1, -1), firstEvent: .05, title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: 1.4, name: 'eagle_snake_macro' }, { start: 1.4, end: 2.8, name: 'pullout_MX' }, { start: 2.75, end: 3.95, name: 'eagle_pops_nod' }, { start: 3.6, end: 4.6, name: 'snake_hiss_recoil' },
      { start: 4.6, end: 5.8, name: 'woodcutters_macro' }, { start: 5.8, end: 7.1, name: 'pullout_BZ' }, { start: 6.9, end: 7.85, name: 'chop_chips' }, { start: 7.85, end: 8.8, name: 'dust_wipe_thumb' },
      { start: 8.8, end: 10.0, name: 'parrot_macro' }, { start: 10.0, end: 11.3, name: 'pullout_DM' }, { start: 10.9, end: 12.1, name: 'parrot_flies' }, { start: 12.1, end: 13.4, name: 'scream_cover_peck' },
      { start: 13.4, end: 14.4, name: 'book_hoe_slide_ak' }, { start: 14.4, end: 15.6, name: 'pullout_MZ' }, { start: 15.4, end: 16.62, name: 'grab_hide_ak' }, { start: 16.5, end: 17.4, name: 'whistle' }],
    effects: [{ start: DIVE, end: END, name: 'dive_into_barrel' }, { start: 12.95, end: 13.2, name: 'peck_flash' }],
    mustSee: [{ id: 'snake', from: 0, to: 1.4 }, { id: 'woodcutters', from: 4.6, to: 5.8 }, { id: 'parrot', from: 8.8, to: 10.0 }, { id: 'barrel', from: 14.1, to: 14.4 }] });
  return { draw, END, SB, tlMeta, camAt, muzzleAt };
})();
