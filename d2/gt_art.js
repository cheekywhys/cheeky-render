// d2/gt_art.js — greece_turkey_1 «Greece vs Turkey: Constantinople»: the props and sets of the video (all new, drawn «на максимум»).
// Street of Istanbul (sky, the Bosphorus with a domed skyline, gulls, cobbles, the road-sign post), the baklava tray (layers, pistachio,
// syrup glints, bitten pieces), the fez with a swinging tassel, the hoplite kit (Corinthian helmet + red crest, round bronze shield with the
// Greek cross, spear, red cape), the Byzantium ball (purple field, golden double-headed eagle, crown with pendants), the 1453 walls and the
// bronze bombard, the two road signs. All in px of the 1080×1920 frame unless said; ball props are FUF layers (c, r) in ball-local units.
window.GTA = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const ink = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ===================================================================================================================
  // STREET (Istanbul): o = { gy: ground line y, dark: 0..1, red: 0..1 (memory tint) }
  // ===================================================================================================================
  function gull(c, x, y, s, ph) {
    const f = sin(ph); c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = '#FBFBF7'; c.strokeStyle = '#3A3A48'; c.lineWidth = s * .09;
    c.beginPath(); c.moveTo(-s, -s * .25 * f); c.quadraticCurveTo(-s * .45, -s * (.55 + .3 * f), 0, 0); c.quadraticCurveTo(s * .45, -s * (.55 + .3 * f), s, -s * .25 * f);
    c.quadraticCurveTo(s * .45, -s * (.25 + .2 * f), 0, s * .12); c.quadraticCurveTo(-s * .45, -s * (.25 + .2 * f), -s, -s * .25 * f); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2A2A33'; c.beginPath(); c.arc(-s * .95, -s * .25 * f, s * .08, 0, TAU); c.arc(s * .95, -s * .25 * f, s * .08, 0, TAU); c.fill();
    c.restore();
  }
  function skyline(c, y0, a = 1) {   // the far shore: hills + a big domed mosque with 4 minarets + a second smaller one + a tower (Galata-like)
    c.save(); c.globalAlpha *= a;
    const hz = '#8FA6C9', hz2 = '#A9BCD8';
    c.fillStyle = hz2; c.beginPath(); c.moveTo(-50, y0); for (let x = -50; x <= 1130; x += 40) c.lineTo(x, y0 - 40 - 30 * sin(x * .006) - 18 * sin(x * .017 + 1)); c.lineTo(1130, y0 + 10); c.lineTo(-50, y0 + 10); c.fill();
    c.fillStyle = hz;
    const dome = (cx, by, R, mins) => {   // a mosque: drum, the big dome, half domes, minarets
      c.beginPath(); c.rect(cx - R * 1.5, by - R * .55, R * 3, R * .6); c.fill();
      c.beginPath(); c.ellipse(cx - R * .95, by - R * .55, R * .55, R * .42, 0, PI, TAU); c.fill(); c.beginPath(); c.ellipse(cx + R * .95, by - R * .55, R * .55, R * .42, 0, PI, TAU); c.fill();
      c.beginPath(); c.rect(cx - R * .7, by - R * 1.0, R * 1.4, R * .5); c.fill();
      c.beginPath(); c.ellipse(cx, by - R * 1.0, R * .78, R * .62, 0, PI, TAU); c.fill(); c.fillRect(cx - R * .03, by - R * 1.85, R * .06, R * .25);
      for (const m of mins) { const mx = cx + m * R; c.fillRect(mx - R * .045, by - R * 2.2, R * .09, R * 2.2); c.beginPath(); c.moveTo(mx - R * .06, by - R * 2.2); c.lineTo(mx, by - R * 2.55); c.lineTo(mx + R * .06, by - R * 2.2); c.fill(); c.fillRect(mx - R * .08, by - R * 1.6, R * .16, R * .05); }
    };
    dome(300, y0 - 34, 62, [-1.9, -1.55, 1.55, 1.9]); dome(760, y0 - 26, 40, [-1.5, 1.5]);
    c.fillRect(948, y0 - 150, 26, 130); c.beginPath(); c.moveTo(940, y0 - 150); c.lineTo(961, y0 - 196); c.lineTo(982, y0 - 150); c.fill();
    c.restore();
  }
  function street(c, T, o = {}) {
    const gy = o.gy || 1400, dk = o.dark || 0;
    // sky
    c.fillStyle = grad(c, 0, 0, 0, gy - 420, [[0, '#3E7FD6'], [.55, '#7FB6EC'], [1, '#FFD9A8']]); c.fillRect(-200, -200, 1480, gy);
    c.fillStyle = rgrad(c, 880, 260, 10, 520, [[0, 'rgba(255,246,214,.9)'], [.18, 'rgba(255,236,190,.45)'], [1, 'rgba(255,236,190,0)']]); c.fillRect(-200, -200, 1480, gy);
    // soft clouds drifting
    for (let i = 0; i < 5; i++) { const x = ((hash(i * 3.1) * 1500 + T * (12 + 6 * i)) % 1500) - 220, y = 170 + i * 95 + 40 * hash(i * 7), s = 70 + 40 * hash(i * 1.7);
      c.fillStyle = 'rgba(255,255,255,.72)'; for (const [dx, dy, rr] of [[-1, .1, .55], [-.35, -.25, .75], [.35, -.1, .65], [.95, .12, .45]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); c.fill(); } }
    // the Bosphorus band + far shore
    const wy = gy - 470;
    skyline(c, wy, 1);
    c.fillStyle = grad(c, 0, wy, 0, wy + 150, [[0, '#4D93C9'], [1, '#2C6FA8']]); c.fillRect(-200, wy, 1480, 150);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = ((hash(i) * 1300 + T * 25 * (hash(i * 2) > .5 ? 1 : -.6)) % 1300) - 110, y = wy + 18 + hash(i * 5) * 120, L = 18 + 30 * hash(i * 3), a = .5 + .5 * sin(T * 2 + i);
      c.globalAlpha = a; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y); c.stroke(); } c.globalAlpha = 1;
    // a ferry crossing slowly
    { const fx = ((T * 30 + 200) % 1500) - 200, fy = wy + 70; c.fillStyle = '#F4F0E6'; c.beginPath(); c.moveTo(fx - 70, fy); c.lineTo(fx + 80, fy); c.lineTo(fx + 62, fy + 22); c.lineTo(fx - 58, fy + 22); c.closePath(); c.fill(); c.strokeStyle = '#2B3A55'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#DCE6F0'; c.fillRect(fx - 40, fy - 22, 80, 22); c.strokeRect(fx - 40, fy - 22, 80, 22); c.fillStyle = '#C8102E'; c.fillRect(fx - 6, fy - 40, 12, 18);
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(fx - 85, fy + 18, 30, 6, 0, 0, TAU); c.fill(); }
    // quay wall + railing
    c.fillStyle = '#C9B99A'; c.fillRect(-200, wy + 150, 1480, 46); c.fillStyle = '#A8977A'; c.fillRect(-200, wy + 190, 1480, 8);
    c.strokeStyle = '#3A3346'; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, wy + 118); c.lineTo(1280, wy + 118); c.stroke();
    for (let x = -180; x < 1280; x += 90) { c.beginPath(); c.moveTo(x, wy + 118); c.lineTo(x, wy + 150); c.stroke(); }
    // gulls
    for (let i = 0; i < 4; i++) { const x = ((hash(i * 9.3) * 1400 + T * (60 + 25 * i)) % 1400) - 160, y = 300 + 120 * hash(i * 4.1) + 20 * sin(T * 1.3 + i); gull(c, x, y, 22 + 8 * hash(i), T * 7 + i * 2); }
    // the street: sidewalk + cobbles in perspective
    const sy = wy + 198;
    c.fillStyle = grad(c, 0, sy, 0, 1920, [[0, '#B9A58A'], [.25, '#A48E72'], [1, '#7D6A55']]); c.fillRect(-200, sy, 1480, 1920 - sy + 200);
    c.strokeStyle = 'rgba(60,45,35,.35)'; c.lineWidth = 3;
    for (let row = 0; row < 26; row++) { const u = row / 26, y = sy + (1920 - sy) * u * u * 1.1 + 6, h = 8 + 70 * u; if (y > 2050) break; const off = (row % 2) * .5, w = 40 + 120 * u;
      c.globalAlpha = .9; c.beginPath(); c.moveTo(-200, y); c.lineTo(1280, y); c.stroke();
      for (let k = -8; k < 16; k++) { const x = 540 + (k + off - 4) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - 540) * .04, y + h); c.stroke(); } }
    c.globalAlpha = 1;
    // a sunny warm light + a soft shadow band at the bottom
    c.fillStyle = grad(c, 0, gy - 200, 0, 1920, [[0, 'rgba(255,220,160,0)'], [1, 'rgba(40,20,30,.35)']]); c.fillRect(-200, gy - 200, 1480, 2200 - gy);
    if (dk > 0) { c.fillStyle = `rgba(10,6,20,${.6 * dk})`; c.fillRect(-300, -300, 1680, 2600); }
  }
  // the sign post (pole from the ground to the plate); sign = { text, kind: 'ist' | 'con', x, y (plate centre), w, rot, a }
  function roadSign(c, s) {
    const big = s.kind === 'con', w = s.w, h = w * (big ? .3 : .26);
    c.save(); c.translate(s.x, s.y); c.rotate(s.rot || 0); c.globalAlpha *= s.a ?? 1;
    c.fillStyle = 'rgba(20,10,30,.35)'; rrect(c, -w / 2 + 10, -h / 2 + 14, w, h, h * .12); c.fill();
    if (big) {
      rrect(c, -w / 2, -h / 2, w, h, h * .14); c.fillStyle = grad(c, 0, -h / 2, 0, h / 2, [[0, '#FFE58A'], [.5, '#E0A82A'], [1, '#9C6A10']]); c.fill(); ink(c, 6);
      const m = h * .11; rrect(c, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, h * .08); c.fillStyle = grad(c, 0, -h / 2, 0, h / 2, [[0, '#7A2AA8'], [1, '#4B1170']]); c.fill(); c.lineWidth = 4; c.strokeStyle = '#FFE8A0'; c.stroke();
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.fillStyle = '#FFE8A0'; c.beginPath(); c.arc(sx * (w / 2 - m * .5), sy * (h / 2 - m * .5), m * .28, 0, TAU); c.fill(); c.strokeStyle = '#7A5208'; c.lineWidth = 2; c.stroke(); }
    } else {
      rrect(c, -w / 2, -h / 2, w, h, h * .12); c.fillStyle = grad(c, 0, -h / 2, 0, h / 2, [[0, '#2F74D0'], [1, '#13499A']]); c.fill(); ink(c, 6);
      const m = h * .08; rrect(c, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, h * .08); c.lineWidth = h * .045; c.strokeStyle = '#FFFFFF'; c.stroke();
    }
    // letters (lettering of a prop: decor, not a caption)
    const fs = big ? h * .42 : h * .5; c.font = `${fs}px Anton, "Arial Black", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    let tw = c.measureText(s.text).width, sc = Math.min(1, (w * .86) / tw); c.save(); c.scale(sc, 1);
    c.fillStyle = big ? '#FFF3C4' : '#FFFFFF'; if (big) { c.lineWidth = fs * .12; c.strokeStyle = '#3A0E52'; c.strokeText(s.text, 0, h * .03); } c.fillText(s.text, 0, h * .03); c.restore();
    // gloss
    c.save(); rrect(c, -w / 2, -h / 2, w, h, h * .12); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w * .1, -h / 2); c.lineTo(-w * .15, h / 2); c.lineTo(-w / 2, h / 2); c.fill(); c.restore();
    if (window.TL) TL.box(c, s.kind === 'con' ? 'sign_con' : 'sign_ist', -w / 2, -h / 2, w / 2, h / 2);
    c.restore();
    return h;
  }
  function pole(c, x, y0, y1) { c.fillStyle = grad(c, x - 12, 0, x + 12, 0, [[0, '#5D6674'], [.4, '#B8C2CE'], [1, '#4A525E']]); c.fillRect(x - 11, y0, 22, y1 - y0); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x - 11, y0, 22, y1 - y0);
    c.fillStyle = '#3B4350'; c.beginPath(); c.ellipse(x, y1, 30, 9, 0, 0, TAU); c.fill(); }

  // ===================================================================================================================
  // BAKLAVA: a round copper tray in 3/4 view with diamond pieces; o = { eaten: Set of indices, empty, tilt, t }
  // ===================================================================================================================
  const BK_PIECES = (() => { const out = []; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const u = (i + (j % 2 ? .5 : 0)) * .27, v = j * .3; if (u * u / .72 + v * v / .55 < 1) out.push([u, v]); } return out; })();
  function piece(c, x, y, s, o = {}) {   // one diamond, s = half-diagonal (px), 3/4 view: top face + layered side
    const sq = .55, th = s * .38, bite = o.bite || 0;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    const top = [[0, -s * sq], [s, 0], [0, s * sq], [-s, 0]];
    // side (layers): the front two edges dropped by th
    c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, s * sq); c.lineTo(s, 0); c.lineTo(s, th); c.lineTo(0, s * sq + th); c.lineTo(-s, th); c.closePath();
    c.fillStyle = '#D9952F'; c.fill();
    c.save(); c.clip(); c.strokeStyle = '#FFE3A0'; c.lineWidth = Math.max(1, s * .05); for (let k = 1; k < 5; k++) { const dy = th * k / 5; c.beginPath(); c.moveTo(-s, dy); c.lineTo(0, s * sq + dy); c.lineTo(s, dy); c.stroke(); }
    c.strokeStyle = '#8A4E12'; c.lineWidth = Math.max(1, s * .03); for (let k = 1; k < 5; k++) { const dy = th * (k + .5) / 5; c.beginPath(); c.moveTo(-s, dy); c.lineTo(0, s * sq + dy); c.lineTo(s, dy); c.stroke(); } c.restore();
    c.lineWidth = Math.max(1.5, s * .07); c.strokeStyle = '#5A2C08'; c.stroke();
    // top face (bitten: a scalloped bite out of the right corner)
    const P = new Path2D(); P.moveTo(...top[0]);
    if (bite > 0) { const bx = s * (1 - .55 * bite); P.lineTo(bx, -s * sq * (1 - bx / s)); for (let k = 0; k <= 3; k++) { const a = -1.1 + k * .73; P.quadraticCurveTo(bx - s * .22 * bite, k * s * .1 * bite, bx + cos(a) * s * .05, (k - 1.5) * s * .16 * bite); } P.lineTo(bx, s * sq * (1 - bx / s)); }
    else P.lineTo(...top[1]);
    P.lineTo(...top[2]); P.lineTo(...top[3]); P.closePath();
    c.fillStyle = grad(c, -s, -s * sq, s, s * sq, [[0, '#F3C25A'], [.5, '#E3A23D'], [1, '#C77C22']]); c.fill(P);
    c.save(); c.clip(P);
    c.strokeStyle = 'rgba(150,80,10,.45)'; c.lineWidth = Math.max(1, s * .035); for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(-s + k * s * .3, -s); c.lineTo(k * s * .3 + s * .4, s); c.stroke(); }
    // pistachio crumbs (green) + syrup glints
    for (let k = 0; k < 7; k++) { const px = (hash(k * 3.3 + (o.seed || 0)) - .5) * s * 1.1, py = (hash(k * 5.1 + (o.seed || 0)) - .5) * s * .5; c.fillStyle = k % 2 ? '#6FB23A' : '#3F8A2A'; c.beginPath(); c.ellipse(px, py, s * .09, s * .06, k, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-s * .3, -s * .14, s * .2, s * .05, -.4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,240,190,.55)'; c.beginPath(); c.ellipse(s * .2, s * .08, s * .1, s * .03, -.4, 0, TAU); c.fill();
    c.restore();
    c.lineWidth = Math.max(1.5, s * .07); c.strokeStyle = '#5A2C08'; c.stroke(P);
    if (bite > 0) { c.fillStyle = '#FFE7A6'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(s * (1 - .55 * bite) - s * .1, (k - 1) * s * .14 * bite, s * .045, 0, TAU); c.fill(); } }
    c.restore();
  }
  function tray(c, x, y, w, o = {}) {
    const h = w * .42, t = o.t || 0;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    // rim (copper) + base
    c.fillStyle = 'rgba(30,10,10,.3)'; c.beginPath(); c.ellipse(6, h * .62, w * .52, h * .5, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, h * .1, w / 2, h / 2, 0, 0, TAU); c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, [[0, '#8C4A1E'], [.35, '#E9A06A'], [.6, '#C4733C'], [1, '#6E3514']]); c.fill(); ink(c, Math.max(2, w * .012));
    c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); c.fillStyle = grad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, '#F2B27A'], [.5, '#D0864C'], [1, '#9A5426']]); c.fill(); ink(c, Math.max(2, w * .012));
    c.beginPath(); c.ellipse(0, h * .02, w * .44, h * .4, 0, 0, TAU); c.fillStyle = grad(c, 0, -h / 2, 0, h / 2, [[0, '#B86A34'], [1, '#E7A672']]); c.fill(); c.strokeStyle = 'rgba(90,40,10,.6)'; c.lineWidth = Math.max(1, w * .006); c.stroke();
    // engraved ring
    c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = Math.max(1, w * .006); c.beginPath(); c.ellipse(0, h * .02, w * .47, h * .44, 0, 0, TAU); c.stroke();
    if (!o.empty) {
      const s = w * .085, ord = BK_PIECES.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]);
      for (const [[u, v], i] of ord) { if (o.eaten && o.eaten.has(i)) continue; piece(c, u * w * .5, v * h * .5 - s * .15, s, { seed: i }); }
      // syrup shine sweeping
      c.save(); c.beginPath(); c.ellipse(0, h * .02, w * .44, h * .4, 0, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter';
      const sx = ((t * .35) % 1.6 - .8) * w; c.fillStyle = grad(c, sx - w * .15, 0, sx + w * .15, 0, [[0, 'rgba(255,230,160,0)'], [.5, 'rgba(255,230,160,.35)'], [1, 'rgba(255,230,160,0)']]); c.fillRect(-w, -h, 2 * w, 2 * h); c.restore();
    }
    // rim highlight
    c.strokeStyle = 'rgba(255,240,215,.8)'; c.lineWidth = Math.max(1.5, w * .01); c.beginPath(); c.ellipse(0, 0, w * .48, h * .46, 0, PI * 1.05, PI * 1.6); c.stroke();
    if (window.TL && o.id) TL.box(c, o.id, -w / 2, -h / 2, w / 2, h * .6);
    c.restore();
  }
  function crumbs(c, x, y, u, n = 8, seed = 0) {   // falling crumbs after a bite, age u (s)
    if (u < 0 || u > .9) return;
    for (let i = 0; i < n; i++) { const a = -PI / 2 + (hash(i + seed) - .5) * 2.4, v = 180 + 160 * hash(i * 3 + seed), px = x + cos(a) * v * u, py = y + sin(a) * v * u + 900 * u * u;
      c.fillStyle = i % 3 ? '#E8B04E' : '#5FA63A'; c.globalAlpha = 1 - u / .9; c.beginPath(); c.ellipse(px, py, 6, 4, i, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }

  // ===================================================================================================================
  // FEZ (Turkey): red felt truncated cone + black tassel on a cord swinging (sw = extra swing from motion)
  // ===================================================================================================================
  const fez = (t, sw = 0, tilt = -.12) => (c, r) => {
    c.save(); c.translate(.08 * r, -.78 * r); c.rotate(tilt);
    const bw = .46 * r, tw = .34 * r, H = .5 * r;
    const P = new Path2D(); P.moveTo(-bw, 0); P.lineTo(-tw, -H); P.quadraticCurveTo(0, -H - .06 * r, tw, -H); P.lineTo(bw, 0); P.quadraticCurveTo(0, .12 * r, -bw, 0); P.closePath();
    c.fillStyle = grad(c, -bw, 0, bw, 0, [[0, '#8E0F1E'], [.3, '#D62235'], [.55, '#C11A2C'], [1, '#6E0A16']]); c.fill(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .02 * r; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * .12 * r, 0); c.lineTo(k * .09 * r, -H); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-.2 * r, -.25 * r, .06 * r, .2 * r, .15, 0, TAU); c.fill(); c.restore();
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(P);
    c.beginPath(); c.ellipse(0, -H, tw, .07 * r, 0, 0, TAU); c.fillStyle = '#A3142A'; c.fill(); c.stroke();
    // tassel: cord from the top centre over the side, swinging
    const a = .5 + .35 * sin(t * 5.2) + sw, cx = 0, cy = -H - .02 * r, L = .42 * r, tx = cx + sin(a) * L, ty = cy + cos(a) * L * .6 + .05 * r;
    c.strokeStyle = '#111'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + sin(a) * L * .5, cy - .06 * r, tx, ty); c.stroke();
    c.save(); c.translate(tx, ty); c.rotate(-a * .8);
    c.fillStyle = '#141018'; c.beginPath(); c.moveTo(-.04 * r, 0); c.lineTo(.04 * r, 0); c.lineTo(.09 * r, .26 * r); c.quadraticCurveTo(0, .3 * r, -.09 * r, .26 * r); c.closePath(); c.fill();
    c.strokeStyle = '#3A3040'; c.lineWidth = .012 * r; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * .01 * r, .02 * r); c.lineTo(k * .028 * r, .27 * r); c.stroke(); }
    c.fillStyle = '#2A2230'; c.beginPath(); c.arc(0, 0, .05 * r, 0, TAU); c.fill(); c.restore();
    c.restore();
  };

  // ===================================================================================================================
  // HOPLITE (Greece): k = 0..1 arrival of each part (fly-in done = 1); positions in ball units
  // ===================================================================================================================
  const BRZ = [[0, '#FFE29A'], [.3, '#E0A63C'], [.7, '#B0721E'], [1, '#6E4210']];
  const helmet = (t, k = 1, sway = 0) => (c, r) => {
    if (k <= 0) return; const d = (1 - ease.o(k)) * -2.4 * r, sp = (1 - k) * 2.5;
    c.save(); c.translate(0, d); c.rotate(sp);
    // crest (red horsehair on a holder), swaying
    const cw = sin(t * 3.4) * .06 + sway;
    c.save(); c.translate(0, -.98 * r); c.rotate(cw);
    const C = new Path2D(); C.moveTo(-.62 * r, .22 * r); C.quadraticCurveTo(-.55 * r, -.42 * r, 0, -.46 * r); C.quadraticCurveTo(.62 * r, -.44 * r, .78 * r, .05 * r); C.quadraticCurveTo(.7 * r, .3 * r, .5 * r, .38 * r);
    C.quadraticCurveTo(.4 * r, -.16 * r, 0, -.18 * r); C.quadraticCurveTo(-.36 * r, -.16 * r, -.44 * r, .3 * r); C.closePath();
    c.fillStyle = grad(c, 0, -.46 * r, 0, .3 * r, [[0, '#F0303A'], [.6, '#B5121F'], [1, '#7A0A14']]); c.fill(C);
    c.save(); c.clip(C); c.strokeStyle = 'rgba(80,0,10,.45)'; c.lineWidth = .02 * r; for (let i = 0; i < 16; i++) { const a = -2.7 + i * .16; c.beginPath(); c.moveTo(cos(a) * .2 * r, sin(a) * .2 * r); c.lineTo(cos(a) * .7 * r, sin(a) * .5 * r - .05 * r); c.stroke(); } c.restore();
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(C);
    c.fillStyle = grad(c, -.1 * r, 0, .1 * r, 0, BRZ); c.beginPath(); c.rect(-.08 * r, -.05 * r, .16 * r, .3 * r); c.fill(); c.lineWidth = .03 * r; c.stroke();
    c.restore();
    // the bronze bowl: down to the brow line, a nose guard between the eyes, cheek pieces at the far sides
    const H = new Path2D(); H.moveTo(-1.03 * r, -.2 * r); H.quadraticCurveTo(-1.05 * r, -1.08 * r, 0, -1.1 * r); H.quadraticCurveTo(1.05 * r, -1.08 * r, 1.03 * r, -.2 * r);
    H.lineTo(.98 * r, .12 * r); H.quadraticCurveTo(.9 * r, .26 * r, .82 * r, .14 * r); H.lineTo(.6 * r, -.38 * r); H.quadraticCurveTo(.3 * r, -.48 * r, .1 * r, -.4 * r);
    H.lineTo(.06 * r, -.05 * r); H.quadraticCurveTo(0, .02 * r, -.06 * r, -.05 * r); H.lineTo(-.1 * r, -.4 * r); H.quadraticCurveTo(-.3 * r, -.48 * r, -.6 * r, -.38 * r);
    H.lineTo(-.82 * r, .14 * r); H.quadraticCurveTo(-.9 * r, .26 * r, -.98 * r, .12 * r); H.closePath();
    c.fillStyle = grad(c, -r, -r, r, .2 * r, BRZ); c.fill(H);
    c.save(); c.clip(H); c.fillStyle = 'rgba(255,255,230,.5)'; c.beginPath(); c.ellipse(-.45 * r, -.78 * r, .3 * r, .1 * r, -.5, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(110,60,10,.55)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.95 * r, -.5 * r); c.quadraticCurveTo(0, -.66 * r, .95 * r, -.5 * r); c.stroke(); c.restore();
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(H);
    c.restore();
  };
  // the shield (aspis) held on the left arm: (x, y) centre in ball units, R radius, face = blue field + white cross on bronze rim
  function shield(c, x, y, R, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.sx ?? .92, 1);
    c.fillStyle = 'rgba(20,10,30,.3)'; c.beginPath(); c.arc(R * .08, R * .1, R, 0, TAU); c.fill();
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = grad(c, -R, -R, R, R, BRZ); c.fill(); c.lineWidth = R * .07; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(0, 0, R * .8, 0, TAU); c.fillStyle = grad(c, 0, -R, 0, R, [[0, '#2F7BE0'], [1, '#0B3F8F']]); c.fill(); c.lineWidth = R * .045; c.stroke();
    c.fillStyle = '#FFFFFF'; c.fillRect(-R * .12, -R * .62, R * .24, R * 1.24); c.fillRect(-R * .62, -R * .12, R * 1.24, R * .24); c.strokeStyle = 'rgba(0,30,80,.35)'; c.lineWidth = R * .02; c.strokeRect(-R * .12, -R * .62, R * .24, R * 1.24); c.strokeRect(-R * .62, -R * .12, R * 1.24, R * .24);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.fillStyle = '#FFE7A0'; c.beginPath(); c.arc(cos(a) * R * .9, sin(a) * R * .9, R * .035, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-R * .42, -R * .5, R * .3, R * .1, -.7, 0, TAU); c.fill();
    if (o.glint > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, -R * .3, -R * .4, 0, R * .9, [[0, `rgba(255,255,230,${o.glint})`], [1, 'rgba(255,255,230,0)']]); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); }
    c.restore();
  }
  function spear(c, x0, y0, x1, y1, w) {   // shaft from butt (x0,y0) to the tip end (x1,y1)
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = w * 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(L - w * 3, 0); c.stroke();
    c.strokeStyle = '#8A5A2B'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(0, -w * .2); c.lineTo(L - w * 3, -w * .2); c.stroke();
    const P = new Path2D(); P.moveTo(L - w * 4, -w * 1.1); P.quadraticCurveTo(L - w * .5, -w * 1.4, L + w * 3.2, 0); P.quadraticCurveTo(L - w * .5, w * 1.4, L - w * 4, w * 1.1); P.closePath();
    c.fillStyle = grad(c, 0, -w * 1.4, 0, w * 1.4, BRZ); c.fill(P); c.lineWidth = w * .35; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(P);
    c.strokeStyle = 'rgba(110,60,10,.7)'; c.lineWidth = w * .2; c.beginPath(); c.moveTo(L - w * 3.5, 0); c.lineTo(L + w * 2.5, 0); c.stroke();
    c.fillStyle = grad(c, 0, -w, 0, w, BRZ); c.fillRect(-w * 1.5, -w * .8, w * 2, w * 1.6); c.lineWidth = w * .3; c.strokeStyle = INK; c.strokeRect(-w * 1.5, -w * .8, w * 2, w * 1.6);
    c.restore();
  }
  // the red cape behind the ball (under layer): flutter phase t, k = arrival, wind = 0..1
  const cape = (t, k = 1, wind = .5) => (c, r) => {
    if (k <= 0) return; c.save(); c.globalAlpha *= cl(k * 1.5); const sp = ease.o(k);
    const N = 10, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(-.55 * r, -1.25 * r - .5 * r * wind, u) * sp, y = lerp(-.55 * r, .95 * r, u) + sin(t * 7 - u * 5) * .1 * r * u * (.5 + wind); pts.push([x, y]); }
    const P = new Path2D(); P.moveTo(.55 * r * sp, -.55 * r);
    P.quadraticCurveTo(.9 * r * sp, .3 * r, .8 * r * sp + sin(t * 6) * .05 * r, 1.0 * r);
    for (let i = N; i >= 0; i--) { const [x, y] = pts[i]; P.lineTo(x + (i === N ? 0 : 0), y + (i === N ? .08 * r * sin(t * 9) : 0)); }
    P.closePath();
    c.fillStyle = grad(c, -r, 0, r, 0, [[0, '#7A0A14'], [.4, '#C8182A'], [1, '#8A0E1A']]); c.fill(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(60,0,10,.35)'; c.lineWidth = .04 * r; for (let i = 0; i < 4; i++) { const u = .2 + i * .2; c.beginPath(); c.moveTo(lerp(.5, -.6, u) * r, -.4 * r); c.quadraticCurveTo(lerp(.4, -1.1, u) * r, .3 * r, lerp(.3, -1.4, u) * r + sin(t * 7 + i) * .06 * r, .9 * r); c.stroke(); } c.restore();
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(P);
    // the clasps (bronze discs at the shoulders)
    for (const s of [-1, 1]) { c.fillStyle = grad(c, s * .55 * r - .08 * r, -.6 * r, s * .55 * r + .08 * r, -.5 * r, BRZ); c.beginPath(); c.arc(s * .55 * r * sp, -.55 * r, .08 * r, 0, TAU); c.fill(); c.lineWidth = .03 * r; c.stroke(); }
    c.restore();
  };

  // ===================================================================================================================
  // BYZANTIUM: purple field + golden double-headed eagle (flagDraw), crown with pendants (over layer), ghost haze
  // ===================================================================================================================
  const GOLD = [[0, '#FFF0A8'], [.45, '#F2C230'], [1, '#A66F06']];
  function eagle(c, x, y, s, o = {}) {   // double-headed eagle, centre (x, y), half-width s
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    const fill = grad(c, 0, -s, 0, s, GOLD), lw = s * .05, flap = o.flap || 0;
    const wing = sd => { const P = new Path2D(); P.moveTo(sd * .12 * s, -.18 * s);
      P.quadraticCurveTo(sd * .5 * s, -.62 * s - flap * s * .1, sd * .98 * s, -.5 * s - flap * s * .15);
      for (let k = 0; k < 5; k++) { const yy = -.5 * s + k * .17 * s, xx = sd * (.98 - k * .1) * s; P.lineTo(xx - sd * .16 * s, yy + .1 * s); P.lineTo(xx - sd * .04 * s, yy + .17 * s); }
      P.quadraticCurveTo(sd * .4 * s, .25 * s, sd * .12 * s, .12 * s); P.closePath(); return P; };
    for (const sd of [-1, 1]) { const W = wing(sd); c.fillStyle = fill; c.fill(W); c.strokeStyle = '#6E4500'; c.lineWidth = lw; c.stroke(W);
      c.strokeStyle = 'rgba(110,70,0,.6)'; c.lineWidth = lw * .6; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(sd * .2 * s, -.12 * s + k * .06 * s); c.lineTo(sd * (.82 - k * .1) * s, -.38 * s + k * .17 * s); c.stroke(); } }
    // body + tail
    const B = new Path2D(); B.moveTo(-.16 * s, -.3 * s); B.quadraticCurveTo(-.26 * s, .2 * s, -.12 * s, .4 * s); B.lineTo(-.28 * s, .72 * s); B.lineTo(-.1 * s, .62 * s); B.lineTo(0, .8 * s); B.lineTo(.1 * s, .62 * s); B.lineTo(.28 * s, .72 * s); B.lineTo(.12 * s, .4 * s); B.quadraticCurveTo(.26 * s, .2 * s, .16 * s, -.3 * s); B.closePath();
    c.fillStyle = fill; c.fill(B); c.strokeStyle = '#6E4500'; c.lineWidth = lw; c.stroke(B);
    // two necks + heads facing outward
    for (const sd of [-1, 1]) {
      const N = new Path2D(); N.moveTo(sd * .02 * s, -.28 * s); N.quadraticCurveTo(sd * .05 * s, -.6 * s, sd * .26 * s, -.66 * s); N.lineTo(sd * .34 * s, -.56 * s); N.quadraticCurveTo(sd * .18 * s, -.5 * s, sd * .16 * s, -.26 * s); N.closePath();
      c.fillStyle = fill; c.fill(N); c.stroke(N);
      c.beginPath(); c.arc(sd * .3 * s, -.66 * s, .1 * s, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(sd * .38 * s, -.7 * s); c.quadraticCurveTo(sd * .52 * s, -.68 * s, sd * .48 * s, -.6 * s); c.lineTo(sd * .38 * s, -.62 * s); c.closePath(); c.fillStyle = '#D0480E'; c.fill(); c.stroke();
      c.fillStyle = '#2A0A30'; c.beginPath(); c.arc(sd * .32 * s, -.68 * s, .022 * s, 0, TAU); c.fill();
      // little crowns on the heads
      c.fillStyle = fill; c.beginPath(); c.moveTo(sd * .22 * s, -.74 * s); c.lineTo(sd * .22 * s, -.84 * s); c.lineTo(sd * .27 * s, -.79 * s); c.lineTo(sd * .3 * s, -.87 * s); c.lineTo(sd * .33 * s, -.79 * s); c.lineTo(sd * .38 * s, -.84 * s); c.lineTo(sd * .38 * s, -.74 * s); c.closePath(); c.fill(); c.stroke();
    }
    // talons holding orb + sword stubs
    c.fillStyle = fill; c.beginPath(); c.arc(-.3 * s, .5 * s, .07 * s, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(.26 * s, .44 * s); c.lineTo(.44 * s, .66 * s); c.lineWidth = lw * 1.6; c.strokeStyle = '#6E4500'; c.stroke();
    c.restore();
  }
  const byzFlag = (c, r) => {
    c.fillStyle = grad(c, 0, -r, 0, r, [[0, '#8E2BB8'], [1, '#4E0E74']]); c.fillRect(-r, -r, 2 * r, 2 * r);
    eagle(c, 0, .12 * r, .78 * r);
  };
  const crown = (t, k = 1) => (c, r) => {   // golden crown with gems and hanging pendants (pendilia)
    if (k <= 0) return; c.save(); c.translate(0, -.86 * r - (1 - k) * r); c.globalAlpha *= cl(k);
    const w = .5 * r, h = .34 * r;
    const P = new Path2D(); P.moveTo(-w, .04 * r); P.lineTo(-w, -h * .55); P.quadraticCurveTo(-w * .5, -h * 1.05, 0, -h * 1.1); P.quadraticCurveTo(w * .5, -h * 1.05, w, -h * .55); P.lineTo(w, .04 * r); P.quadraticCurveTo(0, .12 * r, -w, .04 * r); P.closePath();
    c.fillStyle = grad(c, -w, 0, w, 0, [[0, '#A66F06'], [.35, '#FFE27A'], [.6, '#F2C230'], [1, '#8A5A00']]); c.fill(P); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(P);
    c.strokeStyle = 'rgba(120,70,0,.7)'; c.lineWidth = .02 * r; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * .4, .06 * r); c.quadraticCurveTo(i * w * .42, -h * .6, i * w * .2, -h * 1.05); c.stroke(); }
    // cross on top
    c.fillStyle = '#FFE27A'; c.fillRect(-.03 * r, -h * 1.1 - .16 * r, .06 * r, .16 * r); c.fillRect(-.07 * r, -h * 1.1 - .12 * r, .14 * r, .05 * r); c.strokeStyle = INK; c.lineWidth = .018 * r; c.strokeRect(-.03 * r, -h * 1.1 - .16 * r, .06 * r, .16 * r);
    for (const [gx, col] of [[-.6, '#E0203A'], [0, '#1F7AE0'], [.6, '#20A050']]) { c.fillStyle = col; c.beginPath(); c.ellipse(gx * w, -h * .2, .06 * r, .08 * r, 0, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(gx * w - .02 * r, -h * .24, .018 * r, 0, TAU); c.fill(); }
    // pendants on both sides (swing)
    for (const sd of [-1, 1]) { const a = .12 * sin(t * 2.6 + sd), x0 = sd * w * .95; c.save(); c.translate(x0, .03 * r); c.rotate(a);
      c.strokeStyle = '#E8B830'; c.lineWidth = .022 * r; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, .34 * r); c.stroke();
      for (let k = 0; k < 3; k++) { c.fillStyle = k === 1 ? '#E0203A' : '#FFF3C0'; c.beginPath(); c.arc(0, .1 * r + k * .1 * r, .035 * r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .012 * r; c.stroke(); }
      c.restore(); }
    c.restore();
  };
  function haze(c, x, y, R, a, t) {   // purple ghost haze + soft rays
    if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const ox = sin(t * .7 + i * 1.3) * R * .35, oy = cos(t * .5 + i * 2.1) * R * .25 - R * .1 * i / 7;
      c.fillStyle = rgrad(c, x + ox, y + oy, 0, R * (.6 + .15 * i / 7), [[0, `rgba(160,70,210,${.22 * a})`], [1, 'rgba(160,70,210,0)']]); c.beginPath(); c.arc(x + ox, y + oy, R, 0, TAU); c.fill(); }
    c.restore();
  }

  // ===================================================================================================================
  // 1453: the Theodosian wall (side view) + the bombard
  // ===================================================================================================================
  // wall: x0..x1 at ground gy, height H; brk = 0..1 the breach (stones fly, top of the middle section drops); t for dust
  function wall(c, x0, x1, gy, H, brk, t) {
    const stone = (x, y, w, h, s) => { c.fillStyle = ['#C9B48E', '#BBA57F', '#D4C09A', '#B19C76'][s % 4]; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(70,50,30,.55)'; c.lineWidth = 2.5; c.strokeRect(x, y, w, h); };
    const bx0 = lerp(x0, x1, .38), bx1 = lerp(x0, x1, .66), drop = ease.i(cl(brk * 1.3)) * H * .75;
    // brick bands (Theodosian: stone with red brick courses)
    const rows = 9, rh = H / rows;
    for (let i = 0; i < rows; i++) { const y = gy - (i + 1) * rh, brick = i % 3 === 2;
      for (let x = x0 + (i % 2) * 30, k = 0; x < x1; x += 60, k++) {
        const inB = x + 60 > bx0 && x < bx1; const dy = inB ? drop * (i / rows) * (1 + .3 * hash(k + i * 7)) : 0;
        if (inB && brk > .05 && i >= rows - Math.round(rows * cl(brk * 1.2) * .8)) continue;
        if (brick) { c.fillStyle = '#B5512E'; c.fillRect(Math.max(x0, x), y + dy, Math.min(60, x1 - x), rh); c.strokeStyle = 'rgba(80,30,20,.5)'; c.lineWidth = 2; c.strokeRect(Math.max(x0, x), y + dy, Math.min(60, x1 - x), rh); }
        else stone(Math.max(x0, x), y + dy, Math.min(60, x1 - x), rh, k + i); } }
    // crenellations
    for (let x = x0; x < x1; x += 52) { const inB = x + 40 > bx0 && x < bx1; if (inB && brk > .05) continue; stone(x, gy - H - 34, 34, 34, Math.round(x)); }
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x0, gy - H, x1 - x0, H);
    // flying stones from the breach
    if (brk > 0 && brk < 1) for (let i = 0; i < 18; i++) { const u = brk, a = -PI / 2 + (hash(i) - .5) * 2.2, v = 500 + 400 * hash(i * 3), px = lerp(bx0, bx1, hash(i * 5)) + cos(a) * v * u * .8, py = gy - H * (.4 + .5 * hash(i * 7)) + sin(a) * v * u * .8 + 1400 * u * u;
      c.save(); c.translate(px, py); c.rotate(u * 9 * (hash(i) - .5)); stone(-14, -10, 28 + 10 * hash(i), 20 + 8 * hash(i * 2), i); c.restore(); }
    return { bx0, bx1 };
  }
  function tower(c, cx, gy, W, H) {
    c.fillStyle = grad(c, cx - W / 2, 0, cx + W / 2, 0, [[0, '#A8936E'], [.4, '#D2BE98'], [1, '#9C8762']]); c.fillRect(cx - W / 2, gy - H, W, H);
    c.strokeStyle = 'rgba(70,50,30,.5)'; c.lineWidth = 2.5; for (let y = gy - H + 40; y < gy; y += 40) { c.beginPath(); c.moveTo(cx - W / 2, y); c.lineTo(cx + W / 2, y); c.stroke(); }
    c.fillStyle = '#B5512E'; c.fillRect(cx - W / 2, gy - H * .55, W, 22);
    for (let k = 0; k < 4; k++) { c.fillStyle = '#C9B48E'; c.fillRect(cx - W / 2 + k * W / 3.6, gy - H - 36, W / 6, 36); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(cx - W / 2 + k * W / 3.6, gy - H - 36, W / 6, 36); }
    c.fillStyle = '#2A1E18'; c.beginPath(); c.moveTo(cx - 16, gy - H * .7); c.lineTo(cx - 16, gy - H * .78); c.arc(cx, gy - H * .78, 16, PI, 0); c.lineTo(cx + 16, gy - H * .7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(cx - W / 2, gy - H, W, H);
  }
  // the bombard on its wooden bed; (x, y) = muzzle-end ground point… barrel pointing right; s = length; rec = recoil 0..1
  function bombard(c, x, y, s, rec = 0, tilt = -.12) {
    c.save(); c.translate(x - rec * s * .12, y);
    // wooden bed
    c.fillStyle = '#7A4A22'; c.beginPath(); c.moveTo(-s * .55, 0); c.lineTo(s * .45, 0); c.lineTo(s * .4, -s * .1); c.lineTo(-s * .52, -s * .1); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .012; c.stroke();
    c.strokeStyle = 'rgba(40,20,10,.5)'; c.lineWidth = s * .006; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-s * .5, -s * .03 * (k + 1)); c.lineTo(s * .4, -s * .03 * (k + 1)); c.stroke(); }
    for (const wx of [-.35, .25]) { c.fillStyle = '#5A3418'; c.beginPath(); c.arc(wx * s, 0, s * .08, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(wx * s, 0, s * .025, 0, TAU); c.fillStyle = '#2A1A10'; c.fill(); }
    // barrel: a fat bronze tube rising slightly, rings, a wide muzzle
    c.save(); c.translate(-s * .05, -s * .2); c.rotate(tilt);
    const P = new Path2D(); P.moveTo(-s * .5, -s * .1); P.lineTo(s * .38, -s * .14); P.lineTo(s * .52, -s * .17); P.lineTo(s * .52, s * .17); P.lineTo(s * .38, s * .14); P.lineTo(-s * .5, s * .1); P.quadraticCurveTo(-s * .6, 0, -s * .5, -s * .1); P.closePath();
    c.fillStyle = grad(c, 0, -s * .17, 0, s * .17, BRZ); c.fill(P); c.lineWidth = s * .014; c.strokeStyle = INK; c.stroke(P);
    for (const rx of [-.38, -.18, .05, .28]) { c.fillStyle = grad(c, 0, -s * .16, 0, s * .16, [[0, '#FFE8A8'], [.5, '#C78A2A'], [1, '#6E4210']]); c.fillRect(rx * s, -s * .135, s * .04, s * .27); c.strokeRect(rx * s, -s * .135, s * .04, s * .27); }
    c.fillStyle = '#1A1210'; c.beginPath(); c.ellipse(s * .52, 0, s * .035, s * .14, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,230,.45)'; c.fillRect(-s * .45, -s * .085, s * .85, s * .03);
    c.restore();
    c.restore();
  }
  function muzzleFlash(c, x, y, s, u) {   // age u (s)
    if (u < 0 || u > .45) return; const k = 1 - u / .45;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(-.12);
    c.fillStyle = rgrad(c, 0, 0, 0, s * (.4 + .5 * u), [[0, `rgba(255,255,220,${k})`], [.3, `rgba(255,190,60,${.85 * k})`], [1, 'rgba(255,90,20,0)']]); c.beginPath(); c.arc(0, 0, s * (.4 + .5 * u), 0, TAU); c.fill();
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .16, L = s * (.5 + .4 * hash(i)) * k; c.strokeStyle = `rgba(255,220,120,${k})`; c.lineWidth = s * .05 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * L, sin(a) * L); c.stroke(); }
    c.restore();
  }
  function smokePuffs(c, x, y, s, u, n = 8, seed = 0, col = '235,228,215') {   // rolling smoke / dust, age u (s), life 1.4 s
    if (u < 0 || u > 1.4) return; const k = 1 - u / 1.4;
    for (let i = 0; i < n; i++) { const a = (hash(i + seed) - .5) * 1.6 + (seed % 2 ? PI : 0), v = s * (.6 + .8 * hash(i * 3 + seed)), R = s * (.25 + .35 * hash(i * 7 + seed)) * (.6 + 1.2 * ease.o(cl(u / .9)));
      const px = x + cos(a) * v * ease.o(cl(u / .9)), py = y + sin(a) * v * .5 * ease.o(cl(u / .9)) - s * .4 * u;
      c.fillStyle = rgrad(c, px - R * .3, py - R * .3, R * .1, R, [[0, `rgba(${col},${.95 * k})`], [1, `rgba(${col},${.35 * k})`]]); c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); }
  }
  function cannonball(c, x, y, R) { c.fillStyle = rgrad(c, x - R * .3, y - R * .3, R * .1, R, [[0, '#9A9AA6'], [1, '#2A2A33']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.lineWidth = R * .15; c.strokeStyle = INK; c.stroke(); }

  return { street, roadSign, pole, tray, piece, crumbs, fez, helmet, shield, spear, cape, eagle, byzFlag, crown, haze, wall, tower, bombard, muzzleFlash, smokePuffs, cannonball, gull, grad, rgrad, rrect, BK_PIECES, BRZ };
})();
