// tools/arena/jungle1_art.js — J1A: the small scene art of the full long_jungle_1 (props in the gloves, projectiles, the crate + plane + parachute (from the probe),
// the big palm, the log bridge, explosions, the dead-end cave wall, the medal, the coins, the stone fist pieces). World-local; s = ball radius 55.
window.J1A = (() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, INK = '#1A1428', FONT = '"Arial Black", Arial, sans-serif';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, eoc = u => 1 - Math.pow(1 - cl(u), 3), seg = (t, a, b) => cl((t - a) / (b - a));
  const hs = (i, k = 0) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ol = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  // ---- a glove holding a glyph at the side of the ball (props for FUF.ball: (c, r) in ball-local coordinates, origin = ball centre)
  const hold = (draw, o = {}) => (c, r) => { const sd = o.side || 1, hx = sd * (o.hx ?? 1.05) * r, hy = (o.hy ?? .25) * r; c.save(); if (o.rot) { c.rotate(o.rot); }
    if (draw) { c.save(); c.translate(hx + sd * (o.ox ?? .1) * r, hy + (o.oy ?? -.25) * r); c.rotate(o.a || 0); c.scale(sd * (o.k || 1) * r / 190, (o.k || 1) * r / 190); draw(c); c.restore(); }
    FUF.glove(c, sd * .85 * r, .15 * r, hx, hy, .34 * r, sd * .3, o.kind || 'fist', { sleeve: o.sleeve || '#FFFFFF' }); c.restore(); };
  const glyph = key => c => JART.ICON[key](c, 0);
  // ---- the crate + parachute + plane (probe code, parametrised by the spot and the times)
  function planeShape(c, k, sh, T = 0) { if (window.JUNGLE_V2 && window.JST) return JST.c130(c, k, T, { shadow: sh }); c.save(); c.scale(k, k * .78);
    const body = () => { c.beginPath(); c.moveTo(-250, 0); c.quadraticCurveTo(-230, -34, -120, -40); c.lineTo(170, -40); c.quadraticCurveTo(270, -36, 290, 0); c.quadraticCurveTo(270, 36, 170, 40); c.lineTo(-120, 40); c.quadraticCurveTo(-230, 34, -250, 0); c.closePath(); };
    const wingL = s0 => { c.beginPath(); c.moveTo(80, s0 * 36); c.lineTo(40, s0 * 330); c.quadraticCurveTo(20, s0 * 345, -10, s0 * 340); c.lineTo(-10, s0 * 36); c.closePath(); };
    const tail = s0 => { c.beginPath(); c.moveTo(-170, s0 * 30); c.lineTo(-215, s0 * 130); c.lineTo(-250, s0 * 130); c.lineTo(-240, s0 * 24); c.closePath(); };
    if (sh) { for (const s0 of [-1, 1]) { wingL(s0); c.fill(); tail(s0); c.fill(); } body(); c.fill(); c.restore(); return; }
    c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const s0 of [-1, 1]) { c.fillStyle = BART.lin(c, 80, 0, -10, 0, [[0, '#A8B496'], [1, '#6E7C5C']]); wingL(s0); c.fill(); c.stroke(); c.fillStyle = BART.lin(c, 0, 0, 0, s0 * 130, [[0, '#8A9878'], [1, '#6A7858']]); tail(s0); c.fill(); c.stroke();
      c.fillStyle = '#C8102E'; c.beginPath(); c.arc(30, s0 * 270, 16, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.stroke(); c.strokeStyle = INK; c.lineWidth = 5; }
    for (const s0 of [-1, 1]) for (const e of [110, 210]) { c.fillStyle = BART.lin(c, 0, s0 * e - 16, 0, s0 * e + 16, [[0, '#7A8868'], [1, '#4A5838']]); c.beginPath(); c.roundRect(20, s0 * e - 16, 110, 32, 14); c.fill(); c.stroke();
      c.fillStyle = 'rgba(230,235,225,.45)'; c.beginPath(); c.ellipse(140, s0 * e, 9, 52, 0, 0, TAU); c.fill(); c.save(); c.translate(140, s0 * e); c.rotate(T * 50); c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 50); c.stroke(); c.restore(); }
    c.fillStyle = BART.lin(c, 0, -40, 0, 40, [[0, '#D0DAC0'], [.45, '#9AAA88'], [1, '#5E6E4C']]); body(); c.fill(); c.stroke();
    c.fillStyle = '#2A3A4A'; c.beginPath(); c.moveTo(250, -18); c.quadraticCurveTo(282, 0, 250, 18); c.lineTo(222, 16); c.lineTo(222, -16); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(-200, -30, 420, 12, 6); c.fill(); c.restore(); }
  function plane(c, x, y, s, DROP) { const px = x + (s - DROP) * 950, py = y - 60;
    c.save(); c.translate(px + 220, py + 70); c.fillStyle = 'rgba(10,24,20,.32)'; planeShape(c, 1.05, true); c.restore();
    c.save(); c.translate(px, py - 270); planeShape(c, 1.05, false, s); c.restore(); }
  function crateBox(c, x, y, s, open) { if (window.JUNGLE_V2 && window.JST) return JST.crateBox(c, x, y, s, open); c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.fillStyle = '#8A5A2A'; c.fillRect(-s / 2, -s, s, s); c.fillStyle = BART.lin(c, 0, -s * 1.32, 0, -s, [[0, '#D8A050'], [1, '#B07A3A']]);
    if (!open) c.fillRect(-s / 2, -s * 1.32, s, s * .32); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-s / 2, -s, s, s); if (!open) c.strokeRect(-s / 2, -s * 1.32, s, s * .32);
    c.strokeStyle = '#5A3A1A'; c.lineWidth = 5; c.beginPath(); c.moveTo(-s / 2, -s); c.lineTo(s / 2, 0); c.moveTo(s / 2, -s); c.lineTo(-s / 2, 0); c.stroke();
    c.fillStyle = '#E8B90F'; c.beginPath(); c.arc(0, -s * .5, s * .16, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    if (open) { c.save(); c.translate(-s / 2, -s); c.rotate(-1.9); c.fillStyle = '#B07A3A'; c.fillRect(0, 0, s, s * .32); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(0, 0, s, s * .32); c.restore(); BART.glow(c, 0, -s, s * 1.2, '#FFE680', .8); }
    c.restore(); }
  // the whole drop: pillar from PILLAR, falls DROP→LAND, opens at OPEN
  function crate(c, s, C) { const { x, y, PILLAR, DROP, LAND, OPEN } = C; if (s < PILLAR) return;
    const pa = (s < PILLAR + .5 ? (s - PILLAR) / .5 : 1) * (1 - seg(s, LAND + .3, LAND + 1.3)); if (pa > 0) { c.save(); c.globalCompositeOperation = 'screen'; const pw = 90 + 12 * sin(s * 6);
      c.fillStyle = BART.lin(c, 0, y - 1400, 0, y, [[0, 'rgba(255,240,160,0)'], [.5, `rgba(255,236,150,${.4 * pa})`], [1, `rgba(255,250,210,${.75 * pa})`]]); c.fillRect(x - pw, y - 1400, pw * 2, 1400);
      c.fillStyle = `rgba(255,255,240,${.6 * pa})`; c.fillRect(x - pw * .25, y - 1400, pw * .5, 1400); c.restore();
      c.save(); c.strokeStyle = '#FFE680'; c.lineWidth = 8; for (let k = 0; k < 2; k++) { const u = (s * .8 + k * .5) % 1; c.globalAlpha = pa * (1 - u); c.beginPath(); c.ellipse(x, y, 80 + 180 * u, (80 + 180 * u) * .42, 0, 0, TAU); c.stroke(); } c.restore(); }
    if (s < DROP) return; const open = s >= OPEN, u = seg(s, DROP, LAND);
    if (u < 1) { const alt = 300 * (1 - (u * .35 + u * u * .65)), k = 1 + alt / 1600;
      c.save(); c.globalAlpha = .2 + .35 * (1 - alt / 900); c.fillStyle = '#1A2010'; c.beginPath(); c.ellipse(x + alt * .3, y + 6, 60 * k, 24 * k, 0, 0, TAU); c.fill(); c.restore();
      const X = x + 14 * sin(s * 3), Y = y - alt; c.save(); c.translate(X, Y - 90); c.rotate(.06 * sin(s * 3));
      const cyy = -125, RX = 130, RY = 88, ay = cyy - 22;
      if (window.JUNGLE_V2 && window.JST) JST.chute(c, 0, cyy + 10, RX * 1.1, RY * 1.25, ['#E8641A', '#F4F0E8'], s, [[-42, 0], [42, 0]], 12); else { c.strokeStyle = 'rgba(60,50,40,.85)'; c.lineWidth = 2.2; for (let i = 0; i < 8; i++) { const a = PI * (.05 + .9 * i / 7); c.beginPath(); c.moveTo((i - 3.5) * 9, 0); c.lineTo(cos(a) * RX * .96, cyy + sin(a) * RY * .96); c.stroke(); }
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU; c.fillStyle = i % 2 ? '#FFFFFF' : '#E8402A'; c.beginPath(); c.moveTo(0, ay); c.lineTo(cos(a0) * RX, cyy + sin(a0) * RY); c.ellipse(0, cyy, RX, RY, 0, a0, a1); c.closePath(); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(0, cyy, RX, RY, 0, 0, TAU); c.stroke(); } c.restore(); crateBox(c, X, Y, 90, false); return; }
    const du = s - LAND; if (du < 1.6) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = eoc(du / 1.6), X = x + cos(a) * (60 + 220 * q), Y = y + sin(a) * (30 + 90 * q) - 20 * q;
      c.fillStyle = `rgba(240,220,170,${.75 * (1 - du / 1.6)})`; c.beginPath(); c.arc(X, Y, 26 + 40 * q, 0, TAU); c.fill(); }
    crateBox(c, x, y + 4, 90, open); }
  // ---- the find-badge pop over a point (world): 1.8 s, pop + glow + fade
  function pop(c, key, x, y, u, k = .62) { const sc = u < .12 ? eoc(u / .12) * 1.15 : u < .2 ? lerp(1.15, 1, (u - .12) / .08) : 1, a = 1 - seg(u, .85, 1); if (a <= 0) return;
    if (u < .15) BART.glow(c, x, y, 500 * (1 - u / .15) + 80, '#FFFFFF', .9 * (1 - u / .15)); c.save(); c.globalAlpha = a; c.__noTL = 1; JART.badge(c, key, x, y, k * sc, u * 2); c.__noTL = 0; c.restore(); }
  // ---- the big palm (probe): shakes; coconuts fall one by one (n, fall times from t0) — returns nothing; u = seconds since the shake started
  function bigPalm(c, x, y, T, sway, u, n = 3, t0 = .6, gap = .35, land = 40) { const h = 380, tx = x + sway * h + 30, ty = y - h; c.save(); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - h * .55, tx, ty); c.stroke(); c.strokeStyle = '#9A7448'; c.lineWidth = 24; c.stroke(); c.strokeStyle = 'rgba(80,50,20,.6)'; c.setLineDash([8, 14]); c.stroke(); c.setLineDash([]);
    for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + .3 + .25 * sin(T * 1.4 + j) + sway * 2, L = 200, ex = tx + cos(a) * L, ey = ty + sin(a) * L * .7 + 30; c.fillStyle = j % 2 ? '#2E8A34' : '#46A83A'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(a - .35) * L * .6, ty + sin(a - .35) * L * .45 - 30, ex, ey); c.quadraticCurveTo(tx + cos(a + .35) * L * .6, ty + sin(a + .35) * L * .45 - 10, tx, ty); c.fill(); c.strokeStyle = INK; c.stroke(); }
    for (let i = 0; i < n; i++) { const f = u - (t0 + i * gap), fx = tx + (i - 1) * 26, fy = ty + 30; let X = fx, Y = fy;
      if (f > 0) { const g = Math.min(f, 1.2) / 1.2; X = fx + (i - 1) * 60 * g; Y = fy + (y + land + i * 14 - fy) * g * g; if (f > 1.2) Y = y + land + i * 14 - 40 * abs(sin(seg(f, 1.2, 1.65) * PI)) * (1 - seg(f, 1.2, 1.65)); }
      coconut(c, X, Y, 22); }
    c.restore(); }
  function coconut(c, X, Y, r = 22, bomb = 0, t = 0) { c.fillStyle = '#6A4A1E'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3A2A10'; for (const q of [-.5, .5, 0]) { c.beginPath(); c.arc(X + q * r * .4, Y - r * .27 + abs(q) * r * .27, r * .14, 0, TAU); c.fill(); }
    if (bomb) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(X + r * .5, Y - r * .8); c.quadraticCurveTo(X + r, Y - r * 1.4, X + r * .8, Y - r * 1.7); c.stroke(); const sp = .7 + .3 * sin(t * 30); BART.glow(c, X + r * .8, Y - r * 1.7, 16 * sp, '#FFD040', .9); } }
  // ---- the log bridge over the river: from (x0,y0) to (x1,y1), wobbles
  function log(c, x0, y0, x1, y1, w, s) { if (window.JUNGLE_V2 && window.JST) return JST.log(c, x0, y0, x1, y1, w, s); const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a + .02 * sin(s * 5) * w);
    c.fillStyle = 'rgba(10,30,30,.35)'; c.fillRect(10, 12, L, 26); c.fillStyle = BART.lin(c, 0, -20, 0, 20, [[0, '#B07A44'], [.5, '#8A5A2A'], [1, '#5A3A1A']]); c.beginPath(); c.roundRect(0, -20, L, 40, 20); c.fill(); ol(c, 4);
    c.strokeStyle = 'rgba(60,36,16,.7)'; c.lineWidth = 2; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(L * .1, -12 + j * 8); c.lineTo(L * .85, -10 + j * 8); c.stroke(); }
    c.fillStyle = '#C89A64'; c.beginPath(); c.ellipse(L, 0, 12, 20, 0, 0, TAU); c.fill(); ol(c, 3); c.restore(); }
  // ---- projectiles + blasts
  function rocket(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); for (let k = 1; k < 7; k++) { c.fillStyle = `rgba(255,${180 - k * 18},60,${.7 - k * .09})`; c.beginPath(); c.arc(-30 - k * 16, 3 * sin(s * 40 + k), 14 - k, 0, TAU); c.fill(); }
    c.fillStyle = '#E8402A'; c.beginPath(); c.moveTo(34, 0); c.lineTo(12, -11); c.lineTo(-24, -11); c.lineTo(-24, 11); c.lineTo(12, 11); c.closePath(); c.fill(); ol(c, 3); c.fillStyle = '#F0F0F0'; c.fillRect(-10, -11, 8, 22); c.restore(); }
  function boom(c, x, y, u, k = 1, col = '#FFB040') { if (u < 0 || u > 1) return; c.save(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + hs(i, 3), d = (40 + 120 * eoc(u)) * k * (.7 + .5 * hs(i, 4)); c.fillStyle = `rgba(90,80,70,${.55 * (1 - u)})`; c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d * .6 - 30 * u * k, (30 + 30 * u) * k, 0, TAU); c.fill(); }
    if (u < .45) { BART.glow(c, x, y, 220 * k, '#FFF2B0', 1 - u / .45); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = (i % 2 ? 50 : 100) * k * (1 + u); c.lineTo(x + cos(a) * rr, y + sin(a) * rr * .8); } c.closePath(); c.globalAlpha = 1 - u / .45; c.fill(); }
    c.restore(); }
  function iceBurst(c, x, y, u, k = 1) { if (u < 0 || u > 1) return; c.save(); BART.glow(c, x, y, 200 * k, '#CFF4FF', .9 * (1 - u)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, d = 30 + 150 * eoc(u); c.save(); c.translate(x + cos(a) * d * k, y + sin(a) * d * k * .7 + 60 * u * u); c.rotate(a + u * 4); c.globalAlpha = 1 - u;
      c.fillStyle = 'rgba(200,240,255,.9)'; c.beginPath(); c.moveTo(0, -16 * k); c.lineTo(9 * k, 0); c.lineTo(0, 16 * k); c.lineTo(-9 * k, 0); c.closePath(); c.fill(); c.strokeStyle = '#3A8AB8'; c.lineWidth = 2; c.stroke(); c.restore(); } c.restore(); }
  function trail(c, pts, w, col) { if (pts.length < 2) return; c.save(); c.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { c.globalAlpha = i / pts.length * .8; c.strokeStyle = col; c.lineWidth = w * i / pts.length; c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); } c.restore(); }
  function speed(c, x, y, dir, s, col = 'rgba(255,255,255,.8)') { c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const yy = y - 90 + i * 22 + 4 * sin(s * 20 + i), L = 60 + 40 * hs(i, 2); c.globalAlpha = .8 - i * .1; c.beginPath(); c.moveTo(x - dir * 70, yy); c.lineTo(x - dir * (70 + L), yy); c.stroke(); } c.restore(); }
  function arrow(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-50, 0); c.lineTo(40, 0); c.stroke(); c.strokeStyle = '#C8A060'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#8A8A96'; c.beginPath(); c.moveTo(52, 0); c.lineTo(36, -9); c.lineTo(36, 9); c.closePath(); c.fill(); ol(c, 2);
    c.fillStyle = '#E8402A'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(-50, 0); c.lineTo(-38, sd * 10); c.lineTo(-30, 0); c.closePath(); c.fill(); } c.restore(); }
  function coin(c, x, y, r = 12, s = 0) { c.save(); c.translate(x, y); c.scale(abs(cos(s * 9)) * .8 + .2, 1); c.fillStyle = '#F8C820'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); ol(c, 2.5); c.fillStyle = '#FFF0A0'; c.beginPath(); c.arc(-r * .3, -r * .3, r * .3, 0, TAU); c.fill(); c.restore(); }
  function medal(c, x, y, a, r = 22) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = BART.lin(c, -r, -r, r, r, [[0, '#FFF0A0'], [.5, '#F0C020'], [1, '#A87A00']]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); ol(c, 3); c.fillStyle = '#C8102E'; c.fillRect(-6, -r - 26, 12, 26); ol(c, 2); c.restore(); BART.sparkle(c, x + r, y - r, 10, 1); }
  // a broken stick / bamboo / shield halves flying
  function pieces(c, x, y, u, col, n = 6, k = 1) { if (u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const a = -PI * (.15 + .7 * hs(i, 7)), v = (180 + 200 * hs(i, 8)) * k; c.save(); c.translate(x + cos(a) * v * u, y + sin(a) * v * u + 400 * u * u * k); c.rotate(u * 9 * (hs(i, 9) - .5)); c.globalAlpha = 1 - u * u;
      c.fillStyle = col; c.fillRect(-22 * k, -7 * k, 44 * k, 14 * k); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-22 * k, -7 * k, 44 * k, 14 * k); c.restore(); } }
  // the dead-end cave (PE): a dark rock wall with a tunnel mouth, crystals; lit by the gas from outside
  function caveWall(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = BART.lin(c, 0, -420, 0, 40, [[0, '#6A5A72'], [.6, '#4A3E56'], [1, '#2E2638']]);
    c.beginPath(); c.moveTo(-460, 40); c.lineTo(-420, -260); c.lineTo(-300, -380); c.lineTo(-80, -430); c.lineTo(160, -410); c.lineTo(360, -330); c.lineTo(470, -180); c.lineTo(480, 40); c.closePath(); c.fill(); ol(c, 6);
    c.fillStyle = '#120E1A'; c.beginPath(); c.moveTo(-120, 40); c.quadraticCurveTo(-130, -220, 20, -240); c.quadraticCurveTo(170, -220, 160, 40); c.closePath(); c.fill(); ol(c, 5);
    c.strokeStyle = 'rgba(30,24,40,.8)'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-440 + i * 130, -300 + 40 * hs(i, 3)); c.lineTo(-400 + i * 130, -120 + 60 * hs(i, 4)); c.stroke(); }
    for (const [cx, cy, k] of [[-330, -60, 1], [300, -90, .8], [-250, -300, .6], [380, -230, .7]]) { c.save(); c.translate(cx, cy); c.scale(k, k); BART.glow(c, 0, -30, 70, '#C080FF', .5 + .2 * sin(s * 3 + cx)); for (const [dx, h] of [[-14, 60], [0, 90], [16, 50]]) { c.fillStyle = '#B070F0'; c.beginPath(); c.moveTo(dx - 10, 0); c.lineTo(dx, -h); c.lineTo(dx + 10, 0); c.closePath(); c.fill(); ol(c, 2.5); } c.restore(); }
    c.restore(); }
  return { hold, glyph, plane, crate, crateBox, pop, bigPalm, coconut, log, rocket, boom, iceBurst, trail, speed, arrow, coin, medal, pieces, caveWall };
})();
