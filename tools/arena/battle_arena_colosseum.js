// tools/arena/battle_arena_colosseum.js — ARENA MODULE «Колизей» (long_arena_probe, fix1 15.12): a round sand pit seen from the south at ~3/4 (floor y × TILT).
// fix1: the WHOLE oval — the arena wall all round (tall in the north, a low cut-away in the south so it never hides the sand), stone tiers on every side
// (north: rising rows with risers; south: rows going down-screen BELOW the near wall — the crowd there never covers the sand or the fighters, it is clipped
// under the wall's top edge), the outer arcade (the attic over the north tiers, the facade under the south tiers), a stone plaza beyond.
// Warm low sun from the upper left: the wall's shadow on the sand, light shafts over the pit, saturated sand with rake grooves, footprints, pebbles.
// Spectators jump on hits (V.excite). Layers: drawBack = everything (fighters go after it); drawFront = nothing over the sand.
(() => {
  const { INK, TAU, lin, rad, glow, sprite } = BART, sin = Math.sin, cos = Math.cos, hash = (i, k = 0) => BCORE.hash('c' + i, k);
  const TILT = .62, RW = 540, HW = 72, HS = 24, FR = 478, GATES = 8;
  const gateA = k => -Math.PI / 2 + k * TAU / GATES;
  const P = (x, y, h = 0) => ({ x, y: y * TILT - h });
  const PA = (a, r, h) => P(cos(a) * r, sin(a) * r, h);
  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const g = a => sm((-sin(a) + .5) / 1.0);                 // 1 = north (tall side), 0 = south (cut-away side)
  const wh = a => HS + (HW - HS) * g(a);                   // the arena wall's height around the ring
  const K = 7, E = j => RW + 40 + j * 46;                  // seat rows: row k between radii E(k) and E(k+1)
  const H = (k, a) => k < 0 ? wh(a) : wh(a) + 6 + (k + 1) * (8 + 26 * g(a));   // row k's seat height
  const RO = E(K) + 18;                                     // the outer wall
  const CROWD = ['BR', 'DE', 'IT', 'GB', 'ES', 'CA', 'IN', 'CN', 'TR', 'PL', 'SE', 'NL', 'AR', 'NG', 'PT', 'GR', 'CH', 'BE', 'IE', 'NO', 'FI', 'DK', 'CO', 'CL', 'PE', 'ZA', 'KE', 'MA', 'ID', 'TH', 'VN', 'PH', 'NZ', 'RU', 'EG', 'US', 'JP', 'MX', 'FR', 'AU', 'KR', 'UA'];
  // a band between two curves around the ring: (rA, hA(a)) … (rB, hB(a)), a0..a1
  function band(a0, a1, rA, hA, rB, hB, n = 64) { const Q = new Path2D(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, p = PA(a, rA, hA(a)); i ? Q.lineTo(p.x, p.y) : Q.moveTo(p.x, p.y); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, p = PA(a, rB, hB(a)); Q.lineTo(p.x, p.y); } Q.closePath(); return Q; }
  // ---------- the sand, rendered once (world-screen coords, SC px per unit)
  let SAND = null; const SC = 3;
  function sand() { if (SAND) return SAND; const W = 2 * RW, Hh = 2 * RW * TILT, cv = document.createElement('canvas'); cv.width = Math.ceil(W * SC); cv.height = Math.ceil(Hh * SC);
    const c = cv.getContext('2d'); c.scale(SC, SC); c.translate(RW, RW * TILT);
    c.save(); c.scale(1, TILT); c.beginPath(); c.arc(0, 0, RW, 0, TAU); c.restore(); c.clip();
    c.fillStyle = rad(c, -140, -100, 30, RW * 1.15, [[0, '#FFD98C'], [.45, '#F2B866'], [.8, '#DC9447'], [1, '#B8702F']]); c.fillRect(-RW, -RW, 2 * RW, 2 * RW);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // grain: dark and light speckles
    for (let i = 0; i < 34000; i++) { const x = (rnd() * 2 - 1) * RW, y = (rnd() * 2 - 1) * RW * TILT, d = rnd(); c.fillStyle = d < .55 ? `rgba(120,62,18,${.14 + .2 * rnd()})` : `rgba(255,240,200,${.22 + .3 * rnd()})`; c.fillRect(x, y, .7 + rnd() * .9, .5 + rnd() * .7); }
    // pebbles with a lit top and a shadow to the lower right
    for (let i = 0; i < 260; i++) { const x = (rnd() * 2 - 1) * RW * .95, y = (rnd() * 2 - 1) * RW * TILT * .95, r = 1.2 + rnd() * 2.8; c.beginPath(); c.ellipse(x + r * .5, y + r * .45, r, r * .6, 0, 0, TAU); c.fillStyle = 'rgba(90,45,10,.35)'; c.fill();
      c.beginPath(); c.ellipse(x, y, r, r * .7, 0, 0, TAU); c.fillStyle = ['#C9A274', '#A8805A', '#E6CDA4', '#B48C66'][i % 4]; c.fill(); c.lineWidth = .5; c.strokeStyle = 'rgba(60,30,10,.55)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - r * .4, y - r * .4, r * .4, r * .25); }
    c.save(); c.scale(1, TILT);
    // rake grooves: rings with a shaded and a lit lip (depth)
    for (let r = 110; r < RW; r += 22) { const wob = 5 * sin(r * .7); c.beginPath(); c.arc(0, 0, r + wob, 0, TAU); c.lineWidth = 2.6; c.strokeStyle = 'rgba(140,72,20,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, r + 2.6 + wob, 0, TAU); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,236,190,.26)'; c.stroke(); }
    // drag furrows (long curved scrapes)
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r0 = 80 + rnd() * (RW - 160), L = .25 + rnd() * .5; c.beginPath(); c.arc(0, 0, r0, a, a + L); c.lineWidth = 5 + rnd() * 4; c.strokeStyle = 'rgba(130,66,18,.16)'; c.stroke(); c.beginPath(); c.arc(0, 0, r0 - 4, a, a + L); c.lineWidth = 2; c.strokeStyle = 'rgba(255,230,180,.22)'; c.stroke(); }
    // the painted emblem in the middle (faded)
    c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.lineWidth = 16; c.strokeStyle = 'rgba(180,60,30,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.lineWidth = 5; c.strokeStyle = 'rgba(180,60,30,.18)'; c.stroke();
    for (let i = 0; i < 36; i++) { const a = i * TAU / 36; c.save(); c.rotate(a); c.beginPath(); c.ellipse(150, 0, 15, 6, .8, 0, TAU); c.fillStyle = 'rgba(60,110,30,.2)'; c.fill(); c.restore(); }
    c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 34 : 96; c[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } c.closePath(); c.fillStyle = 'rgba(200,110,30,.2)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(150,70,20,.24)'; c.stroke();
    // old footprints and scuffs
    for (let i = 0; i < 120; i++) { const a = rnd() * TAU, r = 60 + rnd() * (RW - 90), x = cos(a) * r, y = sin(a) * r, an = rnd() * TAU; for (let k = 0; k < 4; k++) { const fx = x + cos(an) * k * 14 + (k % 2 ? 4 : -4) * -sin(an), fy = y + sin(an) * k * 14 + (k % 2 ? 4 : -4) * cos(an);
        c.beginPath(); c.ellipse(fx, fy, 4.5, 3, an, 0, TAU); c.fillStyle = 'rgba(120,60,15,.17)'; c.fill(); } }
    c.restore();
    // darker ring at the wall foot
    c.fillStyle = rad(c, 0, 0, RW * .8, RW, [[0, 'rgba(90,45,15,0)'], [1, 'rgba(90,45,15,.4)']]); c.save(); c.scale(1, TILT); c.fillRect(-RW, -RW, 2 * RW, 2 * RW); c.restore();
    SAND = { cv, W, H: Hh }; return SAND; }
  // ---------- spectators: one ring of fans on every seat row; north rows face the pit (faces), south rows show their backs
  const FANS = []; (() => { for (let k = 0; k < K; k++) { const r = (E(k) + E(k + 1)) / 2, n = Math.round(TAU * r / 31);
      for (let i = 0; i < n; i++) { const a = (i + (k % 2) * .5) * TAU / n; if (hash(k * 1999 + i, 5) < .06) continue;   // a few empty seats
        FANS.push({ k, a, r, south: sin(a) > 0, id: CROWD[Math.floor(hash(k * 999 + i) * CROWD.length)], ph: hash(k * 999 + i, 3) * TAU, look: hash(i, 7) > .5 ? 1 : 0, flag: hash(k * 999 + i, 9) > .86 }); } } })();
  function fan(c, F, t, Ex, V) { const p = PA(F.a, F.r, H(F.k, F.a)), s = 14;
    if (!V.inView(p.x, p.y, 60)) return;
    const back = F.south, jump = Math.max(0, sin(t * 9.5 + F.ph)) * (4 + 26 * Ex) * (Ex > .12 ? 1 : .15), sq = 1 + .06 * sin(t * 9.5 + F.ph) * (Ex > .12 ? 1 : .2), y = p.y - s - jump;
    if (F.flag) { const w = sin(t * 6 + F.ph) * .5 + (Ex > .2 ? .4 * sin(t * 14 + F.ph) : 0); c.save(); c.translate(p.x + s * .8, y - s * .2); c.rotate(-.35 + w * .4); c.strokeStyle = '#4A3420'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 2.4); c.stroke();
      const fl = FUA.FLAG[F.id]; if (fl) { c.save(); c.translate(1, -s * 2.4); c.transform(1, .12 * sin(t * 7 + F.ph), 0, 1, 0, 0); fl(c, 0, 0, s * 1.5, s); c.lineWidth = 1.2; c.strokeStyle = INK; c.strokeRect(0, 0, s * 1.5, s); c.restore(); } c.restore(); }
    c.drawImage(sprite(F.id, back ? 2 : F.look), p.x - s * 1.26 / sq, y - s * 1.26 * sq, s * 2.52 / sq, s * 2.52 * sq);
    if (Ex > .35 && !back && hash(F.ph * 100) > .5) { c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; for (const k of [-1, 1]) { const w = sin(t * 15 + F.ph + k); c.beginPath(); c.moveTo(p.x + k * s * .9, y + s * .1); c.lineTo(p.x + k * s * (1.3 + .2 * w), y - s * (.9 + .3 * w)); c.stroke(); } } }
  // ---------- stone: seat rows (risers in the north, seat tops everywhere), stone courses
  const SEAT = ['#E8C890', '#DDB97E'], RISER = '#B88A55';
  function rowsNorth(c, t, Ex, V) { const a0 = Math.PI, a1 = TAU;
    for (let k = K - 1; k >= 0; k--) {
      const R1 = band(a0, a1, E(k), a => H(k - 1, a), E(k), a => H(k, a)); c.fillStyle = lin(c, 0, -E(k) * TILT - H(k, -Math.PI / 2), 0, -E(k) * TILT - H(k - 1, -Math.PI / 2), [[0, '#C79A62'], [1, '#9A6E3E']]); c.fill(R1); c.lineWidth = 1.4; c.strokeStyle = 'rgba(70,40,15,.55)'; c.stroke(R1);
      const T1 = band(a0, a1, E(k), a => H(k, a), E(k + 1), a => H(k, a)); c.fillStyle = SEAT[k % 2]; c.fill(T1); c.lineWidth = 1.2; c.stroke(T1);
      for (const F of FANS) if (!F.south && F.k === k) fan(c, F, t, Ex, V); } }
  function rowsSouth(c, t, Ex, V) { const a0 = 0, a1 = Math.PI;
    for (let k = 0; k < K; k++) {
      const T1 = band(a0, a1, E(k), a => H(k, a), E(k + 1), a => H(k, a)); c.fillStyle = SEAT[k % 2]; c.fill(T1); c.lineWidth = 1.2; c.strokeStyle = 'rgba(70,40,15,.55)'; c.stroke(T1);
      // the step down to the next row (its front edge, a thin lit lip)
      const L = band(a0, a1, E(k + 1), a => H(k, a), E(k + 1), a => H(k, a) - 5); c.fillStyle = '#F6DDA8'; c.fill(L);
      for (const F of FANS) if (F.south && F.k === k) fan(c, F, t, Ex, V); } }
  // the arcade: a band of arches between heights hb(a)..ht(a) at radius r, angles a0..a1; open arches show `hole`
  function arcade(c, a0, a1, r, hb, ht, n, wall, hole) { const Q = band(a0, a1, r, hb, r, ht, 80); c.fillStyle = wall; c.fill(Q); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(Q);
    for (let i = 0; i < n; i++) { const u0 = a0 + (a1 - a0) * (i + .2) / n, u1 = a0 + (a1 - a0) * (i + .8) / n, um = (u0 + u1) / 2, b = hb(um), tp = ht(um), hgt = tp - b;
      const p0 = PA(u0, r, b + hgt * .12), p1 = PA(u1, r, b + hgt * .12), q0 = PA(u0, r, b + hgt * .62), q1 = PA(u1, r, b + hgt * .62), ap = PA(um, r, b + hgt * .86);
      if (Math.abs(p1.x - p0.x) < 3) continue;
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q0.x, q0.y); c.quadraticCurveTo(ap.x, ap.y - (q0.y - ap.y) * .2, q1.x, q1.y); c.lineTo(p1.x, p1.y); c.closePath(); c.fillStyle = hole; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(40,22,10,.8)'; c.stroke(); }
    // a cornice line
    c.beginPath(); for (let i = 0; i <= 80; i++) { const a = a0 + (a1 - a0) * i / 80, p = PA(a, r, ht(a) - 6); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.lineWidth = 3; c.strokeStyle = 'rgba(255,236,200,.55)'; c.stroke(); }
  // ---------- the arena wall: the north inner face (stone courses), the coping all round
  function wallFace(c, t) { const a0 = Math.PI, a1 = TAU, n = 64, Q = band(a0, a1, RW, a => wh(a), RW, () => 0, n);
    c.fillStyle = lin(c, 0, -RW * TILT - HW, 0, -RW * TILT * .2, [[0, '#E2C08A'], [1, '#A87C4A']]); c.fill(Q);
    c.save(); c.clip(Q); for (let row = 0; row < 6; row++) { const fr = row / 6; c.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, p = PA(a, RW, wh(a) * fr); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
        c.lineWidth = 1.6; c.strokeStyle = 'rgba(90,55,25,.55)'; c.stroke();
        for (let j = 0; j < 60; j++) { const a = a0 + (a1 - a0) * ((j + (row % 2) * .5) / 60), p0 = PA(a, RW, wh(a) * fr), p1 = PA(a, RW, wh(a) * (fr + 1 / 6)); c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineWidth = 1.2; c.stroke();
          if (hash(row * 61 + j) > .7) { c.fillStyle = 'rgba(255,240,210,.28)'; c.fillRect(p1.x + 2, p1.y + 1, 9, 2); } if (hash(row * 61 + j, 2) > .85) { c.fillStyle = 'rgba(80,110,50,.35)'; c.beginPath(); c.ellipse(p0.x + 6, p0.y - 2, 6, 2.4, 0, 0, TAU); c.fill(); } } }
    // the sun is upper left: the west part of the far wall is in its own shade, the east part catches the light
    c.fillStyle = lin(c, -RW, 0, RW, 0, [[0, 'rgba(60,30,10,.42)'], [.5, 'rgba(60,30,10,.08)'], [1, 'rgba(255,220,150,.22)']]); c.fillRect(-RW - 10, -RW, 2 * RW + 20, RW); c.restore();
    c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(Q); }
  function coping(c, a0, a1) { const Q = band(a0, a1, RW - 2, a => wh(a) + 6, E(0), a => wh(a) + 6, 80); c.fillStyle = lin(c, 0, -400, 0, 400, [[0, '#F3E0B8'], [1, '#D7B886']]); c.fill(Q); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(Q);
    c.beginPath(); for (let i = 0; i <= 80; i++) { const a = a0 + (a1 - a0) * i / 80, p = PA(a, RW - 2, wh(a) + 6); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.lineWidth = 5; c.strokeStyle = '#C8901A'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
  // the near (south) wall is cut away: seen from above we get only its top and a short lit lip over the sand
  function nearWall(c) { const a0 = 0, a1 = Math.PI; const F = band(a0, a1, RW, a => wh(a) + 6, RW, () => 0, 80); c.fillStyle = 'rgba(110,60,20,.0)'; c.fill(F); coping(c, a0, a1); }
  function gate(c, k, t, open) { const a = gateA(k), sc = wh(a) / HW, gw = 42 * Math.max(.75, sc);
    const p0 = PA(a, RW, 0), n = { x: -sin(a), y: cos(a) * TILT }, nl = Math.hypot(n.x, n.y), nx = n.x / nl * gw, ny = n.y / nl * gw;
    c.save(); c.beginPath(); c.moveTo(p0.x - nx, p0.y - ny); c.lineTo(p0.x - nx, p0.y - ny - 50 * sc); c.quadraticCurveTo(p0.x, p0.y - 78 * sc, p0.x + nx, p0.y + ny - 50 * sc); c.lineTo(p0.x + nx, p0.y + ny); c.closePath();
    c.fillStyle = lin(c, 0, p0.y - 70, 0, p0.y, [[0, '#0E0A10'], [1, '#2A1C14']]); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.save(); c.clip(); const up = open * 60 * sc; c.strokeStyle = '#3C3A44'; c.lineWidth = 4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(p0.x + i * 11, p0.y - 80 - up); c.lineTo(p0.x + i * 11, p0.y - up + 4); c.stroke(); }
    for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(p0.x - 44, p0.y - up - 10 - j * 16 * sc); c.lineTo(p0.x + 44, p0.y - up - 10 - j * 16 * sc); c.stroke(); } c.restore();
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(p0.x + s * nx - 7, p0.y + s * ny - 62 * sc, 14, 64 * sc, 3); c.fillStyle = '#E6D2AC'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(p0.x - 9, p0.y - 82 * sc); c.lineTo(p0.x + 9, p0.y - 82 * sc); c.lineTo(p0.x + 6, p0.y - 66 * sc); c.lineTo(p0.x - 6, p0.y - 66 * sc); c.closePath(); c.fillStyle = '#F2C230'; c.fill(); c.stroke(); c.restore(); }
  // the south gates: dark mouths in the low wall top (fighters come out of them at the start)
  // fix2: an open stone arch standing on the low wall (like the north gates): pillars, a vault with a gold keystone, a tunnel going back — a smaller
  // inner arch, the side walls joining the two, sand running into it
  function gateSouth(c, k) { const a = gateA(k); if (sin(a) < .3) return; const p = PA(a, RW + 6, wh(a) + 6), x = p.x, y = p.y + 4, gw = 40, sh = 40, ah = 68;
    const arch = (cx, by, w, s, h) => { const Q = new Path2D(); Q.moveTo(cx - w, by); Q.lineTo(cx - w, by - s); Q.quadraticCurveTo(cx, by - 2 * h + s, cx + w, by - s); Q.lineTo(cx + w, by); Q.closePath(); return Q; };
    const O = arch(x, y, gw, sh, ah), ix = x, iy = y - 16, I = arch(ix, iy, gw * .55, sh * .55, ah * .55);
    c.save(); c.fillStyle = lin(c, 0, y - ah, 0, y, [[0, '#24160E'], [1, '#4A3020']]); c.fill(O);
    c.save(); c.clip(O);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * gw, y); c.lineTo(x + s * gw, y - sh); c.lineTo(ix + s * gw * .55, iy - sh * .55); c.lineTo(ix + s * gw * .55, iy); c.closePath(); c.fillStyle = s < 0 ? '#6E4A2C' : '#3A2516'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(20,10,5,.7)'; c.stroke();
      for (let j = 1; j < 4; j++) { const u = j / 4; c.beginPath(); c.moveTo(x + s * gw, y - sh * u); c.lineTo(ix + s * gw * .55, iy - sh * .55 * u); c.stroke(); } }
    c.beginPath(); c.moveTo(x - gw, y); c.lineTo(ix - gw * .55, iy); c.lineTo(ix + gw * .55, iy); c.lineTo(x + gw, y); c.closePath(); c.fillStyle = lin(c, 0, iy, 0, y, [[0, '#8A5A2A'], [1, '#D8A060']]); c.fill();
    c.fillStyle = '#0C0708'; c.fill(I); c.restore();
    c.lineWidth = 3; c.strokeStyle = INK; c.stroke(O); c.lineWidth = 1.6; c.strokeStyle = 'rgba(20,10,5,.9)'; c.stroke(I);
    c.beginPath(); c.moveTo(x - gw - 9, y - sh); c.quadraticCurveTo(x, y - 2 * ah + sh - 16, x + gw + 9, y - sh); c.lineWidth = 9; c.strokeStyle = '#E6D2AC'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(x + s * gw - 7, y - sh - 2, 14, sh + 4, 3); c.fillStyle = s < 0 ? '#F0DDB8' : '#D2B88C'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
    const ky = y - ah - 6; c.beginPath(); c.moveTo(x - 9, ky - 8); c.lineTo(x + 9, ky - 8); c.lineTo(x + 6, ky + 8); c.lineTo(x - 6, ky + 8); c.closePath(); c.fillStyle = '#F2C230'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore(); }
  function torch(c, a, t) { const p = PA(a, RW + 4, wh(a)); c.save(); c.translate(p.x, p.y);
    c.fillStyle = '#4A3420'; c.fillRect(-3, -34, 6, 34); c.beginPath(); c.moveTo(-9, -34); c.lineTo(9, -34); c.lineTo(5, -44); c.lineTo(-5, -44); c.closePath(); c.fillStyle = '#6B6E78'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    glow(c, 0, -56, 70, '#FFB347', .6 + .15 * sin(t * 13 + a * 5)); const f = 1 + .15 * sin(t * 17 + a * 3);
    c.beginPath(); c.moveTo(-8, -44); c.quadraticCurveTo(-10, -60 * f, 0, -74 * f); c.quadraticCurveTo(10, -60 * f, 8, -44); c.closePath(); c.fillStyle = '#FF7A1A'; c.fill();
    c.beginPath(); c.moveTo(-4, -44); c.quadraticCurveTo(-5, -54 * f, 0, -62 * f); c.quadraticCurveTo(5, -54 * f, 4, -44); c.closePath(); c.fillStyle = '#FFE27A'; c.fill(); c.restore(); }
  function banner(c, a, id, t) { const p = PA(a, RW - 1, wh(a) - 4); c.save(); c.translate(p.x, p.y); const w = 30, h = 54, sw = sin(t * 2.2 + a * 4) * 3;
    c.beginPath(); c.moveTo(-w / 2 - 4, 0); c.lineTo(w / 2 + 4, 0); c.lineWidth = 4; c.strokeStyle = '#6B4A2A'; c.stroke();
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2 + sw, h); c.lineTo(sw, h - 10); c.lineTo(-w / 2 + sw, h); c.closePath(); c.save(); c.clip(); const fl = FUA.FLAG[id]; if (fl) { c.translate(sw / 2, 0); c.rotate(Math.PI / 2); fl(c, 0, -w / 2 - 2, h, w + 4); } c.restore();
    c.fillStyle = lin(c, -w / 2, 0, w / 2, 0, [[0, 'rgba(0,0,0,.25)'], [.5, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,.25)']]); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore(); }
  // ---------- light: the wall's shadow on the sand, shafts of sun through the attic arches, motes in them
  function shadow(c) { c.save(); c.beginPath(); c.ellipse(0, 0, RW, RW * TILT, 0, 0, TAU); c.clip(); c.filter = 'blur(7px)';
    c.beginPath(); c.ellipse(0, 0, RW + 60, RW * TILT + 60, 0, 0, TAU); c.ellipse(62, 44, RW + 6, RW * TILT + 2, 0, 0, TAU); c.fillStyle = 'rgba(80,30,10,.42)'; c.fill('evenodd'); c.filter = 'none'; c.restore(); }
  function shafts(c, t) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x0 = -1500 + i * 380 + 30 * sin(t * .25 + i * 1.7), y0 = -1150, dx = .62, dy = 1, L = 1900, w = 70 + 50 * hash(i, 11), a = .07 + .035 * sin(t * .6 + i * 2.3);
      const gq = c.createLinearGradient(x0, y0, x0 + dx * L, y0 + dy * L); gq.addColorStop(0, `rgba(255,214,140,${a * 1.4})`); gq.addColorStop(.6, `rgba(255,200,120,${a})`); gq.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = gq; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w, y0); c.lineTo(x0 + w * 1.8 + dx * L, y0 + dy * L); c.lineTo(x0 + dx * L, y0 + dy * L); c.closePath(); c.fill();
      for (let m = 0; m < 10; m++) { const u = (m / 10 + t * .03 * (1 + hash(i * 10 + m, 2))) % 1, mx = x0 + w * .9 * hash(i * 10 + m, 3) + dx * L * u * .7, my = y0 + dy * L * u * .7; c.fillStyle = `rgba(255,240,200,${.35 * sin(u * Math.PI)})`; c.beginPath(); c.arc(mx, my, 2.2, 0, TAU); c.fill(); } }
    c.restore(); }
  // the clip that keeps the south half (rows, fans) strictly below the near wall's top edge — nothing of the crowd can reach the sand
  // (evenodd: the whole plane minus the sand's part above that edge — the side stands are not cut)
  function belowNearWall() { const Q = new Path2D(); Q.rect(-5000, -5000, 10000, 10000); for (let i = 0; i <= 80; i++) { const a = i * Math.PI / 80, p = PA(a, RW - 2, wh(a) + 6); i ? Q.lineTo(p.x, p.y) : Q.moveTo(p.x, p.y); }
    Q.lineTo(-RW - 2, -2000); Q.lineTo(RW - 2, -2000); Q.closePath(); return Q; }
  let BELOW = null;
  BCORE.arena('colosseum', {
    name: 'Colosseum', R: FR, RW, TILT, HW, south: .24,   // fighters keep off the near (south) wall: the camera never has to look down into the near rows
    gates: n => Array.from({ length: n }, (_, k) => { const a = gateA(k); return { x: cos(a) * (RW + 55), y: sin(a) * (RW + 55), a, k }; }),
    project: P, gateA, southEdge: RW * TILT - HS,    // world-screen y of the near wall's top (the camera keeps the frame's bottom near it on close-ups)
    // V: { inView(x, y, m), excite(t), open(k, t) }
    drawBack(c, V, t) { const Ex = V.excite(t);
      // sky high up, the stone plaza around the building
      c.fillStyle = lin(c, 0, -1900, 0, -500, [[0, '#4FA6EA'], [.6, '#9FD3F2'], [1, '#F2D7A2']]); c.fillRect(-3000, -2400, 6000, 2400);
      c.fillStyle = lin(c, 0, 0, 0, 1400, [[0, '#B98A57'], [1, '#7A5532']]); c.fillRect(-3000, -10, 6000, 3000);
      // the attic over the north tiers (its inner face, arches open to the sky) — from side to side
      arcade(c, Math.PI - .02, TAU + .02, RO, a => H(K - 1, a) + 2, a => H(K - 1, a) + 40 + 80 * g(a), 26, '#D9B884', 'rgba(120,190,240,.95)');
      // the facade under the south tiers (its outer face, two storeys of dark arches) — goes down to the plaza
      rowsNorth(c, t, Ex, V);
      wallFace(c, t); coping(c, Math.PI, TAU);
      for (let k = 0; k < GATES; k++) { const a = gateA(k); if (sin(a) < .3) gate(c, k, t, V.open(k, t)); }
      for (let i = 0; i < GATES; i++) { const a = gateA(i) + TAU / 16; if (sin(a) < 0) { banner(c, a - .06, CROWD[(i * 5) % CROWD.length], t); torch(c, a + .07, t); } }
      // the sand, the wall's shadow
      const S = sand(); c.drawImage(S.cv, -RW, -RW * TILT, S.W, S.H); shadow(c);
      // the south half: everything strictly below the near wall's top edge
      BELOW = BELOW || belowNearWall(); c.save(); c.clip(BELOW, 'evenodd');
      const fa = band(0, Math.PI, RO, a => H(K - 1, a) + 8, RO, () => -420, 80); c.fillStyle = lin(c, 0, 300, 0, 900, [[0, '#D2AE78'], [1, '#9A7448']]); c.fill(fa); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(fa);
      for (const [hb, ht] of [[-400, -200], [-190, 10]]) arcade(c, .02, Math.PI - .02, RO, () => hb, a => Math.min(ht, H(K - 1, a)), 30, '#D2AE78', '#2A1A12');
      rowsSouth(c, t, Ex, V);
      const top = band(0, Math.PI, E(K), a => H(K - 1, a) + 8, RO, a => H(K - 1, a) + 8, 80); c.fillStyle = '#EAD2A2'; c.fill(top); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(top);
      c.restore();
      nearWall(c); for (let k = 0; k < GATES; k++) gateSouth(c, k);
      shafts(c, t); },
    drawFront() {} });
})();
