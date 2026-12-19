// tools/arena/jungle1_crypt.js — long_jungle_1 fix1 (owner 19.12): the new objects of the cave scene + VN's trap field.
//   window.J1K = { CRYPT, crypt, cryptLight, niche, torch, skeleton, sarcophagus, goldChest, caveMouth, punji }
//   Stone = JST.blocks (jungle2_art.js, the sample d2/cmj_scenes.js stoneFace: ashlar courses, 6 tones, lit top / dark bottom, ink joints).
//   crypt(): a 1920×1080 screen of its own (the inside location); everything else is world-local around a ground point, s-free px sizes.
window.J1K = (() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, INK = '#1A1428';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, eoc = u => 1 - Math.pow(1 - cl(u), 3), seg = (t, a, b) => cl((t - a) / (b - a));
  const eio = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const hs = (a, b = 0) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const shade = (h, k, a = 1) => { const [r, g, b] = rgb(h), f = v => Math.round(cl(v * k, 0, 255)); return `rgba(${f(r)},${f(g)},${f(b)},${a})`; };
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r), [R, G, B] = rgb(col); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const poly = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const ol = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const CRY = ['#5C6170', '#535867', '#666B7A', '#4B505E', '#60657A', '#575C6B'];       // crypt granite, cold
  const FLO = ['#4E4C52', '#47454B', '#56545A', '#424046', '#504E56', '#4A484E'];       // floor slabs
  const SAR = ['#8E8470', '#857B67', '#988E79', '#7C735F', '#91876F', '#80776A'];       // the sarcophagus: warmer sandstone, stands out of the granite
  const ROCK = ['#7A6E86', '#6E627A', '#84789A', '#655A70'];                           // the cave rock (the old wall's violet, now with volume)

  // =================================================================== THE CRYPT (1920×1080, its own screen)
  //   back wall with 2 arched niches (loculi), 4 torches, a carved skull relief; side walls in perspective — the EXIT is an arched passage in the LEFT
  //   wall (owner 19.12: PE gets stuck with the chest in profile), lit by the gas outside; a slab floor, a vault of darkness above;
  //   the sarcophagus stands in the middle (drawn by the caller, in depth order with the balls).
  //   Left wall quad QL: u along the wall from the front (0) to the back corner (1), v up. The door: u 0.36…0.70, jambs to v 0.30, arch to v 0.42.
  const QL = [[-60, 1080], [420, 560], [420, 40], [-60, -140]], QR = [[1500, 560], [1980, 1080], [1980, -140], [1500, 40]];
  const qp = (Q, u, v) => { const b0 = lerp(Q[0][0], Q[1][0], u), b1 = lerp(Q[0][1], Q[1][1], u), t0 = lerp(Q[3][0], Q[2][0], u), t1 = lerp(Q[3][1], Q[2][1], u); return [lerp(b0, t0, v), lerp(b1, t1, v)]; };
  const DOOR = { u0: .30, u1: .78, vj: .36, va: .52 };   // owner 19.12: a wider side door — the chest jams across it, both jambs over its ends
  const CRYPT = { back: 560, top: 40, x0: 420, x1: 1500, QL, door: { ...DOOR, floor: qp(QL, (DOOR.u0 + DOOR.u1) / 2, 0), x: qp(QL, (DOOR.u0 + DOOR.u1) / 2, 0)[0], w: qp(QL, DOOR.u1, 0)[0] - qp(QL, DOOR.u0, 0)[0] },
    niches: [{ x: 640, k: 'bones' }, { x: 1290, k: 'skel' }], torches: [520, 800, 1120, 1420], sarc: { x: 960, y: 800, w: 504 } };
  // the door opening on the left wall as a screen polygon (u, v → x, y); ins = inset in u/v (for the frame)
  function doorPoly(c, ins = 0) { const D = DOOR, P = [], u0 = D.u0 - ins, u1 = D.u1 + ins; P.push(qp(QL, u0, 0)); P.push(qp(QL, u0, D.vj));
    for (let k = 1; k < 12; k++) { const a = PI - k / 12 * PI, u = lerp(u0, u1, .5 - .5 * cos(PI - a)), v = D.vj + (D.va + ins - D.vj) * sin(a); P.push(qp(QL, u, v)); }
    P.push(qp(QL, u1, D.vj)); P.push(qp(QL, u1, 0)); poly(c, P); return P; }  function torch(c, x, y, t, k = 1) { c.save(); c.translate(x, y); c.scale(k, k);
    // iron sconce on the wall + a wooden torch with a pitch-soaked head
    c.fillStyle = '#2A262C'; c.beginPath(); c.roundRect(-16, 18, 32, 14, 4); c.fill(); ol(c, 2.5);
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, 6); c.stroke(); c.strokeStyle = '#3A363E'; c.lineWidth = 4; c.stroke();
    c.save(); c.rotate(-.12); c.fillStyle = lin(c, -7, 0, 7, 0, [[0, '#8A5E36'], [.5, '#6A4424'], [1, '#4A2E16']]); c.beginPath(); c.roundRect(-7, -40, 14, 64, 5); c.fill(); ol(c, 3);
    c.fillStyle = '#2A1A10'; c.beginPath(); c.roundRect(-11, -54, 22, 20, 6); c.fill(); ol(c, 3);
    c.strokeStyle = '#3A3036'; c.lineWidth = 3; for (const yy of [-46, -40]) { c.beginPath(); c.moveTo(-11, yy); c.lineTo(11, yy); c.stroke(); }
    // the flame: 4 layers that lick upward, a hot core, embers
    for (let f = 0; f < 4; f++) { const fh = (62 - f * 12) * (1 + .12 * sin(t * 11 + f * 1.7)), fw = 19 - f * 4, sw = 5 * sin(t * 7 + f);
      c.fillStyle = ['#C8301A', '#FF6A1A', '#FFB030', '#FFF0B0'][f]; c.beginPath(); c.moveTo(-fw, -52); c.bezierCurveTo(-fw * 1.1, -52 - fh * .5, sw - fw * .3, -52 - fh * .8, sw, -52 - fh);
      c.bezierCurveTo(sw + fw * .3, -52 - fh * .8, fw * 1.1, -52 - fh * .5, fw, -52); c.closePath(); c.fill(); }
    for (let e = 0; e < 4; e++) { const u = (t * .9 + e * .27) % 1; c.fillStyle = `rgba(255,200,90,${1 - u})`; c.beginPath(); c.arc(8 * sin(e * 3 + t * 4), -80 - u * 70, 2.5, 0, TAU); c.fill(); }
    c.restore(); c.restore(); }
  function torchLight(c, x, y, t, k = 1) { const f = 1 + .06 * sin(t * 13 + x) + .04 * sin(t * 7.3 + x * .3); glow(c, x, y - 70 * k, 330 * k * f, '#FF9A40', .42); glow(c, x, y - 70 * k, 110 * k * f, '#FFD890', .5); }
  // a small skull (niche piles, the floor): front view, (x, y) = centre, r = half width
  function skull(c, x, y, r, rot = 0, eyes = 0) { c.save(); c.translate(x, y); c.rotate(rot);
    const shape = () => { c.beginPath(); c.ellipse(0, -r * .15, r, r * .9, 0, 0, TAU); c.moveTo(-r * .62, r * .3); c.roundRect(-r * .62, r * .1, r * 1.24, r * .62, r * .25); };
    c.lineWidth = Math.max(2, r * .16); c.strokeStyle = INK; shape(); c.stroke(); c.fillStyle = lin(c, -r, -r, r, r, [[0, '#FFF6E0'], [.55, '#E2D4B0'], [1, '#A8987A']]); shape(); c.fill();
    c.fillStyle = '#1A1218'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * r * .38, -r * .1, r * .27, r * .3, sx * .25, 0, TAU); c.fill(); if (eyes > 0) glow(c, sx * r * .38, -r * .08, r * .5, '#9CFF6A', .8 * eyes); }
    c.beginPath(); c.moveTo(0, r * .14); c.lineTo(-r * .12, r * .34); c.lineTo(r * .12, r * .34); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,40,30,.7)'; c.lineWidth = Math.max(1, r * .07); for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * r * .18, r * .46); c.lineTo(k * r * .18, r * .7); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * .4, -r * .62, r * .28, r * .13, -.5, 0, TAU); c.fill(); c.restore(); }
  // one bone with knobs (x0,y0)→(x1,y1), w = thickness; drawn in 2 passes by the caller (ink then fill) or alone
  function bonePath(c, x0, y0, x1, y1, w) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), nx = -sin(a), ny = cos(a), k = w * .5;
    c.beginPath(); c.moveTo(x0 + nx * k * .7, y0 + ny * k * .7); c.lineTo(x1 + nx * k * .7, y1 + ny * k * .7); c.lineTo(x1 - nx * k * .7, y1 - ny * k * .7); c.lineTo(x0 - nx * k * .7, y0 - ny * k * .7); c.closePath();
    for (const [px, py] of [[x0, y0], [x1, y1]]) for (const sd of [-1, 1]) { const cx = px + nx * sd * k * .55, cy = py + ny * sd * k * .55; c.moveTo(cx + k * .62, cy); c.arc(cx, cy, k * .62, 0, TAU); } return [a, L, nx, ny]; }
  function bone(c, x0, y0, x1, y1, w, o = {}) { const ow = Math.max(2, w * .22);
    c.lineWidth = ow * 2; c.strokeStyle = INK; c.lineJoin = 'round'; bonePath(c, x0, y0, x1, y1, w); c.stroke();
    const [, , nx, ny] = bonePath(c, x0, y0, x1, y1, w), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    c.fillStyle = lin(c, mx + nx * w * .6, my + ny * w * .6, mx - nx * w * .6, my - ny * w * .6, [[0, o.dk || '#A6967A'], [.55, o.mid || '#E6D8B6'], [1, o.hi || '#FFF8E6']]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(1, w * .14); c.beginPath(); c.moveTo(lerp(x0, x1, .18) - nx * w * .22, lerp(y0, y1, .18) - ny * w * .22); c.lineTo(lerp(x0, x1, .7) - nx * w * .22, lerp(y0, y1, .7) - ny * w * .22); c.stroke(); }
  // an arched niche (loculus) cut into the back wall: (x, yb) = bottom centre, w × h; the deep recess, its lit left jamb, a slab ledge, contents
  function niche(c, x, yb, w, h, kind, t, o = {}) { const r = w / 2, d = 26;
    const arch = (ox, oy, sx) => { c.beginPath(); c.moveTo(x - r * sx + ox, yb + oy); c.lineTo(x - r * sx + ox, yb - h + r + oy); c.arc(x + ox, yb - h + r + oy, r * sx, PI, 0); c.lineTo(x + r * sx + ox, yb + oy); c.closePath(); };
    // frame of lighter voussoirs
    c.fillStyle = shade('#7A7F8E', 1); arch(0, 0, 1.16); c.fill(); ol(c, 3);
    c.strokeStyle = 'rgba(30,30,40,.6)'; c.lineWidth = 2; for (let k = 0; k <= 8; k++) { const a = PI + k / 8 * PI, cx = x, cy = yb - h + r; c.beginPath(); c.moveTo(cx + cos(a) * r, cy + sin(a) * r); c.lineTo(cx + cos(a) * r * 1.16, cy + sin(a) * r * 1.16); c.stroke(); }
    // the recess: dark, a lit inner jamb on the left (torch side), the back of the niche deeper
    arch(0, 0, 1); c.fillStyle = lin(c, 0, yb - h, 0, yb, [[0, '#120E16'], [1, '#262230']]); c.fill(); ol(c, 3);
    c.save(); arch(0, 0, 1); c.clip(); c.fillStyle = 'rgba(120,110,130,.55)'; c.beginPath(); c.moveTo(x - r, yb); c.lineTo(x - r, yb - h + r); c.lineTo(x - r + d, yb - h + r + 10); c.lineTo(x - r + d, yb - 8); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(x + r, yb); c.lineTo(x + r, yb - h + r); c.lineTo(x + r - d, yb - h + r + 10); c.lineTo(x + r - d, yb - 8); c.closePath(); c.fill();
    if (kind === 'bones') { for (const [dx, dy, a] of [[-30, -16, .3], [24, -12, -.4], [-6, -24, 1.4]]) bone(c, x + dx - 34 * cos(a), yb + dy - 34 * sin(a) * .3, x + dx + 34 * cos(a), yb + dy + 34 * sin(a) * .3, 13); skull(c, x + 6, yb - 46, 24, -.15); }
    if (kind === 'urn') { c.fillStyle = lin(c, x - 30, 0, x + 30, 0, [[0, '#B06A3A'], [.4, '#D88A50'], [1, '#6A3A1E']]); c.beginPath(); c.moveTo(x - 14, yb - 8); c.bezierCurveTo(x - 46, yb - 30, x - 40, yb - 80, x - 16, yb - 92); c.lineTo(x - 20, yb - 104); c.lineTo(x + 20, yb - 104); c.lineTo(x + 16, yb - 92);
      c.bezierCurveTo(x + 40, yb - 80, x + 46, yb - 30, x + 14, yb - 8); c.closePath(); c.fill(); ol(c, 3); c.strokeStyle = '#3A2010'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 33, yb - 52); c.lineTo(x + 33, yb - 52); c.stroke(); skull(c, x - 44, yb - 18, 15, .4); }
    // cobweb in the arch corner
    c.strokeStyle = 'rgba(230,230,240,.45)'; c.lineWidth = 1.2; const wx = x + r * .55, wy = yb - h + r * .55; for (let k = 0; k < 5; k++) { const a = -PI / 2 - k * .35; c.beginPath(); c.moveTo(x + r * .1, yb - h + 8); c.lineTo(wx + cos(a + PI / 2) * 40, wy + sin(a + PI / 2) * 40); c.stroke(); }
    for (let q = 1; q <= 3; q++) { c.beginPath(); for (let k = 0; k < 5; k++) { const a = -PI / 2 - k * .35, rr = q * 13; const px = x + r * .1 + (wx + cos(a + PI / 2) * 40 - x - r * .1) * q / 3.2, py = yb - h + 8 + (wy + sin(a + PI / 2) * 40 - yb + h - 8) * q / 3.2; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.restore();
    // the slab ledge (a thick stone shelf in front)
    c.fillStyle = lin(c, 0, yb - 6, 0, yb + 18, [[0, '#9A9EAC'], [.35, '#7A7E8C'], [1, '#4A4E5C']]); c.beginPath(); c.roundRect(x - r * 1.28, yb - 6, r * 2.56, 24, 4); c.fill(); ol(c, 3);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * 1.2, yb - 3); c.lineTo(x + r * 1.2, yb - 3); c.stroke(); }
  // the front jamb of the side door, redrawn OVER a ball standing in the passage (so the ball reads as inside the doorway)
  function doorFront(c) { const D = DOOR, P = [qp(QL, D.u0 - .035, 0), qp(QL, D.u0, 0), qp(QL, D.u0, D.vj + .02), qp(QL, D.u0 - .035, D.vj + .03)]; poly(c, P);
    c.fillStyle = lin(c, P[0][0], 0, P[1][0], 0, [[0, '#9EA2B0'], [1, '#70748A']]); c.fill(); ol(c, 4); }
  // the whole room. o = { gas (0–1, at the door), t, skelOut (the skeleton has left its niche: its niche is empty) }
  function crypt(c, t, o = {}) { const B = CRYPT.back, T = CRYPT.top, X0 = CRYPT.x0, X1 = CRYPT.x1, JST = window.JST, gas = o.gas || 0;
    // the vault (darkness), side walls, back wall, floor
    c.fillStyle = lin(c, 0, -200, 0, T + 20, [[0, '#07060C'], [1, '#1C1A26']]); c.fillRect(-10, -10, 1940, T + 30);
    JST.blocks(c, QL, 9, 31, { pal: CRY, sh: .66, bw: 80, moss: .04 });
    JST.blocks(c, QR, 9, 37, { pal: CRY, sh: .46, bw: 80, moss: .04 });
    JST.blocks(c, [[X0, B], [X1, B], [X1, T], [X0, T]], 8, 41, { pal: CRY, sh: .8, bw: 118, moss: .05, carve: .04 });
    JST.blocks(c, [[-60, 1080], [1980, 1080], [X1, B], [X0, B]], 7, 43, { pal: FLO, sh: .86, bw: 230, moss: 0 });
    c.fillStyle = lin(c, 0, T - 10, 0, T + 26, [[0, '#8A8E9C'], [1, '#4A4E5C']]); c.fillRect(X0 - 10, T - 6, X1 - X0 + 20, 26); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(X0 - 10, T - 6, X1 - X0 + 20, 26);
    for (const [x, xf] of [[X0, -60], [X1, 1980]]) { c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.moveTo(x, T); c.lineTo(xf, -140); c.stroke(); c.strokeStyle = '#5A5E6C'; c.lineWidth = 26; c.stroke(); c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.moveTo(x, B); c.lineTo(x, T); c.stroke(); c.strokeStyle = '#6A6E7C'; c.lineWidth = 26; c.stroke(); }
    // the carved skull relief over the sarcophagus
    const rx = 960, ry = 250; c.fillStyle = lin(c, rx - 120, ry - 120, rx + 120, ry + 120, [[0, '#8E92A0'], [1, '#4A4E5A']]); c.beginPath(); c.arc(rx, ry, 116, 0, TAU); c.fill(); ol(c, 4);
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(rx, ry, 100, PI * 1.05, PI * 1.6); c.stroke(); c.strokeStyle = 'rgba(20,20,30,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(rx, ry, 100, 0, TAU); c.stroke();
    for (const a of [.75, -.75]) bone(c, rx - 70 * cos(a), ry + 70 * sin(a) + 12, rx + 70 * cos(a), ry - 70 * sin(a) + 12, 18, { dk: '#5A5E6A', mid: '#8A8E9A', hi: '#B0B4C0' });
    skull(c, rx, ry - 8, 44, 0, 0); c.fillStyle = 'rgba(80,84,96,.45)'; c.beginPath(); c.arc(rx, ry, 116, 0, TAU); c.fill();
    // THE EXIT in the left wall: a frame of voussoirs, the passage (outside light, gas yellow-green when o.gas > 0), the lit far reveal (wall thickness)
    doorPoly(c, .035); c.fillStyle = lin(c, 0, 400, 0, 900, [[0, '#8E92A0'], [1, '#6A6E7C']]); c.fill(); ol(c, 4);
    const fr = doorPoly(c, .035); c.strokeStyle = 'rgba(30,30,40,.6)'; c.lineWidth = 2.5; const inner = (() => { c.save(); const P = doorPoly(c, 0); c.restore(); return P; })();
    for (let k = 2; k < inner.length - 2; k += 2) { c.beginPath(); c.moveTo(inner[k][0], inner[k][1]); c.lineTo(fr[k][0], fr[k][1]); c.stroke(); }
    doorPoly(c, 0); c.fillStyle = lin(c, 0, inner[6][1], 0, inner[0][1], gas > 0 ? [[0, shade('#B8C860', .55 + .4 * gas)], [1, shade('#E8E890', .7 + .3 * gas)]] : [[0, '#4A6A5A'], [1, '#A8C8A0']]); c.fill();
    c.save(); doorPoly(c, 0); c.clip();
    const R0 = qp(QL, DOOR.u1, 0), R1 = qp(QL, DOOR.u1, DOOR.va + .02), dep = 54;   // the reveal on the back jamb (u1): the passage goes into the wall, to the left
    c.fillStyle = lin(c, R0[0] - dep, 0, R0[0], 0, [[0, '#9CA0AE'], [1, '#5E6270']]); c.beginPath(); c.moveTo(R0[0], R0[1]); c.lineTo(R1[0], R1[1]); c.lineTo(R1[0] - dep, R1[1] + 18); c.lineTo(R0[0] - dep, R0[1] + 22); c.closePath(); c.fill(); ol(c, 2.5);
    for (let k = 0; k < 5; k++) { const p = qp(QL, lerp(DOOR.u0, DOOR.u1, (k + .3) / 5), 0); c.fillStyle = 'rgba(40,60,30,.55)'; c.beginPath(); c.moveTo(p[0] - 14, p[1]); c.quadraticCurveTo(p[0] - 4, p[1] - 50 - 30 * hs(k, 2), p[0] + 10, p[1] - 6); c.fill(); }
    c.restore(); doorPoly(c, 0); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    // light spilling from the passage over the floor (to the right) + gas creeping in
    const F0 = qp(QL, DOOR.u0, 0), F1 = qp(QL, DOOR.u1, 0); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lin(c, F0[0], 0, F0[0] + 420, 0, [[0, `rgba(${gas > 0 ? '200,220,90' : '150,190,150'},.4)`], [1, 'rgba(0,0,0,0)']]);
    c.beginPath(); c.moveTo(F0[0], F0[1]); c.lineTo(F1[0], F1[1]); c.lineTo(F1[0] + 380, F1[1] + 40); c.lineTo(F0[0] + 420, F0[1] + 120); c.closePath(); c.fill(); c.restore();
    // niches, then torches (light added later in cryptLight, so the balls get lit too)
    for (const N of CRYPT.niches) niche(c, N.x, B - 34, 176, 262, N.k === 'skel' && o.skelOut ? 'empty' : N.k, t);
    for (const x of CRYPT.torches) torch(c, x, 250, t);
    // floor detail: scattered bones, a skull; cobwebs in the upper corners
    bone(c, 1360, 930, 1440, 948, 16); bone(c, 640, 880, 700, 850, 14); skull(c, 1560, 960, 22, .5); bone(c, 560, 1010, 650, 1030, 18);
    c.strokeStyle = 'rgba(220,220,235,.35)'; c.lineWidth = 1.4; for (const [cx, cy, sx] of [[X0, T, 1], [X1, T, -1]]) { for (let k = 0; k < 6; k++) { const a = k / 5 * PI / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + sx * cos(a) * 170, cy + sin(a) * 170); c.stroke(); }
      for (let q = 1; q <= 4; q++) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 5 * PI / 2, rr = q * 40 + 6 * sin(k * 2 + q); k ? c.lineTo(cx + sx * cos(a) * rr, cy + sin(a) * rr) : c.moveTo(cx + sx * cos(a) * rr, cy + sin(a) * rr); } c.stroke(); } }
    if (gas > 0) { c.save(); c.globalAlpha = .55 * gas; for (let k = 0; k < 14; k++) { const u = hs(k, 5), px = F0[0] + 40 + u * 700 * gas, py = F1[1] + (hs(k, 6) - .3) * 380 * gas + 10 * sin(t * 1.3 + k);
      c.fillStyle = k % 2 ? 'rgba(200,210,80,.55)' : 'rgba(170,190,60,.5)'; c.beginPath(); c.arc(px, py, 60 + 50 * hs(k, 7), 0, TAU); c.fill(); } c.restore(); } }  // light pass, AFTER the balls: darkness at the edges, warm torch pools, dust in the light; door light
  function cryptLight(c, t, o = {}) { const g = c.createRadialGradient(960, 640, 220, 960, 600, 1150); g.addColorStop(0, 'rgba(6,4,12,.18)'); g.addColorStop(.5, 'rgba(6,4,12,.45)'); g.addColorStop(1, 'rgba(6,4,12,.92)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    for (const x of CRYPT.torches) torchLight(c, x, 250, t); const D = CRYPT.door, dc = qp(QL, (DOOR.u0 + DOOR.u1) / 2, .2); glow(c, dc[0], dc[1], 260, (o.gas || 0) > 0 ? '#D8E870' : '#A8D8B0', .32);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 40; k++) { const x = (hs(k, 1) * 1700 + 110 + t * 12 * (hs(k, 2) - .5)) % 1920, y = 120 + ((hs(k, 3) * 800 + t * 9 * (.3 + hs(k, 4))) % 820); c.fillStyle = `rgba(255,220,170,${.18 + .2 * hs(k, 5)})`; c.beginPath(); c.arc(x, y, 1.6 + 1.8 * hs(k, 6), 0, TAU); c.fill(); } c.restore(); }

  // =================================================================== THE SKELETON (mini-boss): volumetric bones (ink rim, ivory gradient, a highlight), a skull with
  //   glowing green eyes and a chattering jaw, a wobbly shambling walk. (x, y) = ground under the feet; u = skull width (~ 0.62 ball radius).
  //   o = { t, walk (phase), dir, atk (0–1 a two-handed swipe), hit (0–1 recoil), fall (0–1 collapse into a pile of bones), eyes (0–1) }
  function skeleton(c, x, y, u, o = {}) { const t = o.t || 0, ph = o.walk ?? t * 4, dir = o.dir || 1, atk = o.atk || 0, hit = o.hit || 0, fall = o.fall || 0, eyes = o.eyes ?? 1;
    const sw = u * .14 * sin(ph), lean = dir * u * (.1 * sin(ph * .5) + .35 * atk) - dir * u * .4 * hit, bob = abs(sin(ph)) * u * .08;
    const P = {}, J = (k, px, py) => P[k] = [x + px, y + py];
    J('hip', sw * .6 + lean * .4, -1.75 * u - bob); const liftL = Math.max(0, sin(ph)) * .3 * u, liftR = Math.max(0, -sin(ph)) * .3 * u;
    J('kL', -.34 * u + .1 * u * cos(ph) + lean * .2, -.92 * u - liftL); J('kR', .34 * u - .1 * u * cos(ph) + lean * .2, -.92 * u - liftR);
    J('fL', -.4 * u + .18 * u * cos(ph), -liftL * .5); J('fR', .4 * u - .18 * u * cos(ph), -liftR * .5);
    J('neck', sw + lean, -3.25 * u - bob); J('shL', sw * 1.1 + lean - .62 * u, -3.02 * u - bob); J('shR', sw * 1.1 + lean + .62 * u, -3.02 * u - bob);
    J('head', sw * 1.3 + lean * 1.25, -3.95 * u - bob);
    // arms: hanging and swinging (zombie-like, a bit forward) ↔ raised claws over the head for the swipe (atk)
    const arm = (sd, sh) => { const sx = P[sh][0] - x, sy = P[sh][1] - y, sa = sin(ph + (sd > 0 ? 0 : PI)) * .22 * u, k = eoc(atk);
      const e0 = [sx + sd * .22 * u + sa * .5, sy + .82 * u], h0 = [e0[0] + sd * .1 * u + sa + dir * .25 * u, e0[1] + .74 * u];
      const e1 = [sx + dir * .55 * u + sd * .12 * u, sy - .3 * u], h1 = [e1[0] + dir * .6 * u, e1[1] - .5 * u + sd * .12 * u];
      J('e' + sd, lerp(e0[0], e1[0], k), lerp(e0[1], e1[1], k)); J('h' + sd, lerp(h0[0], h1[0], k), lerp(h0[1], h1[1], k)); };
    arm(-1, 'shL'); arm(1, 'shR');
    // pieces: [centre, draw]; on fall each piece flies off and lands in a pile
    const W = u * .26, pcs = [];
    const add = (cx, cy, f, long = 0) => pcs.push({ cx, cy, f, long });
    const B2 = (a, b, w) => add((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2, () => bone(c, P[a][0], P[a][1], P[b][0], P[b][1], w), 1);
    // far side (left from the viewer = darker) first
    B2('hip', 'kL', W); B2('kL', 'fL', W * .9);
    add(P.fL[0], P.fL[1], () => bone(c, P.fL[0] - .12 * u, P.fL[1] - .04 * u, P.fL[0] + .2 * u * dir, P.fL[1] - .02 * u, W * .8));
    B2('shL', 'e-1', W * .85); B2('e-1', 'h-1', W * .72);
    add(P['h-1'][0], P['h-1'][1], () => { const [hx, hy] = P['h-1']; for (let k = -1; k <= 1; k++) bone(c, hx, hy, hx + k * .12 * u, hy + .26 * u, W * .34); });
    // pelvis (a butterfly of two wings + the sacrum)
    add(P.hip[0], P.hip[1], () => { const [px, py] = P.hip; c.lineWidth = Math.max(3, u * .08); for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(px + sd * .28 * u, py - .02 * u, .3 * u, .2 * u, sd * .5, 0, TAU);
      c.fillStyle = lin(c, px, py - .25 * u, px, py + .2 * u, [[0, '#FFF6E0'], [1, '#A8987A']]); c.fill(); c.strokeStyle = INK; c.stroke(); c.fillStyle = '#2A2028'; c.beginPath(); c.ellipse(px + sd * .28 * u, py + .02 * u, .1 * u, .07 * u, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(px - .12 * u, py - .16 * u); c.lineTo(px + .12 * u, py - .16 * u); c.lineTo(px, py + .18 * u); c.closePath(); c.fillStyle = '#E6D8B6'; c.fill(); c.strokeStyle = INK; c.stroke(); });
    // spine: vertebrae from the pelvis to the neck
    add((P.hip[0] + P.neck[0]) / 2, (P.hip[1] + P.neck[1]) / 2, () => { for (let k = 0; k <= 9; k++) { const q = k / 9, vx = lerp(P.hip[0], P.neck[0], q) + sin(q * PI) * u * .06 * dir, vy = lerp(P.hip[1] - .14 * u, P.neck[1], q);
      c.beginPath(); c.roundRect(vx - .1 * u, vy - .055 * u, .2 * u, .11 * u, .04 * u); c.fillStyle = k % 2 ? '#D8CAA6' : '#EEE2C2'; c.fill(); c.lineWidth = Math.max(2, u * .05); c.strokeStyle = INK; c.stroke(); } }, 1);
    // ribcage: 4 pairs of curved ribs + the sternum
    add(P.neck[0], P.neck[1] + .7 * u, () => { const nx = P.neck[0], ny = P.neck[1]; c.lineCap = 'round';
      for (let k = 0; k < 4; k++) { const yy = ny + (.32 + k * .2) * u, w = (.62 - k * .05) * u; for (const sd of [-1, 1]) { const path = () => { c.beginPath(); c.moveTo(nx + sd * .05 * u, yy); c.bezierCurveTo(nx + sd * w * 1.15, yy - .18 * u, nx + sd * w * 1.12, yy + .2 * u, nx + sd * .16 * u, yy + .22 * u); };
        path(); c.strokeStyle = INK; c.lineWidth = u * .15; c.stroke(); path(); c.strokeStyle = sd < 0 ? '#D4C6A2' : '#EADFC0'; c.lineWidth = u * .085; c.stroke(); path(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = u * .025; c.stroke(); } }
      c.beginPath(); c.roundRect(nx - .07 * u, ny + .22 * u, .14 * u, .7 * u, .06 * u); c.fillStyle = '#E6D8B6'; c.fill(); c.lineWidth = Math.max(2, u * .05); c.strokeStyle = INK; c.stroke(); });
    // collarbones
    add(P.neck[0], P.neck[1], () => { bone(c, P.shL[0], P.shL[1], P.neck[0] - .05 * u, P.neck[1] + .12 * u, W * .55); bone(c, P.neck[0] + .05 * u, P.neck[1] + .12 * u, P.shR[0], P.shR[1], W * .55); });
    // near limbs
    B2('hip', 'kR', W * 1.05); B2('kR', 'fR', W * .95);
    add(P.fR[0], P.fR[1], () => bone(c, P.fR[0] - .12 * u, P.fR[1] - .04 * u, P.fR[0] + .22 * u * dir, P.fR[1] - .02 * u, W * .85));
    B2('shR', 'e1', W * .9); B2('e1', 'h1', W * .78);
    add(P.h1[0], P.h1[1], () => { const [hx, hy] = P.h1; for (let k = -1; k <= 1; k++) bone(c, hx, hy, hx + k * .13 * u, hy + .28 * u, W * .36); });
    // skull with a separate chattering jaw
    add(P.head[0], P.head[1], () => { const [hx, hy] = P.head, r = u * .6, ch = r * .06 + (.5 + .5 * sin(t * 18)) * .06 * u + atk * .12 * u; c.save(); c.translate(hx, hy); c.rotate(.12 * sin(ph + 1) + dir * .1 * atk - dir * .2 * hit);
      // jaw first (behind the cheekbones)
      c.beginPath(); c.moveTo(-r * .56, r * .3 + ch); c.lineTo(-r * .5, r * .74 + ch); c.quadraticCurveTo(0, r * 1.08 + ch, r * .5, r * .74 + ch); c.lineTo(r * .56, r * .3 + ch); c.closePath();
      c.fillStyle = lin(c, 0, r * .3, 0, r, [[0, '#E6D8B6'], [1, '#9A8A6E']]); c.fill(); c.lineWidth = Math.max(2, r * .14); c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#F4ECD6'; for (let k = -3; k <= 3; k++) { c.beginPath(); c.roundRect(k * r * .13 - r * .055, r * .47 + ch, r * .11, r * .14, r * .03); c.fill(); c.lineWidth = Math.max(1, r * .05); c.stroke(); }
      const crane = () => { c.beginPath(); c.ellipse(0, -r * .22, r, r * .84, 0, 0, TAU); c.moveTo(-r * .58, r * .05); c.roundRect(-r * .58, -r * .1, r * 1.16, r * .58, r * .2); };
      c.lineWidth = Math.max(3, r * .16); c.strokeStyle = INK; crane(); c.stroke(); c.fillStyle = lin(c, -r, -r, r * .8, r, [[0, '#FFF8E8'], [.55, '#E4D6B2'], [1, '#9E8E70']]); crane(); c.fill();
      c.fillStyle = '#F4ECD6'; for (let k = -3; k <= 3; k++) { c.beginPath(); c.roundRect(k * r * .13 - r * .055, r * .34, r * .11, r * .15, r * .03); c.fill(); c.lineWidth = Math.max(1, r * .05); c.strokeStyle = INK; c.stroke(); }
      // brow ridge + angry sockets + glowing pupils, the nose hole, a crack, the highlight
      for (const sd of [-1, 1]) { c.fillStyle = '#140C14'; c.beginPath(); c.moveTo(sd * r * .1, -r * .2); c.quadraticCurveTo(sd * r * .66, -r * .38, sd * r * .64, -r * .02); c.quadraticCurveTo(sd * r * .4, r * .16, sd * r * .14, r * .02); c.closePath(); c.fill();
        if (eyes > 0) { glow(c, sd * r * .38, -r * .1, r * .45, '#8CFF5A', .3 * eyes); c.fillStyle = `rgba(210,255,170,${eyes})`; c.beginPath(); c.arc(sd * r * .38 + dir * r * .06, -r * .1, r * .1, 0, TAU); c.fill(); } }
      c.fillStyle = '#140C14'; c.beginPath(); c.moveTo(0, r * .04); c.lineTo(-r * .12, r * .22); c.quadraticCurveTo(0, r * .28, r * .12, r * .22); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(70,50,40,.7)'; c.lineWidth = Math.max(1.5, r * .05); c.beginPath(); c.moveTo(r * .2, -r * .98); c.lineTo(r * .28, -r * .72); c.lineTo(r * .18, -r * .58); c.lineTo(r * .3, -r * .44); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-r * .42, -r * .68, r * .3, r * .13, -.55, 0, TAU); c.fill(); c.restore(); });
    // shadow on the floor (spreads when the bones lie)
    c.fillStyle = 'rgba(10,6,14,.42)'; c.beginPath(); c.ellipse(x, y + 4, u * (1.1 + .6 * fall), u * .3, 0, 0, TAU); c.fill();
    const ef = eoc(fall); for (const [i, p] of pcs.entries()) { if (fall <= 0) { p.f(); continue; }
      const tx = (hs(i, 41) - .5) * 2.6 * u * ef + dir * .3 * u * ef, land = y - (.08 + .1 * hs(i, 42)) * u, up = sin(PI * cl(fall * 1.3)) * u * (.5 + .6 * hs(i, 43)) * (1 - fall);
      const ty = (land - p.cy) * ef - up, rot = (hs(i, 44) - .5) * 4 * ef + (p.long ? (PI / 2 - .3) * ef * (hs(i, 45) < .5 ? 1 : -1) : 0);
      c.save(); c.translate(p.cx + tx, p.cy + ty); c.rotate(rot); c.translate(-p.cx, -p.cy); p.f(); c.restore(); }
    if (fall > 0 && fall < .6) { c.save(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, d = (40 + 120 * fall) * (.6 + .5 * hs(k, 9)); c.fillStyle = `rgba(200,190,170,${.5 * (1 - fall / .6)})`; c.beginPath(); c.arc(x + cos(a) * d, y - 10 + sin(a) * d * .3, 18 + 30 * fall, 0, TAU); c.fill(); } c.restore(); } }

  // =================================================================== THE SARCOPHAGUS: a sandstone box on a plinth, carved frieze (JST glyphs) + corner pilasters,
  //   a heavy lid with a carved effigy panel that slides off (lid 0 → 1) and tips onto the floor; gold light pours out of the opened box.
  //   (x, yb) = bottom centre of the front face; w = width. o = { lid, glow, chest (draw the gold chest inside), t }
  // a shaded flat face (side faces of thin depth: a gradient + vertical joints, so they read as stone, not as stray lines)
  function face(c, P, col, k, joints = 0) { poly(c, P); c.fillStyle = lin(c, P[0][0], P[0][1], P[2][0], P[2][1], [[0, shade(col, k * .85)], [1, shade(col, k * 1.15)]]); c.fill(); ol(c, 3);
    for (let j = 1; j <= joints; j++) { const u = j / (joints + 1), a = [lerp(P[0][0], P[1][0], u), lerp(P[0][1], P[1][1], u)], b = [lerp(P[3][0], P[2][0], u), lerp(P[3][1], P[2][1], u)]; c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  function sarcophagus(c, x, yb, w, o = {}) { const JST = window.JST, h = w * .36, d = w * .3, sk = w * .12, lid = o.lid || 0, t = o.t || 0;
    c.fillStyle = 'rgba(8,6,12,.45)'; c.beginPath(); c.ellipse(x + sk * .6, yb + 10, w * .66, w * .1, 0, 0, TAU); c.fill();
    // plinth
    const pw = w * 1.08, ph = w * .06; JST.blocks(c, [[x - pw / 2, yb], [x + pw / 2, yb], [x + pw / 2, yb - ph], [x - pw / 2, yb - ph]], 1, 501, { pal: SAR, sh: .7, bw: pw / 4, moss: 0 });
    const y0 = yb - ph, Q = { fbl: [x - w / 2, y0], fbr: [x + w / 2, y0], ftr: [x + w / 2, y0 - h], ftl: [x - w / 2, y0 - h] };
    const back = (p) => [p[0] + sk, p[1] - d];
    // inside (visible once the lid moves): dark well, inner back wall lit by the gold, then the chest
    const top = [Q.ftl, Q.ftr, back(Q.ftr), back(Q.ftl)];
    // the opening: a lit rim (the walls' thickness) around a dark well; the gold chest (w / 1.2) lies on the inner floor — only its barrel lid shows
    //   inside the well, everything else is hidden by the walls (o.chest === true → J1K.goldChest; a function → custom)
    if (lid > 0) { const tw = w * .045, IN = [[Q.ftl[0] + tw, Q.ftl[1] - tw * .5], [Q.ftr[0] - tw, Q.ftr[1] - tw * .5], [back(Q.ftr)[0] - tw, back(Q.ftr)[1] + tw * .5], [back(Q.ftl)[0] + tw, back(Q.ftl)[1] + tw * .5]];
      poly(c, top); c.fillStyle = lin(c, 0, y0 - h - d, 0, y0 - h, [[0, shade('#B8AC92', .95)], [1, shade('#B8AC92', 1.12)]]); c.fill(); ol(c, 3);
      c.fillStyle = '#0E0A10'; poly(c, IN); c.fill(); c.save(); poly(c, IN); c.clip(); c.fillStyle = lin(c, 0, y0 - h - d, 0, y0 - h, [[0, 'rgba(255,200,80,.5)'], [1, 'rgba(120,70,20,.15)']]); c.fillRect(x - w, y0 - h - d - 40, w * 2, d + 60);
      if (o.chest === true) { const cw = w / 1.2; goldChest(c, x + sk * .5, y0 - h - d * .72 + cw * .5 + cw * .22, cw, { t }); } else if (o.chest) o.chest(c);
      c.fillStyle = lin(c, 0, IN[0][1] - d * .35, 0, IN[0][1], [[0, 'rgba(10,8,14,0)'], [1, 'rgba(10,8,14,.55)']]); c.fillRect(x - w, IN[0][1] - d * .35, w * 2, d * .35); c.restore(); poly(c, IN); ol(c, 2.5);
      if (o.glow) glow(c, x + sk / 2, y0 - h - d / 2, w * .7, '#FFD060', .5 * o.glow); }
    // side face (right, in shade) + front face (frieze)
    face(c, [Q.fbr, back(Q.fbr), back(Q.ftr), Q.ftr], '#8E8470', .58, 3);
    JST.blocks(c, [Q.fbl, Q.fbr, Q.ftr, Q.ftl], 2, 513, { pal: SAR, sh: .88, bw: w / 4.2, moss: 0, carve: .9 });
    // a carved band along the top of the front + corner pilasters
    c.fillStyle = shade('#A89C84', .95); c.fillRect(Q.ftl[0], Q.ftl[1], w, h * .16); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(Q.ftl[0], Q.ftl[1], w, h * .16);
    c.strokeStyle = 'rgba(60,46,30,.55)'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 24; k++) { const px = Q.ftl[0] + 10 + k * (w - 20) / 24, py = Q.ftl[1] + h * .08 + (k % 2 ? -h * .04 : h * .04); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    for (const sx of [-1, 1]) { const px = x + sx * (w / 2 - w * .045); c.fillStyle = lin(c, px - w * .045, 0, px + w * .045, 0, [[0, shade('#B8AC92', 1.05)], [1, shade('#B8AC92', .7)]]); c.fillRect(px - w * .045, y0 - h, w * .09, h); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(px - w * .045, y0 - h, w * .09, h); }
    // the lid: a slab overhanging the box, thickness lt; carved effigy panel (a raised sun-skull disc) on top
    const lt = w * .07, lo = w * .03, sl = eoc(seg(lid, 0, .8)) * w * .62, tip = seg(lid, .8, 1), lx = x + sl + tip * w * .5, ly = tip * (h + ph) * 1.05;
    c.save(); c.translate(lx, ly); c.rotate(.05 * eoc(seg(lid, 0, .8)) + sin(tip * PI) * .5 + tip * .08); c.translate(-x, 0);
    const L0 = [x - w / 2 - lo, y0 - h], L1 = [x + w / 2 + lo, y0 - h], LT = [[L0[0], L0[1] - lt], [L1[0], L1[1] - lt], [L1[0] + sk, L1[1] - lt - d - lo], [L0[0] + sk, L0[1] - lt - d - lo]];
    c.fillStyle = 'rgba(8,6,12,.3)'; poly(c, [[L0[0] + 6, L0[1] + 8], [L1[0] + 6, L1[1] + 8], [L1[0] + sk + 6, L1[1] - d], [L0[0] + sk + 6, L0[1] - d]]); if (lid > 0) c.fill();
    face(c, [L1, [L1[0] + sk, L1[1] - d - lo], [L1[0] + sk, L1[1] - lt - d - lo], [L1[0], L1[1] - lt]], '#8E8470', .55);
    JST.blocks(c, [L0, L1, [L1[0], L1[1] - lt], [L0[0], L0[1] - lt]], 1, 523, { pal: SAR, sh: .8, bw: w / 3, moss: 0 });
    JST.blocks(c, LT, 2, 525, { pal: SAR, sh: 1.1, bw: w / 3, moss: 0 });
    const cx = (LT[0][0] + LT[2][0]) / 2, cy = (LT[0][1] + LT[2][1]) / 2; c.save(); c.translate(cx, cy); c.scale(1, .42); c.fillStyle = lin(c, -w * .2, -w * .2, w * .2, w * .2, [[0, '#D8CCB0'], [1, '#8A7E66']]); c.beginPath(); c.arc(0, 0, w * .19, 0, TAU); c.fill(); ol(c, 4);
    c.strokeStyle = 'rgba(60,46,30,.6)'; c.lineWidth = 4; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; c.beginPath(); c.moveTo(cos(a) * w * .13, sin(a) * w * .13); c.lineTo(cos(a) * w * .18, sin(a) * w * .18); c.stroke(); } c.restore();
    skull(c, cx, cy - 4, w * .07, 0, 0); c.restore();
    if (lid >= .99) { const u = seg(t - (o.slamT ?? -9), 0, .8); if (u > 0 && u < 1) for (let k = 0; k < 10; k++) { const a = PI + k / 9 * PI, dd = 60 + 160 * u; c.fillStyle = `rgba(190,180,160,${.55 * (1 - u)})`; c.beginPath(); c.arc(lx + w * .1 + cos(a) * dd, yb + 10 + sin(a) * dd * .3, 24 + 30 * u, 0, TAU); c.fill(); } } }

  // =================================================================== THE GOLD CHEST: huge, gold plates with embossed bands, rivets, a lock plate with a ruby + keyhole,
  //   sapphires on the bands, a barrel lid; open: the red velvet lid inside, a heap of coins and gems with glints. (x, yb) bottom centre, w width.
  function goldChest(c, x, yb, w, o = {}) { const t = o.t || 0, h = w * .5, d = w * .26, sk = w * .1, lh = w * .2, open = o.open || 0;
    const G = (x0, y0, x1, y1, k = 1) => lin(c, x0, y0, x1, y1, [[0, shade('#FFF0A0', k)], [.35, shade('#F6C83A', k)], [.7, shade('#D2961A', k)], [1, shade('#8A5806', k)]]);
    c.fillStyle = 'rgba(8,6,12,.45)'; c.beginPath(); c.ellipse(x + sk * .5, yb + 6, w * .64, w * .09, 0, 0, TAU); c.fill();
    const ftl = [x - w / 2, yb - h], ftr = [x + w / 2, yb - h], bk = p => [p[0] + sk, p[1] - d];
    // open lid standing behind (inner velvet + gold rim)
    if (open > 0) { const a = eoc(open); c.save(); c.translate(x + sk / 2, yb - h - d * .9); c.scale(1, 1 - a * .2 + .2 * a);
      c.fillStyle = G(-w / 2, -lh * 2, w / 2, 0, .85); c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -lh * 1.6 * a); c.quadraticCurveTo(0, -lh * 2.4 * a, w / 2, -lh * 1.6 * a); c.lineTo(w / 2, 0); c.closePath(); c.fill(); ol(c, 4);
      c.fillStyle = lin(c, 0, -lh * 2 * a, 0, 0, [[0, '#A0202A'], [1, '#5A0A14']]); c.beginPath(); c.moveTo(-w / 2 + 14, -6); c.lineTo(-w / 2 + 14, -lh * 1.5 * a); c.quadraticCurveTo(0, -lh * 2.2 * a, w / 2 - 14, -lh * 1.5 * a); c.lineTo(w / 2 - 14, -6); c.closePath(); c.fill(); ol(c, 2.5); c.restore(); }
    // side + front body
    poly(c, [[x + w / 2, yb], bk([x + w / 2, yb]), bk(ftr), ftr]); c.fillStyle = G(x + w / 2, yb - h - d, x + w / 2 + sk, yb, .62); c.fill(); ol(c, 4);
    c.fillStyle = G(x - w / 2, yb - h, x + w * .1, yb + h * .2); c.fillRect(x - w / 2, yb - h, w, h); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x - w / 2, yb - h, w, h);
    // embossed scrolls on the panels
    c.strokeStyle = 'rgba(140,90,10,.75)'; c.lineWidth = 3; for (const px of [-.32, .32]) for (const py of [.35, .7]) { const cx = x + px * w * .55, cy = yb - h + py * h; c.beginPath(); c.arc(cx - 12, cy, 10, PI * .2, PI * 1.8); c.stroke(); c.beginPath(); c.arc(cx + 12, cy, 10, PI * 1.2, PI * .8); c.stroke(); }
    // bands (darker gold) with rivets
    for (const bx of [-.5, -.27, .27, .5]) { const bw = w * .07, cx = x + bx * (w - bw); c.fillStyle = G(cx - bw / 2, 0, cx + bw / 2, 0, .82); c.fillRect(cx - bw / 2, yb - h, bw, h); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(cx - bw / 2, yb - h, bw, h);
      for (let k = 0; k < 4; k++) { const ry = yb - h + (k + .5) * h / 4; c.fillStyle = '#FFF4B0'; c.beginPath(); c.arc(cx, ry, w * .012 + 1.5, 0, TAU); c.fill(); c.lineWidth = 1.5; c.stroke(); } }
    c.fillStyle = G(0, yb - w * .05, 0, yb, .75); c.fillRect(x - w / 2, yb - w * .05, w, w * .05); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - w / 2, yb - w * .05, w, w * .05);
    // the lock plate (a shield) + keyhole + ruby
    const ly = yb - h * .58, lw = w * .15; c.fillStyle = G(x - lw, ly - lw, x + lw, ly + lw, .9); c.beginPath(); c.moveTo(x - lw, ly - lw * .9); c.lineTo(x + lw, ly - lw * .9); c.lineTo(x + lw, ly + lw * .3); c.quadraticCurveTo(x, ly + lw * 1.3, x - lw, ly + lw * .3); c.closePath(); c.fill(); ol(c, 3.5);
    c.fillStyle = '#1A0E08'; c.beginPath(); c.arc(x, ly + lw * .1, lw * .18, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - lw * .1, ly + lw * .15); c.lineTo(x + lw * .1, ly + lw * .15); c.lineTo(x + lw * .06, ly + lw * .62); c.lineTo(x - lw * .06, ly + lw * .62); c.closePath(); c.fill();
    const gem = (gx, gy, r, col) => { c.fillStyle = lin(c, gx - r, gy - r, gx + r, gy + r, [[0, shade(col, 1.6)], [.5, col], [1, shade(col, .45)]]); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.lineTo(gx + cos(a) * r, gy + sin(a) * r * .85); } c.closePath(); c.fill(); ol(c, 2);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(gx - r * .3, gy - r * .3, r * .3, r * .15, -.6, 0, TAU); c.fill(); };
    gem(x, ly - lw * .5, lw * .26, '#D0182A'); for (const bx of [-.27, .27]) gem(x + bx * (w - w * .07), yb - h * .5, w * .028, '#1E5AD8');
    // closed: the barrel lid (front band, the curved top with a long highlight, bands over it)
    if (open <= 0) { // the barrel lid: a half-round front cap (x-section) + its copy at the back, joined by the curved top; bands follow the curve
      const yl = yb - h, R = w / 2, ry = lh * 1.1, cap = (ox, oy) => { c.beginPath(); c.moveTo(x - R + ox, yl + oy); c.ellipse(x + ox, yl + oy, R, ry, 0, PI, TAU); c.closePath(); };
      for (let k = 10; k >= 1; k--) { const q = k / 10; cap(sk * q, -d * q); c.fillStyle = shade('#E0A82A', .62 + .38 * (1 - q)); c.fill(); }
      c.beginPath(); c.ellipse(x + sk, yl - d, R, ry, 0, PI, TAU); ol(c, 4); c.beginPath(); c.moveTo(x + R, yl); c.lineTo(x + R + sk, yl - d); ol(c, 4);
      cap(0, 0); c.fillStyle = lin(c, 0, yl - ry, 0, yl, [[0, '#FFF2A8'], [.35, '#F8D050'], [.8, '#D89A1E'], [1, '#A87208']]); c.fill(); ol(c, 4);
      c.save(); cap(0, 0); c.clip();
      for (const bx of [-.5, -.27, .27, .5]) { const px = x + bx * (w - w * .07), bw = w * .07; c.fillStyle = G(px - bw / 2, 0, px + bw / 2, 0, .82); c.fillRect(px - bw / 2, yl - ry - 4, bw, ry + 8); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(px - bw / 2, yl - ry - 4, bw, ry + 8); }
      c.strokeStyle = 'rgba(255,255,230,.85)'; c.lineWidth = w * .022; c.beginPath(); c.ellipse(x, yl, R * .84, ry * .78, 0, PI * 1.12, PI * 1.62); c.stroke(); c.restore();
      cap(0, 0); ol(c, 4); c.fillStyle = G(x - R, yl - 8, x + R, yl + 8, .78); c.fillRect(x - R, yl - 8, w, 12); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - R, yl - 8, w, 12); }    else { // the heap of coins + gems over the rim
      const rimY = yb - h; c.save(); poly(c, [[x - w / 2, rimY + 4], [x + w / 2, rimY + 4], [x + w / 2 + sk, rimY - d], [x - w / 2 + sk, rimY - d], [x - w / 2 + sk, rimY - d - w * .3], [x + w / 2 + sk, rimY - d - w * .3]]); c.clip();
      for (let k = 0; k < 46; k++) { const px = x - w * .45 + hs(k, 1) * (w * .9) + sk * hs(k, 2), hgt = sin(hs(k, 1) * PI) * w * .14 * eoc(open), py = rimY - hs(k, 2) * d - hgt + 6; const r = w * (.035 + .02 * hs(k, 3));
        c.fillStyle = lin(c, px - r, py - r, px + r, py + r, [[0, '#FFF4A0'], [.6, '#F2B820'], [1, '#9A6A06']]); c.beginPath(); c.ellipse(px, py, r, r * .55, 0, 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#6A4404'; c.stroke(); }
      gem(x - w * .12, rimY - d * .5 - w * .1 * open, w * .04, '#1EB050'); gem(x + w * .18, rimY - d * .4 - w * .08 * open, w * .035, '#D0182A'); c.restore();
      glow(c, x + sk / 2, rimY - d / 2 - w * .06, w * .7, '#FFD860', .5 * open); }
    // glints
    for (let k = 0; k < 4; k++) { const u = (t * .7 + k * .25) % 1, a = sin(u * PI); if (a <= .05) continue; const gx = x + (hs(k, 7) - .5) * w * .9, gy = yb - h * (.2 + .9 * hs(k, 8)) - (open ? w * .12 : 0);
      c.save(); c.translate(gx, gy); c.globalAlpha = a; c.fillStyle = '#FFFFFF'; c.beginPath(); for (let q = 0; q < 8; q++) { const rr = q % 2 ? w * .008 : w * .045 * a, aa = q / 8 * TAU; c.lineTo(cos(aa) * rr, sin(aa) * rr); } c.closePath(); c.fill(); c.restore(); } }

  // =================================================================== THE CAVE MOUTH (outside, on the island): a rocky hill of shaded boulders around an arch, a deep tunnel
  //   (gradient into black, a lit floor tongue), stalactites hanging from the lip, stalagmites inside, glowing crystal clusters, moss + vines on top.
  //   (x, y) = the ground at the middle of the entrance. Width ≈ 1000 px, the opening ≈ 300 px (a ball fits, the gold chest does not — w 360).
  function rock(c, cx, cy, rw, rh, seed, k = 1) { const N = 9, P = []; for (let i = 0; i < N; i++) { const a = i / N * TAU - PI / 2 + hs(seed, i) * .3, r = .78 + .3 * hs(seed + 1, i); P.push([cx + cos(a) * rw * r, cy + sin(a) * rh * r * (sin(a) > 0 ? .7 : 1)]); }
    const col = ROCK[seed % ROCK.length]; poly(c, P); c.fillStyle = shade(col, .95 * k); c.fill(); c.save(); poly(c, P); c.clip();
    c.fillStyle = shade(col, 1.28 * k); c.beginPath(); c.ellipse(cx - rw * .3, cy - rh * .42, rw * .78, rh * .5, -.3, 0, TAU); c.fill();
    c.fillStyle = shade(col, .62 * k); c.beginPath(); c.ellipse(cx + rw * .55, cy + rh * .45, rw * .7, rh * .62, -.3, 0, TAU); c.fill();
    c.strokeStyle = shade(col, .5 * k); c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx - rw * .1, cy - rh * .5); c.lineTo(cx + rw * .05, cy - rh * .05); c.lineTo(cx - rw * .08, cy + rh * .3); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(P[N - 2][0] * .9 + cx * .1, P[N - 2][1] * .9 + cy * .1); c.lineTo(P[0][0] * .9 + cx * .1, P[0][1] * .92 + cy * .08); c.stroke(); c.restore(); poly(c, P); ol(c, 4); }
  function spike(c, x, y, w, L, down, col, k = 1) { const s = down ? 1 : -1; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * .2, y + s * L * .6, x, y + s * L); c.quadraticCurveTo(x + w * .25, y + s * L * .55, x + w / 2, y); c.closePath();
    c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [[0, shade(col, 1.25 * k)], [.5, shade(col, .95 * k)], [1, shade(col, .55 * k)]]); c.fill(); ol(c, 2.5);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * .25, y + s * 4); c.lineTo(x - w * .05, y + s * L * .7); c.stroke(); }
  function crystals(c, x, y, k, t, col = '#B070F0', hi = '#E8C8FF') { glow(c, x, y - 40 * k, 90 * k, col, .45 + .15 * sin(t * 2.5 + x)); for (const [dx, h, a] of [[-22, 70, -.35], [0, 110, -.05], [22, 60, .3], [-8, 46, .6], [12, 40, -.7]]) { c.save(); c.translate(x + dx * k, y); c.rotate(a);
      c.beginPath(); c.moveTo(-10 * k, 0); c.lineTo(-10 * k, -h * k * .75); c.lineTo(0, -h * k); c.lineTo(10 * k, -h * k * .75); c.lineTo(10 * k, 0); c.closePath(); c.fillStyle = lin(c, -10 * k, 0, 10 * k, 0, [[0, hi], [.5, col], [1, shade(col, .5)]]); c.fill(); ol(c, 2.5);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4 * k, -4 * k); c.lineTo(-4 * k, -h * k * .7); c.stroke(); c.restore(); } }
  function caveMouth(c, x, y, t = 0, o = {}) { const JST = window.JST; c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(10,8,20,.35)'; c.beginPath(); c.ellipse(40, 30, 560, 120, 0, 0, TAU); c.fill();
    // back mass of the hill
    for (const [cx, cy, rw, rh, sd] of [[40, -440, 230, 120, 7], [-260, -360, 240, 170, 1], [280, -350, 250, 170, 2], [-70, -330, 230, 150, 3], [470, -190, 190, 190, 4], [-450, -200, 180, 170, 5]]) rock(c, cx, cy, rw, rh, sd, .92);
    // the tunnel: dark arch, inner walls receding, a lit floor tongue into the black
    const arch = (s, oy = 0) => { c.beginPath(); c.moveTo(-160 * s, oy); c.bezierCurveTo(-175 * s, -150 * s + oy, -120 * s, -290 * s + oy, 0, -300 * s + oy); c.bezierCurveTo(120 * s, -290 * s + oy, 175 * s, -150 * s + oy, 160 * s, oy); c.closePath(); };
    arch(1); c.fillStyle = '#2C2438'; c.fill(); arch(.72, -40); c.fillStyle = '#17121F'; c.fill(); arch(.45, -70); c.fillStyle = '#07050B'; c.fill();
    c.fillStyle = lin(c, 0, 0, 0, -80, [[0, 'rgba(120,104,130,.85)'], [1, 'rgba(20,16,26,0)']]); c.beginPath(); c.moveTo(-150, 0); c.lineTo(150, 0); c.lineTo(60, -80); c.lineTo(-60, -80); c.closePath(); c.fill();
    if (o.inner !== false) { crystals(c, -70, -76, .35, t, '#60E0FF', '#D8FFFF'); crystals(c, 80, -86, .3, t, '#B070F0'); }
    for (const [dx, L, w] of [[-60, 40, 16], [-20, 56, 18], [30, 46, 16], [70, 34, 14]]) spike(c, dx, -250 + abs(dx) * .5, w, L, true, '#5A4E68', .8);
    for (const [dx, L, w] of [[-110, 40, 22], [118, 50, 24], [-40, 26, 14], [60, 30, 16]]) spike(c, dx, -42 + abs(dx) * .15, w, L, false, '#6A5E78', .75);
    arch(1); ol(c, 6);
    // the rim boulders around the arch + stalactites hanging from the lip (in front)
    for (const [cx, cy, rw, rh, sd] of [[-215, -90, 90, 110, 11], [-210, -235, 85, 95, 12], [-120, -330, 95, 70, 13], [10, -350, 105, 66, 14], [140, -320, 95, 72, 15], [220, -220, 85, 100, 16], [225, -80, 92, 110, 17]]) rock(c, cx, cy, rw, rh, sd);
    for (const [dx, L, w] of [[-120, 70, 26], [-78, 110, 30], [-36, 64, 22], [6, 120, 32], [50, 80, 24], [92, 104, 28], [128, 60, 22]]) spike(c, dx, -300 + Math.pow(abs(dx) / 160, 2) * 150 + 6, w, L, true, '#8A7E9C');
    // front side boulders, crystals, moss + vines over the top, pebbles
    for (const [cx, cy, rw, rh, sd] of [[-400, -40, 140, 90, 21], [420, -30, 150, 96, 22], [-300, 10, 70, 44, 23], [330, 18, 60, 40, 24]]) rock(c, cx, cy, rw, rh, sd);
    crystals(c, -340, -86, 1, t); crystals(c, 360, -100, .85, t, '#60E0FF', '#D8FFFF'); crystals(c, -230, -320, .6, t); crystals(c, 300, -300, .7, t);
    if (JST) { JST.mossEdge(c, [-330, -470], [-60, -470], 7, 51, t, 3, 70); JST.mossEdge(c, [-120, -390], [160, -385], 6, 53, t, 4, 90); JST.mossEdge(c, [150, -500], [420, -470], 6, 55, t, 2, 60); }
    for (let k = 0; k < 16; k++) { const px = (hs(k, 61) - .5) * 900, py = 30 + hs(k, 62) * 70, r = 6 + 10 * hs(k, 63); c.fillStyle = shade(ROCK[k % 4], 1.1); c.beginPath(); c.ellipse(px, py, r, r * .6, 0, 0, TAU); c.fill(); ol(c, 2); }
    c.restore(); }

  // =================================================================== THE PUNJI PIT (VN's trap): a round pit ≤ a ball, a dirt rim with a lit lip, the far inner wall, sharpened
  //   bamboo stakes (nodes, the diagonal cut lighter, tips over the rim), the edge covered by grass + broken palm leaves; reveal 0 = the leaf mat over it,
  //   1 = the mat has fallen in. (x, y) = centre on the ground, r = radius (ball 55 → r ≤ 52).
  function punji(c, x, y, r, o = {}) { const t = o.t || 0, rev = o.reveal ?? 1, seed = o.seed || 1, ry = r * .5;
    c.save(); c.translate(x, y);
    // dug-out soil ring (a mound around the hole)
    c.fillStyle = 'rgba(20,14,6,.35)'; c.beginPath(); c.ellipse(4, 6, r * 1.28, ry * 1.3, 0, 0, TAU); c.fill();
    c.fillStyle = lin(c, 0, -ry * 1.3, 0, ry * 1.3, [[0, '#A07A4A'], [.6, '#7A5630'], [1, '#5A3C1E']]); c.beginPath(); c.ellipse(0, 0, r * 1.22, ry * 1.25, 0, 0, TAU); c.fill(); ol(c, 3);
    // the hole: far inner wall (lit), bottom in shadow
    c.save(); c.beginPath(); c.ellipse(0, 0, r, ry, 0, 0, TAU); c.clip(); c.fillStyle = '#1A1008'; c.fillRect(-r, -ry, 2 * r, 2 * ry);
    c.fillStyle = lin(c, 0, -ry, 0, ry * .5, [[0, '#6A4A28'], [.6, '#3A2814'], [1, 'rgba(26,16,8,0)']]); c.beginPath(); c.ellipse(0, -ry * .1, r * .98, ry * .95, 0, PI, TAU); c.lineTo(r, ry * .4); c.lineTo(-r, ry * .4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,20,8,.6)'; c.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const a = PI + .2 + k * .6; c.beginPath(); c.moveTo(cos(a) * r * .9, sin(a) * ry * .9); c.lineTo(cos(a) * r * .7, sin(a) * ry * .2); c.stroke(); }
    // bamboo stakes from the bottom, leaning out, back row first
    // fix 19.12 (owner: «reeds at game scale»): 4 thick stakes, each a tapered spike — dark bamboo shaft with a node ring, the sharpened top ~45 % light cream,
    //   a thick ink outline; tips rise just over the rim. Width ≈ a quarter of the pit, so at r 50 a stake is ~12 px wide.
    const N = 4, ST = []; for (let i = 0; i < N; i++) { const bx = (i / (N - 1) - .5) * r * 1.05 + (hs(seed, i) - .5) * r * .12, by = ry * (.25 + .3 * hs(seed + 1, i)) - (i % 2 ? ry * .28 : 0), L = ry * (1.55 + .3 * hs(seed + 2, i)), a = -PI / 2 + (bx / r) * .5 + (hs(seed + 3, i) - .5) * .15; ST.push({ bx, by, L, a }); }
    ST.sort((p, q) => p.by - q.by); c.restore();
    for (const S of ST) { const k = eoc(rev * 1.2), L = S.L * k, w = r * .25, ux = cos(S.a), uy = sin(S.a), nx = -uy, ny = ux, tx = S.bx + ux * L, ty = S.by + uy * L, mx = S.bx + ux * L * .55, my = S.by + uy * L * .55;
      if (L < 2) continue; c.save(); c.beginPath(); c.ellipse(0, 0, r, ry, 0, 0, TAU); c.rect(-r * 2, -ry * 6, r * 4, ry * 6 - ry * .2); c.clip();
      const shape = () => { c.beginPath(); c.moveTo(S.bx + nx * w / 2, S.by + ny * w / 2); c.lineTo(mx + nx * w * .46, my + ny * w * .46); c.lineTo(tx, ty); c.lineTo(mx - nx * w * .46, my - ny * w * .46); c.lineTo(S.bx - nx * w / 2, S.by - ny * w / 2); c.closePath(); };
      shape(); c.lineWidth = Math.max(3, r * .09); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
      shape(); c.fillStyle = lin(c, S.bx + nx * w, S.by + ny * w, S.bx - nx * w, S.by - ny * w, [[0, '#4E5A1A'], [.55, '#8E9838'], [1, '#B8BC60']]); c.fill();
      // the sharpened top: a light cream cut face from the shoulder to the point
      c.beginPath(); c.moveTo(mx + nx * w * .46, my + ny * w * .46); c.lineTo(tx, ty); c.lineTo(mx - nx * w * .46, my - ny * w * .46); c.closePath(); c.fillStyle = lin(c, mx, my, tx, ty, [[0, '#E8DCA8'], [1, '#FFFBEA']]); c.fill();
      c.lineWidth = Math.max(2, r * .05); c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(40,40,10,.85)'; c.lineWidth = Math.max(2, r * .05); const qx = S.bx + ux * L * .28, qy = S.by + uy * L * .28; c.beginPath(); c.moveTo(qx + nx * w * .5, qy + ny * w * .5); c.lineTo(qx - nx * w * .5, qy - ny * w * .5); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(lerp(mx, tx, .4) - nx * w * .1, lerp(my, ty, .4) - ny * w * .1, w * .09, w * .2, S.a + PI / 2, 0, TAU); c.fill();
      c.restore(); }    // the near lip of the rim over the stakes' bases
    c.fillStyle = lin(c, 0, 0, 0, ry * 1.25, [[0, '#B08A58'], [1, '#6A4A26']]); c.beginPath(); c.ellipse(0, 0, r * 1.22, ry * 1.25, 0, 0, PI); c.ellipse(0, 0, r, ry, 0, PI, 0, true); c.closePath(); c.fill(); ol(c, 2.5);
    c.strokeStyle = 'rgba(255,240,200,.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, r * 1.02, ry * 1.04, 0, .15, PI - .15); c.stroke();
    // the cover: a mat of palm leaves over the hole (rev 0) that sags and drops in (rev 1); leftover leaves + grass around the edge stay
    const leaf = (lx, ly, L, a, col) => { c.save(); c.translate(lx, ly); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .22, L, 0); c.quadraticCurveTo(L * .5, L * .22, 0, 0); c.fillStyle = col; c.fill(); ol(c, 1.6);
      c.strokeStyle = 'rgba(30,60,20,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, 0); c.lineTo(L * .95, 0); c.stroke(); for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(L * k / 5, 0); c.lineTo(L * k / 5 + L * .08, -L * .12); c.moveTo(L * k / 5, 0); c.lineTo(L * k / 5 + L * .08, L * .12); c.stroke(); } c.restore(); };
    if (rev < 1) { c.save(); const sag = eoc(rev) * ry * 1.6; c.globalAlpha = 1 - seg(rev, .7, 1); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + hs(seed, k + 20), lx = cos(a) * r * .9, ly = sin(a) * ry * .9 + sag * (1 - abs(sin(a)) * .2); leaf(lx, ly, r * 1.05, a + PI + (hs(seed, k) - .5) * .5, k % 2 ? '#4E9A34' : '#6AB040'); } c.restore(); }
    for (let k = 0; k < 7; k++) { const a = PI * .05 + k / 6 * PI * .9 + (hs(seed + 5, k) - .5) * .3, lx = cos(a) * r * 1.12, ly = sin(a) * ry * 1.12; leaf(lx, ly, r * (.55 + .3 * hs(seed + 6, k)), a + PI * (.5 + (hs(seed + 7, k) - .5) * .6), k % 3 ? '#5AA43A' : '#84B848'); }
    for (let k = 0; k < 6; k++) { const a = PI + k / 5 * PI, gx = cos(a) * r * 1.18, gy = sin(a) * ry * 1.18; c.strokeStyle = INK; c.lineWidth = 3.5; c.lineCap = 'round'; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + q * 5, gy - 10, gx + q * 9 + 2 * sin(t * 2 + k), gy - 18 - 4 * abs(q - .3)); c.stroke(); }
      c.strokeStyle = '#6AB03A'; c.lineWidth = 2; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + q * 5, gy - 10, gx + q * 9 + 2 * sin(t * 2 + k), gy - 18 - 4 * abs(q - .3)); c.stroke(); } }
    c.restore(); }

  // =================================================================== THE CRYPT SCENE (fix1 19.12): the cut-in inside the cave, Tc = 0…CRYPT_D s of its own time.
  //   o = { T (video time, for the ball's idle motion), talk(id) → true while that hero speaks, faces (BT_FACES or null), k (screen scale) }
  //   0 PE comes in by the side door · 1.0 the skeleton wakes in its niche, 1.9 hops down, walks at PE · 4.2–6.6 the fight (3 hits), 6.6 it falls to bones ·
  //   7.4 PE at the sarcophagus, 8.0–9.4 pushes the lid off · 9.4 the gold chest out · 10.2–11.8 PE drags it to the side door · 11.8 stuck (the chest across
  //   the passage, wider than the door), the gas pours in 11.0–13.6 · 13.4 fade.
  const CRYPT_D = 14;
  // owner's answer to step 2 (19.12): PE fights the skeleton himself (2 pokes with his pole + a flash; the skeleton answers once, PE is thrown back; the 2nd poke
  //   breaks it), the chest is ALWAYS in PE's hands (he flies up to the sarcophagus, lifts it over his head, carries it wobbling, greedy and happy), it jams across
  //   the side door and bangs on the jambs (3 tugs: a hit + a camera shake), the gas fills the crypt (greed → panic), PE is out IN THE CRYPT (his ghost rises there).
  const HITS = { poke1: 4.45, sk: 5.3, poke2: 6.6 }, TUGS = [11.25, 11.8, 12.35], KO = 12.9;
  const bump = (t, a, d) => (t >= a && t < a + d) ? sin(PI * (t - a) / d) : 0;
  const PEP = Tc => {   // PE: { x, y (contact), dir, air, sq, rot, poke (0–1 the thrust), carry }
    let x, y, dir = 1, air = 0, sq = 0, rot = 0, poke = 0, carry = 0;
    if (Tc < 2.2) { const u = eio(cl(Tc / 2.2)); x = lerp(150, 520, u); y = lerp(860, 930, u); air = 10 * abs(sin(Tc * 9)); }
    else if (Tc < 4.0) { const u = eio(seg(Tc, 2.2, 4.0)); x = lerp(520, 470, u) + 12 * sin(Tc * 8); y = 935; air = 8 * abs(sin(Tc * 7)); }
    else if (Tc < 5.3) { const w1 = seg(Tc, 4.0, 4.25), th = seg(Tc, 4.25, 4.5), bk = seg(Tc, 4.6, 5.1); x = 470 - 40 * sin(PI * .5 * w1) * (1 - th) + 105 * eoc(th) - 35 * eio(bk); y = 935; poke = bump(Tc, 4.25, .45); rot = .25 * poke - .12 * sin(PI * .5 * w1) * (1 - th); air = 6 * abs(sin(Tc * 10)); }
    else if (Tc < 6.2) { const u = seg(Tc, 5.3, 5.9); x = lerp(540, 340, eoc(u)); y = 935; air = 110 * sin(PI * u); rot = -2.4 * eoc(u) * (1 - seg(Tc, 5.9, 6.2)); sq = .18 * bump(Tc, 5.9, .25); }   // thrown back by the skeleton's blow
    else if (Tc < 7.0) { const w1 = seg(Tc, 6.2, 6.4), th = seg(Tc, 6.4, 6.65); x = 340 - 30 * sin(PI * .5 * w1) * (1 - th) + 215 * eoc(th); y = 935; poke = bump(Tc, 6.4, .5); rot = .3 * poke; air = 20 * sin(PI * th); }
    else if (Tc < 7.5) { const u = eio(seg(Tc, 7.0, 7.5)); x = lerp(555, 650, u); y = lerp(935, 860, u); air = 40 * sin(PI * u); }
    else if (Tc < 8.6) { const u = seg(Tc, 7.5, 8.6); x = 650 + 30 * eoc(u) + 8 * sin(Tc * 14); y = 860; sq = .1 * abs(sin(Tc * 7)); rot = .12; }   // pushes the lid off
    else if (Tc < 9.1) { const u = eio(seg(Tc, 8.6, 9.1)); x = lerp(680, 960, u); y = lerp(860, 870, u); air = 230 * sin(PI * u * .5 + PI * .5 * u) * (1 - u) + 140 * u; }   // flies up to the sarcophagus
    else if (Tc < 9.6) { x = 960; y = 870; air = 140 * (1 - eio(seg(Tc, 9.1, 9.6))); sq = .15 * bump(Tc, 9.1, .3); carry = eoc(seg(Tc, 9.15, 9.6)); }   // grabs and lifts the chest over his head
    else if (Tc < 11.0) { const u = eio(seg(Tc, 9.6, 11.0)); x = lerp(960, 236, u); y = lerp(870, 770, u); dir = -1; air = 16 * abs(sin(Tc * 8)); rot = .16 * sin(Tc * 6.5); carry = 1; }   // carries it, wobbling
    else { x = 236; y = 770; dir = -1; carry = 1; for (const tg of TUGS) { const k = bump(Tc, tg - .2, .4); x += 34 * k; y += 8 * k; rot += .24 * k; }   /* owner 19.12: PE pulls the chest TOWARDS himself and leans back */ x += 4 * sin(Tc * 21); if (Tc >= KO) { sq = .12; rot = -.25 * eoc(seg(Tc, KO, KO + .4)); } }
    return { x, y, dir, air, sq, rot, poke, carry, mv: 1 }; };
  const CHP = Tc => {   // the chest: null = inside the sarcophagus; else { x, yb, rot } — from 9.15 always over PE's head
    if (Tc < 9.15) return null; const p = PEP(Tc), top = p.y + 4 - (p.air || 0) - 144 * (1 - (p.sq || 0));
    if (Tc < 9.6) { const u = eoc(seg(Tc, 9.15, 9.6)); return { x: lerp(960, p.x + 20, u), yb: lerp(760, top + 8, u), rot: 0 }; }
    let rot = .1 * sin(Tc * 6.5 + .6); if (Tc >= 11.0) for (const tg of TUGS) rot += .12 * bump(Tc, tg - .05, .35) * (Tc < tg + .1 ? 1 : -1);
    return { x: p.x + (Tc >= 11.0 ? 70 : 20), yb: top + 8, rot }; };
  const SKP = Tc => {   // the skeleton
    const N = CRYPT.niches.find(q => q.k === 'skel'), eyes = cl((Tc - 1.0) / .5);
    if (Tc < 1.9) return { x: N.x, y: CRYPT.back - 40, u: 40, walk: 0, dir: -1, eyes, niche: 1, shake: Tc > 1.2 ? 4 * sin(Tc * 40) : 0 };
    if (Tc < 2.5) { const u = seg(Tc, 1.9, 2.5); return { x: lerp(N.x, N.x + 40, u), y: lerp(CRYPT.back - 40, 700, u) - 120 * sin(PI * u), u: lerp(40, 60, u), walk: 0, dir: -1, eyes }; }
    if (Tc < 4.0) { const u = eio(seg(Tc, 2.5, 4.0)); const P0 = [N.x + 40, 700], P1 = [1380, 930], P2 = [700, 940], q = u < .45 ? [lerp(P0[0], P1[0], u / .45), lerp(P0[1], P1[1], u / .45)] : [lerp(P1[0], P2[0], (u - .45) / .55), lerp(P1[1], P2[1], (u - .45) / .55)];
      return { x: q[0], y: q[1], u: lerp(60, 64, u), walk: Tc * 5, dir: u < .45 ? 1 : -1, eyes }; }
    const fall = eoc(seg(Tc, HITS.poke2, HITS.poke2 + .55)), hit = Math.max(...[HITS.poke1, HITS.poke2].map(h => Tc >= h && Tc < h + .3 ? 1 - (Tc - h) / .3 : 0));
    const x = 700 + 45 * bump(Tc, HITS.poke1, .5) + 70 * eoc(seg(Tc, HITS.poke2, HITS.poke2 + .3)) - 40 * bump(Tc, 5.0, .5);
    const atk = Math.max(eio(seg(Tc, 4.9, 5.25)) * (1 - seg(Tc, 5.3, 5.6)), 0);
    return { x: x + (fall ? 0 : 6 * sin(Tc * 8)), y: 940, u: 64, walk: fall ? 0 : Tc * 3, dir: -1, atk: fall ? 0 : atk, hit, fall, eyes: 1 - fall }; };
  // the chest jammed in the side door: an affine map into the wall plane (u along the wall, v up); tugs knock it ±u
  const jamM = Tc => { let dr = 0, dx = 0; TUGS.forEach((tg, i) => { const k = bump(Tc, tg - .12, .38); dr += (i % 2 ? .05 : -.05) * k; dx += 20 * k; });   // the chest jerks FROM PE's pull (a beat after him)   // crooked across the opening: left end behind the left jamb, right end behind the right one
    const r = -.45 + dr, sx = .74, sy = .55, cx = 178 + dx, cy = 575; return [cos(r) * sx, sin(r) * sx, -sin(r) * sy, cos(r) * sy, cx - sin(r) * sy * 150, cy + cos(r) * sy * 150]; };   // a flattened chest, centre in the opening
  // PE's two hands gripping the chest's bottom edge (where his top meets it), until the end — he never lets go
  function grip(c, pe, M) { for (const sd of [-1, 1]) { const lx = (pe.x + sd * 56 - M[4]) / M[0], hx = M[0] * lx + M[4], hy = M[1] * lx + M[5] + 8;
      c.fillStyle = '#D91023'; c.beginPath(); c.ellipse(hx, hy, 19, 15, M[1] / M[0], 0, TAU); c.fill(); ol(c, 4);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(hx - 5, hy - 5, 6, 4, 0, 0, TAU); c.fill(); } }  function jambs(c) { for (const [ua, ub] of [[.18, DOOR.u0], [DOOR.u1, .90]]) { const P = [qp(QL, ua, 0), qp(QL, ub, 0), qp(QL, ub, .46), qp(QL, ua, .46)]; poly(c, P);
      c.fillStyle = lin(c, P[0][0], 0, P[1][0], 0, [[0, '#8E92A2'], [1, '#62667A']]); c.fill(); ol(c, 4);
      c.strokeStyle = 'rgba(30,28,40,.55)'; c.lineWidth = 3; for (const v of [.12, .24, .36]) { const a = qp(QL, ua, v), b = qp(QL, ub, v); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }  const GASK = Tc => sm(seg(Tc, 10.4, 12.6));
  const SHAKE = Tc => { let k = 0; for (const h of [HITS.poke1, HITS.sk, HITS.poke2, ...TUGS.map(t => t + .1)]) k += Tc >= h && Tc < h + .3 ? 1 - (Tc - h) / .3 : 0; return k; };
  function flash(c, x, y, u, r = 46) { if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha = 1 - u; c.translate(x, y); c.rotate(u * .6); c.fillStyle = '#FFF6C8'; c.strokeStyle = '#FFB020'; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = (i % 2 ? .38 : 1) * r * (.7 + .5 * u); i ? c.lineTo(cos(a) * rr, sin(a) * rr) : c.moveTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
  function ghostC(c, x, y, u, R) { const k = seg(u, 0, 1.2), gy = y - R - 30 - 230 * eoc(k); c.save(); c.globalAlpha = .88 * (1 - seg(u, 1.1, 1.5));
    c.fillStyle = 'rgba(230,240,255,.85)'; c.strokeStyle = 'rgba(60,70,110,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(x, gy, R * .8, PI, 0); for (let i = 0; i <= 6; i++) c.lineTo(x + R * .8 - i * R * .267, gy + R * .8 + (i % 2 ? 0 : 16) + 5 * sin(u * 9 + i)); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(x + sd * R * .27, gy - 4, 7, 11, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x, gy + R * .32, 10, 14, 0, 0, TAU); c.fill(); c.restore(); }
  function cryptScene(c, Tc, o = {}) { const T = o.T ?? Tc, t = Tc, gas = GASK(Tc), sk = SKP(Tc), pe = PEP(Tc), ch = CHP(Tc), lid = eio(seg(Tc, 7.5, 8.6)), sh = SHAKE(Tc);
    c.save(); if (sh > 0) c.translate(14 * sh * sin(Tc * 70), 9 * sh * cos(Tc * 61));
    crypt(c, t, { skelOut: Tc >= 1.9, gas });
    if (sk.niche) { c.save(); c.translate(sk.shake || 0, 0); skeleton(c, sk.x, sk.y, sk.u, { t, walk: 0, dir: -1, eyes: sk.eyes }); c.restore(); }
    const A = [];
    A.push({ y: CRYPT.sarc.y, draw: () => sarcophagus(c, CRYPT.sarc.x, CRYPT.sarc.y, CRYPT.sarc.w, { t, lid, glow: lid > .3 ? 1 : 0, chest: !ch }) });
    if (!sk.niche) A.push({ y: sk.y, draw: () => { skeleton(c, sk.x, sk.y, sk.u, { t, walk: sk.walk, dir: sk.dir, atk: sk.atk, hit: sk.hit, fall: sk.fall, eyes: sk.eyes });
      if (sk.hit > 0) { c.save(); c.globalAlpha = sk.hit; c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.arc(sk.x, sk.y - sk.u * 2.4, sk.u * (1.2 + .5 * (1 - sk.hit)), 0, TAU); c.stroke(); c.restore(); } } });
    const inDoor = Tc >= 10.6;
    A.push({ y: inDoor ? 1e6 : pe.y + (Tc >= 8.6 && Tc < 11 ? 100 : 0), draw: () => { if (!(ch && Tc >= 10.6)) peBall(c, pe, Tc, T, gas, o);
      if (ch) { const j = eio(seg(Tc, 10.6, 11.0)), M = jamM(Tc), R0 = [cos(ch.rot), sin(ch.rot), -sin(ch.rot), cos(ch.rot), ch.x, ch.yb];
        if (j > 0) { c.save(); c.globalAlpha = .35 + .5 * gas; c.beginPath(); doorPoly(c); c.clip(); const dc = qp(QL, .5, .2), g = c.createRadialGradient(dc[0], dc[1], 10, dc[0], dc[1], 260);
          g.addColorStop(0, 'rgba(200,240,90,.95)'); g.addColorStop(1, 'rgba(90,140,40,0)'); c.fillStyle = g; c.fillRect(dc[0] - 300, dc[1] - 400, 600, 800); c.restore(); }   // the gas glow in the passage behind the chest
        c.save(); c.transform(...R0.map((v, i) => lerp(v, M[i], j))); goldChest(c, 0, 0, 420, { t }); c.restore();
        if (j > 0) { c.save(); c.globalAlpha = j; jambs(c); c.restore(); peBall(c, pe, Tc, T, gas, o); c.save(); c.globalAlpha = j; grip(c, pe, M); c.restore(); } }
      if (!ch || Tc < 10.6) {} } });   // jam (owner 19.12): the chest lies in the door's plane, wider than the opening, both jambs drawn OVER its ends; PE in front, face visible
    A.sort((a, b) => a.y - b.y).forEach(a => a.draw());
    // the poke flashes at the pole's tip (on the skeleton's ribs, never on PE's face), the skeleton's blow on PE (at PE's side), the chest on the jamb
    flash(c, 700 - 10, 940 - 64 * 2.2, (Tc - HITS.poke1) / .15, 52); flash(c, 750, 940 - 64 * 2.0, (Tc - HITS.poke2) / .15, 70); flash(c, 560 - 80, 935 - 72, (Tc - HITS.sk) / .15, 40);
    TUGS.forEach((tg, i) => { const q = qp(QL, i % 2 ? DOOR.u1 : DOOR.u0, i % 2 ? .3 : .2); flash(c, q[0], q[1], (Tc - tg - .05) / .15, 40); });   // on the jamb the chest hits, at the door's edge
    if (Tc >= KO + .1) ghostC(c, pe.x, pe.y - 60, Tc - KO - .1, 72);
    cryptLight(c, t, { gas });
    c.restore();
    const fd = Math.max(1 - Tc / .3, seg(Tc, CRYPT_D - .35, CRYPT_D)); if (fd > 0) { c.fillStyle = `rgba(0,0,0,${fd})`; c.fillRect(-10, -10, 1940, 1100); } }
  function peBall(c, pe, Tc, T, gas, o) { const R = 72, fit = CLIB.outfit('PE', T, 'survival'), talk = o.talk ? o.talk('PE') : false, step = pe.mv ? 8 * abs(sin(Tc * 9)) : 0;
    const fight = Tc >= 4.0 && Tc < 7.0, greed = Tc >= 9.1 && Tc < 13 && gas < .35, panic = Tc >= 9.1 && gas >= .35, ko = Tc >= KO;
    let mouth = fight ? (pe.poke > .2 ? 'gaspP' : 'pressP') : Tc >= 7.5 && Tc < 8.6 ? 'tightT' : 'flatP', brow = fight ? 'angry' : 'worried', wide = 0, happy = 0, look = [pe.dir * .7, -.05], mk = 1, pain = 0, squint = 0;
    if (Tc < 1.2) { mouth = Tc > .3 && Tc < .75 ? 'ohP' : 'flatP'; look = [.6, -.2]; brow = 'up'; }
    if (Tc >= 5.3 && Tc < 5.9) { pain = 1; mouth = 'wavyP'; }
    if (greed) { mouth = 'smileT'; brow = 'sly'; happy = 1; look = [pe.dir * .5, -.35]; }
    if (panic) { mouth = 'wavyP'; brow = 'worried'; wide = 1; squint = 0; look = [pe.dir * .8, 0]; }
    if (ko) { mouth = 'wavyP'; pain = 1; wide = 0; }
    if (talk) { mouth = 'gaspP'; mk = .55 + .45 * abs(sin(T * 16)); }
    const A = (pe.air || 0) + step, sx = 1 + (pe.sq || 0), sy = 1 - (pe.sq || 0);
    c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(pe.x + 10, pe.y + 6, R * .9 / (1 + A / 200), R * .3 / (1 + A / 200), 0, 0, TAU); c.fill(); c.restore();
    FUF.ball(c, { id: 'PE', x: pe.x, y: pe.y + 4, r: R, t: T, shadow: 0, air: A, look, brow, wide, happy, pain, squint, mouth, mouthK: mk, sx, sy, rot: pe.rot || 0,
      mouthY: fit.mouthY || 0, under: [...(fit.under || [])], over: [...(fit.over || [])], props: [...(fit.props || [])] });
    const cy = pe.y + 4 - A - R;
    if (gas > 0) { c.save(); c.globalAlpha = (ko ? .75 : gas * .5); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#C8E060'; c.beginPath(); c.arc(pe.x, cy, R * 1.03, 0, TAU); c.fill(); c.restore();
      for (let k = 0; k < 3; k++) { const u = (Tc * .9 + k / 3) % 1; c.fillStyle = `rgba(225,235,110,${.55 * (1 - u) * gas})`; c.beginPath(); c.arc(pe.x + (k - 1) * 36, cy - R - 20 - u * 70, 10 + 12 * u, 0, TAU); c.fill(); } }
    if (o.faces) { const M = c.getTransform(); o.faces.push({ id: 'PE', x: M.a * pe.x + M.e, y: M.d * cy + M.f, r: R * M.a, mouth, talk }); } }  // the room's dynamic objects for the checks: PE's and the skeleton's centres (room px) at Tc
  const cryptActors = Tc => { const p = PEP(Tc), k = SKP(Tc); return { PE: { x: p.x, y: p.y - (p.air || 0) - 72 }, SK: { x: k.x, y: k.y, fall: k.fall || 0 } }; };
  return { CRYPT, CRYPT_D, cryptScene, cryptActors, crypt, doorFront, cryptLight, niche, torch, torchLight, skull, bone, skeleton, sarcophagus, goldChest, rock, crystals, caveMouth, punji };
})();
