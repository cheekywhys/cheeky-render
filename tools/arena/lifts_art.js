// tools/arena/lifts_art.js — «ЛИФТЫ» drawing (world 1920×1080): the background picture (NOT animated, ENGINE card), the lift rails with
// moving chevrons (which way a column goes — readable without sound), glass platforms (clean / cracked / shattering / tipping /
// sinking), the lava warning (bubbles + heat band, 0.7 s) and the jet, embers and ash, smoke puffs, the compact 32-flag board, captions.
// Needs d2/art.js, d2/fr_art.js, d2/fu_art.js, d2/fu_face.js, lib/clib.js (+ flags), lifts_worlds.js, lifts_core.js.
window.LFA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const C = LIFTS_CORE, { grad, rgrad, hexA } = CLIB.U;
  const IMG = {};
  const load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  const seg = (t, a, b) => cl((t - a) / (b - a));

  // ---------------- background: the picture as is (+ blurred/darkened copy for the PICK card) ----------------
  function bg(c, key, o = {}) { const im = IMG[key]; c.save(); if (o.blur) c.filter = `blur(${o.blur}px) brightness(${o.dim ?? 1})`; c.drawImage(im, 0, 0, 1920, 1080); c.restore(); }

  // ---------------- lift rails: a dark iron girder per column, chevrons crawling in the column's direction ----------------
  function rails(c, R, t) {
    const w = C.W_(R);
    for (let k = 0; k < w.cols; k++) { const x = w.colX[k], d = w.dirs[k], v = C.speedOf(w, k);
      c.save();
      // the girder (behind the glass): two thin rails + cross braces, fading into the haze at the bottom
      const g = grad(c, 0, 0, 0, 1080, [[0, 'rgba(28,14,24,.85)'], [.75, 'rgba(40,16,22,.7)'], [1, 'rgba(60,20,10,.15)']]);
      c.fillStyle = g; c.fillRect(x - 13, -10, 6, 1100); c.fillRect(x + 7, -10, 6, 1100);
      c.strokeStyle = 'rgba(30,14,22,.55)'; c.lineWidth = 3; for (let y = -40 + (t * v * d) % 90; y < 1080; y += 90) { c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y + 45); c.moveTo(x + 10, y); c.lineTo(x - 10, y + 45); c.stroke(); }
      // warm edge light from the lava on the rails
      c.fillStyle = grad(c, 0, 400, 0, 1080, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.35)']]); c.fillRect(x - 13, 400, 2, 680); c.fillRect(x + 11, 400, 2, 680);
      // chevrons (▲ up / ▼ down) moving with the platforms — the rule «they move» at a glance
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let n = -1; n < 14; n++) { const y = ((n * 84 + t * v * d) % 1176 + 1176) % 1176 - 48, a = .22 + .14 * sin(t * 3 + n);
        c.strokeStyle = `rgba(255,200,90,${a})`; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 10, y + d * 8); c.lineTo(x, y - d * 4); c.lineTo(x + 10, y + d * 8); c.stroke(); }
      c.restore(); }
  }

  // ---------------- one glass platform (fix1 12.12: a THICK see-through slab) ----------------
  // body: pale blue volume, the lava/background shows through; a bright rim along the top edge; inner refraction streaks;
  // warm lava light on the lower half and a glow under it. Cracks: thin, faint from afar (1 px, alpha .3), readable close up.
  const CRACKS = [[[-.38, -1], [-.2, -.35], [-.3, .2], [-.12, .9]], [[.05, -1], [.16, -.3], [.36, .15], [.5, .85]], [[-.2, -.35], [.16, -.3]], [[.16, -.3], [.3, -.7]]];
  function platform(c, p, t, o = {}) {
    if (p.gone && t - p.breakT > 1.6) return;
    const { x, y, w, h } = p, fadeLow = 1 - seg(y, 960, 1030);
    if (fadeLow <= 0) return;
    if (p.gone) { shards(c, p, t - p.breakT); return; }
    const hw = w / 2, hh = h / 2, warm = .35 + .65 * seg(y, 500, 980);
    c.save(); c.translate(x, y + hh); c.rotate(p.tilt); c.globalAlpha *= fadeLow;
    // bracket to the rail, behind the glass and seen through it
    c.fillStyle = '#2A1820'; c.fillRect(-14, hh - 2, 28, 16); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-14, hh - 2, 28, 16);   // the bracket under the slab (not inside the glass)
    const body = new Path2D(), rr = 7; body.moveTo(-hw + rr, -hh); body.arcTo(hw, -hh, hw, hh, rr); body.arcTo(hw, hh, -hw, hh, rr); body.arcTo(-hw, hh, -hw, -hh, rr); body.arcTo(-hw, -hh, hw, -hh, rr); body.closePath();
    // the volume: light cyan at the top → deeper blue → lava-warm at the bottom (low alpha: the background shows through)
    c.fillStyle = grad(c, 0, -hh, 0, hh, [[0, 'rgba(150,230,255,.50)'], [.3, 'rgba(70,190,240,.36)'], [.75, 'rgba(40,150,220,.34)'], [1, `rgba(255,${140 - 30 * warm | 0},70,${.30 + .25 * warm})`]]); c.fill(body);
    c.save(); c.clip(body); c.globalCompositeOperation = 'lighter';
    // refraction streaks inside the glass (slow drift), a darker inner edge band for thickness
    c.fillStyle = 'rgba(210,250,255,.10)';
    for (let i = 0; i < 2; i++) { const sx = -hw + 40 + i * 80 + 6 * sin(t * .6 + i * 1.7); c.beginPath(); c.moveTo(sx, -hh); c.lineTo(sx + 14, -hh); c.lineTo(sx - 4, hh); c.lineTo(sx - 16, hh); c.closePath(); c.fill(); }
    c.fillStyle = `rgba(255,140,50,${.22 * warm})`; c.fillRect(-hw, hh - 9, w, 9);   // lava light caught in the lower edge
    c.restore();
    // the top face (a thin lit strip) + the bright rim highlight along the top edge, brightest at the left third
    c.fillStyle = 'rgba(190,245,255,.45)'; FRA.rrect(c, -hw + 2, -hh + 1, w - 4, 6, 3); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = grad(c, -hw, 0, hw, 0, [[0, 'rgba(255,255,255,.55)'], [.3, 'rgba(255,255,255,1)'], [.55, 'rgba(230,255,255,.7)'], [1, 'rgba(255,255,255,.45)']]);
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(-hw + 6, -hh + 1.5); c.lineTo(hw - 6, -hh + 1.5); c.stroke();
    const gx = -hw * .35 + hw * .12 * sin(t * .5); c.fillStyle = rgrad(c, gx, -hh + 2, 0, 16, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(gx - 16, -hh - 10, 32, 22);   // the glint
    c.strokeStyle = 'rgba(160,235,255,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-hw + 5, hh - 1.5); c.lineTo(hw - 5, hh - 1.5); c.stroke(); c.restore();
    // cracks: thin and faint (k .3) — a close-up reads them, the wide shot hardly does; on the break they run out from the foot
    if (p.cracked) { const k = o.crackK ?? .42; c.save(); c.clip(body); c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 1;
      for (const L of CRACKS) { c.beginPath(); L.forEach(([u, v], j) => c[j ? 'lineTo' : 'moveTo'](u * hw, v * hh)); c.stroke(); }
      if (o.spread > 0) { c.strokeStyle = `rgba(255,255,255,${.95 * o.spread})`; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, Lr = (18 + 60 * hash(i * 3.1)) * o.spread; c.beginPath(); c.moveTo(o.cx || 0, -hh + 2); c.lineTo((o.cx || 0) + cos(a) * Lr * .6, -hh + 2 + Math.abs(sin(a)) * h * .5 * o.spread); c.lineTo((o.cx || 0) + cos(a) * Lr, -hh + 2 + Math.abs(sin(a + .4)) * h * o.spread); c.stroke(); } }
      c.restore(); }
    c.strokeStyle = 'rgba(20,40,60,.85)'; c.lineWidth = 2.5; c.stroke(body);
    // small iron clips at the ends
    for (const s of [-1, 1]) { c.fillStyle = '#3A2A30'; FRA.rrect(c, s * hw - (s > 0 ? 7 : 0), -hh + 6, 7, h - 12, 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    c.restore();
    // the lava glow under the platform (stronger low down)
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y + h + 6, 0, 120, [[0, `rgba(255,120,30,${.10 + .32 * warm})`], [1, 'rgba(255,120,30,0)']]); c.fillRect(x - 130, y - 10, 260, 150); c.restore();
  }
  function shards(c, p, u) {   // the shattered glass: 16 pieces fall and spin + glitter (white flashes), fade
    c.save(); c.globalAlpha *= 1 - seg(u, .9, 1.6);
    for (let i = 0; i < 16; i++) { const h1 = hash(i * 2.3 + p.i), h2 = hash(i * 5.7 + p.k), sx = p.x - p.w / 2 + p.w * (i + .5) / 16, vx = (h1 - .5) * 180, vy = -70 - 130 * h2;
      const px = sx + vx * u, py = p.y + p.h * (h2 - .2) + vy * u + 600 * u * u, a = h1 * TAU + (h1 - .5) * 14 * u, s = 6 + 10 * h2, q = hash(i * 9.1);
      c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = 'rgba(170,235,255,.55)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(-s, -s * (.2 + .5 * q)); c.lineTo(s * (.5 + .5 * h1), -s * .5); c.lineTo(s * .7 * q, s * (.4 + .4 * h2)); c.lineTo(-s * .4, s * .3); c.closePath(); c.fill(); c.stroke();
      const fl = Math.max(0, sin(u * 22 + i * 2.1)); if (fl > .6) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${(fl - .6) * 2.2})`; const g = s * .9; c.beginPath(); c.moveTo(0, -g); c.lineTo(g * .18, 0); c.lineTo(0, g); c.lineTo(-g * .18, 0); c.closePath(); c.moveTo(-g, 0); c.lineTo(0, g * .18); c.lineTo(g, 0); c.lineTo(0, -g * .18); c.closePath(); c.fill(); }
      c.restore(); }
    // fine glitter dust
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const h1 = hash(i * 1.9 + p.k * 3), h2 = hash(i * 4.4 + p.i), px = p.x + (h1 - .5) * p.w * (1 + u), py = p.y + h2 * 20 + 300 * u * u - 40 * u * h1, tw = Math.max(0, sin(u * 30 + i));
      c.fillStyle = `rgba(255,255,240,${.8 * tw})`; c.fillRect(px - 1.5, py - 1.5, 3, 3); }
    c.restore();
  }

  // ---------------- the lava: warning (bubbles + a heat band) and the jet ----------------
  function lavaWarn(c, s, t) {   // s from LIFTS_CORE.splashes, phase 'warn' (u 0..1) — must read WITHOUT sound: a boiling pool + a hot column
    const x = s.x, k = ease.o(cl(s.u * 1.6)), top = C.W_({ world: 'volcano' }).threat.top, pulse = .5 + .5 * sin(t * 24);
    c.save();
    // the boiling pool at the bottom under the column: a bright swelling dome of lava
    const dome = 34 + 40 * k + 8 * pulse;
    c.fillStyle = rgrad(c, x, 1080, 10, 170, [[0, '#FFF2A0'], [.35, '#FFB020'], [.7, '#FF5A10'], [1, 'rgba(200,40,0,0)']]);
    c.beginPath(); c.ellipse(x, 1084, 150 + 20 * k, dome, 0, PI, TAU); c.fill();
    c.globalCompositeOperation = 'lighter';
    // the danger zone: a pulsing hot column from the lava up to where the jet will reach (heat shimmer bands)
    // soft sides: 11 strips, strongest in the middle (no hard box)
    for (let j = -5; j <= 5; j++) { const fall = 1 - Math.abs(j) / 6;
      c.fillStyle = grad(c, 0, top, 0, 1080, [[0, 'rgba(255,90,20,0)'], [.25, `rgba(255,90,20,${(.12 * k + .08 * k * pulse) * fall * .35})`], [1, `rgba(255,170,40,${(.42 * k + .12 * pulse * k) * fall * .35})`]]);
      c.fillRect(x - 22 * Math.abs(j) - 22, top + 30 * Math.abs(j), 44 * Math.abs(j) + 44, 1080 - top); }
    c.strokeStyle = `rgba(255,200,120,${.22 * k})`; c.lineWidth = 3; for (let n = 0; n < 6; n++) { const y = 1080 - ((t * 260 + n * 70) % 400); c.beginPath(); for (let xx = -90; xx <= 90; xx += 10) c[xx === -90 ? 'moveTo' : 'lineTo'](x + xx, y + 6 * sin(xx * .08 + t * 14)); c.stroke(); }
    c.fillStyle = rgrad(c, x, 1060, 0, 260, [[0, `rgba(255,220,90,${.7 * k})`], [1, 'rgba(255,120,20,0)']]); c.fillRect(x - 280, 780, 560, 320);
    c.restore();
    // big bubbles: grow out of the pool and pop
    // bubbles of LAVA (not coins): red-orange skin, a hot yellow heart, a dark crust rim; they swell on the dome and burst into a ring
    for (let i = 0; i < 12; i++) { const ph = (t * (1.8 + hash(i) * 1.4) + hash(i * 3.3)) % 1, bx = x + (hash(i * 7.1) - .5) * 220, by = 1082 - dome * (.35 + .5 * hash(i * 1.9)), R = (7 + 15 * hash(i * 4.4)) * Math.sqrt(ph) * (.4 + .8 * k);
      if (ph > .88) { const pu = (ph - .88) / .12; c.strokeStyle = `rgba(255,190,70,${.9 * (1 - pu)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(bx, by, R * (1 + 1.2 * pu), R * (.5 + .6 * pu), 0, 0, TAU); c.stroke(); continue; }
      c.fillStyle = rgrad(c, bx - R * .2, by - R * .25, R * .1, R, [[0, '#FFE070'], [.45, '#FF8A1E'], [1, '#C8300A']]); c.strokeStyle = 'rgba(90,10,0,.9)'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(bx, by, R, PI * 1.02, TAU * .99); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,245,200,.75)'; c.beginPath(); c.ellipse(bx - R * .35, by - R * .5, R * .22, R * .12, -.5, 0, TAU); c.fill(); }
    // a few hot drops spitting up, higher and higher (the jet is coming)
    for (let i = 0; i < 6; i++) { const u = (t * 2.4 + hash(i * 9.3)) % 1, dx = x + (hash(i * 2.9) - .5) * 170, dy = 1050 - (60 + 180 * k) * 4 * u * (1 - u), rr = 3 + 3 * hash(i);
      c.fillStyle = i % 2 ? '#FFC030' : '#FF6A14'; c.beginPath(); c.ellipse(dx, dy, rr, rr * 1.5, 0, 0, TAU); c.fill(); }
  }
  function lavaJet(c, s, t) {   // phase 'hit' / 'fade': top = how high it reaches now
    const x = s.x, top = s.top, hw = s.half; if (top > 1080) return;
    c.save();
    const wob = y => 14 * sin(y * .03 + t * 18) + 8 * sin(y * .07 - t * 11);
    const body = (wd, cols) => { c.fillStyle = grad(c, 0, top, 0, 1080, cols); c.beginPath(); c.moveTo(x - wd + wob(1080), 1090);
      for (let y = 1080; y >= top; y -= 24) c.lineTo(x - wd * (.75 + .25 * (y - top) / (1080 - top + 1)) + wob(y), y);
      c.quadraticCurveTo(x, top - 40, x + wd * .75 + wob(top + 7), top);
      for (let y = top; y <= 1080; y += 24) c.lineTo(x + wd * (.75 + .25 * (y - top) / (1080 - top + 1)) + wob(y + 7), y); c.closePath(); c.fill(); };
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, (top + 1080) / 2, 0, 380, [[0, 'rgba(255,150,40,.55)'], [1, 'rgba(255,120,20,0)']]); c.fillRect(x - 400, top - 160, 800, 1400 - top);
    c.globalCompositeOperation = 'source-over';
    c.save(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(90,10,0,.95)'; c.lineWidth = 6;
    body(hw, [[0, '#FF5A14'], [.5, '#E8320A'], [1, '#B81E06']]); c.stroke(); c.restore();
    body(hw * .7, [[0, '#FFB428'], [1, '#FF7414']]);
    body(hw * .34, [[0, '#FFFBD0'], [1, '#FFD848']]);
    // bright streaks racing up inside the jet (it moves fast) + dark crust flecks
    c.save(); c.beginPath(); c.rect(x - hw, top, 2 * hw, 1080 - top); c.clip(); c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const sx = x + (hash(i * 3.7) - .5) * hw * 1.5, L = 50 + 70 * hash(i), y = 1080 - ((t * 900 + i * 97) % (1180 - top)); c.strokeStyle = i % 3 ? 'rgba(255,250,200,.75)' : 'rgba(150,25,0,.55)'; c.lineWidth = i % 3 ? 6 : 8;
      c.beginPath(); c.moveTo(sx + wob(y) * .4, y); c.lineTo(sx + wob(y + L) * .4, y + L); c.stroke(); }
    c.restore();
    // crown of blobs + flying drops
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + (hash(i * 3.1) - .5) * 2.4, u = (t * 2.4 + hash(i)) % 1, d = 30 + 120 * u, bx = x + cos(a) * d, by = top + 10 + sin(a) * d + 220 * u * u;
      c.fillStyle = i % 2 ? '#FFD040' : '#FF6A10'; c.strokeStyle = 'rgba(90,10,0,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, (10 - 6 * u) * (1 + hash(i * 7)), 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }

  // ---------------- embers & ash (light, never over the faces for long) ----------------
  function embers(c, t, n = 34) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const sp = 30 + 50 * hash(i * 1.7), x = (hash(i) * 2100 + 40 * sin(t * .8 + i)) % 2000 - 40, y = 1100 - ((hash(i * 2.3) * 1200 + t * sp) % 1200), tw = .5 + .5 * sin(t * 6 + i * 2);
      if (i % 3 === 0) { c.fillStyle = `rgba(90,70,80,${.25 + .15 * tw})`; c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; continue; }
      c.fillStyle = `rgba(255,${150 + 60 * tw},60,${.45 + .4 * tw})`; c.beginPath(); c.ellipse(x, y, 2 + 1.5 * tw, 3.5 + 2 * tw, .3 * sin(t + i), 0, TAU); c.fill(); }
    c.restore();
  }
  // ---------------- smoke puff (a fall into the lava, a soot hit) ----------------
  function puff(c, x, y, u, s = 1, lava = true) {
    if (u <= 0 || u >= 1) return; c.save();
    if (lava) for (let i = 0; i < 9; i++) { const a = -PI / 2 + (hash(i * 4.1) - .5) * 2.2, d = 120 * ease.o(u) * (.5 + hash(i)), bx = x + cos(a) * d, by = y + sin(a) * d * .8 + 260 * u * u;
      c.fillStyle = i % 2 ? '#FFC030' : '#FF5A10'; c.globalAlpha = 1 - u; c.beginPath(); c.arc(bx, by, 7 * s * (1 - u * .5), 0, TAU); c.fill(); }
    for (let i = 0; i < 7; i++) { const a = PI + i * .52 - .3, d = (16 + 50 * ease.o(u)) * s, bx = x + cos(a) * d * .9, by = y - 30 * u * s + sin(a) * d * .45 - 50 * u * s;
      c.globalAlpha = .8 * (1 - u); c.fillStyle = i % 2 ? '#6E6070' : '#8A7C88'; c.beginPath(); c.arc(bx, by, (16 + 24 * u) * s, 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------------- board: «LEFT: N» + 32 flags (8×4), grey + red X when out; inside 5 % of the edges ----------------
  function board(c, ids, out, t, o = {}) {
    const X = 1436, Y = 58, Wd = 388, cols = 8, fw = 38, fh = 26, gx = 9, gy = 8, H = 74 + Math.ceil(ids.length / cols) * (fh + gy) + 6;
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(30,8,14,.72)'; FRA.rrect(c, X, Y, Wd, H, 18); c.fill(); c.strokeStyle = 'rgba(255,150,60,.7)'; c.lineWidth = 3; c.stroke();
    const left = ids.filter(id => !(out[id] != null && t >= out[id])).length, last = Math.max(-9, ...ids.map(id => out[id] != null && t >= out[id] ? out[id] : -9)), pop = cl(1 - (t - last) / .5);
    const sc = 1 + .2 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(X + Wd / 2, Y + 38); c.scale(sc, sc); label(c, `LEFT: ${left}`, 0, 0, 40, { fill: pop > .3 ? '#FFD21A' : '#FFFFFF' }); c.restore();
    ids.forEach((id, i) => { const cx = X + 16 + (i % cols) * (fw + gx), cy = Y + 70 + Math.floor(i / cols) * (fh + gy), te = out[id], u = te != null ? cl((t - te) / .8) : 0;
      c.save(); FRA.rrect(c, cx, cy, fw, fh, 4); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, cy, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, cy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,30,${.4 * u})`; c.fillRect(cx, cy, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; FRA.rrect(c, cx, cy, fw, fh, 4); c.stroke();
      if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 4.5; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 6;
        c.beginPath(); c.moveTo(cx - 2, cy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(cy - 2, cy + fh + 2, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, cy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(cy + fh + 2, cy - 2, s2)); c.stroke(); } c.restore(); }
      // the ball that is out right now: its flag pulses before the X
      if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 3; FRA.rrect(c, cx - 3, cy - 3, fw + 6, fh + 6, 5); c.stroke(); } });
    c.restore();
  }
  function label(c, s, x, y, size, o = {}) {
    c.save(); c.font = `900 ${size}px "Arial Black"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(s).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x0 + w / 2, y, 0, w * .6, [[0, o.glow], [1, 'rgba(0,0,0,0)']]); c.fillRect(x0 - 80, y - size * 1.6, w + 160, size * 3.2); c.restore(); }
    c.lineWidth = size * .22; c.strokeStyle = o.stroke || '#2A0A10'; c.strokeText(s, x, y + size * .04);
    c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y + size * .04);
    if (window.TL && TL.text) TL.text(c, s, x0, y - size * .55, x0 + w, y + size * .55);
    c.restore(); return w;
  }
  return { IMG, load, bg, rails, platform, shards, lavaWarn, lavaJet, embers, puff, board, label };
})();
