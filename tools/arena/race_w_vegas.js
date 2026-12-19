// tools/arena/race_w_vegas.js — stage 5 LAS VEGAS (night, neon, luck), drawn in code: a purple night sky with stars and sweeping searchlights,
// a far skyline of towers with lit windows, big neon signs without names (a star, cherries, dice, a horseshoe, card suits, 777, a cocktail,
// chasing bulbs), the dark road with neon reflections, the traffic light (red for Japan), the GIANT SLOT MACHINE with a lever, three reels,
// a bulb marquee; the jackpot: flashing lights + a fountain of coins.
//   RVEG.back(c, cam, t, o) / RVEG.front(c, cam, t, o)   o = { lightX, light 'red'|'yellow'|'green', slotX, reels: [[sym, spin 0..1]…], lever 0..1, jack 0..1, jackT }
window.RVEG = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, road, nearKerb, star, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const KF = RLON.KF, KN = RLON.KN;
  const NEON = ['#FF3FD2', '#3FF0FF', '#FFE23F', '#7DFF5A', '#FF6A3F', '#B06BFF'];
  function sky(c, cam, t) { c.fillStyle = grad(c, 0, 0, 0, 660, [[0, '#090322'], [.55, '#2A0C52'], [1, '#6A1E74']]); c.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 120; i++) { const x = (hash(i * 3.1) * 2400 - cam.x * .01) % 1920, y = hash(i * 7.3) * 420, a = .4 + .6 * Math.abs(sin(t * (1 + hash(i)) + i)); c.fillStyle = `rgba(255,255,255,${a * .8})`; c.fillRect((x + 1920) % 1920, y, 2, 2); }
    // searchlights from behind the skyline
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const bx = 380 + k * 620, a = -PI / 2 + .55 * sin(t * .5 + k * 2.1); c.fillStyle = 'rgba(190,200,255,.07)'; c.beginPath(); c.moveTo(bx, 560); c.lineTo(bx + cos(a - .05) * 1400, 560 + sin(a - .05) * 1400); c.lineTo(bx + cos(a + .05) * 1400, 560 + sin(a + .05) * 1400); c.closePath(); c.fill(); } c.restore(); }
  function skyline(c, cam, t) { const M = map(cam, .1), base = 580;
    strip(M, 2200, (k, ox) => { for (let i = 0; i < 14; i++) { const x = ox + i * 160 + 50 * hash(i + k), h = 140 + 260 * hash(i * 1.9 + k), w = 90 + 50 * hash(i * 2.7), X = M.X(x), Y = M.Y(base - h);
      c.fillStyle = '#1A0E36'; c.fillRect(X, Y, w * M.z, (h + 40) * M.z); c.fillStyle = 'rgba(255,214,120,.75)';
      for (let r = 0; r < h / 22; r++) for (let q = 0; q < w / 22; q++) if (hash(i * 31 + r * 7 + q + k) > .55) c.fillRect(X + (6 + q * 22) * M.z, Y + (8 + r * 22) * M.z, 8 * M.z, 10 * M.z);
      if (hash(i * 5 + k) > .7) { c.fillStyle = NEON[(((i + k) % 6) + 6) % 6]; c.fillRect(X, Y, w * M.z, 5 * M.z); glow(c, X + w * M.z / 2, Y, 80 * M.z, hexA(NEON[(((i + k) % 6) + 6) % 6], .35)); } }
      // a needle tower with a lit pod
      const X = M.X(ox + 1300); c.fillStyle = '#1A0E36'; c.beginPath(); c.moveTo(X - 18, M.Y(base + 20)); c.lineTo(X - 6, M.Y(base - 520)); c.lineTo(X + 6, M.Y(base - 520)); c.lineTo(X + 18, M.Y(base + 20)); c.fill(); c.fillStyle = '#2C1A52'; c.beginPath(); c.ellipse(X, M.Y(base - 470), 60, 26, 0, 0, TAU); c.fill(); c.fillStyle = '#FF3FD2'; for (let q = 0; q < 8; q++) c.fillRect(X - 50 + q * 13, M.Y(base - 474), 7, 6); glow(c, X, M.Y(base - 470), 120, 'rgba(255,63,210,.3)'); });
    c.fillStyle = grad(c, 0, 470, 0, 600, [[0, 'rgba(120,40,140,0)'], [1, 'rgba(120,40,140,.45)']]); c.fillRect(0, 470, 1920, 140); }
  // fix3: billboards on tall casino towers (0.25): many colours, no names — arrows, hearts, diamonds, waves, a crown, chasing frames
  function towers(c, cam, t) { const M = map(cam, .25), z = M.z, base = KF - 40;
    strip(M, 820, (i, x) => { const X = M.X(x + 120 * hash(i)), w = (300 + 80 * hash(i * 2)) * z, h = (420 + 160 * hash(i * 3)) * z, Y0 = M.Y(base);
      c.fillStyle = grad(c, 0, Y0 - h, 0, Y0, [[0, '#4A2478'], [1, '#22103E']]); c.fillRect(X, Y0 - h, w, h); ln(c, 3 * z); c.strokeRect(X, Y0 - h, w, h);
      c.fillStyle = 'rgba(255,220,140,.8)'; for (let r = 0; r < 9; r++) for (let q = 0; q < 5; q++) if (hash(i * 13 + r * 5 + q) > .45) c.fillRect(X + (20 + q * 56) * z, Y0 - h + (190 + r * 26) * z, 26 * z, 12 * z);
      const col = NEON[(i * 7 % 6 + 6) % 6], col2 = NEON[(i * 7 + 3) % 6 + 0 | 0] || '#FFE23F', bx = X + w / 2, by = Y0 - h + 90 * z, P = new Path2D(), k = ((i % 5) + 5) % 5;
      if (window.RVEG_HIDE && RVEG_HIDE(bx, by)) return;   // long_race_cover (14.12): no billboard in the title zone; unset in the video
      const fr = new Path2D(); fr.roundRect(X + 14 * z, Y0 - h + 14 * z, w - 28 * z, 150 * z, 16 * z); tube(c, fr, col2, 4 * z, (Math.floor(t * 3 + i) % 4) ? 1 : .4);
      if (k === 0) { P.moveTo(bx - 80 * z, by); P.lineTo(bx + 60 * z, by); P.moveTo(bx + 20 * z, by - 40 * z); P.lineTo(bx + 70 * z, by); P.lineTo(bx + 20 * z, by + 40 * z); }
      else if (k === 1) { P.moveTo(bx, by + 45 * z); P.bezierCurveTo(bx - 90 * z, by - 10 * z, bx - 40 * z, by - 70 * z, bx, by - 30 * z); P.bezierCurveTo(bx + 40 * z, by - 70 * z, bx + 90 * z, by - 10 * z, bx, by + 45 * z); }
      else if (k === 2) { P.moveTo(bx, by - 55 * z); P.lineTo(bx + 55 * z, by); P.lineTo(bx, by + 55 * z); P.lineTo(bx - 55 * z, by); P.closePath(); }
      else if (k === 3) { P.moveTo(bx - 110 * z, by); for (let q = 0; q <= 8; q++) P.quadraticCurveTo(bx - 110 * z + (q + .5) * 27.5 * z, by + (q % 2 ? 30 : -30) * z, bx - 110 * z + (q + 1) * 27.5 * z, by); }
      else { P.moveTo(bx - 70 * z, by + 35 * z); P.lineTo(bx - 70 * z, by - 30 * z); P.lineTo(bx - 35 * z, by); P.lineTo(bx, by - 45 * z); P.lineTo(bx + 35 * z, by); P.lineTo(bx + 70 * z, by - 30 * z); P.lineTo(bx + 70 * z, by + 35 * z); P.closePath(); }
      tube(c, P, col, 6 * z, (Math.floor(t * 2.5 + i * 3) % 6) ? 1 : .3); glow(c, bx, by, 240 * z, hexA(col, .22)); }); }
  // a neon tube path: glow + bright core
  function tube(c, path, col, w, on = 1) { if (on <= 0) return; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexA(col, .25 * on); c.lineWidth = w * 4; c.stroke(path); c.strokeStyle = hexA(col, .6 * on); c.lineWidth = w * 1.8; c.stroke(path); c.restore(); c.strokeStyle = on > .5 ? '#FFFFFF' : hexA(col, .6); c.lineWidth = w * .6; c.lineJoin = 'round'; c.stroke(path); }
  // the neon signs layer (0.42): on poles and on low buildings
  function signs(c, cam, t) { const M = map(cam, .42), z = M.z, base = KF - 14;
    // low casino-like buildings with bulb marquees
    strip(M, 900, (i, x) => { const X = M.X(x), w = 760 * z, h = (170 + 60 * hash(i)) * z, Y0 = M.Y(base); c.fillStyle = grad(c, 0, Y0 - h, 0, Y0, [[0, '#5A2A8E'], [1, '#2E1656']]); c.fillRect(X, Y0 - h, w, h); ln(c, 3 * z); c.strokeRect(X, Y0 - h, w, h);
      for (let q = 0; q < 24; q++) { const on = ((q + Math.floor(t * 8)) % 3) === 0, bx = X + (16 + q * 31) * z, by = Y0 - h + 12 * z; c.fillStyle = on ? '#FFF2A0' : '#7A6A3A'; c.beginPath(); c.arc(bx, by, 5 * z, 0, TAU); c.fill(); if (on) glow(c, bx, by, 16 * z, 'rgba(255,240,150,.5)'); }
      for (let q = 0; q < 6; q++) { c.fillStyle = hash(i * 9 + q) > .4 ? '#FFCF6A' : '#3A2A5A'; c.fillRect(X + (40 + q * 120) * z, Y0 - h + 50 * z, 70 * z, 60 * z); }
      // one big sign per building
      const kind = ((i % 6) + 6) % 6, sx = X + w * .5, sy = Y0 - h - 150 * z, col = NEON[kind], blink = (Math.floor(t * 2 + i) % 5) ? 1 : .35;
      if (window.RVEG_HIDE && RVEG_HIDE(sx, sy)) return;   // long_race_cover (14.12): see towers()
      ln(c, 8 * z, '#2A2A3A'); c.beginPath(); c.moveTo(sx, Y0 - h); c.lineTo(sx, sy + 70 * z); c.stroke();
      c.fillStyle = 'rgba(20,8,40,.85)'; c.beginPath(); c.roundRect(sx - 120 * z, sy - 80 * z, 240 * z, 150 * z, 20 * z); c.fill(); ln(c, 3 * z); c.stroke();
      const P = new Path2D();
      if (kind === 0) { star(P, sx, sy, 60 * z, 26 * z); }
      else if (kind === 1) { P.arc(sx - 26 * z, sy + 22 * z, 22 * z, 0, TAU); P.moveTo(sx + 48 * z, sy + 22 * z); P.arc(sx + 26 * z, sy + 22 * z, 22 * z, 0, TAU); P.moveTo(sx - 26 * z, sy); P.quadraticCurveTo(sx, sy - 60 * z, sx + 30 * z, sy - 50 * z); P.moveTo(sx + 26 * z, sy); P.quadraticCurveTo(sx + 20 * z, sy - 40 * z, sx + 30 * z, sy - 50 * z); }
      else if (kind === 2) { P.roundRect(sx - 90 * z, sy - 45 * z, 80 * z, 80 * z, 12 * z); P.roundRect(sx + 10 * z, sy - 35 * z, 80 * z, 80 * z, 12 * z); }
      else if (kind === 3) { P.arc(sx, sy, 48 * z, PI * .15, PI * .85, true); }
      else if (kind === 4) { P.moveTo(sx - 60 * z, sy - 50 * z); P.lineTo(sx + 60 * z, sy - 50 * z); P.lineTo(sx, sy + 10 * z); P.closePath(); P.moveTo(sx, sy + 10 * z); P.lineTo(sx, sy + 55 * z); P.moveTo(sx - 30 * z, sy + 55 * z); P.lineTo(sx + 30 * z, sy + 55 * z); }
      else { for (const q of [-1, 0, 1]) { P.moveTo(sx + q * 66 * z - 24 * z, sy - 40 * z); P.lineTo(sx + q * 66 * z + 24 * z, sy - 40 * z); P.lineTo(sx + q * 66 * z - 6 * z, sy + 45 * z); } }
      tube(c, P, col, 5 * z, blink);
      if (kind === 2) { c.fillStyle = '#FFFFFF'; for (const [dx, dy] of [[-50, -5], [-30, -25], [-70, 15], [50, 5], [30, -15], [70, 25], [50, 25]]) { c.beginPath(); c.arc(sx + dx * z, sy + dy * z, 6 * z, 0, TAU); c.fill(); } }
      if (kind === 3) { c.fillStyle = '#FFFFFF'; for (let q = 0; q < 7; q++) { const a = PI * (.2 + q * .1); c.beginPath(); c.arc(sx + cos(a) * 48 * z, sy - sin(a) * 48 * z, 4 * z, 0, TAU); c.fill(); } }
      // a neon palm between the buildings
      const px = X + w + 70 * z, py = Y0; tube(c, (() => { const Q = new Path2D(); Q.moveTo(px, py); Q.quadraticCurveTo(px + 10 * z, py - 120 * z, px - 5 * z, py - 230 * z); for (let q = 0; q < 5; q++) { const a = -PI / 2 + (q - 2) * .6; Q.moveTo(px - 5 * z, py - 230 * z); Q.quadraticCurveTo(px + cos(a) * 60 * z, py - 230 * z + sin(a) * 40 * z - 20 * z, px + cos(a) * 110 * z, py - 230 * z + sin(a) * 60 * z + 50 * z); } return Q; })(), '#7DFF5A', 4 * z, 1); });
    c.fillStyle = grad(c, 0, M.Y(base - 6), 0, KF + 4, [[0, '#2A1A44'], [1, '#1A0E30']]); c.fillRect(0, M.Y(base - 6), 1920, KF + 4 - M.Y(base - 6)); }
  // the road at night: dark, wet-looking, with neon reflections (vertical colour streaks)
  function roadL(c, cam, t, o) { const M = map(cam, 1), z = M.z, Y = M.Y;
    road(c, cam, { kerbF: '#B8A8D8', top: '#4A3F66', bot: '#352C4E', grain: 'rgba(255,255,255,.07)', dash: 'rgba(255,240,200,.85)' });   // fix3: a lighter, wet street
    c.save(); c.globalCompositeOperation = 'lighter'; const N = map(cam, .42); strip(N, 900, (i, x) => { const X = N.X(x + 450), col = NEON[((i % 6) + 6) % 6]; c.fillStyle = grad(c, 0, Y(KF + 10), 0, Y(KN), [[0, hexA(col, .5)], [1, hexA(col, .06)]]); c.fillRect(X - 70 * z, Y(KF + 10), 140 * z, Y(KN) - Y(KF + 10)); });
    strip(N, 450, (i, x) => { const X = N.X(x + 200), col = NEON[((i * 5 % 6) + 6) % 6]; c.fillStyle = grad(c, 0, Y(KF + 10), 0, Y(KN), [[0, hexA(col, .3)], [1, hexA(col, 0)]]); for (let q = 0; q < 5; q++) c.fillRect(X - 20 * z + q * 9 * z, Y(KF + 10) + q * 40 * z, 6 * z, (Y(KN) - Y(KF + 10)) * .6); });
    c.fillStyle = 'rgba(255,200,255,.06)'; c.fillRect(0, Y(KF + 10), 1920, Y(KN) - Y(KF + 10)); c.restore();
    if (o.lightX != null) trafficLight(c, M, o, t);
    if (o.slotX != null) slot(c, M, o, t); }
  function trafficLight(c, M, o, t) { const z = M.z, X = M.X(o.lightX), Y = M.Y; if (X < -500 || X > 2400) return;
    // the stop line across the lanes + the pole at the far kerb with an arm over the road + the 3 lamps
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(X + 40 * z, Y(KF + 10), 14 * z, Y(KN) - Y(KF + 10));
    c.fillStyle = '#2A2C36'; c.fillRect(X - 10 * z, Y(520), 20 * z, Y(KF) - Y(520)); ln(c, 3 * z); c.strokeRect(X - 10 * z, Y(520), 20 * z, Y(KF) - Y(520));
    c.fillStyle = '#2A2C36'; c.fillRect(X - 10 * z, Y(520), 260 * z, 18 * z); c.strokeRect(X - 10 * z, Y(520), 260 * z, 18 * z);
    const bx = X + 200 * z, by = Y(520); c.fillStyle = '#16141C'; c.beginPath(); c.roundRect(bx - 34 * z, by, 68 * z, 190 * z, 14 * z); c.fill(); c.stroke();
    if (window.RACE_PROPS) RACE_PROPS.push({ x0: X - 20 * z, y0: Y(520), x1: X + 240 * z, y1: Y(KN) });
    [['red', '#FF2B2B'], ['yellow', '#FFC21A'], ['green', '#2BFF6A']].forEach(([k, col], i) => { const on = o.light === k, ly = by + (34 + i * 60) * z; if (on) glow(c, bx, ly, 90 * z, hexA(col, .55)); c.fillStyle = on ? col : '#3A2A2E'; c.beginPath(); c.arc(bx, ly, 22 * z, 0, TAU); c.fill(); ln(c, 3 * z); c.stroke(); }); }
  // the slot machine (on the far pavement): cabinet, marquee bulbs, the reels window, the lever on the right (o.lever 0 up … 1 pulled)
  const SYM = { lemon: '#FFE23F', chili: '#E8231E', cherry: '#E8231E', bell: '#FFC21A', seven: '#FF3FD2', star: '#3FF0FF' };
  function slot(c, M, o, t) { const z = M.z * 1.45, X = M.X(o.slotX), Y = M.Y; if (X < -1300 || X > 3300) return;   // fix3: the machine ×1.45
    const w = 440 * z, h = 540 * z, x0 = X - w / 2, y1 = Y(KF - 6), y0 = y1 - h, jk = o.jack || 0, jt = o.jackT || 0;
    if (jk > 0) glow(c, X, y0 + h * .4, 700 * z, `rgba(255,220,90,${.5 * jk * (.6 + .4 * sin(t * 18))})`);
    c.fillStyle = grad(c, x0, 0, x0 + w, 0, [[0, '#B0122A'], [.5, '#E8344C'], [1, '#8A0A1E']]); c.beginPath(); c.roundRect(x0, y0 + 90 * z, w, h - 90 * z, 30 * z); c.fill(); ln(c, 5 * z); c.stroke();
    // the chrome top arch with bulbs (chasing; on the jackpot all flash)
    c.fillStyle = grad(c, 0, y0, 0, y0 + 120 * z, [[0, '#FFF2B0'], [1, '#D8A830']]); c.beginPath(); c.roundRect(x0 - 20 * z, y0, w + 40 * z, 120 * z, [60 * z, 60 * z, 10 * z, 10 * z]); c.fill(); ln(c, 5 * z); c.stroke();
    for (let q = 0; q < 16; q++) { const a = PI + q / 15 * PI, bx = X + cos(a) * (w / 2 + 4 * z) * .95, by = y0 + 64 * z + sin(a) * 52 * z, on = jk > 0 ? (Math.floor(t * 12) % 2 === 0) : ((q + Math.floor(t * 9)) % 4 === 0); c.fillStyle = on ? '#FFFFFF' : '#C88A2A'; c.beginPath(); c.arc(bx, by, 8 * z, 0, TAU); c.fill(); if (on) glow(c, bx, by, 22 * z, 'rgba(255,250,200,.7)'); }
    if (jk > 0) ART.txt(c, 'JACKPOT!', X, y0 + 70 * z, { size: 64 * z * (1 + .08 * sin(t * 14)), stroke: 12 * z, fill: '#FFE23F', decor: true }); else ART.txt(c, '7 7 7', X, y0 + 70 * z, { size: 54 * z, stroke: 10 * z, fill: '#FF3FD2', decor: true });
    for (const sx of [x0 - 6 * z, x0 + w + 6 * z]) for (let q = 0; q < 12; q++) { const by = y0 + (130 + q * 34) * z, on = jk > 0 ? (Math.floor(t * 12 + q) % 2 === 0) : ((q + Math.floor(t * 9)) % 3 === 0); c.fillStyle = on ? '#FFFFFF' : '#C88A2A'; c.beginPath(); c.arc(sx, by, 9 * z, 0, TAU); c.fill(); ln(c, 2 * z); c.stroke(); if (on) glow(c, sx, by, 26 * z, 'rgba(255,250,200,.7)'); }
    // the reels window
    const rx = x0 + 50 * z, ry = y0 + 170 * z, rw = w - 100 * z, rh = 190 * z; c.fillStyle = '#1A1020'; c.beginPath(); c.roundRect(rx - 12 * z, ry - 12 * z, rw + 24 * z, rh + 24 * z, 18 * z); c.fill();
    const reels = o.reels || [['seven', 0], ['seven', 0], ['seven', 0]];
    for (let k = 0; k < 3; k++) { const cx = rx + (k + .5) * rw / 3, [sym, sp] = reels[k]; c.save(); c.beginPath(); c.rect(rx + k * rw / 3 + 4 * z, ry, rw / 3 - 8 * z, rh); c.clip();
      c.fillStyle = grad(c, 0, ry, 0, ry + rh, [[0, '#BFB8C8'], [.5, '#FFFFFF'], [1, '#BFB8C8']]); c.fillRect(rx + k * rw / 3, ry, rw / 3, rh);
      if (sp > 0) { const off = (t * 2400 + k * 300) % (rh); for (let q = -1; q < 3; q++) { symbol(c, ['cherry', 'bell', 'seven', 'star', 'lemon', 'chili'][(q + k + Math.floor(t * 12)) % 6 + 0 | 0] || 'bell', cx, ry + q * rh * .55 + off * .6, 46 * z, .45); }
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(rx + k * rw / 3, ry, rw / 3, rh); }
      else symbol(c, sym, cx, ry + rh / 2, 62 * z, 1);
      c.restore(); ln(c, 3 * z); c.strokeRect(rx + k * rw / 3 + 4 * z, ry, rw / 3 - 8 * z, rh); }
    // the coin tray + panel lights
    c.fillStyle = '#2A1A20'; c.beginPath(); c.roundRect(x0 + 80 * z, y1 - 120 * z, w - 160 * z, 60 * z, 14 * z); c.fill(); ln(c, 3 * z); c.stroke();
    for (let q = 0; q < 5; q++) { c.fillStyle = NEON[q]; c.beginPath(); c.arc(x0 + (90 + q * 85) * z, y0 + 420 * z, 16 * z, 0, TAU); c.fill(); ln(c, 3 * z); c.stroke(); }
    // the lever (right side): pivot, arm (rotates down when pulled), red knob
    const pv = [x0 + w + 10 * z, y0 + 300 * z], la = -PI / 2 + 1.25 * (o.lever || 0), L2 = 300 * z, kn = [pv[0] + cos(la) * L2 * .1 + 40 * z, pv[1] + sin(la) * L2];
    c.fillStyle = '#9AA4B4'; c.beginPath(); c.roundRect(pv[0] - 14 * z, pv[1] - 40 * z, 40 * z, 80 * z, 10 * z); c.fill(); ln(c, 4 * z); c.stroke();
    ln(c, 22 * z); c.beginPath(); c.moveTo(pv[0] + 10 * z, pv[1]); c.lineTo(kn[0], kn[1]); c.stroke(); ln(c, 14 * z, '#D8DEE8'); c.beginPath(); c.moveTo(pv[0] + 10 * z, pv[1]); c.lineTo(kn[0], kn[1]); c.stroke();
    c.fillStyle = rgrad(c, kn[0] - 10 * z, kn[1] - 10 * z, 4 * z, 46 * z, [[0, '#FF8A8A'], [1, '#B0101E']]); c.beginPath(); c.arc(kn[0], kn[1], 40 * z, 0, TAU); c.fill(); ln(c, 5 * z); c.stroke();
    if (window.RACE_PROPS) RACE_PROPS.push({ x0: x0 - 20 * z, y0, x1: x0 + w + 60 * z, y1 });   // the set piece: the camera check counts it with the cars (the jackpot shots frame machine + cars)
    slotKnob = kn; }
  let slotKnob = null;
  function symbol(c, sym, x, y, s, a) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.lineWidth = s * .08; c.strokeStyle = INK;
    if (sym === 'lemon') { c.fillStyle = '#FFE23F'; c.beginPath(); c.ellipse(0, 0, s * .62, s * .44, .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFF59A'; c.beginPath(); c.ellipse(-s * .18, -s * .14, s * .2, s * .1, .3, 0, TAU); c.fill(); c.fillStyle = '#4CAF50'; c.beginPath(); c.ellipse(s * .5, -s * .3, s * .2, s * .1, -.6, 0, TAU); c.fill(); c.stroke(); }
    else if (sym === 'chili') { c.fillStyle = '#E8231E'; c.beginPath(); c.moveTo(-s * .55, -s * .25); c.quadraticCurveTo(s * .2, -s * .5, s * .6, s * .5); c.quadraticCurveTo(0, s * .05, -s * .5, s * .1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2E9A3E'; c.beginPath(); c.ellipse(-s * .58, -s * .1, s * .16, s * .2, .4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-s * .05, -s * .2, s * .2, s * .06, .5, 0, TAU); c.fill(); }
    else if (sym === 'cherry') { for (const q of [-1, 1]) { c.fillStyle = '#E8231E'; c.beginPath(); c.arc(q * s * .26, s * .2, s * .26, 0, TAU); c.fill(); c.stroke(); } ln(c, s * .07, '#2E7A3A'); c.beginPath(); c.moveTo(-s * .26, 0); c.quadraticCurveTo(0, -s * .5, s * .1, -s * .55); c.moveTo(s * .26, 0); c.quadraticCurveTo(s * .2, -s * .4, s * .1, -s * .55); c.stroke(); }
    else if (sym === 'bell') { c.fillStyle = '#FFC21A'; c.beginPath(); c.moveTo(-s * .5, s * .3); c.quadraticCurveTo(-s * .4, -s * .55, 0, -s * .55); c.quadraticCurveTo(s * .4, -s * .55, s * .5, s * .3); c.closePath(); c.fill(); c.stroke(); }
    else if (sym === 'star') { c.fillStyle = '#3FC8FF'; star(c, 0, 0, s * .55, s * .24); c.fill(); c.stroke(); }
    else { ART.txt(c, '7', 0, 0, { size: s * 1.2, stroke: s * .16, fill: '#FF3FD2', shadow: false, decor: true }); }   // a reel symbol, not a caption
    c.restore(); }
  function coins(c, cam, t, o) { if (!(o.jackT > 0) || o.jackT > (o.coinsLen || 4.5) + 1.6) return; const M = map(cam, 1), z = M.z * 1.3, X = M.X(o.slotX), y0 = M.Y(KF - 260), u = o.jackT, L = o.coinsLen || 4.5;
    for (let i = 0; i < 150; i++) { const d0 = hash(i * 1.1) * 1.6, cyc = Math.floor((u - d0) / 1.6), uu = (u - d0) - cyc * 1.6; if (u - d0 < 0 || d0 + cyc * 1.6 > L) continue; const vx = (-500 + 1000 * hash(i * 2.3)) * z, vy = (900 + 600 * hash(i * 3.7)) * z, x = X + vx * uu, y = y0 - vy * uu + 1500 * z * uu * uu; if (y > M.Y(KN + 40)) continue;
      const sp = sin(t * 14 + i); c.fillStyle = '#FFD23C'; c.strokeStyle = '#8A5A0A'; c.lineWidth = 2.5 * z; c.beginPath(); c.ellipse(x, y, 16 * z * Math.abs(sp) + 3 * z, 16 * z, 0, 0, TAU); c.fill(); c.stroke(); if (Math.abs(sp) > .6) { c.fillStyle = '#FFF2A0'; c.beginPath(); c.arc(x - 4 * z * sp, y - 4 * z, 4 * z, 0, TAU); c.fill(); } } }
  function front(c, cam, t, o) { nearKerb(c, cam, { kerb: '#B8A8D8', g0: '#55407E', g1: '#2E2050' });
    const M = map(cam, 1), z = M.z, Y = M.Y;
    // the near sidewalk: bulbs along the kerb
    strip(M, 120, (i, x) => { const on = ((i + Math.floor(t * 6)) % 3) === 0, X = M.X(x); c.fillStyle = on ? '#FFF2A0' : '#5A4A6A'; c.beginPath(); c.arc(X, Y(KN + 24), 6 * z, 0, TAU); c.fill(); if (on) glow(c, X, Y(KN + 24), 20 * z, 'rgba(255,240,150,.5)'); });
    coins(c, cam, t, o); }
  function back(c, cam, t, o) { sky(c, cam, t); skyline(c, cam, t); towers(c, cam, t); signs(c, cam, t); roadL(c, cam, t, o); }
  return { back, front, symbol, knob: () => slotKnob };
})();
