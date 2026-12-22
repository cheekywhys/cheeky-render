// tools/arena/jungle2_art.js — long_jungle_1 REWORK, stage 2 (owner 19.12): the new objects. Switched on by window.JUNGLE_V2 (set in jungle1.html only),
//   so the other videos on the same island stay as they were. Stone follows the sample d2/cmj_scenes.js stoneFace: ashlar blocks of random width in
//   staggered courses, 6 tones, each block lit at the top / dark at the bottom, an ink joint, a light top edge, hairline cracks, moss in the joints.
//   window.JST = { blocks, glyph, temple, … } — the island (jungle_island.js) and the art files call these when JUNGLE_V2 is on.
window.JST = (() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, INK = '#1A1428';
  const hs = (a, b = 0) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  const lerp = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), abs = Math.abs, eoc = u => 1 - (1 - u) ** 3;
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const shade = (h, k, a = 1) => { const [r, g, b] = rgb(h), f = v => Math.round(cl(v * k, 0, 255)); return `rgba(${f(r)},${f(g)},${f(b)},${a})`; };
  const LIME = ['#BFB59A', '#B0A68B', '#C9C0A5', '#A49B80', '#BAAF93', '#9D9479'];          // Maya limestone, weathered
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r), [R, G, B] = rgb(col); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const poly = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  // a point of the quad Q = [bottom-left, bottom-right, top-right, top-left] at (u along, v up)
  const qp = (Q, u, v) => { const b0 = lerp(Q[0][0], Q[1][0], u), b1 = lerp(Q[0][1], Q[1][1], u), t0 = lerp(Q[3][0], Q[2][0], u), t1 = lerp(Q[3][1], Q[2][1], u); return [lerp(b0, t0, v), lerp(b1, t1, v)]; };
  // ---- a carved glyph (incised: a dark cut + a light lower lip), kinds: spiral, numeral (bar + dots), fret, face
  function glyph(c, x, y, s, k) { c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    const cut = (dx, dy, f) => { c.save(); c.translate(dx, dy); f(); c.restore(); };
    for (const [dx, dy, col, w] of [[0, 1.2, 'rgba(255,250,232,.45)', .11], [0, 0, 'rgba(58,46,32,.62)', .1]]) cut(dx * s * .05, dy * s * .05, () => { c.strokeStyle = col; c.lineWidth = Math.max(1, s * w); c.fillStyle = col;
      c.beginPath(); c.roundRect(-s * .5, -s * .4, s, s * .8, s * .18); c.stroke();
      if (k === 0) { c.beginPath(); for (let a = 0; a < 3.2 * PI; a += .2) { const r = s * .04 + s * .09 * a / PI; a ? c.lineTo(cos(a) * r, sin(a) * r * .85) : c.moveTo(cos(a) * r, sin(a) * r); } c.stroke(); }
      else if (k === 1) { c.beginPath(); c.moveTo(-s * .3, s * .14); c.lineTo(s * .3, s * .14); c.stroke(); for (const dx of [-.2, 0, .2]) { c.beginPath(); c.arc(dx * s, -s * .1, s * .06, 0, TAU); c.fill(); } }
      else if (k === 2) { c.beginPath(); c.moveTo(-s * .34, s * .2); c.lineTo(-s * .34, -s * .2); c.lineTo(s * .1, -s * .2); c.lineTo(s * .1, s * .05); c.lineTo(-s * .12, s * .05); c.lineTo(-s * .12, -s * .04); c.stroke(); c.beginPath(); c.moveTo(s * .34, -s * .2); c.lineTo(s * .34, s * .2); c.lineTo(s * .02, s * .2); c.stroke(); }
      else { c.beginPath(); c.arc(-s * .17, -s * .08, s * .09, 0, TAU); c.arc(s * .17, -s * .08, s * .09, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-s * .2, s * .17); c.quadraticCurveTo(0, s * .27, s * .2, s * .17); c.stroke(); } });
    c.restore(); }
  // ---- ashlar blocks over the quad Q (the sample's stoneFace in 2-D): o = { sh, pal, bw (px), carve (share), moss (share), dmg(u, v), line }
  function blocks(c, Q, rows, seed, o = {}) { const pal = o.pal || LIME, sh = o.sh ?? 1, L = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), bw = (o.bw || 64) / Math.max(L, 1);
    for (let r = 0; r < rows; r++) { const v0 = r / rows, v1 = (r + 1) / rows; let u = r % 2 ? -bw * .45 : 0, j = 0;
      while (u < 1 - 1e-4) { const w = bw * (.7 + .65 * hs(seed * 31 + r * 7 + j, 1)), ua = Math.max(0, u), ub = Math.min(1, u + w), um = (ua + ub) / 2, vm = (v0 + v1) / 2;
        if (o.dmg && o.dmg(um, vm)) { u += w; j++; continue; }
        const P = [qp(Q, ua, v0), qp(Q, ub, v0), qp(Q, ub, v1), qp(Q, ua, v1)], col = pal[Math.floor(hs(seed * 13 + r * 5 + j * 3, 2) * pal.length)], bulge = .9 + .16 * hs(seed + r * 3 + j * 11, 3);
        const g = c.createLinearGradient(P[3][0], P[3][1], P[0][0], P[0][1]); g.addColorStop(0, shade(col, sh * bulge * 1.1)); g.addColorStop(1, shade(col, sh * bulge * .78));
        poly(c, P); c.fillStyle = g; c.fill(); c.strokeStyle = shade('#4A4236', sh); c.lineWidth = o.line || cl(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) * .05, 1.2, 3); c.stroke();
        c.strokeStyle = 'rgba(255,250,235,.5)'; c.lineWidth = 1.5; c.beginPath(); const a = qp(Q, ua + .1 * w, v1 - .1 / rows), b = qp(Q, ub - .1 * w, v1 - .1 / rows); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        const hz = hs(seed * 7 + r * 13 + j * 5, 4), sz = Math.min(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]));
        if (o.carve && hz < o.carve && sz > 14) { const m = qp(Q, um, vm); glyph(c, m[0], m[1], sz * .78, Math.floor(hs(seed + r + j, 5) * 4)); }
        else if (hz > .84) { c.strokeStyle = 'rgba(60,50,40,.5)'; c.lineWidth = 1.2; const m = qp(Q, lerp(ua, ub, .35), lerp(v0, v1, .75)); c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + sz * .15, m[1] + sz * .25); c.lineTo(m[0] + sz * .08, m[1] + sz * .5); c.stroke(); }
        if (hs(seed * 3 + r * 17 + j * 7, 6) < (o.moss ?? .14)) { const m = qp(Q, um, v0); c.fillStyle = hs(r, j) < .5 ? 'rgba(78,128,44,.78)' : 'rgba(104,150,58,.7)'; c.beginPath(); c.ellipse(m[0], m[1], sz * (.25 + .25 * hs(j, r)), sz * .1 + 1.5, 0, 0, TAU); c.fill(); }
        u += w; j++; } }
    poly(c, Q); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  // ---- moss lumps along an edge + vines hanging from it (t: sway)
  function mossEdge(c, a, b, n, seed, t, vines = 0, vineL = 60) { for (let k = 0; k < n; k++) { const u = hs(seed, k), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), r = 8 + 14 * hs(seed + 1, k);
      c.fillStyle = INK; c.beginPath(); c.ellipse(x, y + 1, r + 2, r * .5 + 2, 0, 0, TAU); c.fill(); c.fillStyle = k % 3 ? '#4E8A30' : '#6AA83A'; c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(190,230,120,.6)'; c.beginPath(); c.ellipse(x - r * .3, y - r * .18, r * .4, r * .16, 0, 0, TAU); c.fill(); }
    c.lineCap = 'round'; for (let k = 0; k < vines; k++) { const u = .08 + .84 * hs(seed + 3, k), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), L = vineL * (.5 + hs(seed + 4, k)), sw = 3 * sin(t * 1.3 + k + seed);
      for (const [w, col] of [[5, INK], [3, '#2E6A24']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8 + sw, y + L * .35, x - 6 + sw, y + L * .7, x + sw * 1.6, y + L); c.stroke(); }
      for (let q = 1; q <= Math.round(L / 16); q++) { const v = q / (L / 16 + .5), lx = x + sw * v * 1.6 + (q % 2 ? 5 : -5), ly = y + L * v; c.fillStyle = q % 2 ? '#5EA83A' : '#3E8A2A'; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.ellipse(lx, ly, 6, 3.2, q % 2 ? .6 : -.6, 0, TAU); c.fill(); c.stroke(); } } }
  // ---- a root crawling from the ground up a wall: from (x, y) toward (x2, y2)
  function root(c, x, y, x2, y2, w, seed) {   // a tapered, wavy root from the ground (x, y) up the wall to (x2, y2), with thinner side roots creeping over the ground
    const path = (ax, ay, bx, by, W, sd, n = 14) => { const P = []; for (let k = 0; k <= n; k++) { const u = k / n, wob = sin(u * 7 + sd * 3) * 10 * (1 - u) + sin(u * 13 + sd) * 4; const nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1;
        P.push([lerp(ax, bx, u) + nx / L * wob, lerp(ay, by, u) + ny / L * wob, W * (1 - .85 * u)]); } return P; };
    const stroke = P => { c.lineCap = 'round'; for (const [k, col] of [[1, INK], [.72, '#6A4A2C'], [.28, '#A07A52']]) for (let q = 0; q < P.length - 1; q++) { c.strokeStyle = col; c.lineWidth = Math.max(1, P[q][2] * k + (k === 1 ? 3 : 0)); c.beginPath(); c.moveTo(P[q][0] - (k < .5 ? P[q][2] * .15 : 0), P[q][1]); c.lineTo(P[q + 1][0] - (k < .5 ? P[q][2] * .15 : 0), P[q + 1][1]); c.stroke(); } };
    for (let b = 0; b < 3; b++) { const a = PI * (.15 + .7 * hs(seed + 5, b)), L = 50 + 60 * hs(seed + 6, b); stroke(path(x, y, x + cos(a) * L * (b % 2 ? 1 : -1), y + sin(a) * L * .4, w * .45, seed + b, 8)); }
    stroke(path(x, y, x2, y2, w, seed));
    const P = path(x, y, x2, y2, w, seed); for (let b = 0; b < 2; b++) { const q = P[5 + b * 4], L = 40 + 30 * hs(seed, b); stroke(path(q[0], q[1], q[0] + (b ? 1 : -1) * L, q[1] - L * .5, q[2] * .5, seed + 9 + b, 8)); } }  function rubble(c, x, y, n, s, seed) { for (let k = 0; k < n; k++) { const px = x + (hs(seed, k) - .5) * s * 3, py = y + (hs(seed + 1, k) - .5) * s * .9, q = s * (.4 + .5 * hs(seed + 2, k)), a = (hs(seed + 3, k) - .5) * 1.2;
      c.save(); c.translate(px, py); c.rotate(a); const col = LIME[k % 6]; c.fillStyle = shade(col, .7); c.fillRect(-q * .5, -q * .3, q, q * .55); c.fillStyle = shade(col, 1.05); c.fillRect(-q * .5, -q * .55, q, q * .28); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-q * .5, -q * .55, q, q * .82); c.restore(); } }
  // ---- a feathered-serpent head (Kukulcán) at the foot of a balustrade, facing the viewer; (x, y) = ground under the jaw, s = width
  function serpent(c, x, y, s, side) { c.save(); c.translate(x, y); const st = (k = 1) => { c.strokeStyle = INK; c.lineWidth = 3 * k; c.stroke(); };
    const g = (y0, y1, col = '#C8BDA0') => { const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, shade(col, 1.12)); gr.addColorStop(1, shade(col, .7)); return gr; };
    c.fillStyle = 'rgba(20,30,10,.35)'; c.beginPath(); c.ellipse(s * .12, 4, s * .62, s * .16, 0, 0, TAU); c.fill();
    // the feather plume behind the head (a fan of stone feathers)
    for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * .32; c.save(); c.translate(0, -s * .62); c.rotate(a + PI / 2); c.fillStyle = g(-s * .5, 0, LIME[k % 6]); c.beginPath(); c.ellipse(0, -s * .32, s * .1, s * .3, 0, 0, TAU); c.fill(); st(.7);
      c.strokeStyle = 'rgba(58,46,32,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -s * .1); c.lineTo(0, -s * .55); c.stroke(); c.restore(); }
    // the lower jaw (rests on the ground), the dark mouth, the upper head
    c.fillStyle = g(-s * .3, 0); c.beginPath(); c.roundRect(-s * .48, -s * .26, s * .96, s * .26, s * .08); c.fill(); st();
    c.fillStyle = '#1A0E0C'; c.beginPath(); c.moveTo(-s * .42, -s * .26); c.quadraticCurveTo(0, -s * .12, s * .42, -s * .26); c.lineTo(s * .4, -s * .42); c.lineTo(-s * .4, -s * .42); c.closePath(); c.fill();
    c.fillStyle = 'rgba(160,40,30,.7)'; c.beginPath(); c.ellipse(0, -s * .26, s * .14, s * .05, 0, 0, TAU); c.fill();   // the tongue (faded paint)
    c.fillStyle = '#E8E0C8'; for (const dx of [-.3, .3]) { c.beginPath(); c.moveTo(dx * s - s * .05, -s * .42); c.lineTo(dx * s, -s * .27); c.lineTo(dx * s + s * .05, -s * .42); c.closePath(); c.fill(); st(.5); }
    for (const dx of [-.32, .32]) { c.beginPath(); c.moveTo(dx * s - s * .04, -s * .26); c.lineTo(dx * s, -s * .36); c.lineTo(dx * s + s * .04, -s * .26); c.closePath(); c.fill(); st(.5); }
    c.fillStyle = g(-s * .78, -s * .4); c.beginPath(); c.moveTo(-s * .52, -s * .4); c.quadraticCurveTo(-s * .58, -s * .74, -s * .3, -s * .8); c.lineTo(s * .3, -s * .8); c.quadraticCurveTo(s * .58, -s * .74, s * .52, -s * .4); c.quadraticCurveTo(0, -s * .48, -s * .52, -s * .4); c.closePath(); c.fill(); st();
    // brows + round carved eyes, nostril curls, scale marks
    for (const sx of [-1, 1]) { c.fillStyle = '#3A2E22'; c.beginPath(); c.arc(sx * s * .26, -s * .64, s * .09, 0, TAU); c.fill(); c.fillStyle = '#E8E0C8'; c.beginPath(); c.arc(sx * s * .26 - s * .02, -s * .66, s * .035, 0, TAU); c.fill();
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(sx * s * .26, -s * .64, s * .13, PI + .3, -.3); c.stroke();
      c.strokeStyle = 'rgba(58,46,32,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(sx * s * .1, -s * .5, s * .045, 0, PI * 1.5); c.stroke(); }
    c.fillStyle = 'rgba(58,46,32,.35)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc((k - 2.5) * s * .1, -s * .76, s * .025, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(78,128,44,.75)'; c.beginPath(); c.ellipse(-side * s * .2, -s * .8, s * .2, s * .05, 0, 0, TAU); c.fill();
    c.restore(); }
  // =================================================================== THE TEMPLE: a Maya stepped pyramid (Chichén Itzá / Tikal)
  //   8 terraces with sloped walls of carved blocks, the central stair with balustrades + serpent heads, the shrine with a corbel-arch doorway (the Guardian's
  //   eyes glow in it while window.JISL_EYES ≠ 0) and a roof comb; moss in the joints, vines over the ledges, roots at the base, two collapsed corners.
  const TN = 8, TH = 50, TS = 12, tw = i => 820 - i * 78, td = i => 600 - i * 58;
  function temple(c, T, t, shadowBlob) { const X = T.x;
    shadowBlob(c, X + 190, T.y + 150, 640, 360, .38);
    const DMG = { 2: (u, v) => u > .8 && (u - .8) / .2 > 1.05 - v, 5: (u, v) => u < .22 && (.22 - u) / .22 > 1.05 - v };
    for (let i = 0; i < TN; i++) { const w = tw(i), d = td(i), x0 = X - w / 2, x1 = X + w / 2, yF = T.y + d / 2, yB = T.y - d / 2, e0 = i * TH, e1 = e0 + TH;
      // top (the ledge), the two sloped sides, the front face
      blocks(c, [[x0 + TS, yF - TS - e1], [x1 - TS, yF - TS - e1], [x1 - TS, yB + TS - e1], [x0 + TS, yB + TS - e1]], Math.max(3, Math.round(d / 60)), 400 + i, { sh: 1.02, bw: 90, moss: .26 });
      blocks(c, [[x0, yF - e0], [x0, yB - e0], [x0 + TS, yB + TS - e1], [x0 + TS, yF - TS - e1]], 1, 500 + i, { sh: .9, bw: 46, moss: .05 });
      blocks(c, [[x1, yF - e0], [x1, yB - e0], [x1 - TS, yB + TS - e1], [x1 - TS, yF - TS - e1]], 1, 600 + i, { sh: .58, bw: 46, moss: .05 });
      blocks(c, [[x0, yF - e0], [x1, yF - e0], [x1 - TS, yF - TS - e1], [x0 + TS, yF - TS - e1]], 3, 700 + i, { sh: .84, bw: 52, carve: .16, moss: .12, dmg: DMG[i] });
      for (let k = 0; k < 5; k++) { const u = .06 + .88 * hs(i * 5 + k, 20), x = lerp(x0 + TS, x1 - TS, u), y0 = yF - TS - e1 + 3, L = (TH - 6) * (.5 + .5 * hs(i, k)); const g = c.createLinearGradient(0, y0, 0, y0 + L); g.addColorStop(0, 'rgba(50,46,30,.45)'); g.addColorStop(1, 'rgba(50,46,30,0)'); c.fillStyle = g; c.fillRect(x - 4 - 4 * hs(k, i), y0, 8 + 8 * hs(k, i), L); }
      if (i < TN - 1) { const w2 = tw(i + 1), d2 = td(i + 1); c.fillStyle = 'rgba(25,22,12,.32)'; c.fillRect(X - w2 / 2 + 10, T.y + d2 / 2 - e1 - 2, w2 + 14, 16); c.fillRect(X + w2 / 2, T.y - d2 / 2 - e1, 16, d2 + 12); }
      if (DMG[i]) { const right = i === 2; rubble(c, right ? x1 - 30 : x0 + 30, yF - e0 + 10, 7, 22, i * 9); }
      mossEdge(c, [x0 + TS, yF - TS - e1], [x1 - TS, yF - TS - e1], 6 + i % 3, 80 + i, t, 4 - (i > 5 ? 2 : 0), 46 + (i % 3) * 16); }
    // roots at the base corners
    const yF0 = T.y + td(0) / 2; root(c, X - tw(0) / 2 - 90, yF0 + 40, X - tw(0) / 2 + 50, yF0 - 110, 22, 1); root(c, X + tw(0) / 2 + 100, yF0 + 30, X + tw(0) / 2 - 40, yF0 - 140, 24, 2); root(c, X + tw(0) / 2 + 60, T.y - 140, X + tw(0) / 2 - 20, T.y - 20, 16, 3); root(c, X - tw(0) / 2 - 50, T.y - 60, X - tw(0) / 2 + 20, T.y + 60, 15, 4);
    // the stair: from the ground to the top terrace, narrower at the top; risers dark, treads lit; worn and chipped steps
    const ys0 = yF0 + 22, ys1 = T.y + td(TN - 1) / 2 - TS - TN * TH, wb = 210, wt = 124, NS = 52;
    const SQ = [[X - wb / 2, ys0], [X + wb / 2, ys0], [X + wt / 2, ys1], [X - wt / 2, ys1]];
    c.fillStyle = shade('#C8BDA0', .8); poly(c, SQ); c.fill();
    for (let k = 0; k < NS; k++) { const v0 = k / NS, v1 = (k + 1) / NS, a = qp(SQ, 0, v0), b = qp(SQ, 1, v0), cc = qp(SQ, 1, v1), dd = qp(SQ, 0, v1), m = lerp(a[1], dd[1], .55);
      const col = LIME[Math.floor(hs(k, 9) * 6)];
      c.fillStyle = shade(col, .7); c.fillRect(a[0], m, b[0] - a[0], a[1] - m);                                   // riser
      const g = c.createLinearGradient(0, dd[1], 0, m); g.addColorStop(0, shade(col, 1.15)); g.addColorStop(1, shade(col, .98)); c.fillStyle = g; c.fillRect(dd[0], dd[1], cc[0] - dd[0], m - dd[1]);   // tread
      c.strokeStyle = 'rgba(60,50,40,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(a[0], m); c.lineTo(b[0], m); c.stroke();
      c.strokeStyle = 'rgba(255,250,235,.45)'; c.beginPath(); c.moveTo(dd[0] + 3, dd[1] + 1.5); c.lineTo(cc[0] - 3, cc[1] + 1.5); c.stroke();
      c.strokeStyle = 'rgba(60,50,40,.4)'; for (let j = 1; j < 4; j++) { const x = lerp(a[0], b[0], (j + .4 * (hs(k, j) - .5)) / 4); c.beginPath(); c.moveTo(x, m); c.lineTo(x, a[1]); c.stroke(); }
      if (hs(k, 11) > .86) { c.fillStyle = shade(col, .55); const x = lerp(a[0], b[0], hs(k, 12)); c.beginPath(); c.moveTo(x - 12, m); c.lineTo(x + 10, m); c.lineTo(x + 4, m + 6); c.closePath(); c.fill(); }
      if (hs(k, 13) > .8) { c.fillStyle = 'rgba(86,136,48,.7)'; c.beginPath(); c.ellipse(hs(k, 14) < .5 ? a[0] + 8 : b[0] - 8, m, 9, 3, 0, 0, TAU); c.fill(); } }
    poly(c, SQ); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    // the balustrades (u along the stair, v across) + the serpent heads at their feet
    for (const sd of [-1, 1]) { const bo = sd * (wb / 2 + 30), bi = sd * wb / 2, to = sd * (wt / 2 + 22), ti = sd * wt / 2;
      blocks(c, [[X + bo, ys0], [X + to, ys1], [X + ti, ys1], [X + bi, ys0]], 2, 900 + sd, { sh: sd < 0 ? 1.08 : .86, bw: 44, moss: .18, carve: .1 }); }
    for (const sd of [-1, 1]) serpent(c, X + sd * (wb / 2 + 16), ys0 + 34, 92, sd);
    // the shrine on the top platform: corbel-arch doorway, a frieze of carved masks, the cornice, the roof comb
    const yT = T.y + td(TN - 1) / 2 - TS - TN * TH, sF = yT - 22, sD = 104, sW = 226, sH = 132, sx0 = X - sW / 2, sx1 = X + sW / 2;
    blocks(c, [[sx0 + 6, sF - sH], [sx1 - 6, sF - sH], [sx1 - 6, sF - sD - sH], [sx0 + 6, sF - sD - sH]], 2, 1001, { sh: 1.12, bw: 60 });
    blocks(c, [[sx1, sF], [sx1, sF - sD], [sx1 - 6, sF - sD - sH], [sx1 - 6, sF - sH]], 1, 1002, { sh: .64, bw: 40 });
    blocks(c, [[sx0, sF], [sx1, sF], [sx1 - 6, sF - sH], [sx0 + 6, sF - sH]], 5, 1003, { sh: .95, bw: 40, carve: .35, moss: .1 });
    // the roof comb (perforated, with a carved mask)
    const cY = sF - sH - 40, cW = 150, cH = 112; blocks(c, [[X - cW / 2, cY], [X + cW / 2, cY], [X + cW / 2 - 16, cY - cH], [X - cW / 2 + 16, cY - cH]], 4, 1004, { sh: .97, bw: 34, carve: .3, moss: .15 });
    c.fillStyle = '#100C0A'; for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x = X - 42 + k * 42, y = cY - 30 - r * 42; c.beginPath(); c.roundRect(x - 9, y - 14, 18, 26, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    // the cornice (a projecting lip) over the doorway
    c.fillStyle = shade('#D8CFB4', 1.08); c.fillRect(sx0 - 10, sF - sH - 6, sW + 20, 14); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(sx0 - 10, sF - sH - 6, sW + 20, 14);
    c.fillStyle = shade('#B6AC90', .7); c.fillRect(sx0 - 10, sF - sH + 8, sW + 20, 8); c.strokeRect(sx0 - 10, sF - sH + 8, sW + 20, 8);
    // the corbel-arch doorway: vertical jambs, then the stepped vault narrowing to a capstone
    const dW = 92, dJ = 64, dTop = 112, dB = sF; c.fillStyle = '#07060A'; c.beginPath(); c.moveTo(X - dW / 2, dB); c.lineTo(X - dW / 2, dB - dJ);
    for (let k = 1; k <= 4; k++) { const hw = dW / 2 - k * 10, y = dB - dJ - (dTop - dJ) * k / 4; c.lineTo(X - hw - 10, y); c.lineTo(X - hw, y); }
    c.lineTo(X + dW / 2 - 40, dB - dTop); for (let k = 4; k >= 1; k--) { const hw = dW / 2 - k * 10, y = dB - dJ - (dTop - dJ) * k / 4; c.lineTo(X + hw, y); c.lineTo(X + hw + 10, y); }
    c.lineTo(X + dW / 2, dB - dJ); c.lineTo(X + dW / 2, dB); c.closePath(); const dg = c.createLinearGradient(0, dB - dTop, 0, dB); dg.addColorStop(0, '#040306'); dg.addColorStop(1, '#16121A'); c.fillStyle = dg; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    const E = window.JISL_EYES ?? 1; if (E > 0) { const gl = .75 + .25 * sin(t * 2.2), ey = dB - 66;
      glow(c, X, ey, 120, '#5AE8FF', .28 * E * gl); for (const sx of [-1, 1]) { const ex = X + sx * 20; glow(c, ex, ey, 34, '#8AF4FF', .8 * E * gl); c.save(); c.translate(ex, ey); c.rotate(sx * .32); c.globalAlpha = E;
        c.fillStyle = '#B4F8FF'; c.strokeStyle = '#E8FFFF'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * TAU / 5; c.lineTo(cos(a) * 14 * (k === 0 ? .55 : 1), sin(a) * 10 + (k === 0 ? 3 : 0)); } c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    // torches on the platform beside the shrine
    for (const sd of [-1, 1]) { const bx = X + sd * (sW / 2 + 26), by = sF + 4; c.fillStyle = '#4A3E34'; c.beginPath(); c.roundRect(bx - 11, by - 34, 22, 34, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      for (let f = 0; f < 3; f++) { const fh = 26 + 8 * sin(t * 9 + f + sd); c.fillStyle = ['#FF5A1A', '#FFA62A', '#FFE680'][f]; c.beginPath(); c.moveTo(bx - 10 + f * 4, by - 34); c.quadraticCurveTo(bx, by - 34 - fh * (1 - f * .25), bx + 10 - f * 4, by - 34); c.closePath(); c.fill(); }
      glow(c, bx, by - 46, 60, '#FFB040', .45); }
    mossEdge(c, [sx0, sF - sH - 6], [sx1, sF - sH - 6], 5, 77, t, 3, 50); }
  // =================================================================== THE GUARDIAN: a golem of the temple's own carved blocks (glyphs, moss, cracks glowing blue),
  //   crystal eyes + a crystal core in the chest; every joint is a separate block with a glowing gap, so the limbs move block by block.
  //   golemBody / golemLegs replace JART's gBody / gLegs (same frame: feet at 0, up = −y; R = the old body radius).
  const GOL = ['#9E9A84', '#8E8A74', '#A8A48C', '#84806A', '#97937C', '#7E7A64'];   // the golem: older, greener stone than the temple
  function box(c, x, yb, w, h, seed, o = {}) { const d = o.d ?? h * .3, sk = o.sk ?? w * .14, sh = o.sh ?? 1, pal = o.pal || GOL;
    blocks(c, [[x - w / 2, yb - h], [x + w / 2, yb - h], [x + w / 2 + sk, yb - h - d], [x - w / 2 + sk, yb - h - d]], 1, seed + 1, { pal, sh: sh * 1.12, bw: w / 2, moss: o.moss ?? .35, line: o.line });
    blocks(c, [[x + w / 2, yb], [x + w / 2 + sk, yb - d], [x + w / 2 + sk, yb - h - d], [x + w / 2, yb - h]], 1, seed + 2, { pal, sh: sh * .6, bw: h, moss: 0, line: o.line });
    blocks(c, [[x - w / 2, yb], [x + w / 2, yb], [x + w / 2, yb - h], [x - w / 2, yb - h]], o.rows || 2, seed, { pal, sh: sh * .92, bw: o.bw || w / 2.3, carve: o.carve ?? .3, moss: o.moss ?? .15, line: o.line }); }
  function joint(c, x, y, w, on) { if (on <= 0) return; glow(c, x, y, w * .7, '#60F0FF', .55 * on); c.strokeStyle = `rgba(200,255,255,${.85 * on})`; c.lineWidth = Math.max(2, w * .06); c.beginPath(); c.moveTo(x - w * .4, y); c.lineTo(x + w * .4, y); c.stroke(); }
  function crystal(c, x, y, r, on, rot = 0) { if (on > 0) glow(c, x, y, r * 2.6, '#60F0FF', .75 * on); c.save(); c.translate(x, y); c.rotate(rot);
    c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + PI / 6; c.lineTo(cos(a) * r, sin(a) * r * 1.15); } c.closePath();
    const g = c.createLinearGradient(-r, -r, r, r); if (on > 0) { g.addColorStop(0, '#E8FFFF'); g.addColorStop(.45, '#5AE0FF'); g.addColorStop(1, '#1670A8'); } else { g.addColorStop(0, '#6A7A84'); g.addColorStop(1, '#2A3A44'); }
    c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .16); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, r * .1); c.beginPath(); c.moveTo(-r * .4, -r * .5); c.lineTo(r * .1, -r * .1); c.stroke(); c.restore(); }
  function glowCracks(c, x, y, R, on, seed) { if (on <= 0) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 6; i++) { let px = x, py = y; const a0 = i / 6 * TAU + hs(seed, i); const P = [[px, py]]; for (let j = 1; j <= 4; j++) { const an = a0 + (hs(seed + j, i) - .5) * 1.2; px += cos(an) * R * .13; py += sin(an) * R * .1; P.push([px, py]); }
      for (const [w, col] of [[.08, `rgba(96,240,255,${.4 * on})`], [.03, `rgba(230,255,255,${.95 * on})`]]) { c.beginPath(); P.forEach(([qx, qy], j) => j ? c.lineTo(qx, qy) : c.moveTo(qx, qy)); c.lineWidth = Math.max(1.5, w * R); c.strokeStyle = col; c.stroke(); } }
    c.restore(); }
  function golemArm(c, R, sd, t, p, far, on) { const sx = sd * R * .98, sy = -R * 1.78, sw = .05 * sin(t * 2.2 + sd), hx = sx + sd * (R * .3 + R * .7 * p), hy = sy + R * (.78 + .5 * p) + sw * R, mx = (sx + hx) / 2 + sd * R * .1, my = (sy + hy) / 2, L = R * .055;
    c.save(); if (far) c.filter = 'brightness(.72)';
    box(c, sx, sy + R * .2, R * .5, R * .4, 1200 + sd * 10, { line: L, carve: .5 }); joint(c, (sx + mx) / 2, (sy + my) / 2 + R * .12, R * .4, on);
    box(c, mx, my + R * .17, R * .38, R * .34, 1220 + sd * 10, { line: L, carve: .2 }); joint(c, (mx + hx) / 2, (my + hy) / 2 + R * .05, R * .36, on);
    const fw = R * (.56 + .2 * p); if (p > .3) { c.strokeStyle = `rgba(255,255,255,${.8 * p})`; c.lineWidth = R * .05; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(hx - sd * fw * 1.1, hy + k * fw * .25); c.lineTo(hx - sd * fw * 2.2, hy + k * fw * .3); c.stroke(); } }
    box(c, hx, hy + fw * .45, fw, fw * .85, 1240 + sd * 10, { line: L, rows: 3, bw: fw / 3, carve: .1 });   // the fist: knuckle blocks
    c.restore(); }
  function golemBody(c, s, t, on, punch, rage, GR) { const R = GR * s, L = R * .055;
    golemArm(c, R, -1, t, punch < 0 ? -punch : 0, 1, on);
    // pelvis, the chest block (the crystal core + glowing cracks), the head block (brow, crystal eyes, mouth slot), the glyph crest
    box(c, 0, -R * .94, R * 1.15, R * .22, 1300, { line: L, carve: .2 }); joint(c, 0, -R * 1.16, R * 1.0, on);
    box(c, 0, -R * 1.18, R * 1.9, R * .76, 1310, { line: L, rows: 3, bw: R * .42, carve: .35, moss: .2 });
    glowCracks(c, 0, -R * 1.56, R, on * (.6 + .4 * rage), 3); crystal(c, 0, -R * 1.56, R * .16, on, .1 * sin(t * 2));
    joint(c, 0, -R * 1.96, R * .7, on);
    box(c, 0, -R * 1.98, R * .9, R * .5, 1330, { line: L, rows: 2, bw: R * .3, carve: .15, moss: .3 });
    const ey = -R * 2.24; c.fillStyle = '#3E3A30'; c.beginPath(); c.moveTo(-R * .42, ey - R * .14); c.lineTo(R * .42, ey - R * .14 - R * .04 * rage); c.lineTo(R * .4, ey - R * .05); c.lineTo(-R * .4, ey - R * .05 + R * .03 * rage); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = L; c.stroke();
    for (const sd of [-1, 1]) crystal(c, sd * R * .2, ey + R * .04, R * .09, on, sd * .4);
    c.fillStyle = '#100C0A'; c.fillRect(-R * .22, -R * 2.08, R * .44, R * .06); if (on > 0) { c.fillStyle = `rgba(96,240,255,${.7 * on})`; c.fillRect(-R * .2, -R * 2.07, R * .4, R * .035); }
    box(c, 0, -R * 2.48, R * .46, R * .2, 1350, { line: L, carve: .9, moss: .6 });
    mossEdge(c, [-R * .45, -R * 2.48 - R * .15], [R * .45, -R * 2.48 - R * .15], 4, 13, t, 2, R * .3);
    golemArm(c, R, 1, t, punch > 0 ? punch : 0, 0, on); }
  function golemLegs(c, s, step, GR, on = 1) { const R = GR * s, L = R * .055; for (const sd of [-1, 1]) { const lift = Math.max(0, sd * step) * R * .3, x = sd * R * .48, y = -lift;
      box(c, x, y, R * .64, R * .14, 1400 + sd, { line: L, carve: 0, moss: 0 }); joint(c, x, y - R * .2, R * .4, on);
      box(c, x, y - R * .2, R * .46, R * .38, 1410 + sd, { line: L, carve: .3 }); joint(c, x, y - R * .62, R * .44, on);
      box(c, x, y - R * .62, R * .52, R * .3, 1420 + sd, { line: L, carve: .2 }); } }  // =================================================================== THE WATERFALL: a cliff of rock strata (ledges lit, faces jointed, moss and ferns on the ledges),
  //   three streams (a wide one + two thin ones from notches), foam + spray at the foot, mist with a rainbow, the lake with spreading rings and glints.
  // =================================================================== CRAG: an angular rock with flat faces (like the island's rocks/peaks): an irregular polygon,
  //   faces fanned from an apex up-left of the centre, each face shaded by its facing to the light (top-left), ink outline, light rims on the lit edges,
  //   a crack or two, moss on the top. pal = 6 colours; o.k = brightness, o.moss = 0..1, o.flat = flatten the top (a ledge)
  function crag(c, x, y, w, h, seed, pal, o = {}) { const n = 6 + Math.floor(hs(seed, 1) * 3), P = [], k0 = o.k ?? 1;
    for (let i = 0; i < n; i++) { const a = -PI / 2 + i / n * TAU + (hs(seed, i + 2) - .5) * .5, r = .82 + .3 * hs(seed, i + 12); let py = y + sin(a) * h * r; if (o.flat && py < y - h * .55) py = y - h * .62 - h * .08 * hs(seed, i + 30); P.push([x + cos(a) * w * r, Math.min(py, y + h * .95)]); }
    const ax = x - w * .18, ay = y - h * .22, col = pal[seed % pal.length];
    for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n], nx = B[1] - A[1], ny = -(B[0] - A[0]), L = Math.hypot(nx, ny) || 1, d = (-.55 * nx - .83 * ny) / L, sh = k0 * (.82 + .42 * d);
      c.fillStyle = shade(col, Math.max(.5, sh)); c.beginPath(); c.moveTo(ax, ay); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.closePath(); c.fill(); c.strokeStyle = shade(col, Math.max(.5, sh)); c.lineWidth = 1; c.stroke(); }
    c.strokeStyle = 'rgba(20,18,30,.35)'; c.lineWidth = 1.5; for (let i = 0; i < n; i += 2) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(P[i][0], P[i][1]); c.stroke(); }
    poly(c, P); c.strokeStyle = INK; c.lineWidth = o.lw || 3; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,250,.55)'; c.lineWidth = 2.5; for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n]; if ((B[1] - A[1]) * -.55 - (B[0] - A[0]) * -.83 > 0 || A[1] > y || B[1] > y) continue; c.beginPath(); c.moveTo(lerp(A[0], B[0], .1), lerp(A[1], B[1], .1) + 2.5); c.lineTo(lerp(A[0], B[0], .9), lerp(A[1], B[1], .9) + 2.5); c.stroke(); }
    if (hs(seed, 40) < .7) { c.strokeStyle = 'rgba(25,20,30,.7)'; c.lineWidth = 2; const cx = x + w * (hs(seed, 41) - .3) * .6, cy = y - h * .1; c.beginPath(); c.moveTo(cx, cy - h * .3); c.lineTo(cx + w * .08, cy); c.lineTo(cx - w * .03, cy + h * .25); c.stroke(); }
    if ((o.moss ?? .4) > hs(seed, 50)) { c.fillStyle = hs(seed, 51) < .5 ? 'rgba(86,140,50,.9)' : 'rgba(110,160,60,.9)'; const tp = P.reduce((m, p) => p[1] < m[1] ? p : m, P[0]); c.beginPath(); c.ellipse(tp[0] + w * .1, tp[1] + h * .12, w * .38, h * .1, -.1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,60,20,.8)'; c.lineWidth = 1.5; c.stroke(); }
    return P; }  // stage 3b (owner 17.12): NL's bike seen from above in the map's perspective — the wheels stand in the plane (ground direction u, up), the up axis
  //   foreshortened to .62 (the map looks down at an angle); orange frame, black tyres, spokes turning with the phase. (x, y) = the ground point under the seat.
  function bikeTop(c, x, y, ux, uy, r, ph, al = 1) { const KU = .62, P = (a, h) => [x + ux * a * r, y + uy * a * r * .85 - h * r * KU], wr = .5, hubs = [-1.05, 1.05];
    const wheel = (a0, back) => { c.save(); c.lineCap = 'round'; const pts = []; for (let k = 0; k <= 36; k++) { const q = k / 36 * TAU; pts.push(P(a0 + cos(q) * wr, wr + sin(q) * wr)); }
      for (const [lw, col] of [[.16, INK], [.09, '#2A2A30']]) { c.lineWidth = lw * r; c.strokeStyle = col; c.beginPath(); pts.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); }
      c.lineWidth = .025 * r; c.strokeStyle = back ? 'rgba(200,204,212,.6)' : '#C8CCD4'; for (let k = 0; k < 6; k++) { const q = ph + k * PI / 3, [hx, hy] = P(a0, wr), [ex, ey] = P(a0 + cos(q) * wr * .9, wr + sin(q) * wr * .9); c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke(); }
      const [hx, hy] = P(a0, wr); c.fillStyle = '#C8CCD4'; c.beginPath(); c.arc(hx, hy, .06 * r, 0, TAU); c.fill(); c.restore(); };
    c.save(); c.globalAlpha *= al;
    c.fillStyle = 'rgba(11,22,8,.4)'; c.beginPath(); c.ellipse(x, y, r * (.35 + 1.5 * Math.abs(ux)), r * (.22 + .9 * Math.abs(uy) * .85), Math.atan2(uy * .85, ux), 0, TAU); c.fill();
    const far = uy * .85 < 0 ? 1 : 0; wheel(hubs[far], 1);   // the far wheel first (higher on screen)
    c.lineCap = 'round'; c.lineJoin = 'round'; const F = [[hubs[0], wr], [-.25, wr], [.5, 1.1], [hubs[1], wr]], seat = P(-.42, 1.15), stem = P(.58, 1.35);
    for (const [lw, col] of [[.13, INK], [.075, '#FF7A10']]) { c.lineWidth = lw * r; c.strokeStyle = col; c.beginPath(); F.forEach(([a, h], k) => { const [px, py] = P(a, h); k ? c.lineTo(px, py) : c.moveTo(px, py); }); const [qx, qy] = P(-.25, wr); c.moveTo(qx, qy); c.lineTo(seat[0], seat[1]); const [bx, by] = P(.5, 1.1); c.moveTo(bx, by); c.lineTo(stem[0], stem[1]); c.stroke(); }
    // the handlebar: across the direction (the side axis on the ground, seen from above)
    const sx = -uy * .42 * r, sy = ux * .42 * r * .85; c.lineWidth = .09 * r; c.strokeStyle = INK; c.beginPath(); c.moveTo(stem[0] - sx, stem[1] - sy); c.lineTo(stem[0] + sx, stem[1] + sy); c.stroke();
    c.fillStyle = '#2A2A30'; c.beginPath(); c.ellipse(seat[0], seat[1], .2 * r, .09 * r, Math.atan2(uy * .85, ux), 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.stroke();
    wheel(hubs[1 - far], 0); c.restore(); }  const ROCK = ['#8E9098', '#7E8088', '#9A9CA4', '#72747C', '#868890', '#6A6C74'];
  function strata(c, x0, x1, yb, H, n, seed, t) { const h = H / n, edge = (k, x) => yb - k * h + (k ? 9 * sin(x * .05 + k * 2 + seed) + 6 * (hs(Math.round(x / 30), k + seed) - .5) : 0);
    for (let k = 0; k < n; k++) { const a = x0 - 40 + k * 20 + 50 * hs(seed, k), b = x1 + 40 - k * 24 - 50 * hs(seed + 1, k), xs = []; for (let x = a; x <= b; x += 24) xs.push(x); xs.push(b);
      const top = xs.map(x => [x, edge(k + 1, x)]), bot = xs.map(x => [x, edge(k, x)]).reverse(), col = ROCK[(k + seed) % 6];
      const g = c.createLinearGradient(0, yb - (k + 1) * h, 0, yb - k * h); g.addColorStop(0, shade(col, 1.08)); g.addColorStop(1, shade(col, .72)); poly(c, [...top, ...bot]); c.fillStyle = g; c.fill();
      const gs = c.createLinearGradient(a, 0, b, 0); gs.addColorStop(0, 'rgba(255,255,255,.08)'); gs.addColorStop(.6, 'rgba(0,0,0,0)'); gs.addColorStop(1, 'rgba(10,12,20,.3)'); c.fillStyle = gs; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(30,32,40,.55)'; c.lineWidth = 2; for (let x = a + 20 + 30 * hs(k, seed); x < b - 10; x += 34 + 30 * hs(x, k)) { const y0 = edge(k + 1, x) + 6, y1 = edge(k, x) - 2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 5 * (hs(x, 1) - .5), (y0 + y1) / 2); c.lineTo(x - 3, y1); c.stroke(); }
      c.strokeStyle = 'rgba(235,238,245,.55)'; c.lineWidth = 3; c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y + 3) : c.moveTo(x, y + 3)); c.stroke();
      for (let m = 0; m < 4; m++) { const x = lerp(a + 20, b - 20, hs(k * 7 + m, seed + 3)), y = edge(k + 1, x) + 2; c.fillStyle = m % 2 ? '#4E8A30' : '#6AA83A'; c.beginPath(); c.ellipse(x, y, 14 + 10 * hs(m, k), 6, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
        if (m % 2) { c.strokeStyle = '#3E8A2A'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let f = -2; f <= 2; f++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + f * 6, y - 14, x + f * 11, y - 8 + 2 * sin(t * 2 + f)); c.stroke(); } } } } }
  function stream(c, x, yt, yb, w, t, seed) { const wob = y => 3 * sin(y * .04 + t * 3 + seed);
    const L = [], Rr = []; for (let y = yt; y <= yb; y += 12) { const k = (y - yt) / (yb - yt), ww = w * (1 + .18 * k); L.push([x - ww / 2 + wob(y), y]); Rr.push([x + ww / 2 + wob(y + 40), y]); }
    poly(c, [...L, ...Rr.reverse()]); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#6AB8E0'); g.addColorStop(.3, '#D8F2FF'); g.addColorStop(.55, '#9AD8F4'); g.addColorStop(1, '#5AA8D8'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.lineCap = 'round'; for (let i = 0; i < Math.round(w / 6); i++) { const xx = x - w / 2 + hs(i, seed) * w * 1.1, sp = 520 + 300 * hs(i, seed + 1), Lg = 40 + 60 * hs(i, seed + 2), y = yt + ((t * sp + hs(i, seed + 3) * 600) % (yb - yt + 100)) - 60;
      c.strokeStyle = `rgba(255,255,255,${.5 + .4 * hs(i, 9)})`; c.lineWidth = 2 + 3 * hs(i, seed + 4); c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + Lg); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(40,90,130,.55)'; c.lineWidth = 2; c.beginPath(); L.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.beginPath(); Rr.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
    c.fillStyle = 'rgba(232,248,255,.9)'; c.beginPath(); c.ellipse(x, yt + 4, w * .55, 8, 0, 0, TAU); c.fill(); }
  function fallOld(c, F, POOL, t, shadowBlob) { const yb = F.y + 40, H = F.top + 60, x0 = F.x - 250, x1 = F.x + 250;
    // the lake's life: rings from the foot (clipped to the pool), glints
    c.save(); c.beginPath(); c.arc(POOL.x, POOL.y, POOL.r * .96, 0, TAU); c.clip();
    for (let k = 0; k < 5; k++) { const u = (t * .32 + k / 5) % 1; c.strokeStyle = `rgba(235,250,255,${.6 * (1 - u)})`; c.lineWidth = 3.5 - 2 * u; c.beginPath(); c.ellipse(F.x + 20, yb + 50, 60 + 300 * u, (60 + 300 * u) * .45, 0, 0, TAU); c.stroke(); }
    for (let k = 0; k < 4; k++) { const u = (t * .25 + k / 4 + .1) % 1, cx = POOL.x + 120 * cos(k * 2.1), cy = POOL.y + 90 * sin(k * 2.1) + 40; c.strokeStyle = `rgba(235,250,255,${.45 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, 10 + 60 * u, (10 + 60 * u) * .45, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < 26; i++) { const a = hs(i, 41) * TAU, d = POOL.r * Math.sqrt(hs(i, 42)) * .9, x = POOL.x + cos(a) * d, y = POOL.y + sin(a) * d, tw = .5 + .5 * sin(t * 3 + i * 1.7); if (y < yb + 30) continue;
      c.fillStyle = `rgba(255,255,255,${.85 * tw})`; c.beginPath(); c.ellipse(x, y, 10 * tw + 3, 2.2, 0, 0, TAU); c.fill(); } c.restore();
    // the plunge pool at the foot, joined to the lake
    { c.save(); c.translate(F.x + 30, yb + 46); c.scale(1, .36); const g = c.createRadialGradient(0, 0, 20, 0, 0, 280); g.addColorStop(0, '#6ABCE8'); g.addColorStop(.65, '#3A92CE'); g.addColorStop(.85, 'rgba(58,146,206,.8)'); g.addColorStop(1, 'rgba(58,146,206,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 280, 0, TAU); c.fill(); c.restore();
      for (let k = 0; k < 5; k++) { const u = (t * .45 + k / 5) % 1; c.strokeStyle = `rgba(235,250,255,${.6 * (1 - u)})`; c.lineWidth = 3 - 1.5 * u; c.beginPath(); c.ellipse(F.x + 10, yb + 40, 50 + 190 * u, (50 + 190 * u) * .3, 0, 0, TAU); c.stroke(); } }
    shadowBlob(c, F.x + 60, yb + 10, 330, 70, .35);
    strata(c, x0, x1, yb, H, 6, 3, t);
    stream(c, F.x - 135, yb - H + 82, yb, 30, t, 11); stream(c, F.x + 120, yb - H + 46, yb, 40, t, 12); stream(c, F.x - 10, yb - H + 8, yb, 150, t, 13);
    // the foam: churning white lumps along the foot, spray thrown up, mist, the rainbow in it
    for (let i = 0; i < 28; i++) { const x = F.x - 170 + 340 * hs(i, 51), ph = (t * 1.6 + hs(i, 52)) % 1, r = 16 + 18 * hs(i, 53) * (1 - ph * .4), y = yb + 8 - 10 * ph + 8 * hs(i, 54);
      c.fillStyle = '#F4FCFF'; c.strokeStyle = 'rgba(80,140,180,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 24; i++) { const x = F.x - 160 + 320 * hs(i, 55); c.beginPath(); c.arc(x, yb + 6 + 6 * hs(i, 56), 14 + 8 * hs(i, 57), 0, TAU); c.fill(); }
    for (let i = 0; i < 30; i++) { const ph = (t * .9 + hs(i, 61)) % 1, a = -PI * (.15 + .7 * hs(i, 62)), sp = 120 + 160 * hs(i, 63), x = F.x + (hs(i, 64) - .5) * 300 + cos(a) * sp * ph, y = yb + sin(a) * sp * ph + 140 * ph * ph;
      c.fillStyle = `rgba(255,255,255,${.9 * (1 - ph)})`; c.beginPath(); c.arc(x, y, 3 + 4 * hs(i, 65), 0, TAU); c.fill(); }
    for (let i = 0; i < 14; i++) { const ph = (t * .2 + hs(i, 71)) % 1, x = F.x + (hs(i, 72) - .5) * 460 + 40 * sin(t * .5 + i), y = yb - 40 - 160 * ph; glow(c, x, y, 90 + 70 * ph, '#FFFFFF', .5 * sin(PI * ph)); }
    c.save(); c.globalAlpha = .42 + .08 * sin(t * .8); c.lineWidth = 8; ['#FF4A4A', '#FF9A2A', '#FFE23A', '#4ACB4A', '#3A8AFF', '#8A4AE0'].forEach((col, j) => { c.strokeStyle = col; c.beginPath(); c.arc(F.x + 70, yb + 70, 230 - j * 8, PI * 1.12, PI * 1.86); c.stroke(); }); c.restore(); }  // =================================================================== THE CAVE: a rock outcrop, the mouth framed by a vault of big boulders (lit tops, dark undersides),
  //   a dark depth inside (graded to black), stalactites hanging from the vault's edge, crystals glowing deep inside (light on the floor).
  // =================================================================== THE WATERFALL v2 (17.12 owner): a cliff of HORIZONTAL rock strata stepping back (each layer: a front face
  //   of angular blocks + a lit ledge on top with moss and ferns), angular crags at both ends; the water = a falling sheet with veins and breaks (rock showing
  //   through), a lip at the top, churn at each ledge; a second thin broken stream; foam at the foot in ragged clumps, spray, a mist band, the rainbow.
  function cliffLayer(c, x0, x1, yb, h, seed, t) { const lh = h * .26, fy = yb - h + lh;   // front face from fy to yb, the ledge from fy - lh .. fy
    const edge = []; for (let x = x0, i = 0; x <= x1 + 1; i++) { edge.push([x, fy + (i % 2 ? 4 : -3) * hs(seed, i)]); x = Math.min(x1 + 1, x + 28 + 34 * hs(seed, i + 60)); if (x > x1) { edge.push([x1, fy]); break; } }
    // the front face: blocks of random width, each its own shade, a dark joint between, a lit top rim
    let x = x0, k = 0; while (x < x1 - 4) { const w = Math.min(x1 - x, 40 + 70 * hs(seed, k + 100)), col = ROCK[(seed + k) % 6], sh = .78 + .22 * hs(seed, k + 200);
      const g = c.createLinearGradient(0, fy, 0, yb); g.addColorStop(0, shade(col, sh * 1.05)); g.addColorStop(1, shade(col, sh * .62));
      const q = [[x, fy], [x + w, fy], [x + w + (hs(seed, k + 300) - .5) * 8, yb], [x + (hs(seed, k + 301) - .5) * 8, yb]]; poly(c, q); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(22,20,30,.8)'; c.lineWidth = 2.5; c.stroke();
      if (hs(seed, k + 400) < .5) { c.strokeStyle = 'rgba(22,20,30,.5)'; c.lineWidth = 1.5; const cy = lerp(fy, yb, .3 + .4 * hs(seed, k + 401)); c.beginPath(); c.moveTo(x + 6, cy); c.lineTo(x + w * .5, cy + 3); c.lineTo(x + w - 6, cy - 2); c.stroke(); }
      x += w; k++; }
    // the ledge on top (lit, seen from above), its jagged front edge, moss and ferns
    const top = [[x0 + 6, fy - lh], [x1 - 6, fy - lh], ...edge.slice().reverse()]; poly(c, top); const gl = c.createLinearGradient(0, fy - lh, 0, fy); gl.addColorStop(0, shade(ROCK[seed % 6], 1.32)); gl.addColorStop(1, shade(ROCK[seed % 6], 1.12)); c.fillStyle = gl; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,250,.6)'; c.lineWidth = 2.5; c.beginPath(); edge.forEach(([px, py], i) => i ? c.lineTo(px, py - 3) : c.moveTo(px, py - 3)); c.stroke();
    for (let m = 0; m < 5; m++) { const mx = lerp(x0 + 20, x1 - 20, hs(seed, m + 500)), my = fy - lh * .45; c.fillStyle = m % 2 ? '#4E8A30' : '#6AA83A'; c.beginPath(); c.ellipse(mx, my, 16 + 12 * hs(m, seed), 6, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
      if (m % 2 === 0) { c.strokeStyle = '#3E8A2A'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let fq = -2; fq <= 2; fq++) { c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + fq * 6, my - 14, mx + fq * 11, my - 8 + 2 * sin(t * 2 + fq)); c.stroke(); } } }
    return fy - lh; }
  function sheet(c, x, yt, yb, w0, w1, t, seed, ledges) { const n = 40, L = [], Rr = []; for (let i = 0; i <= n; i++) { const y = lerp(yt, yb, i / n), k = i / n, w = lerp(w0, w1, k), lip = ledges.some(ly => Math.abs(y - ly) < 10) ? 6 : 0;
      L.push([x - w / 2 - lip + 4 * sin(y * .05 + t * 4 + seed) + 3 * (hs(i, seed) - .5), y]); Rr.push([x + w / 2 + lip + 4 * sin(y * .045 + t * 4 + seed + 2) + 3 * (hs(i, seed + 1) - .5), y]); }
    poly(c, [...L, ...Rr.slice().reverse()]); const g = c.createLinearGradient(x - w1 / 2, 0, x + w1 / 2, 0); g.addColorStop(0, 'rgba(90,170,220,.92)'); g.addColorStop(.3, 'rgba(200,236,255,.95)'); g.addColorStop(.6, 'rgba(140,210,245,.93)'); g.addColorStop(1, 'rgba(80,160,215,.92)'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.lineCap = 'round';
    // breaks: gaps in the sheet where the wet rock shows through, sliding down
    for (let i = 0; i < 6; i++) { const gx = x + (hs(i, seed + 7) - .5) * w0 * .8, sp = 260 + 140 * hs(i, seed + 8), gy = yt + ((t * sp + hs(i, seed + 9) * 900) % (yb - yt + 160)) - 120, gh = 40 + 70 * hs(i, seed + 10), gw = 6 + 12 * hs(i, seed + 11);
      c.fillStyle = 'rgba(40,60,80,.55)'; c.beginPath(); c.ellipse(gx, gy, gw, gh, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(gx, gy, gw + 2, gh + 2, 0, PI * .1, PI * .9); c.stroke(); }
    // veins: white streaks of different lengths and speeds
    for (let i = 0; i < Math.round(w1 / 4); i++) { const xx = x + (hs(i, seed) - .5) * w1 * .95, sp = 520 + 320 * hs(i, seed + 1), Lg = 30 + 90 * hs(i, seed + 2), y = yt + ((t * sp + hs(i, seed + 3) * 700) % (yb - yt + 140)) - 90;
      c.strokeStyle = `rgba(255,255,255,${.35 + .55 * hs(i, 9)})`; c.lineWidth = 1.5 + 3.5 * hs(i, seed + 4); c.beginPath(); c.moveTo(xx, y); c.quadraticCurveTo(xx + 3 * sin(i), y + Lg / 2, xx, y + Lg); c.stroke(); }
    // churn where the water hits each ledge
    for (const ly of ledges) for (let i = 0; i < 6; i++) { const ph = (t * 2 + hs(i, ly)) % 1, cx = x + (hs(i, ly + 1) - .5) * w1 * .9; c.fillStyle = `rgba(250,254,255,${.85 * (1 - ph)})`; c.beginPath(); c.ellipse(cx, ly - 4 * ph, 10 + 12 * ph, 5 + 4 * ph, 0, 0, TAU); c.fill(); }
    c.restore();
    c.strokeStyle = 'rgba(30,80,120,.6)'; c.lineWidth = 2; for (const S of [L, Rr]) { c.beginPath(); S.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); }
    // the lip: the water curling over the top edge
    c.fillStyle = 'rgba(236,250,255,.95)'; c.beginPath(); c.ellipse(x, yt + 3, w0 * .55, 9, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,130,180,.7)'; c.lineWidth = 2; c.stroke(); }
  function brokenStream(c, x, yt, yb, w, t, seed) { const n = 7; for (let i = 0; i < n; i++) { const ph = (t * .9 + i / n) % 1, y0 = lerp(yt, yb, ph), L = (yb - yt) / n * (.65 + .3 * hs(i, seed)), y1 = Math.min(yb, y0 + L);
      if (y1 - y0 < 6) continue; const ww = w * (.7 + .5 * hs(i, seed + 1)), Lp = [], Rp = []; for (let q = 0; q <= 6; q++) { const yy = lerp(y0, y1, q / 6), tp = Math.sin(PI * q / 6) * .6 + .4; Lp.push([x - ww / 2 * tp + 4 * sin(yy * .08 + i) , yy]); Rp.push([x + ww / 2 * tp + 4 * sin(yy * .07 + i + 1), yy]); } c.fillStyle = 'rgba(190,232,252,.92)'; poly(c, [...Lp, ...Rp.reverse()]); c.fill(); c.strokeStyle = 'rgba(40,100,150,.6)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - ww * .15, y0 + 4); c.lineTo(x - ww * .15, y1 - 4); c.stroke(); } }
  function foamClumps(c, x, y, W, t, seed) { const CL = []; for (let i = 0; i < 9; i++) { const cx = x + (hs(i, seed) - .5) * W, cy = y + (hs(i, seed + 1) - .3) * 34, s = 18 + 26 * hs(i, seed + 2), B = [];
      for (let j = 0; j < 5 + Math.floor(4 * hs(i, seed + 3)); j++) { const a = hs(i * 13 + j, seed + 4) * TAU, d = s * .9 * hs(i * 13 + j, seed + 5), ph = t * (1.6 + hs(j, i)) + j; B.push([cx + cos(a) * d * 1.4, cy + sin(a) * d * .55 - s * .2 * hs(j, i + 9), s * (.35 + .45 * hs(i * 13 + j, seed + 6)) * (1 + .12 * sin(ph))]); }
      CL.push(B); }
    CL.sort((a, b) => a[0][1] - b[0][1]);
    for (const B of CL) { c.fillStyle = 'rgba(70,120,160,.75)'; for (const [bx, by, br] of B) { c.beginPath(); c.arc(bx, by, br + 2.5, 0, TAU); c.fill(); }
      for (const [bx, by, br] of B) { const g = c.createRadialGradient(bx - br * .3, by - br * .4, 1, bx, by, br); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.7, '#F0FAFF'); g.addColorStop(1, '#C8E4F4'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); } } }
  function fall(c, F, POOL, t, shadowBlob) { const yb = F.y + 40, H = F.top + 60, x0 = F.x - 270, x1 = F.x + 270;
    c.save(); c.beginPath(); c.arc(POOL.x, POOL.y, POOL.r * .96, 0, TAU); c.clip();
    for (let k = 0; k < 5; k++) { const u = (t * .32 + k / 5) % 1; c.strokeStyle = `rgba(235,250,255,${.6 * (1 - u)})`; c.lineWidth = 3.5 - 2 * u; c.beginPath(); c.ellipse(F.x + 20, yb + 50, 60 + 300 * u, (60 + 300 * u) * .45, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < 26; i++) { const a = hs(i, 41) * TAU, d = POOL.r * Math.sqrt(hs(i, 42)) * .9, x = POOL.x + cos(a) * d, y = POOL.y + sin(a) * d, tw = .5 + .5 * sin(t * 3 + i * 1.7); if (y < yb + 30) continue; c.fillStyle = `rgba(255,255,255,${.85 * tw})`; c.beginPath(); c.ellipse(x, y, 10 * tw + 3, 2.2, 0, 0, TAU); c.fill(); } c.restore();
    { c.save(); c.translate(F.x + 30, yb + 46); c.scale(1, .36); const g = c.createRadialGradient(0, 0, 20, 0, 0, 280); g.addColorStop(0, '#6ABCE8'); g.addColorStop(.65, '#3A92CE'); g.addColorStop(.85, 'rgba(58,146,206,.8)'); g.addColorStop(1, 'rgba(58,146,206,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 280, 0, TAU); c.fill(); c.restore(); }
    shadowBlob(c, F.x + 60, yb + 10, 340, 70, .35);
    // the strata, bottom up: each layer steps back (higher) and is a little narrower
    const N = 6, h = H / N, ledges = []; let ylb = yb;
    for (let k = 0; k < N; k++) { const a = x0 + 18 * k + 30 * hs(k, 3), b = x1 - 22 * k - 30 * hs(k, 4); const ly = cliffLayer(c, a, b, ylb, h, 3 + k, t); ledges.push(ylb - h + h * .26); ylb = ly + h * .26 * .3; }
    const ytop = ylb;
    // crags at both ends (angular, like the island rocks)
    for (const [dx, dy, w, hh, sd] of [[-262, -400, 58, 44, 3], [-292, -290, 74, 54, 2], [-300, -165, 84, 60, 1], [-296, -40, 92, 62, 9], [-236, 12, 56, 34, 7], [252, -380, 56, 42, 6], [286, -270, 72, 52, 5], [298, -150, 82, 58, 4], [300, -30, 90, 60, 10], [240, 16, 52, 32, 8]]) crag(c, F.x + dx, yb + dy, w, hh, 300 + sd, ROCK, { moss: .5 });
    brokenStream(c, F.x + 128, ytop + 52, yb - 6, 30, t, 12);
    sheet(c, F.x - 20, ytop + 6, yb, 150, 196, t, 13, ledges.slice(0, N - 1));
    for (let i = 0; i < 6; i++) { const xx = F.x - 150 + 8 * i, ph = (t * 1.3 + hs(i, 80)) % 1; c.fillStyle = `rgba(220,245,255,${.8 * (1 - ph)})`; c.beginPath(); c.ellipse(xx, lerp(ytop + 140, yb, ph), 3, 9, 0, 0, TAU); c.fill(); }
    // the foot: mist band behind, foam clumps, spray arcs, mist in front, the rainbow
    for (let i = 0; i < 10; i++) { const ph = (t * .15 + hs(i, 71)) % 1, x = F.x + (hs(i, 72) - .5) * 520 + 30 * sin(t * .5 + i), y = yb - 10 - 60 * ph; glow(c, x, y, 80 + 60 * ph, '#FFFFFF', .45 * sin(PI * ph)); }
    foamClumps(c, F.x - 10, yb + 2, 300, t, 21);
    for (let i = 0; i < 34; i++) { const ph = (t * .9 + hs(i, 61)) % 1, a = -PI * (.12 + .76 * hs(i, 62)), sp = 110 + 170 * hs(i, 63), x = F.x + (hs(i, 64) - .5) * 300 + cos(a) * sp * ph, y = yb + sin(a) * sp * ph + 150 * ph * ph;
      c.fillStyle = `rgba(255,255,255,${.9 * (1 - ph)})`; c.beginPath(); c.ellipse(x, y, 2.5 + 3 * hs(i, 65), 3.5 + 4 * hs(i, 66), a, 0, TAU); c.fill(); }
    for (let i = 0; i < 7; i++) { const ph = (t * .12 + hs(i, 75)) % 1, x = F.x + (hs(i, 76) - .5) * 460, y = yb + 30 - 30 * ph; glow(c, x, y, 110, '#FFFFFF', .35 * sin(PI * ph)); }
    c.save(); c.globalAlpha = .42 + .08 * sin(t * .8); c.lineWidth = 8; ['#FF4A4A', '#FF9A2A', '#FFE23A', '#4ACB4A', '#3A8AFF', '#8A4AE0'].forEach((col, j) => { c.strokeStyle = col; c.beginPath(); c.arc(F.x + 70, yb + 70, 230 - j * 8, PI * 1.12, PI * 1.86); c.stroke(); }); c.restore(); }  const CAVEP = ['#7E7486', '#6E6476', '#8A8092', '#625868', '#766C7E', '#5A5060'];
  function boulder(c, x, y, rx, ry, seed, sh = 1) { return crag(c, x, y, rx * 1.05, ry * 1.1, seed, CAVEP, { k: sh, moss: .45 }); }
  function boulderOld(c, x, y, rx, ry, seed, sh = 1) { const P = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 1 + .16 * (hs(seed, k) - .5); P.push([x + cos(a) * rx * r, y + sin(a) * ry * r]); }
    const col = CAVEP[seed % 6], g = c.createLinearGradient(x - rx * .4, y - ry, x + rx * .4, y + ry); g.addColorStop(0, shade(col, 1.25 * sh)); g.addColorStop(.55, shade(col, .95 * sh)); g.addColorStop(1, shade(col, .6 * sh));
    c.beginPath(); P.forEach(([px, py], i) => { const q = P[(i + 1) % 9]; i ? 0 : c.moveTo((px + P[8][0]) / 2, (py + P[8][1]) / 2); c.quadraticCurveTo(px, py, (px + q[0]) / 2, (py + q[1]) / 2); }); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,250,255,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x - rx * .1, y - ry * .3, rx * .6, ry * .5, 0, PI * 1.15, PI * 1.75); c.stroke();
    c.strokeStyle = 'rgba(30,20,40,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + rx * .1, y - ry * .2); c.lineTo(x + rx * .25, y + ry * .2); c.lineTo(x + rx * .15, y + ry * .45); c.stroke();
    if (hs(seed, 20) < .45) { c.fillStyle = 'rgba(86,136,48,.8)'; c.beginPath(); c.ellipse(x - rx * .2, y - ry * .78, rx * .45, ry * .16, 0, 0, TAU); c.fill(); } }
  function cave(c, o, t, shadowBlob) { const x = o.x, y = o.y, r = o.r, sd = o.i || 0, mw = r * .62, mh = r * .66;
    shadowBlob(c, x + 70, y + 24, r * 1.25, r * .42, .38);
    // the outcrop behind the mouth
    for (let k = 0; k < 7; k++) { const a = PI * (1.05 + .9 * k / 6), d = r * (.72 + .15 * hs(sd, k)); boulder(c, x + cos(a) * d * 1.1, y - r * .45 + sin(a) * d * .75, r * (.36 + .1 * hs(sd + 1, k)), r * (.3 + .08 * hs(sd + 2, k)), sd * 7 + k, .9); }
    // the mouth: darkness graded inward, the crystals deep inside lighting the floor
    c.save(); c.beginPath(); c.moveTo(x - mw, y); c.bezierCurveTo(x - mw * 1.05, y - mh * .9, x - mw * .5, y - mh * 1.12, x, y - mh * 1.12); c.bezierCurveTo(x + mw * .5, y - mh * 1.12, x + mw * 1.05, y - mh * .9, x + mw, y); c.closePath();
    const g = c.createRadialGradient(x, y - mh * .3, 4, x, y - mh * .45, mw * 1.2); g.addColorStop(0, '#000000'); g.addColorStop(.6, '#0C0812'); g.addColorStop(1, '#2A2234'); c.fillStyle = g; c.fill(); c.clip();
    const gl = .55 + .45 * sin(t * 2.2 + (o.j || 0)); glow(c, x, y - mh * .22, mw * .9, '#5AE8FF', .35 * gl);
    for (let k = 0; k < 5; k++) { const cx = x - mw * .45 + k * mw * .22, ch = mh * (.22 + .2 * hs(sd, 30 + k)), cy = y - mh * .08 - (k % 2) * 6; c.fillStyle = `rgba(150,245,255,${.55 + .4 * gl})`; c.strokeStyle = 'rgba(20,60,80,.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 8, cy); c.lineTo(cx - 3, cy - ch); c.lineTo(cx + 4, cy - ch * .85); c.lineTo(cx + 8, cy); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(90,232,255,.22)'; c.beginPath(); c.ellipse(x, y - 4, mw * .8, mh * .14, 0, 0, TAU); c.fill(); c.restore();
    // the vault: boulders arching over the mouth (lit tops), stalactites under it
    for (let k = 0; k < 7; k++) { const a = PI * (1 + k / 6); const bx = x + cos(a) * mw * 1.02, by = y - mh * .1 + sin(a) * mh * 1.05; boulder(c, bx, by, r * (.2 + .05 * hs(sd + 3, k)), r * (.17 + .04 * hs(sd + 4, k)), sd * 11 + k + 3, 1.05); }
    for (let k = 0; k < 9; k++) { const a = PI * (1.12 + .76 * k / 8), bx = x + cos(a) * mw * .86, by = y - mh * .12 + sin(a) * mh * .92, L = r * (.1 + .14 * hs(sd + 5, k));
      const sg = c.createLinearGradient(bx, by, bx, by + L); sg.addColorStop(0, '#8A8092'); sg.addColorStop(1, '#4A4052'); c.fillStyle = sg; c.beginPath(); c.moveTo(bx - 7, by); c.lineTo(bx + 1, by + L); c.lineTo(bx + 7, by); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    // rubble and two glowing crystals outside the mouth
    for (let k = 0; k < 2; k++) boulder(c, x + (k ? 1 : -1) * mw * 1.15, y - 6, r * .14, r * .1, sd * 3 + k + 30, 1); }  // =================================================================== TREES
  // a leaf cluster: a scalloped / pointed outline (leaf tips), lit top-left, dark bottom-right, a few single leaves picked out on top
  function cluster(c, x, y, rc, P, seed, kind) { const N = kind === 1 ? 15 : kind === 2 ? 8 : 9, pts = [];
    for (let k = 0; k < N; k++) { const a = k / N * TAU + seed, rr = rc * (.92 + .16 * hs(seed, k)); pts.push([x + cos(a) * rr, y + sin(a) * rr * .86, a]); }
    c.beginPath(); pts.forEach(([px, py, a], k) => { const q = pts[(k + 1) % N], am = a + PI / N, tip = kind === 1 ? 1.11 : kind === 2 ? 1.1 : 1.13;
      const mx = x + cos(am) * rc * tip, my = y + sin(am) * rc * tip * .86; if (!k) c.moveTo(px, py);
      if (kind === 1) { c.lineTo(mx, my); c.lineTo(q[0], q[1]); } else c.quadraticCurveTo(mx, my, q[0], q[1]); }); c.closePath();
    const g = c.createRadialGradient(x - rc * .4, y - rc * .45, rc * .1, x, y, rc * 1.15); g.addColorStop(0, P[2]); g.addColorStop(.55, P[1]); g.addColorStop(1, P[0]); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, rc * .05); c.stroke();
    for (let k = 0; k < 4; k++) { const a = PI * (1.05 + .5 * hs(seed + 7, k)), d = rc * (.25 + .4 * hs(seed + 8, k)), lx = x + cos(a) * d, ly = y + sin(a) * d * .8, s = rc * (.16 + .08 * hs(seed, k + 9));
      c.fillStyle = P[3]; c.beginPath(); if (kind === 1) { c.moveTo(lx - s, ly); c.quadraticCurveTo(lx, ly - s * .7, lx + s, ly); c.quadraticCurveTo(lx, ly + s * .3, lx - s, ly); } else c.ellipse(lx, ly, s, s * .55, a + .6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(20,40,20,.35)'; c.lineWidth = Math.max(1, rc * .03); c.beginPath(); c.arc(x + rc * .1, y + rc * .12, rc * .62, .1, 1.5); c.stroke(); }
  // part: 'trunk' = the ground shadow + the trunk only (drawn under the heroes), 'crown' = the leaves, flowers, vines only (the layer OVER the heroes), else all
  function crown(c, o, t, still, P, shadowBlob, rnd, part) { const r = o.r, sw = still ? 0 : 3 * sin(t * 1.3 + o.i * .7), cx = o.x + sw, cy = o.y - o.h, kind = [0, 1, 2, 0, 1, 2][o.sp % 6] ?? 0, sd = o.i * 1.37;
    if (part !== 'crown') { shadowBlob(c, o.x + r * .45, o.y + r * .15, r * 1.15, r * .5, .3);
      c.fillStyle = '#5A3A20'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(o.x - r * .1, cy + r * .2, r * .2, o.h - r * .2, r * .05); c.fill(); c.stroke(); if (part === 'trunk') return; }
    const n = 5 + (o.i % 4), C = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU + sd, d = r * (.38 + .14 * hs(sd, k)); C.push([cx + cos(a) * d, cy + sin(a) * d * .78, r * (.4 + .14 * hs(sd + 1, k)), k]); }
    C.sort((p, q) => p[1] - q[1]); for (const [x, y, rc, k] of C) cluster(c, x, y, rc, P, sd + k, kind);
    cluster(c, cx - r * .06 + sw * .3, cy - r * .1, r * .48, P, sd + 99, kind);
    if (o.sp === 3 || o.i % 7 === 0) { c.fillStyle = o.i % 2 ? '#FF6A9A' : '#FFB030'; for (let j = 0; j < 9; j++) { const a = rnd(o.i, 40 + j) * TAU, d = r * .75 * rnd(o.i, 50 + j); c.beginPath(); c.arc(cx + cos(a) * d, cy + sin(a) * d * .8, r * .05, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); } }
    if (o.vine) { c.lineCap = 'round'; for (let j = 0; j < 3; j++) { const vx = cx + (j - 1) * r * .5 + r * .1 * rnd(o.i, 60 + j), vy = cy + r * .5, L = o.h * (.5 + .4 * rnd(o.i, 63 + j)), vs = still ? 0 : 3 * sin(t * 1.2 + j + o.i);
      for (const [w, col] of [[5.5, INK], [3.5, '#2A4A1A']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(vx + 14 + vs, vy + L * .5, vx + vs * 2, vy + L); c.stroke(); }
      for (let q = 1; q <= 4; q++) { const u = q / 4.5, lx = vx + (14 + vs) * 2 * u * (1 - u) + vs * 2 * u * u, ly = vy + L * u; c.fillStyle = q % 2 ? '#4E9A34' : '#6CB83E'; c.beginPath(); c.ellipse(lx + (q % 2 ? 6 : -6), ly, 8, 4, q % 2 ? .5 : -.5, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); } } } }
  // a spruce: 5 tiers of needles (saw-tooth edges), lit left / dark right, a darker underside, snow caps (the pines grow in the mountains)
  function pine(c, o, t, shadowBlob) { const r = o.r * 1.1, sw = 2 * sin(t * 1.2 + o.i), tx = o.x + sw, base = o.y - r * .25, H = o.h + r * .6;
    shadowBlob(c, o.x + r * .5, o.y + 6, r * .95, r * .35, .32);
    c.fillStyle = '#4A3020'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(o.x - r * .08, base - r * .1, r * .16, r * .35); c.strokeRect(o.x - r * .08, base - r * .1, r * .16, r * .35);
    const NT = 5; for (let j = 0; j < NT; j++) { const u = j / NT, yb = base - H * u * .82, w = r * (1.15 - .85 * u), ht = H * .3, ax = tx * (u) + o.x * (1 - u), ay = yb - ht, P = [[ax, ay]];
      const teeth = 5; for (let k = 1; k <= teeth; k++) { const q = k / teeth; P.push([lerp(ax, ax + w, q) + 3, lerp(ay, yb, q) - 2], [lerp(ax, ax + w, q) - w * .1, lerp(ay, yb, q) - ht * .08]); }
      for (let k = 1; k < 8; k++) { const x = ax + w - k * w * 2 / 8; P.push([x + w / 8, yb + (k % 2 ? 7 : 0)], [x, yb - 3]); }
      for (let k = teeth; k >= 1; k--) { const q = k / teeth; P.push([lerp(ax, ax - w, q) + w * .1, lerp(ay, yb, q) - ht * .08], [lerp(ax, ax - w, q) - 3, lerp(ay, yb, q) - 2]); }
      poly(c, P); const g = c.createLinearGradient(ax - w, 0, ax + w, 0); g.addColorStop(0, '#4A8A5A'); g.addColorStop(.45, '#2E6A44'); g.addColorStop(1, '#1A4430'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(10,30,20,.35)'; c.beginPath(); c.moveTo(ax - w * .9, yb - 2); c.lineTo(ax + w * .9, yb - 2); c.lineTo(ax + w * .6, yb - ht * .25); c.lineTo(ax - w * .6, yb - ht * .25); c.closePath(); c.fill();
      c.fillStyle = '#F4F8FF'; c.strokeStyle = 'rgba(90,120,160,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ax, ay - 2); c.lineTo(ax - w * .55, ay + ht * .55); c.quadraticCurveTo(ax - w * .3, ay + ht * .45, ax - w * .15, ay + ht * .6); c.quadraticCurveTo(ax, ay + ht * .42, ax + w * .2, ay + ht * .52); c.lineTo(ax + w * .32, ay + ht * .3); c.closePath(); c.fill(); c.stroke(); } }
  // a dead tree: a crooked trunk with bark (furrows + a lit edge), crooked forked branches with broken stubs, root flare, hanging moss
  function deadtree(c, o, t, shadowBlob) { const r = o.r, x = o.x, y = o.y, sd = o.i * 1.7, B = [];
    shadowBlob(c, x + r * .4, y + 6, r * .8, r * .25, .3);
    const limb = (x0, y0, a, L, w, lvl) => { const pts = [[x0, y0]]; let px = x0, py = y0, an = a; for (let k = 1; k <= 3; k++) { an += (hs(sd + lvl * 9, k + px) - .5) * .7; px += cos(an) * L / 3; py += sin(an) * L / 3; pts.push([px, py]); }
      B.push([pts, w]); if (lvl < 2) { const m = pts[2]; limb(m[0], m[1], an - .6 - .3 * hs(sd, lvl), L * .55, w * .55, lvl + 1); limb(px, py, an + .45, L * .5, w * .55, lvl + 1); } else if (hs(sd, px) < .5) B.push([[[px, py], [px + cos(an) * 8, py + sin(an) * 8]], w * .9]); };
    for (const s of [-1, 1]) B.push([[[x, y], [x + s * r * .35, y + 8]], r * .14]);
    const tx = x + r * .25 * (hs(sd) - .5), ty = y - o.h; B.push([[[x, y], [x - r * .12, y - o.h * .4], [x + r * .1, y - o.h * .72], [tx, ty]], r * .2]);
    for (let j = 0; j < 4; j++) limb(lerp(x, tx, .55 + .15 * j), lerp(y, ty, .55 + .15 * j), -PI / 2 + (j % 2 ? .9 : -.9) + (hs(sd, j) - .5) * .3, r * (.75 + .3 * hs(sd + 2, j)), r * .1, 0);
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [k, col] of [[1, INK], [.72, '#6A5440'], [.25, '#9A8468']]) for (const [P, w] of B) { c.strokeStyle = col; c.lineWidth = Math.max(1.2, w * k + (k === 1 ? 3 : 0)); c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px - (k < .5 ? w * .2 : 0), py) : c.moveTo(px - (k < .5 ? w * .2 : 0), py)); c.stroke(); }
    c.strokeStyle = 'rgba(40,28,18,.6)'; c.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const u = .1 + .12 * k, px = lerp(x, tx, u) + (hs(k, sd) - .5) * r * .1, py = lerp(y, ty, u); c.beginPath(); c.moveTo(px, py); c.lineTo(px + 2, py - o.h * .08); c.stroke(); }
    c.lineCap = 'round'; for (let j = 0; j < 5; j++) { const [P] = B[4 + (j * 3) % Math.max(1, B.length - 4)] || B[2], [bx, by] = P[P.length - 1]; c.strokeStyle = 'rgba(120,150,90,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 4 * sin(t + j), by + r * .25, bx + 6 * sin(t * 1.3 + j), by + r * .45); c.stroke(); } }  // =================================================================== THE CARGO PLANE (a C-130-like turboprop, seen from above): high wing, 4 engines with spinning
  //   4-blade props, panel lines + rivets, a T-free tail (stabiliser + fin), nav lights; o.ramp (0..1) opens the rear ramp (the drop plane); o.shadow = silhouette only.
  function c130(c, k, T, o = {}) { c.save(); c.scale(k, k * .78); c.lineJoin = 'round';
    const fus = () => { c.beginPath(); c.moveTo(-310, -30); c.quadraticCurveTo(-300, -42, -240, -44); c.lineTo(230, -44); c.quadraticCurveTo(300, -42, 318, 0); c.quadraticCurveTo(300, 42, 230, 44); c.lineTo(-240, 44); c.quadraticCurveTo(-300, 42, -310, 30); c.closePath(); };
    const wing = sd => { c.beginPath(); c.moveTo(70, sd * 40); c.lineTo(46, sd * 380); c.quadraticCurveTo(30, sd * 396, 4, sd * 392); c.lineTo(-30, sd * 380); c.lineTo(-50, sd * 40); c.closePath(); };
    const stab = sd => { c.beginPath(); c.moveTo(-232, sd * 36); c.lineTo(-262, sd * 150); c.lineTo(-300, sd * 150); c.lineTo(-300, sd * 30); c.closePath(); };
    const nac = (sd, e) => { c.beginPath(); c.roundRect(22, sd * e - 18, 140, 36, 16); };
    if (o.shadow) { for (const sd of [-1, 1]) { wing(sd); c.fill(); stab(sd); c.fill(); } fus(); c.fill(); c.restore(); return; }
    const P = '#8E9A7E', PL = '#B8C2A6', PD = '#5E6A50', lin = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([q, col]) => g.addColorStop(q, col)); return g; };
    for (const sd of [-1, 1]) { c.fillStyle = lin(0, sd * 40, 0, sd * 150, [[0, PL], [1, PD]]); stab(sd); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      c.strokeStyle = 'rgba(40,50,30,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-282, sd * 40); c.lineTo(-286, sd * 146); c.stroke(); }
    // the rear ramp (under the tail): the dark hold + the lowered ramp
    if (o.ramp > 0) { const L = 110 * o.ramp; c.fillStyle = '#16181A'; c.beginPath(); c.roundRect(-310 - L, -34, L + 70, 68, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      c.fillStyle = lin(-310 - L, 0, -300, 0, [[0, '#9AA28C'], [1, '#6E7662']]); c.beginPath(); c.moveTo(-300, -30); c.lineTo(-310 - L, -34); c.lineTo(-310 - L, 34); c.lineTo(-300, 30); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(30,34,28,.6)'; c.lineWidth = 3; for (let q = 1; q < 6; q++) { const x = -300 - L * q / 6; c.beginPath(); c.moveTo(x, -28); c.lineTo(x, 28); c.stroke(); }
      c.fillStyle = 'rgba(255,220,80,.85)'; c.fillRect(-312 - L, -34, 8, 68); }
    for (const sd of [-1, 1]) { c.fillStyle = lin(70, 0, -50, 0, [[0, PL], [.4, P], [1, PD]]); wing(sd); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      c.strokeStyle = 'rgba(40,50,30,.5)'; c.lineWidth = 2; for (const y of [100, 170, 250, 320]) { c.beginPath(); c.moveTo(62 - y * .06, sd * y); c.lineTo(-44 + y * .04, sd * y); c.stroke(); }
      c.beginPath(); c.moveTo(-20, sd * 60); c.lineTo(-24, sd * 370); c.stroke(); c.fillStyle = 'rgba(30,36,24,.55)'; for (let y = 60; y < 380; y += 22) { c.beginPath(); c.arc(56 - y * .065, sd * y, 1.8, 0, TAU); c.fill(); }
      c.fillStyle = sd < 0 ? '#FF3A3A' : '#3AFF6A'; c.beginPath(); c.arc(10, sd * 392, 7, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      for (const e of [130, 250]) { c.fillStyle = lin(0, sd * e - 18, 0, sd * e + 18, [[0, PL], [.5, P], [1, PD]]); nac(sd, e); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#2E3428'; c.beginPath(); c.ellipse(36, sd * e, 6, 12, 0, 0, TAU); c.fill();
        // the prop: a blur disc + 4 blades turning + the spinner
        c.fillStyle = 'rgba(220,226,214,.35)'; c.beginPath(); c.ellipse(170, sd * e, 10, 74, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,44,40,.35)'; c.lineWidth = 2; c.stroke();
        for (let b = 0; b < 4; b++) { const a = T * 38 + b * PI / 2 + e; c.strokeStyle = 'rgba(30,30,32,.85)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(170, sd * e); c.lineTo(170 + 6 * cos(a), sd * e + 70 * sin(a)); c.stroke(); }
        c.fillStyle = '#C8CEC0'; c.beginPath(); c.ellipse(172, sd * e, 12, 14, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); } }
    c.fillStyle = lin(0, -44, 0, 44, [[0, '#D0D8C2'], [.4, P], [1, PD]]); fus(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    c.save(); fus(); c.clip(); c.strokeStyle = 'rgba(40,50,30,.45)'; c.lineWidth = 2; for (let x = -280; x < 300; x += 44) { c.beginPath(); c.moveTo(x, -44); c.lineTo(x, 44); c.stroke(); }
      c.beginPath(); c.moveTo(-300, 14); c.lineTo(300, 14); c.stroke(); c.fillStyle = 'rgba(30,36,24,.5)'; for (let x = -280; x < 300; x += 11) for (const y of [-30, 14, 30]) { c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(-240, -36, 470, 12, 6); c.fill();
      c.fillStyle = '#E8B90F'; c.fillRect(-200, -44, 16, 88); c.restore();
    c.fillStyle = '#22303C'; for (const [x, w] of [[262, 14], [280, 14], [296, 10]]) { c.beginPath(); c.roundRect(x, -22, w, 44, 4); c.fill(); } c.fillStyle = 'rgba(180,220,255,.5)'; c.fillRect(264, -18, 4, 14);
    // the fin (from above: a thin ridge along the tail)
    c.fillStyle = lin(0, -8, 0, 8, [[0, PL], [1, PD]]); c.beginPath(); c.moveTo(-170, 0); c.lineTo(-320, -7); c.lineTo(-326, 0); c.lineTo(-320, 7); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.restore(); }
  // =================================================================== PARACHUTES: a dome of gores (stripes) with a scalloped skirt, the darker inside of the rim,
  //   suspension lines to the load. (cx, cy) = the canopy centre; attach = load points; returns nothing. Breathing + sway by t.
  const FLAGC = { CH: ['#D52B1E', '#FFFFFF'], CU: ['#002A8F', '#FFFFFF', '#CF142B'], MA: ['#C1272D', '#006233'], MN: ['#C4272F', '#015197'], PT: ['#046A38', '#DA291C'], ZA: ['#007749', '#FFB81C', '#E03C31', '#001489'],
    NL: ['#AE1C28', '#FFFFFF', '#21468B'], SA: ['#006C35', '#FFFFFF'], IE: ['#169B62', '#FFFFFF', '#FF883E'], GR: ['#0D5EAF', '#FFFFFF'], PH: ['#0038A8', '#CE1126', '#FFFFFF', '#FCD116'], CO: ['#FCD116', '#003893', '#CE1126'],
    TR: ['#E30A17', '#FFFFFF'], PE: ['#D91023', '#FFFFFF'], DE: ['#1A1A1A', '#DD0000', '#FFCE00'], VN: ['#DA251D', '#FFE600'], KR: ['#FFFFFF', '#CD2E3A', '#0047A0'], ES: ['#AA151B', '#F1BF00'], PL: ['#FFFFFF', '#DC143C'],
    CN: ['#DE2910', '#FFDE00'], KE: ['#1A1A1A', '#BB0000', '#006600', '#FFFFFF'], RU: ['#FFFFFF', '#1C3FAA', '#D52B1E'], GB: ['#012169', '#FFFFFF', '#C8102E'], ID: ['#CE1126', '#FFFFFF'] };
  function chute(c, cx, cy, RX, RY, cols, t, attach, n = 10) { const br = 1 + .04 * sin(t * 3.1), rx = RX * br, ry = RY * (2 - br), E = [];
    for (let i = 0; i <= n; i++) { const a = PI + PI * i / n; E.push([cx + cos(a) * rx, cy + sin(a) * ry * .18 + ry * .12]); }
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(40,36,30,.8)'; c.lineWidth = Math.max(1.2, rx * .012);
    E.forEach(([x, y], i) => { const A = attach[Math.round(i / n * (attach.length - 1))]; c.beginPath(); c.moveTo(x, y); c.lineTo(A[0], A[1]); c.stroke(); }); c.restore();
    // the gores: curved slices from the apex to the skirt
    const ap = [cx, cy - ry]; for (let i = 0; i < n; i++) { const a = E[i], b = E[i + 1], ma = PI + PI * (i + .5) / n, sh = .72 + .38 * Math.max(0, -cos(ma - PI * 1.35));
      c.beginPath(); c.moveTo(ap[0], ap[1]); c.quadraticCurveTo(cx + cos(PI + PI * i / n) * rx * 1.02, cy + sin(PI + PI * i / n) * ry * .9, a[0], a[1]);
      c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + ry * .14, b[0], b[1]); c.quadraticCurveTo(cx + cos(PI + PI * (i + 1) / n) * rx * 1.02, cy + sin(PI + PI * (i + 1) / n) * ry * .9, ap[0], ap[1]); c.closePath();
      c.fillStyle = shade(cols[i % cols.length], sh); c.fill(); c.strokeStyle = 'rgba(26,20,40,.55)'; c.lineWidth = Math.max(1, rx * .01); c.stroke(); }
    // the inside of the rim (seen a little from below) + the vent at the apex + outline + a sheen
    c.beginPath(); E.forEach(([x, y], i) => { if (!i) c.moveTo(x, y); else c.quadraticCurveTo((E[i - 1][0] + x) / 2, (E[i - 1][1] + y) / 2 + ry * .14, x, y); }); for (let i = n; i >= 0; i--) c.lineTo(E[i][0], E[i][1] - ry * .1 * Math.sin(PI * i / n)); c.closePath(); c.fillStyle = 'rgba(20,16,30,.28)'; c.fill();
    c.beginPath(); c.ellipse(cx, cy - ry, rx * .07, ry * .05, 0, 0, TAU); c.fillStyle = '#2A2430'; c.fill();
    c.beginPath(); c.moveTo(E[0][0], E[0][1]); c.ellipse(cx, cy, rx, ry, 0, PI, TAU); E.slice().reverse().forEach(([x, y], i, R) => { if (i) c.quadraticCurveTo((R[i - 1][0] + x) / 2, (R[i - 1][1] + y) / 2 + ry * .14, x, y); }); c.closePath();
    c.strokeStyle = INK; c.lineWidth = Math.max(2.5, rx * .025); c.stroke();
    c.save(); c.clip(); const g = c.createRadialGradient(cx - rx * .35, cy - ry * .7, 4, cx - rx * .3, cy - ry * .6, rx * .7); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(cx - rx, cy - ry, rx * 2, ry * 1.4); c.restore(); }
  // a ball under its flag-coloured canopy: draw BEFORE the ball (the lines end at its shoulders); (x, y) = the ball's foot, r = radius, open 0..1 (canopy unfurling)
  // stage 4 fix (owner 18.12): a REAL parachute (a ram-air wing, not an umbrella) with the hero's FLAG painted across it: a wide arched wing,
  //   8 cells (ribs, puffed top edge, open cell mouths at the leading edge), the flag mapped along the arch strip by strip, lines in 2 cascades.
  const FLAGCV = {}; function flagCv(id) { if (FLAGCV[id]) return FLAGCV[id]; const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const g = cv.getContext('2d');
    if (window.FUA && FUA.FLAG && FUA.FLAG[id]) { try { FUA.FLAG[id](g, 0, 0, 300, 200, {}); } catch (e) { g.fillStyle = (FLAGC[id] || ['#E8641A'])[0]; g.fillRect(0, 0, 300, 200); } }
    else { const cols = FLAGC[id] || ['#E8641A', '#FFFFFF']; cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, 200 * i / cols.length, 300, 200 / cols.length + 1); }); }
    return FLAGCV[id] = cv; }
  // (cx, cy) = the wing centre; W span, T chord (thickness on screen), Ar = the arch drop of the tips; o.deflate 0..1 (crumples flat), o.attach = load points
  function ramChute(c, id, cx, cy, W, T, Ar, t, o = {}) { const n = 8, dfl = o.deflate || 0, src = flagCv(id), NS = 32, wr = dfl * T * .5;
    const yc = u => cy + Ar * u * u + wr * .35 * sin(u * 9 + t * 4) * (dfl > 0 ? 1 : 0), Tu = u => T * (1 - .12 * u * u), top = u => yc(u) - Tu(u) / 2, bot = u => yc(u) + Tu(u) / 2;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // the lines: from the leading edge (cells 0..n) to the two load points, a little sag; behind the wing and the ball
    if (o.attach) { c.strokeStyle = 'rgba(40,36,30,.75)'; c.lineWidth = Math.max(1.1, W * .005); for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, A = o.attach[u < 0 ? 0 : o.attach.length - 1], px = cx + u * W / 2, py = bot(u) - 2;
        c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + A[0]) / 2 + u * W * .02, (py + A[1]) / 2, A[0], A[1]); c.stroke(); } }
    const outline = () => { c.beginPath(); for (let i = 0; i <= n; i++) { const u0 = -1 + 2 * i / n; if (!i) c.moveTo(cx + u0 * W / 2, top(u0)); else { const um = u0 - 1 / n; c.quadraticCurveTo(cx + um * W / 2, top(um) - T * .16, cx + u0 * W / 2, top(u0)); } }   // puffed cells on top
      c.lineTo(cx + W / 2 + T * .04, yc(1)); c.lineTo(cx + W / 2, bot(1)); for (let i = n; i > 0; i--) { const u0 = -1 + 2 * i / n, u1 = u0 - 2 / n, um = u0 - 1 / n; c.quadraticCurveTo(cx + um * W / 2, bot(um) + T * .07, cx + u1 * W / 2, bot(u1)); }
      c.lineTo(cx - W / 2 - T * .04, yc(-1)); c.closePath(); };
    // the flag, strip by strip along the arch (horizontal = the span, vertical = the chord)
    outline(); c.save(); c.clip(); for (let k = 0; k < NS; k++) { const u0 = -1 + 2 * k / NS, u1 = u0 + 2 / NS, um = (u0 + u1) / 2, x0 = cx + u0 * W / 2, dw = W / NS;
      c.drawImage(src, src.width * k / NS, 0, src.width / NS + .5, src.height, x0 - .3, top(um) - T * .16, dw + .6, Tu(um) + T * .24); }
    // the cells: shade (the underside darker toward the leading edge, the tips darker), the ribs, the sheen on top
    for (let i = 0; i < n; i++) { const u0 = -1 + 2 * i / n, u1 = u0 + 2 / n, um = (u0 + u1) / 2, x0 = cx + u0 * W / 2, x1 = cx + u1 * W / 2, g = c.createLinearGradient(0, top(um) - T * .1, 0, bot(um));
      g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(.75, 'rgba(10,8,20,.12)'); g.addColorStop(1, `rgba(10,8,20,${.3 + .25 * abs(um)})`); c.fillStyle = g; c.fillRect(x0, top(um) - T * .2, x1 - x0 + .5, T * 1.4); }
    c.strokeStyle = 'rgba(20,16,30,.45)'; c.lineWidth = Math.max(1.2, W * .006); for (let i = 1; i < n; i++) { const u = -1 + 2 * i / n, px = cx + u * W / 2; c.beginPath(); c.moveTo(px, top(u) + 1); c.lineTo(px, bot(u)); c.stroke(); }
    c.fillStyle = 'rgba(20,14,30,.55)'; for (let i = 0; i < n; i++) { const um = -1 + 2 * (i + .5) / n, px = cx + um * W / 2; c.beginPath(); c.ellipse(px, bot(um) - T * .07, W / n * .34, T * .07, 0, 0, TAU); c.fill(); }   // the cell mouths
    c.restore();
    if (dfl > 0) { c.save(); outline(); c.clip(); c.strokeStyle = 'rgba(20,16,30,.35)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const px = cx + (-1 + 2 * (k + .5) / 6) * W / 2; c.beginPath(); c.moveTo(px - 10, cy - T); c.quadraticCurveTo(px + 14, cy, px - 6, cy + T); c.stroke(); } c.restore(); }
    outline(); c.strokeStyle = INK; c.lineWidth = Math.max(2.2, W * .011); c.stroke(); c.restore(); }
  // a ball under its flag wing: draw BEFORE the ball (the lines end at its shoulders); (x, y) = the ball's foot, r = radius, open 0..1:
  //   < .3 the bag streams out (a narrow flapping strip), then the wing spreads and fills
  function ballChute(c, id, x, y, r, t, open = 1) { const sw = .06 * sin(t * 1.6 + x * .01), e = eoc(cl((open - .2) / .8)), W = r * 4.8 * (.16 + .84 * e), T = r * 1.7 * (.6 + .4 * e) * (open < .2 ? 1.6 : 1), Ar = r * .75 * e;
    c.save(); c.translate(x, y - r); c.rotate(sw); const cy = -r * 1.1 - r * 3.3 * (.55 + .45 * e) - T / 2;
    ramChute(c, id, sin(t * 17) * r * .15 * (1 - e), cy, W, T, Ar, t, { attach: [[-r * 1.0, -r * .12], [r * 1.0, -r * .12]] }); c.restore(); }   // the lines end at the ball's SIDES (the harness clips), BEHIND the ball: the face stays clear
  // after the touch-down: the wing loses its air and slumps beside the ball (u 0..1 over the collapse), sd = the side it falls to
  function chuteDown(c, id, x, y, r, u, sd, t) { const e = eoc(cl(u)), W = r * 4.8 * (1 - .3 * e), T = r * 1.7 * (1 - .7 * e), Ar = r * .75 * (1 - e), cx = x + sd * r * 2.6 * e, cy = lerp(y - r * 5.2, y - r * .25, e);
    ramChute(c, id, cx, cy, W, T, Ar, t, { deflate: e, attach: e < .95 ? [[x - r, y - r * 1.1], [x + r, y - r * 1.1]] : null }); }
  function ballHarness(c, x, y, r) { c.save(); for (const sd of [-1, 1]) { const hx = x + sd * r * 1.0, hy = y - r * 1.12; c.fillStyle = '#2A2620'; c.beginPath(); c.roundRect(hx - r * .07, hy - r * .1, r * .14, r * .2, r * .04); c.fill(); c.strokeStyle = '#B8B8B0'; c.lineWidth = r * .03; c.stroke(); } c.restore(); }   // two clips on the silhouette edge, outside the face
  function ballHarnessOld(c, x, y, r) { c.save(); c.strokeStyle = '#2A2620'; c.lineWidth = r * .08; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(x + sd * r * .72, y - r * 1.6); c.quadraticCurveTo(x + sd * r * .3, y - r * 1.05, x - sd * r * .15, y - r * .55); c.stroke(); } c.restore(); }
  function chuteShadow(c, x, gy, r, alt) { const k = 1 / (1 + alt / 700); c.save(); c.globalAlpha = .35 * k; c.fillStyle = '#10180C'; c.beginPath(); c.ellipse(x + alt * .25, gy + 4, r * 2.4 * k, r * .8 * k, 0, 0, TAU); c.fill(); c.restore(); }
  // =================================================================== CRATES: planks with grain + nails, side battens, steel corner brackets with rivets,
  //   a stencilled «SUPPLY» + arrows, the lid (top face) and a dark side; open = the lid flung back + the glow
  function crateBox(c, x, y, s, open) { const nTL = c.__noTL; c.__noTL = 1; try { crateBox0(c, x, y, s, open); } finally { c.__noTL = nTL; } }   // 18.12: the «SUPPLY» stencil is art, not a caption (stop-list p.5)
  function crateBox0(c, x, y, s, open) { c.save(); c.translate(x, y); c.lineJoin = 'round'; const d = s * .3, sk = s * .14;
    const plank = (P, n, dir, sh) => { for (let k = 0; k < n; k++) { const v0 = k / n, v1 = (k + 1) / n, Q = dir ? [qp(P, v0, 0), qp(P, v1, 0), qp(P, v1, 1), qp(P, v0, 1)] : [qp(P, 0, v0), qp(P, 1, v0), qp(P, 1, v1), qp(P, 0, v1)];
        const col = ['#B07A3A', '#A06C32', '#BC8644', '#986630'][(k + Math.round(x)) % 4], g = c.createLinearGradient(Q[3][0], Q[3][1], Q[0][0], Q[0][1]); g.addColorStop(0, shade(col, sh * 1.1)); g.addColorStop(1, shade(col, sh * .82));
        poly(c, Q); c.fillStyle = g; c.fill(); c.strokeStyle = shade('#3A2410', 1); c.lineWidth = 2; c.stroke();
        c.strokeStyle = `rgba(70,40,14,.45)`; c.lineWidth = 1.2; for (let gi = 0; gi < 3; gi++) { const a = qp(Q, .05, .3 + gi * .2), b = qp(Q, .95, .32 + gi * .2); c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(lerp(a[0], b[0], .3), a[1] + 3, lerp(a[0], b[0], .6), b[1] - 3, b[0], b[1]); c.stroke(); }
        c.fillStyle = '#3A3A40'; for (const u of [.08, .92]) { const p = qp(Q, u, .5); c.beginPath(); c.arc(p[0], p[1], 2.2, 0, TAU); c.fill(); } } };
    const F = [[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], S = [[s / 2, 0], [s / 2 + sk, -d], [s / 2 + sk, -s - d], [s / 2, -s]], Tp = [[-s / 2, -s], [s / 2, -s], [s / 2 + sk, -s - d], [-s / 2 + sk, -s - d]];
    c.fillStyle = 'rgba(20,20,10,.3)'; c.beginPath(); c.ellipse(s * .12, 4, s * .7, s * .18, 0, 0, TAU); c.fill();
    plank(S, 4, 0, .62); plank(F, 4, 0, .95);
    c.fillStyle = '#7A5226'; c.strokeStyle = INK; c.lineWidth = 2.5; for (const x0 of [-s / 2, s / 2 - s * .12]) { c.fillRect(x0, -s, s * .12, s); c.strokeRect(x0, -s, s * .12, s); }
    c.save(); c.font = `900 ${s * .17}px Arial Black, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(30,26,20,.72)'; c.fillText('SUPPLY', 0, -s * .55);
      c.beginPath(); for (const dx of [-.18, .18]) { c.moveTo(dx * s, -s * .2); c.lineTo(dx * s - s * .06, -s * .28); c.lineTo(dx * s + s * .06, -s * .28); c.closePath(); } c.fill(); c.fillRect(-s * .195, -s * .28, s * .03, -s * 0); c.restore();
    const brk = (x0, y0, sx, sy) => { c.fillStyle = '#8A9098'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + sx * s * .22, y0); c.lineTo(x0 + sx * s * .22, y0 + sy * s * .07); c.lineTo(x0 + sx * s * .07, y0 + sy * s * .07); c.lineTo(x0 + sx * s * .07, y0 + sy * s * .22); c.lineTo(x0, y0 + sy * s * .22); c.closePath();
      const g = c.createLinearGradient(x0, y0, x0 + sx * s * .2, y0 + sy * s * .2); g.addColorStop(0, '#D8DEE6'); g.addColorStop(1, '#6A7078'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#3A3E44'; for (const [u, v] of [[.15, .035], [.035, .15]]) { c.beginPath(); c.arc(x0 + sx * s * u, y0 + sy * s * v, 2, 0, TAU); c.fill(); } };
    brk(-s / 2, 0, 1, -1); brk(s / 2, 0, -1, -1); brk(-s / 2, -s, 1, 1); brk(s / 2, -s, -1, 1);
    if (!open) { plank(Tp, 4, 1, 1.15); brk(-s / 2, -s, 1, -1); brk(s / 2, -s, -1, -1); }
    else { c.fillStyle = '#140E08'; poly(c, Tp); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); glow(c, 0, -s - d * .5, s * 1.3, '#FFE680', .85);
      const L = [[-s / 2 + sk, -s - d], [s / 2 + sk, -s - d], [s / 2 + sk * 1.4, -s - d - s * .85], [-s / 2 + sk * 1.4, -s - d - s * .85]]; plank(L, 4, 1, .9); }
    poly(c, F); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.restore(); }
  // =================================================================== THE LOG BRIDGE: a thick trunk (bark plates, a lit top edge, moss, knots, two branch stubs,
  //   sawn ends with rings) across the river; the water piles foam on the upstream side and streams past both edges
  function log(c, x0, y0, x1, y1, w, s) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), W = w * 1.35; c.save(); c.translate(x0, y0); c.rotate(a + .015 * sin(s * 5));
    // foam + the stream past the log
    for (let k = 0; k < 24; k++) { const u = (k + .5) / 24, ph = (s * .9 + hs(k, 3)) % 1; for (const sd of [-1, 1]) { const x = u * L, y = sd * (W * .5 + 6 + 30 * ph); c.fillStyle = `rgba(245,252,255,${(sd < 0 ? .9 : .6) * (1 - ph)})`; c.beginPath(); c.ellipse(x, y, 10 + 10 * hs(k, sd + 4), 5 + 4 * ph, 0, 0, TAU); c.fill(); } }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.lineCap = 'round'; for (let k = 0; k < 10; k++) { const ph = (s * .6 + k / 10) % 1, x = L * hs(k, 8); c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x, W * .5 + 14 + 50 * ph); c.lineTo(x + 26, W * .5 + 16 + 50 * ph); c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = 'rgba(10,30,30,.35)'; c.beginPath(); c.roundRect(8, -W * .3, L, W * .95, W * .45); c.fill();
    const g = c.createLinearGradient(0, -W / 2, 0, W / 2); g.addColorStop(0, '#A07448'); g.addColorStop(.35, '#7A5230'); g.addColorStop(1, '#3E2814'); c.fillStyle = g; c.beginPath(); c.roundRect(0, -W / 2, L, W, W * .3); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(40,24,10,.65)'; c.lineWidth = 2.5; for (let k = 0; k < 7; k++) { const y = -W * .4 + k * W * .13; c.beginPath(); for (let x = 10; x < L - 10; x += 18) { const yy = y + 3 * sin(x * .05 + k * 1.7); x === 10 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
      c.fillStyle = 'rgba(40,24,10,.35)'; for (let k = 0; k < 18; k++) { const x = L * hs(k, 11), y = (hs(k, 12) - .5) * W * .8; c.beginPath(); c.ellipse(x, y, 14 + 10 * hs(k, 13), 3, 0, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(240,210,170,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * .3, -W * .42); c.lineTo(L - W * .3, -W * .42); c.stroke();
      for (let k = 0; k < 6; k++) { const x = L * (.1 + .8 * hs(k, 14)); c.fillStyle = k % 2 ? '#4E8A30' : '#6AA83A'; c.beginPath(); c.ellipse(x, -W * .38, 20 + 18 * hs(k, 15), 7, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); } c.restore();
    for (const u of [.32, .7]) { c.fillStyle = '#4A3018'; c.beginPath(); c.ellipse(L * u, W * .08, 9, 6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(200,160,110,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(L * u, W * .08, 14, 9, 0, 0, TAU); c.stroke(); }
    for (const [u, sd] of [[.45, -1], [.82, 1]]) { c.save(); c.translate(L * u, sd * W * .45); c.rotate(sd * .5); c.fillStyle = '#6A4A28'; c.fillRect(-7, 0, 14, sd * 28); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-7, 0, 14, sd * 28); c.fillStyle = '#C89A64'; c.beginPath(); c.ellipse(0, sd * 28, 7, 4, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    for (const x of [0, L]) { c.fillStyle = '#D8AA70'; c.beginPath(); c.ellipse(x, 0, W * .22, W * .5, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(140,90,40,.7)'; c.lineWidth = 2; for (const q of [.3, .55, .8]) { c.beginPath(); c.ellipse(x, 0, W * .22 * q, W * .5 * q, 0, 0, TAU); c.stroke(); } }
    c.restore(); }
  // =================================================================== QUICKSAND: a wet pit (a darkened wet rim), rings drawn INWARD (it sucks), bubbles that pop, a sheen
  function quicksand(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(1, .38); const Rr = s * 2.4;
    let g = c.createRadialGradient(0, 0, Rr * .8, 0, 0, Rr * 1.35); g.addColorStop(0, 'rgba(84,62,30,.7)'); g.addColorStop(1, 'rgba(84,62,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, Rr * 1.35, 0, TAU); c.fill();
    g = c.createRadialGradient(0, 0, Rr * .05, 0, 0, Rr * 1.05); g.addColorStop(0, '#5E5236'); g.addColorStop(.55, '#76683E'); g.addColorStop(.85, '#5A4C2C'); g.addColorStop(1, 'rgba(70,56,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, Rr * 1.05, 0, TAU); c.fill();
    c.fillStyle = 'rgba(120,140,90,.18)'; c.beginPath(); c.arc(Rr * .1, Rr * .1, Rr * .7, 0, TAU); c.fill();
    for (let k = 0; k < 5; k++) { const u = (t * .35 + k / 5) % 1, rr = Rr * .95 * (1 - u); c.strokeStyle = `rgba(40,30,14,${.35 * u})`; c.lineWidth = s * .05; c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.stroke(); c.strokeStyle = `rgba(255,250,225,${.45 * u})`; c.lineWidth = s * .03; c.beginPath(); c.arc(0, -s * .05, rr, PI * 1.1, PI * 1.6); c.stroke(); }
    c.strokeStyle = 'rgba(70,50,20,.5)'; c.lineWidth = s * .06; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, s * (.6 + k * .5), t * (1.2 - k * .2) + k, t * (1.2 - k * .2) + k + 2.4); c.stroke(); }
    c.fillStyle = 'rgba(255,252,235,.35)'; for (const [hx, hy, hw] of [[-.35, -.42, .32], [.2, -.55, .16], [-.1, .35, .2]]) { c.beginPath(); c.ellipse(Rr * hx, Rr * hy, Rr * hw, Rr * hw * .3, -.25, 0, TAU); c.fill(); }
    for (let i = 0; i < 6; i++) { const ph = (t * .55 + hs(i, 21)) % 1, a = hs(i, 22) * TAU, d = Rr * (.2 + .6 * hs(i, 23)), bx = cos(a) * d, by = sin(a) * d;
      if (ph < .75) { const r = s * (.06 + .14 * ph / .75); c.fillStyle = '#A88A54'; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(50,34,14,.8)'; c.lineWidth = s * .02; c.stroke(); c.fillStyle = 'rgba(255,250,230,.7)'; c.beginPath(); c.arc(bx - r * .35, by - r * .35, r * .3, 0, TAU); c.fill(); }
      else { const q = (ph - .75) / .25; c.strokeStyle = `rgba(60,42,18,${.7 * (1 - q)})`; c.lineWidth = s * .025; c.beginPath(); c.arc(bx, by, s * (.2 + .3 * q), 0, TAU); c.stroke(); } }
    c.restore(); }
  function quicksandFront(c, x, y, s, t, depth) { const lvl = y - s * 2 * depth; c.save(); c.beginPath(); c.ellipse(x, y, s * 2.4, s * .91, 0, 0, TAU); c.clip(); c.beginPath(); c.rect(x - s * 3, lvl, s * 6, s * 3); c.clip();
    c.save(); c.translate(x, y); c.scale(1, .38); const g = c.createRadialGradient(0, 0, s * .1, 0, 0, s * 2.5); g.addColorStop(0, '#5E5236'); g.addColorStop(.55, '#76683E'); g.addColorStop(.85, '#5A4C2C'); g.addColorStop(1, '#4A3E22'); c.fillStyle = g; c.fillRect(-s * 3, -s * 8, s * 6, s * 16); c.fillStyle = 'rgba(120,140,90,.18)'; c.beginPath(); c.arc(s * .25, s * .25, s * 1.7, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,252,235,.3)'; for (const [hx, hy, hw] of [[-1.1, .6, .6], [1.0, 1.1, .4]]) { c.beginPath(); c.ellipse(s * hx, s * hy, s * hw, s * hw * .3, -.25, 0, TAU); c.fill(); } c.restore();
    for (let k = 0; k < 3; k++) { const u = (t * .5 + k / 3) % 1; c.strokeStyle = `rgba(255,250,225,${.4 * u})`; c.lineWidth = s * .04; c.beginPath(); c.ellipse(x, lvl + s * .05, s * (1.05 + 1.2 * (1 - u)), s * (.4 + .45 * (1 - u)), 0, 0, PI); c.stroke(); }
    c.restore(); c.save(); c.translate(x, lvl); c.scale(1, .38); c.beginPath(); c.arc(0, 0, s * 1.08, 0, PI); c.lineWidth = s * .08; c.strokeStyle = 'rgba(50,34,12,.85)'; c.stroke(); c.beginPath(); c.arc(0, -s * .1, s * 1.08, .2, PI - .2); c.lineWidth = s * .04; c.strokeStyle = 'rgba(230,206,150,.5)'; c.stroke(); c.restore();
    for (let i = 0; i < 5; i++) { const u = (t * .7 + i / 5) % 1; c.fillStyle = `rgba(160,130,80,${.9 * (1 - u)})`; c.beginPath(); c.arc(x + (hs(i, 1) - .5) * s * 3, lvl + (hs(i, 2) - .2) * s * .4 - u * s * .2, s * .07 * (1 + u), 0, TAU); c.fill(); c.strokeStyle = `rgba(50,34,14,${.8 * (1 - u)})`; c.lineWidth = 1.5; c.stroke(); } }
  // =================================================================== THE SNARE: a rope (twisted, a knot) tied to a bent sapling. Armed: the sapling bent down,
  //   the rope pegged by a trigger stake, the noose open on the ground. Sprung: the sapling straightens, the victim hangs upside down from its tip.
  function rope(c, P, w) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [k, col] of [[1.6, INK], [1, '#B8925A']]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    c.strokeStyle = 'rgba(90,60,28,.8)'; c.lineWidth = Math.max(1, w * .35); for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / (w * 1.6));
      for (let k = 0; k < n; k++) { const u = (k + .5) / n, x = lerp(ax, bx, u), y = lerp(ay, by, u), nx = -(by - ay) / L * w * .5, ny = (bx - ax) / L * w * .5; c.beginPath(); c.moveTo(x - nx - (bx - ax) / L * w * .3, y - ny - (by - ay) / L * w * .3); c.lineTo(x + nx + (bx - ax) / L * w * .3, y + ny + (by - ay) / L * w * .3); c.stroke(); } } }
  function knot(c, x, y, w) { c.fillStyle = '#A07A44'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, w * 1.3, w * 1.1, .4, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(70,46,20,.8)'; c.beginPath(); c.moveTo(x - w * .8, y - w * .3); c.lineTo(x + w * .8, y + w * .3); c.stroke(); }
  function sapling(c, P, w, t) { c.lineCap = 'round'; for (const [k, col] of [[1, INK], [.7, '#6A4A2C'], [.25, '#9A7450']]) { c.strokeStyle = col; c.lineWidth = w * k + (k === 1 ? 3 : 0); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); c.stroke(); }
    for (let i = 0; i < 8; i++) { const u = .35 + .6 * i / 7, m = (a, b) => lerp(a, b, u), x = m(m(m(P[0][0], P[1][0]), m(P[1][0], P[2][0])), m(m(P[1][0], P[2][0]), m(P[2][0], P[3][0]))), y = m(m(m(P[0][1], P[1][1]), m(P[1][1], P[2][1])), m(m(P[1][1], P[2][1]), m(P[2][1], P[3][1])));
      c.save(); c.translate(x, y); c.rotate((i % 2 ? .9 : -.9) + .15 * sin(t * 2 + i)); c.fillStyle = i % 2 ? '#3A9A3A' : '#5AB84A'; c.beginPath(); c.ellipse(0, -w * 1.4, w * .55, w * 1.3, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.restore(); } }
  function snareSet(c, x, y, s, t) { const bx = x + s * 2.6, by = y + s * .2, tip = [x + s * .9, y - s * .35];
    c.fillStyle = 'rgba(20,30,10,.3)'; c.beginPath(); c.ellipse(x + s * 1.2, y + s * .1, s * 2.2, s * .4, 0, 0, TAU); c.fill();
    sapling(c, [[bx, by], [bx - s * .2, by - s * 2.4], [x + s * 1.6, y - s * 2.2], tip], s * .16, t);
    c.fillStyle = '#7A5A34'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * .75, y + s * .05); c.lineTo(x + s * .85, y - s * .45); c.lineTo(x + s * .95, y + s * .05); c.closePath(); c.fill(); c.stroke();
    rope(c, [tip, [x + s * .82, y - s * .1], [x + s * .55, y - s * .02]], s * .07); knot(c, x + s * .55, y - s * .02, s * .07);
    c.save(); c.translate(x, y); c.scale(1, .32); rope(c, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [cos(a) * s * .62, sin(a) * s * .62]; }), s * .07); c.restore(); }
  function snareHang(c, x, y, s, t) { const sw = .12 * sin(t * 1.7), top = y - s * 6.2, L = s * 2.6, bx = x + sin(sw) * L, by = top + cos(sw) * L, base = [x + s * 2.5, y + s * .2], tip = [x + sin(sw) * s * .3, top - s * .1];
    c.fillStyle = 'rgba(20,30,10,.3)'; c.beginPath(); c.ellipse(base[0] + s * .3, base[1] + 4, s * .9, s * .25, 0, 0, TAU); c.fill();
    sapling(c, [base, [x + s * 2.7, top + s * 1.5], [x + s * 1.6, top - s * 1.2], tip], s * .2, t);
    knot(c, tip[0], tip[1] + s * .12, s * .09); rope(c, [[tip[0], tip[1] + s * .12], [(tip[0] + bx) / 2 + s * .05, (tip[1] + by) / 2], [bx, by]], s * .08);
    return { x: bx, y: by, rot: PI + sw }; }
  function snareNoose(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.save(); c.scale(1, .3); rope(c, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [cos(a) * s * .74, sin(a) * s * .74 - s]; }), s * .09); c.restore(); knot(c, 0, -s * .3 + s * .22, s * .1); c.restore(); }
  // =================================================================== THE VOLCANO (ult of ID): a rocky cone of basalt ledges (lit left), lava runs with a glow,
  //   the crater lit from inside, smoke columns, rocks flung out with fiery trails; (vx, vy) = the foot centre, H = height (grows with k), Wb = half-width
  // =================================================================== THE VOLCANO v2 (17.12 owner): a stratovolcano of ANGULAR basalt ledges (tiers of faceted crags, lit rims),
  //   lava = flows with a dark crust broken into plates and a yellow core showing in the cracks (thick, lobed, growing with u), the crater lit from inside,
  //   a DENSE dark smoke column (opaque puffs, lit orange from below), red-hot rocks flung out with trails.
  const BAS = ['#7E7684', '#6A6270', '#8A828E', '#5E5664', '#766E7C', '#665E6C'];
  function lavaFlow(g, P, w0, w1, s, seed) { const n = P.length, W = i => lerp(w0, w1, i / (n - 1)) * (1 + .25 * sin(i * 1.7 + seed));
    const L = [], Rr = []; for (let i = 0; i < n; i++) { const a = P[Math.min(n - 1, i + 1)], b = P[Math.max(0, i - 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = W(i) / 2; L.push([P[i][0] + nx * w, P[i][1] + ny * w]); Rr.push([P[i][0] - nx * w, P[i][1] - ny * w]); }
    const E = P[n - 1], ol = [...L, [E[0], E[1] + W(n - 1) * .45], ...Rr.reverse()];
    g.save(); g.globalCompositeOperation = 'lighter'; poly(g, ol); g.strokeStyle = 'rgba(255,90,20,.35)'; g.lineWidth = 22; g.lineJoin = 'round'; g.stroke(); g.restore();
    poly(g, ol); const gr = g.createLinearGradient(0, P[0][1], 0, E[1]); gr.addColorStop(0, '#FFB030'); gr.addColorStop(1, '#E2460E'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#2A0A04'; g.lineWidth = 4; g.stroke();
    g.save(); poly(g, ol); g.clip();
    // the yellow core in the middle (broken), then crust plates on top (dark, red-rimmed), cracks between them stay glowing
    g.strokeStyle = '#FFE070'; g.lineCap = 'round'; for (let i = 1; i < n; i++) { if (hs(i, seed) < .3) continue; g.lineWidth = W(i) * .28; g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); }
    for (let i = 0; i < n * 2; i++) { const q = (i + .5) / (n * 2), j = Math.min(n - 2, Math.floor(q * (n - 1))), f = q * (n - 1) - j, cx = lerp(P[j][0], P[j + 1][0], f) + (hs(i, seed + 1) - .5) * W(j) * .55, cy = lerp(P[j][1], P[j + 1][1], f) + (hs(i, seed + 2) - .5) * 6, r = W(j) * (.22 + .14 * hs(i, seed + 3));
      g.beginPath(); for (let m = 0; m < 5; m++) { const a = m / 5 * TAU + hs(i, m); g.lineTo(cx + cos(a) * r * (1 + .3 * hs(m, i)), cy + sin(a) * r * .7 * (1 + .3 * hs(m, i + 5))); } g.closePath(); g.fillStyle = hs(i, seed + 4) < .5 ? '#3A1A12' : '#4A2216'; g.fill(); g.strokeStyle = 'rgba(255,110,30,.9)'; g.lineWidth = 2; g.stroke(); }
    g.restore();
    const gl = .6 + .4 * sin(s * 9 + seed); g.fillStyle = `rgba(255,236,140,${gl})`; g.beginPath(); g.ellipse(E[0], E[1] + 2, W(n - 1) * .35, W(n - 1) * .2, 0, 0, TAU); g.fill(); }
  function volcano(g, vx, vy, H, Wb, s, u, k, al) { g.save(); g.globalAlpha = al; const rimW = 70, top = vy - H;
    // the smoke column: dense opaque puffs, the oldest (highest) first
    const SP = []; for (let i = 0; i < 16; i++) { const q = (s * .22 + i / 16) % 1; SP.push([q, i]); } SP.sort((a, b) => b[0] - a[0]);
    for (const [q, i] of SP) { const sx = vx + 26 * sin(i * 2.3 + s * .7) + q * 120 * (hs(i, 3) - .3), sy = top - 30 - q * 460 * k, r = (36 + 90 * q) * (.6 + .4 * k);
      const sg = g.createRadialGradient(sx - r * .35, sy - r * .35, r * .1, sx, sy, r); sg.addColorStop(0, '#7A7276'); sg.addColorStop(.6, '#4A4246'); sg.addColorStop(1, '#2C2628'); g.fillStyle = sg; g.globalAlpha = al * Math.min(1, (1 - q) * 3) * k;
      g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(20,16,18,.8)'; g.lineWidth = 3; g.stroke();
      if (q < .3) { g.fillStyle = `rgba(255,120,40,${.45 * (1 - q / .3)})`; g.beginPath(); g.arc(sx, sy + r * .35, r * .7, 0, PI); g.fill(); } }
    g.globalAlpha = al;
    // the cone: a stepped, angular silhouette + tiers of basalt crags
    const NT = 5, tierY = j => vy - H * j / NT, tierW = j => lerp(Wb, rimW, Math.pow(j / NT, 1.1)), sil = [];
    for (let j = 0; j <= NT; j++) { const y = tierY(j), w = tierW(j); sil.push([vx - w - 14, y + 2], [vx - w - 12, y - H / NT * .34], [vx - w + 12, y - H / NT * .44]); } const right = []; for (let j = NT; j >= 0; j--) { const y = tierY(j), w = tierW(j); right.push([vx + w - 12, y - H / NT * .44], [vx + w + 12, y - H / NT * .34], [vx + w + 14, y + 2]); }
    poly(g, [...sil, ...right]); g.fillStyle = '#2E282E'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    for (let j = NT - 1; j >= 0; j--) { const w = tierW(j + .5), y = tierY(j) - H / NT * .5, n = Math.max(2, Math.round(w * 2 / 62));
      for (let m = 0; m < n; m++) { const x = vx - w + (m + .5) * (2 * w / n) + (hs(j, m) - .5) * 10; crag(g, x, y + 4 * hs(m, j + 7), w / n * 1.1, H / NT * .78, 700 + j * 17 + m, BAS, { k: x < vx ? 1.15 : .85, moss: 0, lw: 2.5 }); } }
    // lava flows, growing down the slope with u
    for (let i = 0; i < 4; i++) { const len = cl((u - .06 - i * .05) * 2.6); if (len < .04) continue; const P = [], x0 = vx - 40 + i * 27, dir = (i - 1.5) * .55, N = 12;
      for (let j = 0; j <= N * len; j++) { const q = j / N, y = top + 10 + q * (H - 20), hw = tierW(q * NT) * .9; P.push([cl(x0 + dir * q * hw * 1.4 + 14 * sin(j * 1.4 + i * 2), vx - hw, vx + hw), y]); }
      if (P.length > 2) lavaFlow(g, P, 12, 34, s, 900 + i * 13); }
    // the crater: rim crags, the bubbling lava lake, the glow
    g.fillStyle = '#2A1208'; g.beginPath(); g.ellipse(vx, top, rimW - 4, 20, 0, 0, TAU); g.fill();
    const gl = .7 + .3 * sin(s * 12); g.fillStyle = `rgba(255,${120 + 80 * gl},30,1)`; g.beginPath(); g.ellipse(vx, top + 2, rimW - 16, 13, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) { const ph = (s * 1.4 + i / 4) % 1; g.fillStyle = `rgba(255,240,140,${1 - ph})`; g.beginPath(); g.arc(vx - 34 + i * 22, top + 1, 4 + 6 * ph, 0, TAU); g.fill(); }
    for (const [dx, w, sd] of [[-56, 26, 1], [-22, 22, 2], [18, 24, 3], [54, 26, 4]]) crag(g, vx + dx, top - 6 + Math.abs(dx) * .12, w, 16, 800 + sd, BAS, { k: 1, moss: 0, lw: 2.5 });
    g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(vx, top, 10, vx, top, 190); gg.addColorStop(0, `rgba(255,150,40,${.6 * k})`); gg.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = gg; g.beginPath(); g.arc(vx, top, 190, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    // red-hot rocks flung out (looping) with trails
    for (let i = 0; i < 8; i++) { if (k < .6) break; const ph = (s * .8 + hs(i, 5)) % 1, dx = (hs(i, 6) - .5) * 460, hgt = 240 + 220 * hs(i, 7);
      for (let j = 0; j < 5; j++) { const q = Math.max(0, ph - j * .03), x = vx + dx * q, y = top - hgt * 4 * q * (1 - q) + 140 * q * q; g.fillStyle = `rgba(255,${170 - j * 25},40,${.6 - j * .1})`; g.beginPath(); g.arc(x, y, 12 - j * 2, 0, TAU); g.fill(); }
      const x = vx + dx * ph, y = top - hgt * 4 * ph * (1 - ph) + 140 * ph * ph; g.save(); g.translate(x, y); g.rotate(ph * 8 + i); g.fillStyle = '#4A2418'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let m = 0; m < 5; m++) { const a = m / 5 * TAU; g.lineTo(cos(a) * (12 + 4 * hs(i, m)), sin(a) * (10 + 4 * hs(i, m + 5))); } g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#FF8A20'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -2); g.lineTo(2, 4); g.lineTo(7, -4); g.stroke(); g.restore(); }
    g.restore(); }  function volcanoOld(g, vx, vy, H, Wb, s, u, k, al) { g.save(); g.globalAlpha = al;
    for (let i = 0; i < 10; i++) { const q = (s * .3 + i / 10) % 1, sx = vx + 30 * sin(i * 2 + s) + q * 90 * sin(i), sy = vy - H - 30 - q * 300, r = 36 + 70 * q;
      const sg = g.createRadialGradient(sx - r * .3, sy - r * .3, 4, sx, sy, r); sg.addColorStop(0, `rgba(150,140,140,${.8 * (1 - q) * k})`); sg.addColorStop(1, `rgba(50,44,48,${.6 * (1 - q) * k})`); g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); }
    const edge = []; for (let i = 0; i <= 10; i++) { const q = i / 10, ex = lerp(vx - Wb, vx - 66, q), ey = lerp(vy, vy - H, Math.pow(q, .8)); edge.push([ex + (i % 2 ? -12 : 8) * (1 - q), ey + (i % 2 ? 6 : -6)]); }
    const rim = [[vx - 50, vy - H - 10], [vx - 20, vy - H + 2], [vx + 18, vy - H - 8], [vx + 66, vy - H]]; const right = []; for (let i = 10; i >= 0; i--) { const q = i / 10, ex = lerp(vx + Wb, vx + 66, q), ey = lerp(vy, vy - H, Math.pow(q, .8)); right.push([ex + (i % 2 ? 12 : -6) * (1 - q), ey + (i % 2 ? 6 : -6)]); }
    const cone = [...edge, ...rim, ...right]; poly(g, cone); const gr = g.createLinearGradient(vx - Wb, 0, vx + Wb, 0); gr.addColorStop(0, '#7A7078'); gr.addColorStop(.42, '#4A4248'); gr.addColorStop(1, '#221C22'); g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.save(); g.clip();
    for (let r = 1; r < 6; r++) { const yy = vy - H * r / 6, hw = lerp(Wb, 66, Math.pow(r / 6, 1.2)); g.fillStyle = 'rgba(150,140,150,.35)'; g.beginPath(); g.moveTo(vx - hw - 10, yy); for (let x = -hw; x <= hw; x += 24) g.lineTo(vx + x, yy - 5 + 6 * sin(x * .07 + r)); g.lineTo(vx + hw, yy + 8); g.lineTo(vx - hw, yy + 8); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(15,12,18,.75)'; g.lineWidth = 3; g.beginPath(); for (let x = -hw; x <= hw; x += 24) { const yv = yy + 8 + 5 * sin(x * .09 + r); x === -hw ? g.moveTo(vx + x, yv) : g.lineTo(vx + x, yv); } g.stroke(); }
    for (let i = 0; i < 16; i++) { const q = ((i * 37) % 16) / 16, yy = vy - 18 - q * (H - 40), half = lerp(Wb, 66, q) * .85, xx = vx + ((i * 53) % 100 / 50 - 1) * half, rr = 12 + (i % 3) * 7;
      g.beginPath(); for (let k2 = 0; k2 < 6; k2++) { const a = k2 * TAU / 6 + i; g.lineTo(xx + rr * cos(a) * (1 + .3 * ((k2 + i) % 2)), yy + rr * .7 * sin(a)); } g.closePath(); g.fillStyle = xx < vx ? 'rgba(140,132,145,.8)' : 'rgba(70,64,74,.9)'; g.fill(); g.strokeStyle = 'rgba(15,12,18,.8)'; g.lineWidth = 2.5; g.stroke(); }
    // lava runs (grow with u): a dark crust edge, an orange body, a yellow core, a soft glow
    for (let i = 0; i < 5; i++) { const sx0 = vx - 46 + i * 23, len = H * cl((u - .08 - i * .04) * 3) * (.75 + .25 * hs(i, 3)), P = []; for (let j = 0; j <= 12; j++) P.push([sx0 + (i - 2) * 30 * j / 12 + 9 * sin(j * 1.3 + i), vy - H + 8 + len * j / 12]);
      if (len < 4) continue; const line = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      g.save(); g.globalCompositeOperation = 'lighter'; line(40 - i * 3, 'rgba(255,90,20,.25)'); g.restore(); line(22 - i * 2, '#5A1A08'); line(16 - i * 2, '#FF6A10'); line(6, '#FFD040'); }
    g.restore();
    // the crater: the rim lit from below, the lava lake bubbling, the glow
    g.fillStyle = '#2A1208'; g.beginPath(); g.ellipse(vx, vy - H, 66, 20, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    const gl = .7 + .3 * sin(s * 12); g.fillStyle = `rgba(255,${120 + 80 * gl},30,1)`; g.beginPath(); g.ellipse(vx, vy - H + 3, 54, 13, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) { const ph = (s * 1.4 + i / 4) % 1; g.fillStyle = `rgba(255,240,140,${1 - ph})`; g.beginPath(); g.arc(vx - 34 + i * 22, vy - H + 2, 4 + 6 * ph, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,170,60,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(vx, vy - H, 66, 20, 0, PI * 1.05, PI * 1.95); g.stroke();
    g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(vx, vy - H, 10, vx, vy - H, 180); gg.addColorStop(0, `rgba(255,150,40,${.65 * k})`); gg.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = gg; g.beginPath(); g.arc(vx, vy - H, 180, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    // rocks flung out of the crater (looping), with fiery trails + sparks
    for (let i = 0; i < 7; i++) { const ph = (s * .8 + hs(i, 5)) % 1, dx = (hs(i, 6) - .5) * 420, hgt = 220 + 200 * hs(i, 7); if (k < .6) continue;
      for (let j = 0; j < 5; j++) { const q = Math.max(0, ph - j * .03), x = vx + dx * q, y = vy - H - hgt * 4 * q * (1 - q) + 120 * q * q; g.fillStyle = `rgba(255,${170 - j * 25},40,${.6 - j * .1})`; g.beginPath(); g.arc(x, y, 12 - j * 2, 0, TAU); g.fill(); }
      const x = vx + dx * ph, y = vy - H - hgt * 4 * ph * (1 - ph) + 120 * ph * ph; g.save(); g.translate(x, y); g.rotate(ph * 8 + i); g.fillStyle = '#3A2A20'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let k2 = 0; k2 < 5; k2++) { const a = k2 / 5 * TAU; g.lineTo(cos(a) * (12 + 4 * hs(i, k2)), sin(a) * (10 + 4 * hs(i, k2 + 5))); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#FF7A20'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, -2); g.lineTo(2, 4); g.lineTo(7, -4); g.stroke(); g.restore(); }
    g.restore(); }  return { bikeTop, c130, chute, ballChute, ramChute, chuteDown, ballHarness, chuteShadow, FLAGC, crateBox, log, quicksand, quicksandFront, snareSet, snareHang, snareNoose, volcano, crown, pine, deadtree, cave, fall, box, golemBody, golemLegs, crystal, blocks, glyph, temple, mossEdge, root, rubble, serpent, shade, glow, poly, hs, LIME, qp, TN, TH, tw, td };
})();
