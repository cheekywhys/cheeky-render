// tools/arena/race_stages_fx.js — long_race_1: the drawn effects / props of the stage events (screen space; s = the car's scale on screen).
// RSFX.monkey · sail · paddle · chains · notes/rings · steam · flame (nitro) · puffs (sputter) · gauge (fuel inset) · likePlate · photo · result · medal
window.RSFX = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI, eio = RMODEL.eio, seg = RMODEL.seg;
  // the monkey: hangs by its tail from a branch (x, y = the branch point), reaches down (reach 0..1) toward (tx, ty); holds a cup (hold), sniffs, grimaces
  function monkey(c, x, y, s, t, o) {
    const sw = .12 * sin(t * 2.2), reach = o.reach || 0, R = 46 * s;
    // the branch (over the road, from the near tree, out of frame top)
    ln(c, 26 * s, '#6E4A2C'); c.beginPath(); c.moveTo(x - 700 * s, y - 120 * s); c.quadraticCurveTo(x - 200 * s, y - 10 * s, x + 260 * s, y + 10 * s); c.stroke(); ln(c, 4 * s); c.stroke();
    for (let k = 0; k < 7; k++) RAMA.leaf(c, x - 500 * s + k * 110 * s, y - 70 * s + k * 10 * s, 50 * s, -1 + k * .4 + .1 * sin(t + k), k % 2 ? '#3FA34A' : '#2E8A3A');
    // body hanging: the tail curls round the branch, the body below, swinging; reaching lowers it
    const bx = x + 140 * s * sin(sw) + (o.dx || 0) * s, by = y + (150 + 130 * reach) * s;
    ln(c, 12 * s, '#7A4A26'); c.beginPath(); c.moveTo(x, y + 4 * s); c.arc(x, y - 6 * s, 16 * s, PI * .5, PI * 2.3); c.moveTo(x, y + 4 * s); c.quadraticCurveTo(x + 40 * s, y + 70 * s, bx, by - R * 1.4); c.stroke();
    c.save(); c.translate(bx, by); c.rotate(sw * .6);
    c.fillStyle = '#8A5430'; c.beginPath(); c.ellipse(0, -R * .3, R * .8, R * 1.05, 0, 0, TAU); c.fill(); ln(c, 3.5 * s); c.stroke();
    c.fillStyle = '#E8B98A'; c.beginPath(); c.ellipse(0, -R * .1, R * .45, R * .6, 0, 0, TAU); c.fill();
    // legs
    ln(c, 11 * s, '#8A5430'); c.beginPath(); c.moveTo(-R * .4, R * .5); c.lineTo(-R * .6, R * 1.1); c.moveTo(R * .4, R * .5); c.lineTo(R * .5, R * 1.1); c.stroke();
    // the arm that reaches / holds the cup
    const ax = (o.armX ?? -R * 1.2), ay = (o.armY ?? R * .6); ln(c, 12 * s, '#8A5430'); c.beginPath(); c.moveTo(-R * .6, -R * .4); c.quadraticCurveTo(ax * .5, ay * .2, ax, ay); c.stroke();
    if (o.cup) { RSFX_cup(c, ax, ay - 6 * s, 16 * s, o.cupTilt || 0); }
    c.fillStyle = '#E8B98A'; c.beginPath(); c.arc(ax, ay, 10 * s, 0, TAU); c.fill(); ln(c, 3 * s); c.stroke();
    // the head: ears, face, eyes (wide / squint), mouth (grin / yuck)
    const hy = -R * 1.45; c.fillStyle = '#8A5430'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * R * .62, hy, R * .26, 0, TAU); c.fill(); ln(c, 3 * s); c.stroke(); c.fillStyle = '#E8B98A'; c.beginPath(); c.arc(q * R * .62, hy, R * .14, 0, TAU); c.fill(); c.fillStyle = '#8A5430'; }
    c.beginPath(); c.arc(0, hy, R * .62, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E8B98A'; c.beginPath(); c.ellipse(0, hy + R * .12, R * .45, R * .42, 0, 0, TAU); c.fill();
    const yuck = o.yuck || 0, sniff = o.sniff || 0;
    for (const q of [-1, 1]) { if (yuck > .5) { ln(c, 3.5 * s); c.beginPath(); c.moveTo(q * R * .28 - 7 * s, hy - 4 * s); c.lineTo(q * R * .28 + 7 * s, hy + 2 * s); c.moveTo(q * R * .28 + 7 * s, hy - 4 * s); c.lineTo(q * R * .28 - 7 * s, hy + 2 * s); c.stroke(); }
      else { c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(q * R * .22, hy - 2 * s, 9 * s, 11 * s, 0, 0, TAU); c.fill(); ln(c, 2 * s); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(q * R * .22 + (o.lx || 0) * 4 * s, hy + (o.ly || 0) * 4 * s, 4 * s, 0, TAU); c.fill(); } }
    c.fillStyle = INK; c.beginPath(); c.arc(-4 * s, hy + R * .18, 2.5 * s, 0, TAU); c.arc(4 * s, hy + R * .18, 2.5 * s, 0, TAU); c.fill();
    if (yuck > .5) { c.fillStyle = '#4A0E1C'; c.beginPath(); c.moveTo(-14 * s, hy + R * .38); c.quadraticCurveTo(0, hy + R * .26, 14 * s, hy + R * .38); c.quadraticCurveTo(0, hy + R * .3, -14 * s, hy + R * .38); c.fill(); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(6 * s, hy + R * .42, 7 * s, 9 * s, 0, 0, TAU); c.fill(); ln(c, 2 * s); c.stroke(); }
    else { ln(c, 3 * s); c.beginPath(); c.arc(0, hy + R * .26, 12 * s, .2, PI - .2); c.stroke(); }
    if (sniff > 0) for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.7 * (1 - ph) * sniff})`; c.lineWidth = 3 * s; c.beginPath(); c.arc(-R * .9 - 20 * s * ph, hy + R * .1, 8 * s + 10 * s * ph, -1, 1); c.stroke(); }
    c.restore(); }
  function RSFX_cup(c, x, y, s, tilt) { c.save(); c.translate(x, y); c.rotate(tilt); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = s * .14; c.beginPath(); c.moveTo(-s, -s * 1.1); c.lineTo(s, -s * 1.1); c.quadraticCurveTo(s * .95, 0, 0, 0); c.quadraticCurveTo(-s * .95, 0, -s, -s * 1.1); c.fill(); c.stroke(); c.beginPath(); c.arc(s * 1.05, -s * .6, s * .3, -1.5, 1.4); c.stroke(); c.fillStyle = '#3A1C0A'; c.beginPath(); c.ellipse(0, -s * 1.08, s * .85, s * .16, 0, 0, TAU); c.fill(); c.restore(); }
  // Brazil's sail: a mast from the float with the feathers re-set as a big fan-shaped sail, billowing
  function sail(c, X, Y, s, t, k) { if (k <= 0) return; c.save(); c.translate(X, Y); c.scale(s, s); const h = 330 * k, b = .08 * sin(t * 2.5);
    ln(c, 10, '#6E4A2C'); c.beginPath(); c.moveTo(-40, -150); c.lineTo(-40, -150 - h); c.stroke(); ln(c, 3); c.stroke();
    const cols = ['#1C9A48', '#FFD23C', '#2E5FD0', '#FF4FA0', '#FFFFFF', '#1C9A48', '#FFD23C'];
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * .28 + b, L = h * (.75 + .1 * sin(i)); c.fillStyle = cols[i]; c.beginPath(); c.moveTo(-40, -150 - h * .1); c.quadraticCurveTo(-40 + cos(a) * L * .6 + 40, -150 - h * .1 + sin(a) * L * .6, -40 + cos(a) * L + 30, -150 - h * .1 + sin(a) * L * .9);
      c.quadraticCurveTo(-40 + cos(a + .14) * L * .5 + 40, -150 - h * .1 + sin(a + .14) * L * .5, -40, -150 - h * .1); c.fill(); ln(c, 3); c.stroke(); }
    c.restore(); }
  // a paddle in a glove (Nigeria in the river): stroke phase from t
  function paddle(c, X, Y, s, t) { const a = .9 + .5 * sin(t * 6); c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = '#B07A42'; c.strokeStyle = INK; c.lineWidth = 3 * s; c.fillRect(-6 * s, -20 * s, 12 * s, 170 * s); c.strokeRect(-6 * s, -20 * s, 12 * s, 170 * s);
    c.beginPath(); c.ellipse(0, 170 * s, 22 * s, 46 * s, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    if (sin(t * 6) > .6) { c.fillStyle = 'rgba(240,250,230,.8)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(X + (40 + k * 14) * s, Y + (140 - k * 12) * s, (6 - k) * s, 0, TAU); c.fill(); } } }
  // snow chains on a wheel (zigzag over the tyre)
  function chains(c, cx, cy, R, roll) { c.save(); c.translate(cx, cy); c.rotate(roll); c.strokeStyle = '#C8CED8'; c.lineWidth = R * .09; c.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = R * (k % 2 ? 1.02 : .86); k ? c.lineTo(cos(a) * rr, sin(a) * rr) : c.moveTo(cos(a) * rr, sin(a) * rr); } c.stroke(); c.strokeStyle = INK; c.lineWidth = R * .03; c.stroke(); c.restore(); }
  // music: notes flying out + bass rings (shock waves)
  function notes(c, X, Y, s, t, k) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const ph = (t * .9 + i / 6) % 1, x = X + (40 + 180 * ph) * s * (i % 2 ? 1 : -.6), y = Y - (40 + 260 * ph) * s + 20 * s * sin(t * 5 + i); c.save(); c.globalAlpha = k * (1 - ph); c.fillStyle = ['#FFD23C', '#FF4FA0', '#3BC8FF'][i % 3]; c.strokeStyle = INK; c.lineWidth = 3 * s;
      c.beginPath(); c.ellipse(x, y, 13 * s, 10 * s, -.4, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 11 * s, y - 2 * s); c.lineTo(x + 11 * s, y - 46 * s); c.lineTo(x + 30 * s, y - 36 * s); c.stroke(); c.restore(); } }
  function rings(c, X, Y, s, t, k) { if (k <= 0) return; for (let i = 0; i < 4; i++) { const ph = (t * 1.6 + i / 4) % 1; c.strokeStyle = `rgba(255,255,255,${.55 * k * (1 - ph)})`; c.lineWidth = (8 - 5 * ph) * s; c.beginPath(); c.arc(X, Y, (60 + 520 * ph) * s, 0, TAU); c.stroke(); } }
  // steam puffs off a head (the hot taco)
  function steam(c, X, Y, s, t, k) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const ph = (t * 1.8 + i / 6) % 1; c.fillStyle = `rgba(255,255,255,${.75 * k * (1 - ph)})`; c.beginPath(); c.arc(X + (i % 2 ? 1 : -1) * (30 + 20 * ph) * s, Y - (10 + 120 * ph) * s, (10 + 18 * ph) * s, 0, TAU); c.fill(); } }
  // the nitro flame from an exhaust (to the left)
  function flame(c, X, Y, s, t, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const L = (120 + 60 * i) * s * k * (1 + .15 * sin(t * 40 + i)), H = (30 - 4 * i) * s * k; c.fillStyle = i < 2 ? `rgba(120,180,255,${.7 - i * .1})` : `rgba(255,${180 - i * 22},40,${.75 - i * .1})`; c.beginPath(); c.ellipse(X - L * .55, Y, L * .6, H, 0, 0, TAU); c.fill(); } c.restore(); }
  // sputter: dark smoke puffs + little «bang» stars
  function puffs(c, X, Y, s, t, k) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; c.fillStyle = `rgba(70,70,80,${.55 * k * (1 - ph)})`; c.beginPath(); c.arc(X - (20 + 140 * ph) * s, Y - (10 + 60 * ph) * s, (12 + 30 * ph) * s, 0, TAU); c.fill(); }
    if ((t * 3) % 1 < .25) { c.fillStyle = '#FFD23C'; RWC.star(c, X - 10 * s, Y, 26 * s * k, 10 * s * k, 6); c.fill(); ln(c, 3 * s); c.stroke(); } }
  // the fuel gauge inset (a round dial in a frame, the needle on E, the red lamp blinking) with a pointer line to (px, py)
  function gauge(c, x, y, R, t, a, needle, px, py) { if (a <= 0) return; c.save(); c.globalAlpha = a;
    if (px != null) { ln(c, 6, 'rgba(255,255,255,.9)'); c.beginPath(); c.moveTo(x - R * .7, y + R * .7); c.lineTo(px, py); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px, py, 9, 0, TAU); c.fill(); }
    c.fillStyle = '#16141C'; c.beginPath(); c.arc(x, y, R * 1.12, 0, TAU); c.fill(); ln(c, 8, '#FFFFFF'); c.stroke();
    c.fillStyle = grad(c, 0, y - R, 0, y + R, [[0, '#FFFBEA'], [1, '#E8DCC0']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); ln(c, 4); c.stroke();
    // the scale E … F (lower arc), the red zone at E
    c.lineWidth = R * .1; c.strokeStyle = '#E8231E'; c.beginPath(); c.arc(x, y + R * .2, R * .72, PI * 1.1, PI * 1.28); c.stroke(); c.strokeStyle = INK; c.beginPath(); c.arc(x, y + R * .2, R * .72, PI * 1.28, PI * 1.9); c.stroke();
    ART.txt(c, 'E', x - R * .62, y + R * .02, { size: R * .3, stroke: 0, shadow: false, fill: '#E8231E' }); ART.txt(c, 'F', x + R * .62, y + R * .02, { size: R * .3, stroke: 0, shadow: false, fill: '#16141C' });
    const na = PI * (1.12 + .78 * needle) + .02 * sin(t * 30); ln(c, R * .07, '#E8231E'); c.beginPath(); c.moveTo(x, y + R * .2); c.lineTo(x + cos(na) * R * .7, y + R * .2 + sin(na) * R * .7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + R * .2, R * .09, 0, TAU); c.fill();
    // the pump icon + the red lamp
    const on = (t * 3) % 1 < .5; c.fillStyle = on ? '#FF2B2B' : '#5A2A2E'; if (on) glow(c, x, y + R * .62, R * .5, 'rgba(255,40,40,.6)'); c.beginPath(); c.roundRect(x - R * .16, y + R * .45, R * .32, R * .34, R * .05); c.fill(); ln(c, 3); c.stroke();
    c.restore(); }
  // «HIT LIKE»: a big thumb-up badge (no logos)
  function likePlate(c, t, a, u) { if (a <= 0) return; const k = eio(cl(u / .35)), b = 1 + .06 * sin(u * 8); c.save(); c.globalAlpha = a; c.translate(1500, 300); c.scale(k * b, k * b);
    c.fillStyle = 'rgba(14,18,32,.85)'; c.beginPath(); c.roundRect(-250, -110, 500, 220, 30); c.fill(); ln(c, 6, '#FFD23C'); c.stroke();
    c.save(); c.translate(-140, 4); c.rotate(-.15 + .15 * sin(u * 6)); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-34, -10, 68, 74, 12); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-14, -72, 34, 70, 16); c.fill(); c.stroke(); c.fillStyle = '#3B82F6'; c.fillRect(-46, 0, 16, 64); c.strokeRect(-46, 0, 16, 64); c.restore();
    ART.txt(c, 'HIT LIKE!', 60, 0, { size: 64, stroke: 12, fill: '#FFFFFF' }); c.restore(); }
  // the photo finish: a white flash, a camera frame (corners), the label; desaturation is done by the scene (filter)
  function photo(c, t, u, freeze) { const fl = Math.max(0, 1 - u / .25); if (fl > 0) { c.fillStyle = `rgba(255,255,255,${fl})`; c.fillRect(0, 0, 1920, 1080); }
    if (!freeze) return; ln(c, 10, '#FFFFFF'); for (const [x, y, dx, dy] of [[120, 120, 1, 1], [1800, 120, -1, 1], [120, 960, 1, -1], [1800, 960, -1, -1]]) { c.beginPath(); c.moveTo(x, y + dy * 90); c.lineTo(x, y); c.lineTo(x + dx * 90, y); c.stroke(); }
    ART.txt(c, 'PHOTO FINISH', 960, 190, { size: 84, stroke: 16, fill: '#FFFFFF' }); c.fillStyle = '#FF2B2B'; c.beginPath(); c.arc(1740, 190, 18, 0, TAU); c.fill(); }
  // the result plate: 1 2 3 with flags
  function result(c, t, a, u, rows) { if (a <= 0) return; c.save(); c.globalAlpha = a; const k = eio(cl(u / .4)); c.translate(1180, 300); c.scale(.6 + .4 * k, .6 + .4 * k);
    c.fillStyle = 'rgba(14,18,32,.85)'; c.beginPath(); c.roundRect(-330, -170, 660, 340, 28); c.fill(); ln(c, 6, '#FFD23C'); c.stroke();
    rows.forEach(([n, id, name, col], i) => { const y = -100 + i * 100, sh = seg(u, .3 + i * .25, .6 + i * .25); c.save(); c.globalAlpha *= sh; c.translate((1 - eio(sh)) * 80, 0);
      ART.txt(c, n, -260, y, { size: 70, stroke: 12, fill: col }); c.save(); c.beginPath(); c.roundRect(-200, y - 32, 96, 64, 10); c.clip(); FUA.FLAG[id](c, -200, y - 32, 96, 64, {}); c.restore(); ln(c, 4); c.beginPath(); c.roundRect(-200, y - 32, 96, 64, 10); c.stroke();
      ART.txt(c, name, -80, y, { size: 58, stroke: 12, fill: '#FFFFFF', align: 'left' }); c.restore(); });
    c.restore(); }
  // a medal under a face: the V ribbon from the ball's bottom to the medal
  function medal(c, x, y, r, col, n) {   // (x, y, r) = the ball: the ribbon from both sides of the lower ball to the medal at its bottom, UNDER the face
    const my = y + r * .9; ln(c, r * .1, '#1E5FD0'); c.beginPath(); c.moveTo(x - r * .62, y + r * .5); c.quadraticCurveTo(x - r * .3, y + r * .85, x, my); c.quadraticCurveTo(x + r * .3, y + r * .85, x + r * .62, y + r * .5); c.stroke(); ln(c, r * .035, '#E8231E'); c.stroke();
    c.fillStyle = rgrad(c, x - r * .08, my + r * .05, r * .02, r * .3, [[0, '#FFFFFF'], [.4, col], [1, col]]); c.beginPath(); c.arc(x, my + r * .14, r * .24, 0, TAU); c.fill(); ln(c, r * .04); c.stroke(); ART.txt(c, n, x, my + r * .15, { size: r * .26, stroke: r * .05, shadow: false, fill: '#FFFFFF' }); }
  return { monkey, sail, paddle, chains, notes, rings, steam, flame, puffs, gauge, likePlate, photo, result, medal, cup: RSFX_cup };
})();
