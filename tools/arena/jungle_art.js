// tools/arena/jungle_art.js — long_jungle_1 «LAST BALL STANDING»: the new art of the full video (16.12), drawn in code, world-local.
// s = the hero ball's radius (55 in the scene). Every figure is drawn with its foot point at (x, y) = the ground.
//   JART.guardian(c, x, y, s, { pose:'idle'|'step'|'punch'|'rise'|'crumble', u, t, dir })   the Stone Guardian (≈3× a ball)
//   JART.jaguar / JART.croc / JART.ladderHang — in jungle_beasts.js (load after this file)
//   JART.heli(c, x, y, s, { alt, t, ladder, swing, light })   seen from above at the map's angle; rotor disc, spotlight, shadow, rope ladder
//   JART.badge(c, key, x, y, k, t, label)  the big find-icon (disc, rays, glow);  JART.ICON[key](c, t, o) the glyph alone (±100)
//   JART.chain(c, pts, t)  JART.tornado(c, x, y, s, t)  JART.swarm(c, x, y, s, t, n)  JART.iceBlock(c, x, y, s, t)  JART.snare(c, x, y, s, t)  JART.quicksand(c, x, y, s, t, depth)
window.JART = (() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, INK = '#1A1428';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, eoc = u => 1 - Math.pow(1 - cl(u), 3);
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, st, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const hs = (i, k = 0) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ol = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const glow = (c, x, y, r, col, a) => { if (window.BART && BART.glow) BART.glow(c, x, y, r, col, a); else { c.save(); c.globalAlpha = a; c.fillStyle = rad(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); } };
  const blob = (c, x, y, rx, ry, n, seed, j = .12) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + (hs(seed, i % n) - .5) * 2 * j, px = x + cos(a) * rx * k, py = y + sin(a) * ry * k; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  const shadow = (c, x, y, rx, a = .35) => { c.save(); c.translate(x, y); c.scale(1, .36); c.fillStyle = rad(c, 0, 0, 0, rx, [[0, `rgba(20,14,8,${a})`], [1, 'rgba(20,14,8,0)']]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };

  // ================= THE STONE GUARDIAN =================
  // a walking temple boulder: body ≈ 2.9 s, stone legs, rock fists, moss on the crown, cracks, two glowing crystal eyes, a carved spiral on the chest
  const STONE = [[0, '#B8B0A0'], [.5, '#8A8272'], [1, '#4E483E']];
  const GR = 2.45;   // body radius in ball radii: with the legs ≈ 3× a ball tall
  function gBody(c, s, t, eyesOn, punch, rage) { const R = GR * s; c.save(); c.translate(0, -.42 * R);
    // back arm (far side) first
    fist(c, s, -1, t, punch < 0 ? -punch : 0, 1);
    // body
    blob(c, 0, -R, R * 1.02, R * .94, 22, 11, .05); c.fillStyle = rad(c, -R * .35, -R * 1.35, R * .1, R * 1.25, STONE); c.fill(); ol(c, .07 * s);
    c.save(); blob(c, 0, -R, R * 1.02, R * .94, 22, 11, .05); c.clip();
    // stone blocks (carved temple masonry), lit edges
    c.strokeStyle = 'rgba(40,34,26,.55)'; c.lineWidth = .05 * s; for (let k = 1; k < 5; k++) { const y = -R * 2 + k * R * .42; c.beginPath(); c.moveTo(-R * 1.1, y + (k % 2) * .05 * s); c.lineTo(R * 1.1, y - (k % 2) * .05 * s); c.stroke();
      for (let j = -3; j <= 3; j++) { const x = j * R * .36 + (k % 2) * R * .18; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .03 * s, y + R * .42); c.stroke(); } }
    c.strokeStyle = 'rgba(255,248,230,.25)'; c.lineWidth = .03 * s; for (let k = 1; k < 5; k++) { const y = -R * 2 + k * R * .42 + .06 * s; c.beginPath(); c.moveTo(-R * 1.1, y); c.lineTo(R * 1.1, y); c.stroke(); }
    // shading: the dark side lower right
    c.fillStyle = rad(c, -R * .4, -R * 1.4, R * .2, R * 1.5, [[0, 'rgba(255,250,235,.18)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,4,.5)']]); c.fillRect(-R * 1.2, -R * 2.1, R * 2.4, R * 2.2);
    // moss on the crown, dripping
    c.fillStyle = lin(c, 0, -R * 2, 0, -R * 1.4, [[0, '#7AC04A'], [1, '#3A7A2A']]); c.beginPath(); c.moveTo(-R * 1.1, -R * 1.62);
    for (let i = 0; i <= 14; i++) { const x = -R * 1.1 + i * R * 2.2 / 14, d = (hs(31, i) * .5 + .15) * R * (i % 3 === 1 ? 1 : .5); c.lineTo(x, -R * 1.62 + d * .5 + R * .08 * sin(i)); } c.lineTo(R * 1.1, -R * 2.2); c.lineTo(-R * 1.1, -R * 2.2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,50,10,.6)'; c.lineWidth = .04 * s; c.stroke();
    c.fillStyle = '#9AE06A'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-R * .8 + i * R * .2, -R * 1.78 + hs(41, i) * R * .1, .08 * s, 0, TAU); c.fill(); }
    // cracks
    c.strokeStyle = 'rgba(25,18,12,.8)'; c.lineWidth = .05 * s; for (const [x0, y0, a, L] of [[-.6, -1.3, .9, .5], [.5, -1.5, 2.1, .6], [.7, -.6, 2.6, .4], [-.3, -.4, -.4, .35]]) { let x = x0 * R, y = y0 * R; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += cos(a + (k % 2 ? .5 : -.5)) * L * R / 4; y += sin(a + (k % 2 ? .5 : -.5)) * L * R / 4; c.lineTo(x, y); } c.stroke(); }
    // the carved spiral on the chest (faint cyan when awake)
    c.save(); c.translate(0, -R * .62); c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .3, rr = i * .011 * R; i ? c.lineTo(cos(a) * rr, sin(a) * rr) : c.moveTo(0, 0); }
    c.lineWidth = .1 * s; c.strokeStyle = 'rgba(30,24,18,.6)'; c.stroke(); c.lineWidth = .05 * s; c.strokeStyle = `rgba(110,240,230,${eyesOn * (.35 + .25 * sin(t * 3))})`; c.stroke(); c.restore();
    c.restore();
    // the brow ridge and the crystal eyes
    const ey = -R * 1.28; c.fillStyle = '#5E584C'; c.beginPath(); c.moveTo(-R * .78, ey - R * .22); c.quadraticCurveTo(0, ey - R * (.1 + .12 * rage), R * .78, ey - R * .22); c.lineTo(R * .7, ey - R * .06); c.quadraticCurveTo(0, ey + R * (.06 * rage), -R * .7, ey - R * .06); c.closePath(); c.fill(); ol(c, .05 * s);
    for (const sd of [-1, 1]) { const x = sd * R * .36; if (eyesOn > 0) glow(c, x, ey + R * .1, R * .5, '#60F0FF', .7 * eyesOn);
      c.beginPath(); c.moveTo(x, ey - R * .06); c.lineTo(x + sd * R * .2, ey + R * .06); c.lineTo(x + sd * R * .1, ey + R * .26); c.lineTo(x - sd * R * .12, ey + R * .22); c.lineTo(x - sd * R * .16, ey + R * .04); c.closePath();
      c.fillStyle = eyesOn > 0 ? lin(c, x - R * .15, ey, x + R * .15, ey + R * .25, [[0, '#E8FFFF'], [.4, '#6AF0FF'], [1, '#1A8AB0']]) : '#3A4A50'; c.fill(); ol(c, .045 * s);
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .025 * s; c.beginPath(); c.moveTo(x - sd * R * .1, ey + R * .04); c.lineTo(x + sd * R * .02, ey + R * .14); c.stroke(); }
    // the mouth: a carved slot (grinds when angry)
    c.beginPath(); c.moveTo(-R * .3, -R * .98); c.lineTo(R * .3, -R * .98 + R * .04 * rage); c.lineWidth = .14 * s; c.strokeStyle = INK; c.stroke(); c.lineWidth = .07 * s; c.strokeStyle = eyesOn > 0 ? '#2A8A9A' : '#2A2620'; c.stroke();
    // the near arm last
    fist(c, s, 1, t, punch > 0 ? punch : 0, 0); c.restore(); }
  // a rock arm: three stones from the shoulder to a huge fist; p = punch (0..1, forward and down to the ground)
  function fist(c, s, sd, t, p, far) { const R = GR * s, sx = sd * R * .92, sy = -R * 1.15, sw = .06 * sin(t * 2.2 + sd);
    const hx = sx + sd * (R * .38 + R * .75 * p), hy = sy + R * (.72 + .5 * p) + sw * R, mx = (sx + hx) / 2 + sd * R * .12, my = (sy + hy) / 2;
    c.save(); if (far) c.filter = 'brightness(.75)';
    for (const [x, y, rr, i] of [[sx, sy, .42, 1], [mx, my, .36, 2]]) { blob(c, x, y, rr * R, rr * R * .9, 9, 60 + i + sd * 7, .14); c.fillStyle = rad(c, x - rr * R * .3, y - rr * R * .4, 1, rr * R * 1.2, STONE); c.fill(); ol(c, .06 * s); }
    const fr = R * (.48 + .2 * p);   // the punching fist comes at the camera: bigger
    if (p > .3) { c.strokeStyle = `rgba(255,255,255,${.8 * p})`; c.lineWidth = .06 * s; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(hx - sd * fr * 1.2, hy + k * fr * .28); c.lineTo(hx - sd * fr * 2.4, hy + k * fr * .34); c.stroke(); } } blob(c, hx, hy, fr, fr * .86, 11, 80 + sd, .1); c.fillStyle = rad(c, hx - fr * .3, hy - fr * .4, 1, fr * 1.3, STONE); c.fill(); ol(c, .07 * s);
    c.strokeStyle = 'rgba(30,24,18,.6)'; c.lineWidth = .05 * s; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(hx + k * fr * .32, hy - fr * .5); c.lineTo(hx + k * fr * .3, hy + fr * .1); c.stroke(); }
    c.fillStyle = '#6AB040'; c.beginPath(); c.ellipse(sx - sd * R * .05, sy - R * .32, R * .22, R * .08, sd * .3, 0, TAU); c.fill(); c.restore(); }
  function gLegs(c, s, step) { const R = GR * s; for (const sd of [-1, 1]) { const lift = Math.max(0, sd * step) * R * .35, x = sd * R * .5, y = -lift;
      c.beginPath(); c.roundRect(x - R * .27, y - R * .78, R * .54, R * .8, R * .12); c.fillStyle = lin(c, x - R * .3, 0, x + R * .3, 0, [[0, '#A8A090'], [1, '#4E483E']]); c.fill(); ol(c, .06 * s);
      c.beginPath(); c.ellipse(x, y - R * .02, R * .36, R * .12, 0, 0, TAU); c.fillStyle = '#6A6458'; c.fill(); ol(c, .05 * s); } }
  // glowing cracks from the chest outward (q = how far they reached, a = brightness)
  function cracks(c, s, cy0, q, t, a = 1) { if (a <= 0) return; const R = GR * s; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * TAU + hs(i, 70) * .5; let x = 0, y = cy0 + R * .2; const P = [[x, y]]; for (let j = 1; j <= 5; j++) { if (j / 5 > q) break; const an = a0 + (hs(i, 71 + j) - .5) * 1.1; x += cos(an) * R * .2; y += sin(an) * R * .18; P.push([x, y]); }
      for (const [w, col] of [[.16, `rgba(120,240,255,${.35 * a})`], [.07, `rgba(220,255,255,${.95 * a})`]]) { c.beginPath(); P.forEach(([px, py], j) => j ? c.lineTo(px, py) : c.moveTo(px, py)); c.lineWidth = w * s; c.strokeStyle = col; c.stroke(); } }
    c.restore(); }
  // pieces of the crumble: wedges around the body centre, each flies out and falls with gravity, spinning
  const ROCKS = Array.from({ length: 20 }, (_, i) => ({ a: hs(i, 20) * TAU, rr: .2 + .7 * hs(i, 21), ex: (hs(i, 22) - .5) * 2.4, ey: .12 + .5 * hs(i, 23) * (1 - abs(hs(i, 22) - .5) * 1.6), up: .4 + .8 * hs(i, 24), sz: .2 + .2 * hs(i, 25), spin: (hs(i, 26) - .5) * 4, moss: hs(i, 27) < .3 }));
  const PIECES = Array.from({ length: 16 }, (_, i) => ({ a0: i / 16 * TAU, a1: (i + 1) / 16 * TAU, v: .8 + .7 * hs(i, 3), up: .5 + .9 * hs(i, 4), spin: (hs(i, 5) - .5) * 5 }));
  function guardian(c, x, y, s, o = {}) { const t = o.t || 0, u = o.u || 0, pose = o.pose || 'idle', R = GR * s, dir = o.dir || 1;
    c.save(); c.translate(x, y);
    // CRUMBLE (u 0..1 over ≈2 s): phase 1 (u < .3) glowing cracks spread over the shaking body, a white flash; phase 2 the stones drop into a heap
    if (pose === 'crumble') { const cy0 = -R * 1.42; shadow(c, 0, 0, R * 1.4, .4);
      if (u < .3) { const q = u / .3; c.save(); c.translate(.04 * R * sin(t * 60) * q, 0); if (window.JUNGLE_V2 && window.JST) { JST.golemLegs(c, s, 0, GR); JST.golemBody(c, s, t, 1, 0, 1, GR); } else { gLegs(c, s, 0); gBody(c, s, t, 1, 0, 1); } cracks(c, s, cy0, q, t); c.restore();
        if (q > .6) glow(c, 0, cy0, R * 3.2 * (q - .6) / .4 + R, '#FFFFFF', .95 * (q - .6) / .4); c.restore(); return; }
      const k = (u - .3) / .7, ke = eoc(k); if (k < .25) glow(c, 0, cy0, R * 3.4 * (1 - k / .25) + R, '#FFFFFF', .95 * (1 - k / .25));
      // the body is gone in the flash: separate stones fly a little and fall into a heap; the two crystal eyes go dark and roll out in front
      const rocks = ROCKS.map((P, i) => { const sx = cos(P.a) * P.rr * R, sy = cy0 + sin(P.a) * P.rr * R * .9, ex = cos(P.a) * R * P.ex, ey = -R * P.ey;
        return { i, P, x: lerp(sx, ex, ke), y: lerp(sy, ey, k * k) - P.up * R * .5 * sin(PI * Math.min(1, k * 1.4)) }; }).sort((a, b) => a.y - b.y);
      for (const { i, P, x: rx, y: ry } of rocks) { const rs = R * P.sz; c.save(); c.translate(rx, ry); c.rotate(P.spin * ke); blob(c, 0, 0, rs, rs * .8, 8, 300 + i, .2);
        c.fillStyle = rad(c, -rs * .3, -rs * .4, 1, rs * 1.3, STONE); c.fill(); ol(c, .05 * s); if (P.moss) { c.save(); c.clip(); c.fillStyle = '#6AB040'; c.fillRect(-rs, -rs, rs * 2, rs * .55); c.restore(); }
        c.strokeStyle = 'rgba(30,24,18,.55)'; c.lineWidth = .035 * s; c.beginPath(); c.moveTo(-rs * .4, -rs * .1); c.lineTo(rs * .1, rs * .2); c.stroke(); c.restore(); }
      for (const sd of [-1, 1]) { const ex = lerp(sd * R * .36, sd * R * .5, ke), ey = lerp(cy0 + R * .14 - R * 1.28 + R * 1.42 - R * .42, -R * .1, k * k) - R * .4 * sin(PI * Math.min(1, k * 1.4)), on = cl(1 - k * 1.6);
        if (on > 0) glow(c, ex, ey, R * .4, '#60F0FF', .6 * on); c.save(); c.translate(ex, ey); c.rotate(sd * 3 * ke); c.beginPath(); c.moveTo(0, -R * .12); c.lineTo(R * .1, 0); c.lineTo(0, R * .12); c.lineTo(-R * .1, 0); c.closePath();
        c.fillStyle = on > 0 ? '#8AF0FF' : '#3A4A50'; c.fill(); ol(c, .04 * s); c.restore(); }
      for (let i = 0; i < 26; i++) { const a = hs(i, 9) * TAU, d = R * (.6 + 1.6 * ke * hs(i, 10)); c.fillStyle = `rgba(200,190,170,${.55 * (1 - k)})`; c.beginPath(); c.arc(cos(a) * d, -R * .3 + sin(a) * d * .3 - ke * R * .3 * hs(i, 11), R * (.14 + .22 * ke), 0, TAU); c.fill(); }
      c.restore(); return; }
    let lift = 0, rot = 0, step = 0, punch = 0, clipY = null;
    if (pose === 'idle') { lift = .02 * R * sin(t * 2); rot = .02 * sin(t * 1.3); }
    if (pose === 'step') { step = sin(u * TAU); rot = .06 * step; lift = abs(step) * R * .06; }
    if (pose === 'punch') { punch = eoc(cl(u * 1.6)) * (1 - cl((u - .7) / .3)); rot = .12 * punch * dir; }
    if (pose === 'rise') { clipY = 0; lift = -R * 2.3 * (1 - eoc(u)); rot = .03 * sin(t * 9) * (1 - u); }
    shadow(c, 0, 0, R * 1.4, .42);
    if (clipY != null) { c.save(); c.beginPath(); c.rect(-R * 3, -R * 6, R * 6, R * 6 + 2); c.clip(); }
    c.save(); c.translate(0, -lift); c.rotate(rot); if (dir < 0) c.scale(-1, 1);
    if (window.JUNGLE_V2 && window.JST) { JST.golemLegs(c, s, step, GR, o.eyes ?? 1); JST.golemBody(c, s, t, o.eyes ?? 1, punch, o.rage ?? (pose === 'punch' ? 1 : .4), GR); }   // 19.12 the rework: a golem of carved temple blocks
    else { gLegs(c, s, step); gBody(c, s, t, o.eyes ?? 1, punch, o.rage ?? (pose === 'punch' ? 1 : .4)); } c.restore();
    if (clipY != null) { c.restore();   // rubble ring + debris thrown up around the hole
      for (let i = 0; i < 14; i++) { const a = i / 13 * PI, rr = R * (1.15 + .1 * hs(i, 1)); blob(c, cos(a) * rr, sin(a) * rr * .3 + R * .06, R * .2, R * .14, 7, 200 + i, .2); c.fillStyle = i % 2 ? '#8A8272' : '#A8A090'; c.fill(); ol(c, .04 * s); }
      for (let i = 0; i < 12; i++) { const a = -PI * (.15 + .7 * hs(i, 2)), d = R * 2.2 * u * (.5 + hs(i, 3)), g = R * 2.5 * u * u; c.save(); c.translate(cos(a) * d, sin(a) * d + g); c.rotate(u * 6 * hs(i, 4)); c.fillStyle = '#8A8272'; c.fillRect(-.12 * s, -.1 * s, .24 * s, .2 * s); c.strokeStyle = INK; c.lineWidth = .03 * s; c.strokeRect(-.12 * s, -.1 * s, .24 * s, .2 * s); c.restore(); } }
    c.restore(); }

  // the jaguar and the crocodile live in jungle_beasts.js (map-angle redraw 16.12)
  function ripples(c, x, y, s, t, n = 3, a = .7) { for (let k = 0; k < n; k++) { const u = (t * .8 + k / n) % 1; c.beginPath(); c.ellipse(x, y, s * (.6 + 1.6 * u), s * (.18 + .45 * u), 0, 0, TAU); c.lineWidth = .05 * s * (1 - u); c.strokeStyle = `rgba(255,255,255,${a * (1 - u)})`; c.stroke(); } }

  // ================= THE RESCUE HELICOPTER (above, at the map angle) =================
  // (x, y) = the ground point under it; alt = height in world px; ladder = 0..1 unrolled; swing = the ladder's angle; light = spotlight on
  function heli(c, x, y, s, o = {}) { const t = o.t || 0, alt = o.alt ?? 6 * s, lad = o.ladder ?? 0, sw = o.swing ?? .12 * sin(t * 1.6), k = s / 55;
    const hx = x, hy = y - alt;
    // the shadow on the ground (offset by the sun), the rotor's shadow faint
    c.save(); c.translate(x + alt * .35, y + alt * .06); c.scale(1, .5); c.fillStyle = 'rgba(10,20,10,.5)'; c.beginPath(); c.ellipse(0, 0, 170 * k, 70 * k, 0, 0, TAU); c.fill(); c.fillRect(-330 * k, -12 * k, 200 * k, 24 * k);
      c.fillStyle = 'rgba(10,20,10,.12)'; c.beginPath(); c.arc(0, 0, 300 * k, 0, TAU); c.fill(); c.restore();
    // spotlight: a cone from the belly to an ellipse on the ground
    if (o.light !== false) { const lx = x + (o.lx || 0), ly = y + (o.ly || 0); c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = lin(c, hx, hy, lx, ly, [[0, 'rgba(255,250,200,.55)'], [1, 'rgba(255,250,200,.12)']]); c.beginPath(); c.moveTo(hx - 24 * k, hy + 40 * k); c.lineTo(lx - 150 * k, ly); c.lineTo(lx + 150 * k, ly); c.lineTo(hx + 24 * k, hy + 40 * k); c.closePath(); c.fill();
      c.fillStyle = rad(c, lx, ly, 0, 160 * k, [[0, 'rgba(255,255,220,.7)'], [1, 'rgba(255,255,220,0)']]); c.beginPath(); c.ellipse(lx, ly, 160 * k, 62 * k, 0, 0, TAU); c.fill(); c.restore(); }
    // rope ladder: hangs from the door, unrolls, swings like a pendulum (rungs)
    if (lad > 0) { const L = (alt - 30 * k) * lad, ax = hx + 40 * k, ay = hy + 30 * k, ex = ax + sin(sw) * L, ey = ay + cos(sw) * L, bend = 30 * k * sin(t * 2.3);
      for (const off of [-16 * k, 16 * k]) { c.beginPath(); c.moveTo(ax + off, ay); c.quadraticCurveTo((ax + ex) / 2 + off + bend, (ay + ey) / 2, ex + off, ey); c.lineWidth = 7 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4 * k; c.strokeStyle = '#C8A060'; c.stroke(); }
      const n = Math.floor(L / (26 * k)); for (let i = 1; i <= n; i++) { const q = i / n * 1, px = lerp(ax, ex, q) + bend * 2 * q * (1 - q), py = lerp(ay, ey, q); c.beginPath(); c.moveTo(px - 18 * k, py); c.lineTo(px + 18 * k, py); c.lineWidth = 7 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4 * k; c.strokeStyle = '#8A5A2A'; c.stroke(); }
      o.ladEnd = { x: ex, y: ey }; }
    c.save(); c.translate(hx, hy); c.scale(k, k); c.lineJoin = 'round';
    // tail boom + tail rotor
    c.beginPath(); c.moveTo(-60, -14); c.lineTo(-300, -6); c.lineTo(-300, 8); c.lineTo(-60, 18); c.closePath(); c.fillStyle = lin(c, 0, -14, 0, 18, [[0, '#FFFFFF'], [1, '#B8BCC8']]); c.fill(); ol(c, 6);
    c.fillStyle = '#E8402A'; c.fillRect(-230, -8, 40, 20); c.beginPath(); c.moveTo(-300, -6); c.lineTo(-330, -50); c.lineTo(-300, -50); c.lineTo(-272, -6); c.closePath(); c.fillStyle = '#E8402A'; c.fill(); ol(c, 5);
    c.save(); c.translate(-318, -30); c.rotate(t * 40); c.fillStyle = 'rgba(40,40,50,.35)'; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,30,40,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-36, 0); c.lineTo(36, 0); c.stroke(); c.restore();
    // skids
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(-90, 50 + sd * 34); c.lineTo(110, 50 + sd * 34); c.quadraticCurveTo(130, 50 + sd * 34, 128, 40 + sd * 34); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#6A6E7A'; c.stroke(); }
    // fuselage: a rounded body, orange with a white stripe, a big glass nose
    const F = new Path2D(); F.moveTo(-90, -40); F.quadraticCurveTo(-20, -70, 90, -56); F.quadraticCurveTo(170, -40, 170, 10); F.quadraticCurveTo(160, 62, 80, 66); F.lineTo(-80, 60); F.quadraticCurveTo(-120, 40, -110, 0); F.quadraticCurveTo(-110, -30, -90, -40); F.closePath();
    c.fillStyle = lin(c, 0, -70, 0, 66, [[0, '#FFB050'], [.5, '#FF7A10'], [1, '#B04A00']]); c.fill(F); c.save(); c.clip(F); c.fillStyle = '#FFFFFF'; c.fillRect(-130, 10, 320, 18); c.restore(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(F);
    const N = new Path2D(); N.moveTo(70, -48); N.quadraticCurveTo(160, -40, 162, 8); N.quadraticCurveTo(150, 30, 100, 26); N.quadraticCurveTo(60, 0, 70, -48); N.closePath();
    c.fillStyle = lin(c, 70, -48, 160, 20, [[0, '#E8FAFF'], [.5, '#7AC8E8'], [1, '#2A6A8A']]); c.fill(N); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(N); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(90, -36); c.quadraticCurveTo(130, -34, 146, -10); c.stroke();
    c.fillStyle = '#2A2A34'; c.beginPath(); c.roundRect(10, -40, 46, 60, 6); c.fill(); ol(c, 4);   // the open door
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-40, -10, 20, 0, TAU); c.fill(); ol(c, 4); c.fillStyle = '#E8402A'; c.fillRect(-46, -24, 12, 28); c.fillRect(-54, -16, 28, 12);   // rescue cross
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-30, -46, 50, 8, -.08, 0, TAU); c.fill();
    // the beacon light blinking
    const bl = (Math.floor(t * 2) % 2) ? 1 : 0; c.fillStyle = bl ? '#FF3A3A' : '#7A1A1A'; c.beginPath(); c.arc(-60, -56, 8, 0, TAU); c.fill(); ol(c, 3); if (bl) glow(c, -60, -56, 40, '#FF4040', .6);
    // the main rotor: a blurred disc (motion), the mast, two faint blades + streaks
    c.save(); c.translate(10, -70); c.scale(1, .5);
    c.fillStyle = rad(c, 0, 0, 30, 330, [[0, 'rgba(60,66,80,.45)'], [.8, 'rgba(60,66,80,.38)'], [1, 'rgba(60,66,80,.1)']]); c.beginPath(); c.arc(0, 0, 330, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 7; c.lineCap = 'round'; for (let k2 = 0; k2 < 6; k2++) { const a = t * 30 + k2 * 1.05; c.beginPath(); c.arc(0, 0, 120 + k2 * 38, a, a + .9); c.stroke(); }
    c.rotate(t * 37); for (const [aa, al] of [[0, .7], [.18, .35], [.36, .15]]) { c.save(); c.rotate(-aa); c.strokeStyle = `rgba(30,30,40,${al})`; c.lineWidth = 24; c.beginPath(); c.moveTo(-320, 0); c.lineTo(320, 0); c.stroke(); c.restore(); } c.restore();
    c.fillStyle = '#4A4E5A'; c.beginPath(); c.arc(10, -70, 16, 0, TAU); c.fill(); ol(c, 4); c.fillStyle = '#6A6E7A'; c.fillRect(4, -70, 12, 30); c.restore(); return o.ladEnd || null; }

  // ================= ICONS (glyphs ±100) and the find-badge =================
  const ICON = {};
  ICON.springs = (c, t) => { for (const [dx, sh] of [[-34, 0], [36, 1]]) { c.save(); c.translate(dx, -10 + sh * 8); const comp = .75 + .25 * sin(t * 6 + sh * 2);
      c.beginPath(); for (let i = 0; i <= 6; i++) { const y = 20 + i * 9 * comp; c.ellipse(0, y, 22, 6, 0, i % 2 ? 0 : PI, i % 2 ? PI : TAU); } c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#D8DCE4'; c.stroke();
      c.beginPath(); c.roundRect(-30, 20 + 54 * comp, 60, 10, 4); c.fillStyle = '#5A5E6A'; c.fill(); ol(c, 4);
      const B = new Path2D(); B.moveTo(-26, 22); B.lineTo(-24, -50); B.quadraticCurveTo(-20, -64, 0, -64); B.lineTo(8, -64); B.lineTo(8, -10); B.quadraticCurveTo(40, -6, 46, 10); B.quadraticCurveTo(48, 22, 34, 24); B.closePath();
      c.fillStyle = lin(c, -26, -60, 40, 20, [[0, '#7AE060'], [1, '#2A8A2A']]); c.fill(B); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(B); c.fillStyle = '#FFFFFF'; c.fillRect(-24, 12, 66, 8); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-24, 12, 66, 8);
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; for (const y of [-40, -28]) { c.beginPath(); c.moveTo(-10, y); c.lineTo(6, y + 4); c.stroke(); } c.restore(); } };
  ICON.jetpack = (c, t, o = {}) => { const sput = o.sputter ? (sin(t * 23) > .2 ? 0 : 1) : 1;
    for (const sd of [-1, 1]) { const x = sd * 30; if (sput) { const fl = 1 + .25 * sin(t * 40 + sd); c.fillStyle = lin(c, 0, 50, 0, 50 + 70 * fl, [[0, '#FFF6A0'], [.4, '#FF9A20'], [1, 'rgba(255,60,20,0)']]); c.beginPath(); c.moveTo(x - 14, 50); c.quadraticCurveTo(x, 50 + 90 * fl, x + 14, 50); c.fill(); }
      else { for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(90,90,100,${.6 - k * .15})`; c.beginPath(); c.arc(x + 6 * sin(t * 9 + k), 70 + k * 22, 12 + k * 6, 0, TAU); c.fill(); } }
      c.beginPath(); c.roundRect(x - 22, -60, 44, 112, 20); c.fillStyle = lin(c, x - 22, 0, x + 22, 0, [[0, '#E8ECF2'], [.5, '#A8B0BC'], [1, '#5A626E']]); c.fill(); ol(c, 6);
      c.fillStyle = '#E8402A'; c.fillRect(x - 22, -20, 44, 14); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - 22, -20, 44, 14); c.beginPath(); c.moveTo(x - 14, 52); c.lineTo(x + 14, 52); c.lineTo(x + 10, 40); c.lineTo(x - 10, 40); c.closePath(); c.fillStyle = '#3A3E4A'; c.fill(); ol(c, 4); }
    c.beginPath(); c.roundRect(-14, -40, 28, 70, 6); c.fillStyle = '#4A4E5A'; c.fill(); ol(c, 5); c.fillStyle = sput ? '#6AE04A' : '#F04A3A'; c.fillRect(-8, -30 + (sput ? 0 : 36), 16, sput ? 50 : 14); };
  ICON.energy = (c, t) => { c.save(); c.rotate(.12); c.beginPath(); c.moveTo(18, -60); c.lineTo(44, -118); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#FF3A8A'; c.stroke(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([8, 10]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.roundRect(-40, -68, 80, 140, 14); c.fillStyle = lin(c, -40, 0, 40, 0, [[0, '#B8FF3A'], [.5, '#E8FF90'], [1, '#5AA010']]); c.fill(); ol(c, 6);
    c.fillStyle = '#C8CCD4'; c.beginPath(); c.ellipse(0, -68, 40, 10, 0, 0, TAU); c.fill(); ol(c, 4); c.fillStyle = '#1A1A22'; c.fillRect(-40, -30, 80, 56);
    c.beginPath(); c.moveTo(8, -26); c.lineTo(-16, 4); c.lineTo(0, 4); c.lineTo(-8, 24); c.lineTo(18, -8); c.lineTo(2, -8); c.closePath(); c.fillStyle = '#FFE020'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-30, -60, 10, 120); c.restore(); };
  ICON.leaves = (c, t) => { c.save(); c.setLineDash([10, 8]); c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3 * sin(t * 2 + i), d = 46 + 10 * (i % 2); c.save(); c.translate(cos(a) * d, sin(a) * d); c.rotate(a + PI / 2 + .3 * sin(t * 3 + i));
      c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(24, -6, 0, 30); c.quadraticCurveTo(-24, -6, 0, -34); c.fillStyle = i % 2 ? '#3A9A3A' : '#6AC84A'; c.fill(); ol(c, 4); c.beginPath(); c.moveTo(0, -28); c.lineTo(0, 26); c.lineWidth = 2; c.strokeStyle = '#1E5A1E'; c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(sd * 92, 0, 10 + k * 10, sd > 0 ? -.6 : PI - .6, sd > 0 ? .6 : PI + .6); c.stroke(); } c.restore(); };
  ICON.medkit = (c, t) => { c.beginPath(); c.roundRect(-30, -78, 60, 30, 12); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#C8CCD4'; c.stroke();
    c.beginPath(); c.roundRect(-82, -54, 164, 118, 18); c.fillStyle = lin(c, 0, -54, 0, 64, [[0, '#FFFFFF'], [1, '#C8CCD8']]); c.fill(); ol(c, 7);
    c.fillStyle = '#E8202E'; c.beginPath(); c.roundRect(-14, -36, 28, 82, 5); c.fill(); ol(c, 4); c.beginPath(); c.roundRect(-41, -9, 82, 28, 5); c.fill(); ol(c, 4); c.fillStyle = '#E8202E'; c.fillRect(-12, -7, 24, 24);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-72, -46, 30, 8); };
  ICON.ice = (c, t) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .4; c.save(); c.rotate(a); c.beginPath(); c.moveTo(60, -10); c.lineTo(96, 0); c.lineTo(60, 10); c.closePath(); c.fillStyle = 'rgba(200,240,255,.9)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3A8AC8'; c.stroke(); c.restore(); }
    c.beginPath(); c.ellipse(0, 10, 54, 62, 0, 0, TAU); c.fillStyle = rad(c, -18, -10, 4, 70, [[0, '#F4FCFF'], [.5, '#8ADAFF'], [1, '#2A7AC0']]); c.fill(); ol(c, 6);
    c.strokeStyle = 'rgba(30,90,150,.6)'; c.lineWidth = 3; for (const y of [-20, 10, 40]) { c.beginPath(); c.moveTo(-50, y); c.quadraticCurveTo(0, y + 10, 50, y); c.stroke(); }
    c.beginPath(); c.roundRect(-18, -66, 36, 22, 5); c.fillStyle = '#4A5A6A'; c.fill(); ol(c, 4); c.beginPath(); c.arc(26, -60, 14, PI, TAU * .9); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#C8CCD4'; c.stroke();
    c.save(); c.translate(0, 12); c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.rotate(PI / 3); c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.moveTo(16, -8); c.lineTo(22, 0); c.lineTo(16, 8); c.moveTo(-16, -8); c.lineTo(-22, 0); c.lineTo(-16, 8); c.stroke(); } c.restore(); };
  ICON.staff = (c, t) => { c.save(); c.rotate(.35);
    c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 110); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 14; c.strokeStyle = lin(c, -7, 0, 7, 0, [[0, '#B8763A'], [1, '#5A3410']]); c.stroke();
    c.fillStyle = '#F5C542'; for (const y of [-40, 20, 80]) { c.beginPath(); c.roundRect(-11, y, 22, 8, 3); c.fill(); ol(c, 3); }
    c.beginPath(); c.moveTo(-26, -58); c.quadraticCurveTo(-34, -96, -10, -112); c.moveTo(26, -58); c.quadraticCurveTo(34, -96, 10, -112); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#B8763A'; c.stroke();
    glow(c, 0, -92, 70, '#9AE0FF', .8 + .2 * sin(t * 8));
    c.beginPath(); c.moveTo(0, -128); c.lineTo(18, -92); c.lineTo(0, -64); c.lineTo(-18, -92); c.closePath(); c.fillStyle = lin(c, -18, -128, 18, -64, [[0, '#FFFFFF'], [.5, '#8AE0FF'], [1, '#3A7AE0']]); c.fill(); ol(c, 5);
    c.strokeStyle = '#E8FAFF'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + t * 3; let x = 0, y = -92; c.beginPath(); c.moveTo(x, y); for (let j = 1; j <= 4; j++) { x = cos(a) * j * 14 + (hs(k, j + Math.floor(t * 12)) - .5) * 16; y = -92 + sin(a) * j * 14 + (hs(k + 9, j + Math.floor(t * 12)) - .5) * 16; c.lineTo(x, y); } c.stroke(); } c.restore(); };
  ICON.coconuts = (c, t) => { for (const [x, y, r, i] of [[-40, 24, 40, 0], [40, 24, 40, 1], [0, -36, 42, 2]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rad(c, x - r * .3, y - r * .4, 2, r * 1.2, [[0, '#B8864A'], [.6, '#7A4E22'], [1, '#3A2210']]); c.fill(); ol(c, 6);
      c.strokeStyle = 'rgba(40,20,10,.6)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x - r * .7 + k * r * .28, y - r * .5); c.lineTo(x - r * .6 + k * r * .26, y + r * .6); c.stroke(); }
      c.fillStyle = '#2A1408'; for (const [dx, dy] of [[-.2, -.15], [.2, -.15], [0, .15]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, r * .09, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(x + r * .5, y - r * .8); c.quadraticCurveTo(x + r * .9, y - r * 1.3, x + r * .7, y - r * 1.5); c.lineWidth = 4; c.strokeStyle = '#3A3A3A'; c.stroke();
      const sp = .7 + .3 * sin(t * 20 + i * 2); glow(c, x + r * .7, y - r * 1.5, 22 * sp, '#FFD040', .9); c.fillStyle = '#FFF6C0'; c.beginPath(); c.arc(x + r * .7, y - r * 1.5, 5 * sp, 0, TAU); c.fill(); } };
  ICON.boomerang = (c, t) => { c.save(); c.strokeStyle = 'rgba(220,240,255,.85)'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { const r0 = 40 + k * 18, a = t * 5 + k * .7; c.beginPath(); c.ellipse(0, 6, r0 * 1.3, r0 * .5, 0, a, a + 2.2); c.stroke(); }
    c.rotate(t * 7); const B = new Path2D(); B.moveTo(-70, 20); B.quadraticCurveTo(-30, -40, 0, -60); B.quadraticCurveTo(14, -58, 10, -42); B.quadraticCurveTo(-14, -20, -40, 30); B.quadraticCurveTo(0, 6, 60, 14); B.quadraticCurveTo(76, 22, 64, 34); B.quadraticCurveTo(0, 40, -62, 40); B.quadraticCurveTo(-80, 34, -70, 20); B.closePath();
    c.fillStyle = lin(c, -70, -60, 70, 40, [[0, '#F0B060'], [.5, '#D8802A'], [1, '#8A4A10']]); c.fill(B); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(B);
    c.fillStyle = '#DE2910'; c.beginPath(); c.arc(-36, 14, 9, 0, TAU); c.fill(); c.fillStyle = '#FFDE00'; U5(c, -36, 14, 6); c.restore(); };
  const U5 = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * .45 : r; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); c.fill(); };
  ICON.hive = (c, t) => { c.beginPath(); c.moveTo(0, -84); c.lineTo(0, -64); c.lineWidth = 8; c.strokeStyle = '#5A3A1A'; c.stroke();
    const H = new Path2D(); H.moveTo(0, -66); H.bezierCurveTo(66, -66, 74, 60, 0, 70); H.bezierCurveTo(-74, 60, -66, -66, 0, -66); c.fillStyle = lin(c, -60, -60, 60, 70, [[0, '#FFE070'], [.5, '#F0B020'], [1, '#A86A00']]); c.fill(H); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(H);
    c.save(); c.clip(H); c.strokeStyle = 'rgba(120,70,0,.75)'; c.lineWidth = 6; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(-80, k * 22); c.quadraticCurveTo(0, k * 22 + 14, 80, k * 22); c.stroke(); } c.restore();
    c.beginPath(); c.ellipse(0, 30, 14, 10, 0, 0, TAU); c.fillStyle = '#2A1A08'; c.fill();
    for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26, x = cos(a) * 92, y = sin(a * 1.3) * 60 - 10; bee(c, x, y, 1, a); } };
  function bee(c, x, y, k, a) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(.3 * sin(a * 3)); c.fillStyle = 'rgba(230,245,255,.85)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(-2, -10, 8, 5, sd * .6 + .2 * sin(a * 40), 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, TAU); c.fillStyle = '#FFD020'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.fillRect(-4, -8, 4, 16); c.fillRect(4, -7, 3, 14); c.beginPath(); c.arc(11, -2, 2, 0, TAU); c.fill(); c.restore(); }
  ICON.rocket = (c, t) => { c.save(); c.rotate(-.35); c.lineJoin = 'round'; c.fillStyle = '#4A6A3A'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-95, -24, 175, 48, 10); c.fill(); c.stroke();
    c.fillStyle = '#3A5A2A'; c.beginPath(); c.roundRect(-110, -30, 26, 60, 6); c.fill(); c.stroke(); c.beginPath(); c.roundRect(62, -30, 26, 60, 6); c.fill(); c.stroke();
    c.fillStyle = '#2A2A30'; c.beginPath(); c.roundRect(-30, 22, 22, 46, 5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(10, 22, 18, 32, 5); c.fill(); c.stroke();
    c.fillStyle = '#E8402A'; c.beginPath(); c.moveTo(88, -16); c.lineTo(120, 0); c.lineTo(88, 16); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-80, -18, 140, 8); c.restore(); };
  ICON.crystal = (c, t) => { glow(c, 0, 0, 110, '#60F0FF', .7); c.beginPath(); c.moveTo(0, -80); c.lineTo(44, -20); c.lineTo(26, 70); c.lineTo(-30, 64); c.lineTo(-46, -14); c.closePath(); c.fillStyle = lin(c, -46, -80, 46, 70, [[0, '#E8FFFF'], [.4, '#6AF0FF'], [1, '#1A8AB0']]); c.fill(); ol(c, 6);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -80); c.lineTo(-6, 64); c.moveTo(44, -20); c.lineTo(-6, 10); c.lineTo(-46, -14); c.stroke(); };
  ICON.clover = (c, t) => { c.beginPath(); c.moveTo(-70, -10); c.quadraticCurveTo(-90, 80, 0, 84); c.quadraticCurveTo(90, 80, 70, -10); c.quadraticCurveTo(0, -30, -70, -10); c.fillStyle = lin(c, 0, -20, 0, 84, [[0, '#FFE070'], [1, '#C88A10']]); c.fill(); ol(c, 6);
    c.beginPath(); c.moveTo(-40, -18); c.quadraticCurveTo(0, -50, 40, -18); c.lineWidth = 8; c.strokeStyle = '#8A5A10'; c.stroke();
    c.fillStyle = '#2AA04A'; for (let k = 0; k < 3; k++) { const a = -PI / 2 + k * TAU / 3; for (const sd of [-1, 1]) { c.beginPath(); c.arc(cos(a) * 20 + cos(a + sd * .9) * 11, 34 + sin(a) * 20 + sin(a + sd * .9) * 11, 14, 0, TAU); c.fill(); ol(c, 3); } }
    c.fillStyle = '#2AA04A'; for (let k = 0; k < 3; k++) { const a = -PI / 2 + k * TAU / 3; c.beginPath(); c.arc(cos(a) * 20, 34 + sin(a) * 20, 14, 0, TAU); c.fill(); } };
  const BADGE = { springs: ['#8AFF6A', 'SPRING BOOTS'], jetpack: ['#FFB040', 'JETPACK'], energy: ['#D8FF4A', 'ENERGY DRINK'], leaves: ['#6AE06A', 'LEAF CAMO'], medkit: ['#FF6A6A', 'MEDKIT'], ice: ['#7AD8FF', 'ICE GRENADE'],
    staff: ['#9AE0FF', 'LIGHTNING STAFF'], coconuts: ['#FFC870', 'COCONUT BOMBS'], boomerang: ['#FFB060', 'TORNADO BOOMERANG'], hive: ['#FFD040', 'BEEHIVE'], rocket: ['#FFD040', 'ROCKET LAUNCHER'], crystal: ['#60F0FF', 'CRYSTAL'], clover: ['#7AE07A', 'LUCKY BAG'] };
  function badge(c, key, x, y, k = 1, t = 0, label) { const [col, name] = BADGE[key] || ['#FFFFFF', key]; c.save(); c.translate(x, y); c.scale(k, k);
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + t * .8; c.fillStyle = col + '55'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 260, an, an + .1); c.closePath(); c.fill(); }
    glow(c, 0, 0, 220, col, .9); c.fillStyle = lin(c, 0, -120, 0, 120, [[0, '#FFFFFF'], [1, col]]); c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 106, 0, TAU); c.stroke();
    (ICON[key] || (() => {}))(c, t, {}); const L = label === undefined ? name : label;
    if (L) { c.font = '900 40px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(L, 0, 170); c.fillStyle = '#FFE680'; c.fillText(L, 0, 170); }
    c.restore(); }

  // ================= EFFECTS =================
  // chain lightning: jagged bolts between consecutive points, white core + blue glow, re-jitters 20×/s
  function chain(c, pts, t, a = 1) { const fr = Math.floor(t * 20); c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(6, Math.floor(L / 30)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      const P = []; for (let j = 0; j <= n; j++) { const q = j / n, o2 = j === 0 || j === n ? 0 : (hs(fr * 31 + i, j) - .5) * L * .16; P.push([lerp(x0, x1, q) + nx * o2, lerp(y0, y1, q) + ny * o2]); }
      for (const [w, col] of [[26, 'rgba(90,160,255,.25)'], [12, 'rgba(140,200,255,.8)'], [4, '#FFFFFF']]) { c.beginPath(); P.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
      glow(c, x1, y1, 70, '#9AD0FF', .8); }
    c.restore(); }
  // tornado: a twisting funnel of wind bands with leaves caught in it
  function tornado(c, x, y, s, t) { c.save(); c.translate(x, y); for (let k = 0; k < 9; k++) { const q = k / 8, w = s * (.4 + 1.6 * q), yy = -q * s * 4, off = s * .3 * sin(t * 4 + q * 5);
      c.beginPath(); c.ellipse(off, yy, w, w * .28, 0, 0, TAU); c.lineWidth = s * .16; c.strokeStyle = `rgba(210,230,240,${.25 + .4 * (1 - q)})`; c.stroke();
      c.beginPath(); c.ellipse(off, yy, w, w * .28, 0, t * 6 + k, t * 6 + k + 2); c.lineWidth = s * .07; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); }
    for (let i = 0; i < 8; i++) { const q = (t * .5 + i / 8) % 1, a = t * 8 + i * 2, w = s * (.4 + 1.6 * q); c.save(); c.translate(cos(a) * w + s * .3 * sin(t * 4 + q * 5), -q * s * 4 + sin(a) * w * .28); c.rotate(a); c.fillStyle = '#4A9A3A'; c.beginPath(); c.ellipse(0, 0, s * .14, s * .06, 0, 0, TAU); c.fill(); c.restore(); }
    c.restore(); }
  // a swarm of bees around (x, y), buzzing paths
  function swarm(c, x, y, s, t, n = 14) { for (let i = 0; i < n; i++) { const a = t * (2.4 + hs(i, 1)) + i * 2.1, rr = s * (.6 + .9 * hs(i, 2)), bx = x + cos(a) * rr, by = y + sin(a * 1.4) * rr * .55;
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.arc(x, y, rr, a - .8, a - .1); c.stroke(); c.setLineDash([]); bee(c, bx, by, s / 70, a); } }
  // an ice block around a frozen ball (radius s): faceted translucent cube, frost, sparkles
  function iceBlock(c, x, y, s, t) { const w = s * 1.35, top = y - s * 2.45; c.save();
    c.fillStyle = 'rgba(170,225,255,.45)'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, top + s * .3); c.lineTo(x - w * .7, top); c.lineTo(x + w * .9, top + s * .05); c.lineTo(x + w, top + s * .35); c.lineTo(x + w, y); c.closePath(); c.fill(); c.lineWidth = s * .08; c.strokeStyle = '#3A8AC8'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x - w * .85, top + s * .4); c.lineTo(x - w * .55, top + s * .1); c.lineTo(x - w * .4, top + s * 1.3); c.lineTo(x - w * .8, top + s * 1.8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = s * .03; for (const [a, b, d, e] of [[.2, .5, .5, .9], [-.3, .2, 0, .6]]) { c.beginPath(); c.moveTo(x + a * w, top + b * s * 2); c.lineTo(x + d * w, top + e * s * 2); c.stroke(); }
    if (window.BART && BART.sparkle) { BART.sparkle(c, x + w * .6, top + s * .3, s * .2 * (1 + .3 * sin(t * 6)), .9); BART.sparkle(c, x - w * .5, y - s * .5, s * .14, .7); } c.restore(); }
  // the vine snare: a branch above, a vine down to a loop around the (upside-down) ball; returns the ball centre
  function snare(c, x, y, s, t) { if (window.JUNGLE_V2 && window.JST) return JST.snareHang(c, x, y, s, t); const sw = .12 * sin(t * 1.7), top = y - s * 6.2, L = s * 2.6, bx = x + sin(sw) * L, by = top + cos(sw) * L;
    c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * 2.2, top - s * .2); c.quadraticCurveTo(x, top + s * .3, x + s * 2.4, top - s * .1); c.lineWidth = s * .5; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * .36; c.strokeStyle = '#6A4A22'; c.stroke();
    for (let i = 0; i < 5; i++) { c.save(); c.translate(x - s * 1.8 + i * s * .9, top - s * .1); c.rotate(-.6 + i * .3); c.fillStyle = i % 2 ? '#3A9A3A' : '#5AB84A'; c.beginPath(); c.ellipse(0, -s * .3, s * .16, s * .38, 0, 0, TAU); c.fill(); ol(c, s * .04); c.restore(); }
    c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo((x + bx) / 2 + s * .2, (top + by) / 2, bx, by); c.lineWidth = s * .16; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * .1; c.strokeStyle = '#4A8A2A'; c.stroke();
    for (let i = 0; i < 4; i++) { const q = .2 + i * .2, lx = lerp(x, bx, q), ly = lerp(top, by, q); c.fillStyle = '#6AC84A'; c.beginPath(); c.ellipse(lx + s * .12, ly, s * .14, s * .07, .5, 0, TAU); c.fill(); ol(c, s * .025); }
    c.restore(); return { x: bx, y: by, rot: PI + sw }; }
  // the loop drawn OVER the ball (call after the ball): two wraps of vine around its bottom-turned-top
  function snareLoop(c, x, y, s, rot) { if (window.JUNGLE_V2 && window.JST) return Math.abs(rot) < .5 ? JST.snareSet(c, x, y - 4, s, 0) : JST.snareNoose(c, x, y, s, rot); c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.ellipse(0, -s * .3, s * .74, s * .2, 0, 0, TAU); c.lineWidth = s * .16; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * .1; c.strokeStyle = '#4A8A2A'; c.stroke(); c.restore(); }
  // quicksand: a swirling pit (ellipse), bubbles; depth 0..1 hides the lower part of a ball — draw the pit, the ball, then quicksandFront
  function quicksand(c, x, y, s, t) { if (window.JUNGLE_V2 && window.JST) return JST.quicksand(c, x, y, s, t); c.save(); c.translate(x, y); c.scale(1, .38); c.beginPath(); c.arc(0, 0, s * 2.4, 0, TAU); c.fillStyle = rad(c, 0, 0, s * .2, s * 2.4, [[0, '#6A5228'], [.7, '#A88A50'], [1, 'rgba(168,138,80,0)']]); c.fill();
    c.strokeStyle = 'rgba(70,50,20,.6)'; c.lineWidth = s * .08; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, s * (.6 + k * .42), t * (1.2 - k * .2) + k, t * (1.2 - k * .2) + k + 3.4); c.stroke(); } c.restore(); }
  function quicksandFront(c, x, y, s, t, depth) { if (window.JUNGLE_V2 && window.JST) return JST.quicksandFront(c, x, y, s, t, depth); const lvl = y - s * 2 * depth; c.save(); c.beginPath(); c.ellipse(x, y, s * 2.4, s * .91, 0, 0, TAU); c.clip(); c.beginPath(); c.rect(x - s * 3, lvl, s * 6, s * 3); c.clip();
    c.fillStyle = rad(c, x, y, 0, s * 2.4, [[0, '#7A5E30'], [.6, '#A88A50'], [1, '#B89A5A']]); c.fillRect(x - s * 3, lvl, s * 6, s * 3);
    c.strokeStyle = 'rgba(70,50,20,.5)'; c.lineWidth = s * .06; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x, y, s * (.8 + k * .5), s * (.3 + k * .19), 0, t * (1 - k * .2) + k, t * (1 - k * .2) + k + 2.6); c.stroke(); } c.restore();
    c.save(); c.translate(x, lvl); c.scale(1, .38); c.beginPath(); c.arc(0, 0, s * 1.08, 0, PI); c.lineWidth = s * .07; c.strokeStyle = 'rgba(60,40,15,.8)'; c.stroke(); c.restore();
    for (let i = 0; i < 5; i++) { const u = (t * .7 + i / 5) % 1; c.fillStyle = `rgba(230,210,160,${.8 * (1 - u)})`; c.beginPath(); c.arc(x + (hs(i, 1) - .5) * s * 3, lvl + (hs(i, 2) - .2) * s * .5 - u * s * .3, s * .08 * (1 + u), 0, TAU); c.fill(); } }

  // the jetpack worn: two tanks behind the ball's shoulders (draw BEFORE the ball), flames / sputter smoke under them; (x, y) = the ball's foot
  function jetpackOn(c, x, y, s, t, sputter) { const on = sputter ? (sin(t * 23) > .2 ? 0 : 1) : 1; c.save();
    for (const sd of [-1, 1]) { const tx = x + sd * s * 1.02, ty = y - s * 1.05; if (on) { const fl = 1 + .25 * sin(t * 40 + sd); c.fillStyle = lin(c, 0, ty + s * .5, 0, ty + s * (.5 + 1.1 * fl), [[0, '#FFF6A0'], [.4, '#FF9A20'], [1, 'rgba(255,60,20,0)']]); c.beginPath(); c.moveTo(tx - s * .16, ty + s * .5); c.quadraticCurveTo(tx, ty + s * (.5 + 1.4 * fl), tx + s * .16, ty + s * .5); c.fill(); }
      else for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(90,90,100,${.6 - k * .15})`; c.beginPath(); c.arc(tx + s * .08 * sin(t * 9 + k), ty + s * (.7 + k * .35), s * (.14 + k * .08), 0, TAU); c.fill(); }
      c.beginPath(); c.roundRect(tx - s * .22, ty - s * .7, s * .44, s * 1.2, s * .2); c.fillStyle = lin(c, tx - s * .22, 0, tx + s * .22, 0, [[0, '#E8ECF2'], [.5, '#A8B0BC'], [1, '#5A626E']]); c.fill(); ol(c, s * .05);
      c.fillStyle = '#E8402A'; c.fillRect(tx - s * .22, ty - s * .3, s * .44, s * .14); } c.restore(); }
  return { jetpackOn, guardian, heli, badge, ICON, BADGE, chain, tornado, swarm, iceBlock, snare, snareLoop, quicksand, quicksandFront, bee, ripples };
})();
