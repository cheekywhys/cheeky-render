// d2/props_code.js — PROPS DRAWN IN CODE, the shared place of the engine (owner 21.12: no Gemini props; «предметы кодом в общем месте движка»).
// Every prop: thick dark outline (INK), volume (a shade + a highlight), its own texture, everything that can move moves (pass t).
// Screen-space functions (the scene gives the centre and the size in px). First used by danube_1 (21.12):
//   PROPS.duck(c, x, y, R, o)        a cartoon yellow duckling sitting on the water. R = body half-width (px). o: t, dir (+1 faces right / −1 left),
//                                    tilt (rad), sq (squash 0…), hop (px up), look ([−1…1, −1…1] pupils), blink, spin (0…1 = one turn, the body
//                                    shows its back half-way), flap (0…1 wings up), shadow (on water, default 1), wet (0…1 drops fly off)
//   PROPS.wake(c, x, y, R, ang, k, t) the V-shaped ripple behind a swimmer heading along ang (rad, screen), strength k 0…1
//   PROPS.rope(c, a, b, w, o)        a twisted hemp rope from a to b (sag px, t, taut 0…1 shakes, col)
//   PROPS.paprika(c, x, y, s, ang)   a red paprika pod (s = length px) with the green stalk, gloss
//   PROPS.splash(c, x, y, R, u, seed) a water crown + drops + rings, u = 0…1 of the splash's life
//   PROPS.stars(c, x, y, R, t, k)    the cartoon «seeing stars» ring after a knock on the head
//   PROPS.bump(c, x, y, R, k)        a pink bump with a shine (ball-local or screen)
window.PROPS = (() => {
  const INK = '#1C2140', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const hash = n => { const x = sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const lin = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const rad = (c, x, y, r0, x1, y1, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };

  // ---------------------------------------------------------------- the duckling (3/4 view from above, sitting on the water)
  function duck(c, x, y, R, o = {}) {
    if (R < 1) return;
    const t = o.t || 0, dir = o.dir || 1, sq = o.sq || 0, hop = o.hop || 0, spin = o.spin || 0;
    const turn = cos(spin * TAU), side = turn >= 0 ? dir : -dir, sx = Math.max(.25, Math.abs(turn));   // the spin: the body narrows to its edge and flips
    const lw = Math.max(1.5, R * .085);
    // the water ring + the shadow under the body (stays on the water when it hops)
    if (o.shadow !== 0) { c.save(); c.translate(x, y + R * .55); c.scale(1, .32);
      c.fillStyle = `rgba(10,30,70,${.32 * cl(1 - hop / (R * 3))})`; c.beginPath(); c.arc(0, 0, R * 1.25, 0, TAU); c.fill();
      c.strokeStyle = `rgba(255,255,255,${.55 * cl(1 - hop / (R * 2))})`; c.lineWidth = Math.max(1, R * .08) * 3; const ph = (t * 1.3) % 1;
      c.globalAlpha = 1 - ph; c.beginPath(); c.arc(0, 0, R * (1.1 + .5 * ph), 0, TAU); c.stroke(); c.restore(); }
    c.save(); c.translate(x, y - hop + R * .08 * sin(t * 4.2)); c.rotate((o.tilt || 0) + .06 * sin(t * 2.6)); c.scale(sx * (1 + sq * .5) * side, 1 - sq * .35);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // tail (up-flick at the back) — wags
    const wag = .25 * sin(t * 9);
    c.save(); c.translate(-R * .82, -R * .12); c.rotate(-.5 + wag);
    c.beginPath(); c.moveTo(0, R * .18); c.quadraticCurveTo(-R * .32, -R * .05, -R * .2, -R * .42); c.quadraticCurveTo(R * .05, -R * .15, R * .22, R * .05); c.closePath();
    c.fillStyle = '#F5B800'; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.restore();
    // body: a fat teardrop lying on the water
    const body = new Path2D(); body.moveTo(-R * .95, R * .1); body.bezierCurveTo(-R * 1.0, -R * .55, R * .15, -R * .72, R * .62, -R * .3); body.bezierCurveTo(R * 1.05, R * .05, R * .9, R * .62, R * .2, R * .64);
    body.bezierCurveTo(-R * .4, R * .66, -R * .9, R * .5, -R * .95, R * .1); body.closePath();
    c.fillStyle = rad(c, -R * .25, -R * .4, R * .05, 0, 0, R * 1.2, '#FFF27A', '#FFD21F', '#F0A800'); c.fill(body);
    c.save(); c.clip(body); c.fillStyle = 'rgba(160,80,0,.28)'; c.beginPath(); c.ellipse(R * .1, R * .72, R * 1.1, R * .38, 0, 0, TAU); c.fill();   // the waterline shade
    c.fillStyle = 'rgba(120,190,255,.35)'; c.fillRect(-R * 1.2, R * .5, R * 2.4, R * .3); c.restore();                                          // wet bottom
    c.lineWidth = lw; c.strokeStyle = INK; c.stroke(body);
    // wing: a teardrop on the side, the feather lines; flap lifts it
    const fl = o.flap || 0;
    c.save(); c.translate(-R * .1, R * .08); c.rotate(-.25 - 1.0 * fl + .05 * sin(t * 7));
    const wg = new Path2D(); wg.moveTo(R * .32, -R * .12); wg.bezierCurveTo(R * .1, -R * .42, -R * .52, -R * .3, -R * .62, R * .06); wg.bezierCurveTo(-R * .3, R * .22, R * .2, R * .2, R * .32, -R * .12); wg.closePath();
    c.fillStyle = lin(c, 0, -R * .4, 0, R * .2, '#FFE24A', '#F3B300'); c.fill(wg); c.lineWidth = lw * .85; c.strokeStyle = INK; c.stroke(wg);
    c.strokeStyle = 'rgba(150,80,0,.6)'; c.lineWidth = lw * .45; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-R * (.1 + i * .15), -R * (.02 - i * .02)); c.quadraticCurveTo(-R * (.25 + i * .15), R * .08, -R * (.38 + i * .1), R * .1); c.stroke(); }
    c.restore();
    // head: a ball at the front-top
    const hx = R * .5, hy = -R * .72, HR = R * .52;
    c.fillStyle = rad(c, hx - HR * .35, hy - HR * .4, HR * .05, hx, hy, HR * 1.1, '#FFF59A', '#FFD52A', '#F2AE00'); c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.fill();
    c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    // a tuft on top
    c.beginPath(); c.moveTo(hx - HR * .15, hy - HR * .9); c.quadraticCurveTo(hx - HR * .05, hy - HR * 1.45 + .1 * HR * sin(t * 6), hx + HR * .2, hy - HR * 1.3); c.quadraticCurveTo(hx + HR * .1, hy - HR * 1.1, hx + HR * .2, hy - HR * .95);
    c.fillStyle = '#FFD52A'; c.fill(); c.lineWidth = lw * .8; c.stroke();
    // beak: orange, flat, two halves, opens a little when it quacks
    const qk = o.quack || 0;
    c.save(); c.translate(hx + HR * .74, hy + HR * .2); c.scale(1.2, 1.2);
    c.beginPath(); c.moveTo(-HR * .1, -HR * .2); c.quadraticCurveTo(HR * .55, -HR * .34 - qk * HR * .1, HR * .72, -HR * .02); c.quadraticCurveTo(HR * .4, HR * .02, -HR * .1, HR * .02); c.closePath();
    c.fillStyle = lin(c, 0, -HR * .3, 0, 0, '#FFB347', '#FF7A00'); c.fill(); c.lineWidth = lw * .55; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-HR * .1, HR * .04); c.quadraticCurveTo(HR * .4, HR * (.06 + .25 * qk), HR * .62, HR * (.1 + .2 * qk)); c.quadraticCurveTo(HR * .25, HR * (.26 + .2 * qk), -HR * .1, HR * .2); c.closePath();
    c.fillStyle = '#E85F00'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(HR * .25, -HR * .2, HR * .16, HR * .05, -.15, 0, TAU); c.fill();
    c.restore();
    // eye: black glossy with two highlights; blinks
    const ex = hx + HR * .32, ey = hy - HR * .12, lk = o.look || [0, 0];
    if (o.blink) { c.strokeStyle = INK; c.lineWidth = lw * .8; c.beginPath(); c.arc(ex, ey, HR * .2, .15 * PI, .85 * PI); c.stroke(); }
    else { c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex, ey, HR * .26, HR * .3, 0, 0, TAU); c.fill(); c.lineWidth = lw * .6; c.strokeStyle = INK; c.stroke();
      const px = ex + HR * .08 * (lk[0] * side), py = ey + HR * .08 * lk[1];
      c.fillStyle = '#111018'; c.beginPath(); c.ellipse(px, py, HR * .16, HR * .2, 0, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px - HR * .05, py - HR * .08, HR * .065, 0, TAU); c.fill(); c.beginPath(); c.arc(px + HR * .06, py + HR * .06, HR * .03, 0, TAU); c.fill(); }
    // cheek blush + head highlight + body highlight
    c.fillStyle = 'rgba(255,120,80,.35)'; c.beginPath(); c.ellipse(hx + HR * .05, hy + HR * .35, HR * .2, HR * .12, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(hx - HR * .38, hy - HR * .45, HR * .2, HR * .09, -.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-R * .45, -R * .32, R * .25, R * .08, -.35, 0, TAU); c.fill();
    c.restore();
    // drops flying off (after a plop)
    if (o.wet > 0) { c.save(); for (let i = 0; i < 7; i++) { const a = -PI * (.1 + .8 * hash(i * 3.7)), v = R * (.9 + .8 * hash(i)), u = 1 - o.wet;
      const px = x + cos(a) * v * (.3 + u), py = y - hop - R * .3 + sin(a) * v * (.3 + u) + R * 2.2 * u * u;
      c.globalAlpha = o.wet; c.fillStyle = '#BFE9FF'; c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .04); c.beginPath(); c.arc(px, py, R * (.07 + .05 * hash(i * 9)), 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  }

  // ---------------------------------------------------------------- the wake: V ripples behind a swimmer
  function wake(c, x, y, R, ang, k, t) {
    if (k <= .02 || R < 1) return;
    c.save(); c.translate(x, y + R * .4); c.rotate(ang); c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const ph = ((t * 2.2 + i / 5) % 1), d = R * (.6 + 3.2 * ph), sp = .42 + .1 * ph;
      c.strokeStyle = `rgba(255,255,255,${.75 * k * (1 - ph)})`; c.lineWidth = Math.max(1.5, R * .12 * (1 - ph * .6));
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-d, s * d * sp); c.quadraticCurveTo(-d * .92, s * d * sp * .45, -d * .8 + R * .2, s * R * .25); c.stroke(); } }
    c.fillStyle = `rgba(255,255,255,${.35 * k})`; for (let i = 0; i < 6; i++) { const u = (t * 3 + i / 6) % 1; c.beginPath(); c.arc(-R * (.7 + 2.4 * u), (hash(i) - .5) * R * .6 * u, R * .07 * (1 - u), 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------------------------------------------------------------- a hemp rope (two twisted strands)
  function rope(c, a, b, w, o = {}) {
    const t = o.t || 0, taut = o.taut || 0, sag = (o.sag ?? 20) * (1 - .8 * taut), n = 24, col = o.col || '#C99A55';
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const P = []; for (let i = 0; i <= n; i++) { const u = i / n, sh = taut * 2.2 * sin(t * 70 + i * .9) * sin(PI * u);
      P.push([a[0] + dx * u + nx * sh, a[1] + dy * u + ny * sh + sag * 4 * u * (1 - u)]); }
    const path = new Path2D(); P.forEach((q, i) => (i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])));
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(w * .25, w * .45); c.strokeStyle = 'rgba(5,10,40,.3)'; c.lineWidth = w + 3; c.stroke(path); c.restore();
    c.strokeStyle = INK; c.lineWidth = w + Math.max(3, w * .35); c.stroke(path);
    c.strokeStyle = col; c.lineWidth = w; c.stroke(path);
    // the twist: short dark diagonal ticks along the rope + a light streak
    c.strokeStyle = 'rgba(90,55,15,.75)'; c.lineWidth = Math.max(1, w * .18);
    let acc = 0; const step = Math.max(4, w * .7);
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0); if (d < .01) continue; const ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      for (let s = (step - acc % step) % step; s < d; s += step) { const px = x0 + ux * s, py = y0 + uy * s; c.beginPath(); c.moveTo(px - uy * w * .45 - ux * w * .2, py + ux * w * .45 - uy * w * .2); c.lineTo(px + uy * w * .45 + ux * w * .2, py - ux * w * .45 + uy * w * .2); c.stroke(); }
      acc += d; }
    c.save(); c.translate(-w * .12, -w * .18); c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = Math.max(1, w * .18); c.stroke(path); c.restore();
    c.restore();
    return P;
  }

  // ---------------------------------------------------------------- a paprika pod
  function paprika(c, x, y, s, ang = 0) {
    if (s < 2) return; c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
    const p = new Path2D(); p.moveTo(-s * .5, -s * .14); p.bezierCurveTo(-s * .1, -s * .26, s * .3, -s * .16, s * .5, s * .02); p.bezierCurveTo(s * .3, s * .12, -s * .1, s * .24, -s * .5, s * .14); p.closePath();
    c.fillStyle = lin(c, 0, -s * .2, 0, s * .2, '#FF5A4A', '#D4140C', '#8E0A06'); c.fill(p); c.lineWidth = Math.max(1, s * .07); c.strokeStyle = INK; c.stroke(p);
    c.strokeStyle = 'rgba(110,0,0,.5)'; c.lineWidth = Math.max(1, s * .04); c.beginPath(); c.moveTo(-s * .4, s * .02); c.quadraticCurveTo(0, s * .08, s * .4, s * .02); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * .12, -s * .1, s * .2, s * .04, -.1, 0, TAU); c.fill();
    c.fillStyle = '#3C9A2E'; c.beginPath(); c.ellipse(-s * .52, 0, s * .1, s * .14, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(1, s * .06); c.stroke();
    c.strokeStyle = '#2E7A22'; c.lineWidth = Math.max(1.5, s * .08); c.beginPath(); c.moveTo(-s * .58, 0); c.quadraticCurveTo(-s * .75, -s * .05, -s * .78, -s * .18); c.stroke();
    c.restore();
  }

  // ---------------------------------------------------------------- a splash: crown, drops, rings
  function splash(c, x, y, R, u, seed = 1) {
    if (u <= 0 || u >= 1 || R < 1) return; c.save(); c.lineJoin = 'round';
    for (let k = 0; k < 3; k++) { const v = cl(u * 1.4 - k * .18); if (v <= 0 || v >= 1) continue;
      c.save(); c.translate(x, y); c.scale(1, .36); c.strokeStyle = `rgba(255,255,255,${.85 * (1 - v)})`; c.lineWidth = R * .14 * (1 - v) + 2; c.beginPath(); c.arc(0, 0, R * (.4 + 1.8 * v), 0, TAU); c.stroke(); c.restore(); }
    const h = R * 1.3 * Math.sin(PI * cl(u * 1.6)), cw = R * (.55 + .4 * u);
    if (h > 1) { c.beginPath(); c.moveTo(x - cw, y); for (let i = 0; i <= 8; i++) { const a = i / 8, px = x - cw + 2 * cw * a, tip = (i % 2 ? .55 : 1) * h; c.lineTo(px + (a - .5) * R * .4, y - tip); } c.lineTo(x + cw, y); c.closePath();
      c.fillStyle = lin(c, 0, y - h, 0, y, 'rgba(255,255,255,.95)', 'rgba(160,220,255,.9)'); c.fill(); c.lineWidth = Math.max(1.5, R * .06); c.strokeStyle = INK; c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = -PI * (.08 + .84 * hash(i + seed)), v = R * (1.2 + 1.6 * hash(i * 3 + seed)), px = x + cos(a) * v * u, py = y + sin(a) * v * u * 1.4 + R * 3.2 * u * u;
      c.globalAlpha = 1 - u; c.fillStyle = '#D9F3FF'; c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .04); c.beginPath(); c.arc(px, py, R * (.08 + .07 * hash(i * 7 + seed)), 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }

  // ---------------------------------------------------------------- seeing stars / a bump
  function stars(c, x, y, R, t, k = 1) {
    if (k <= .02) return; c.save(); c.globalAlpha *= k; c.lineJoin = 'round';
    for (let i = 0; i < 4; i++) { const a = t * 5 + i / 4 * TAU, px = x + cos(a) * R, py = y + sin(a) * R * .32, s = R * .2 * (.8 + .3 * sin(a));
      c.beginPath(); for (let j = 0; j < 10; j++) { const b = -PI / 2 + j * PI / 5, q = j % 2 ? s * .45 : s; c.lineTo(px + cos(b) * q, py + sin(b) * q); } c.closePath();
      c.fillStyle = '#FFE14A'; c.fill(); c.lineWidth = Math.max(1, R * .03); c.strokeStyle = INK; c.stroke(); }
    c.restore();
  }
  function bump(c, x, y, R, k = 1) {
    if (k <= .02) return; c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = rad(c, -R * .3, -R * .3, R * .05, 0, 0, R, '#FFC7C7', '#FF8A8A', '#E0505A'); c.beginPath(); c.arc(0, 0, R, PI, TAU); c.quadraticCurveTo(R, R * .25, 0, R * .25); c.quadraticCurveTo(-R, R * .25, -R, 0); c.fill();
    c.lineWidth = Math.max(1, R * .12); c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-R * .3, -R * .45, R * .25, R * .1, -.4, 0, TAU); c.fill();
    c.restore();
  }
  return { duck, wake, rope, paprika, splash, stars, bump };
})();
