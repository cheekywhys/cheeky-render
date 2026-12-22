// tools/arena/squid_art.js — «ИГРА В КАЛЬМАРА» drawing (world 1920×1080): the AI field picture (not animated), the finish / start lines,
// the doll (body + a head that turns: squeezes to 0 width, front ↔ back, widens again), the guards (red hooded suit, black mask with ○ △ □,
// a detailed sniper rifle held with both hands), the board (LEFT + 60 flags + a 7-segment timer), muzzle flash, tracer, the fire round
// (burst → ash pile + sneakers + smoke), the scope overlay, captions. Needs d2/art.js, fr_art.js, fu_art.js, fu_face.js, lib/clib.js (+ sets).
window.SQA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { grad, rgrad } = CLIB.U, seg = (t, a, b) => cl((t - a) / (b - a));
  const IMG = {};
  const load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  // ---------------- field
  const FIELD = { top: 204, bottom: 1042, finish: 420, start: 1400 };
  function bg(c, o = {}) { c.save(); if (o.blur) c.filter = `blur(${o.blur}px) brightness(${o.dim ?? 1})`; c.drawImage(IMG.field, 0, 0, 1920, 1080); c.restore(); }
  function lines(c, t) {
    // the finish: a painted red line x = 420 from the foot of the wall to the foot of the field (slightly worn edges)
    c.save(); c.fillStyle = '#D81E1E'; c.fillRect(FIELD.finish - 4, FIELD.top, 8, FIELD.bottom - FIELD.top);
    c.fillStyle = 'rgba(255,120,110,.55)'; c.fillRect(FIELD.finish - 4, FIELD.top, 2, FIELD.bottom - FIELD.top);
    c.fillStyle = 'rgba(120,10,10,.35)'; c.fillRect(FIELD.finish + 2, FIELD.top, 2, FIELD.bottom - FIELD.top);
    for (let i = 0; i < 40; i++) { const y = FIELD.top + hash(i * 3.3) * (FIELD.bottom - FIELD.top); c.fillStyle = 'rgba(230,170,90,.5)'; c.fillRect(FIELD.finish - 4 + hash(i) * 7, y, 2, 3); }
    // the start: a thin white line
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(FIELD.start - 1.5, FIELD.top, 3, FIELD.bottom - FIELD.top); c.restore();
  }
  // ---------------- the doll: body = the left figure (never moves), the head turns (1.0 s)
  // source: tools/arena/data/squid/doll_*.png cut by squid_prep.mjs (doll_meta.json). World: the figure x 150..310, feet y 740.
  const DM = { fig: [323, 18, 700, 1139], body: [317, 12, 389, 1133], head: [302, 12, 420, 390], neckX: 511.5, neckY: 312 };
  const DK = 160 / (DM.fig[2] - DM.fig[0]), dX = sx => 150 + (sx - DM.fig[0]) * DK, dY = sy => 740 + (sy - DM.fig[3]) * DK;
  function doll(c, hd) {   // hd = { face: bool, w: 0..1 width of the head now, glow 0..1 }
    const B = DM.body, H = DM.head;
    c.drawImage(IMG.dollBody, dX(B[0]), dY(B[1]), B[2] * DK, B[3] * DK);
    if (hd.w > .004) { const im = hd.face ? IMG.dollFace : IMG.dollBack, px = dX(DM.neckX);
      c.save(); c.translate(px, 0); c.scale(hd.w, 1); c.drawImage(im, dX(H[0]) - px, dY(H[1]), H[2] * DK, H[3] * DK); c.restore(); }
  }
  const DOLL_HEAD = { x: dX(DM.neckX), y: dY(150) };   // where the doll's eyes are (for the players' look)
  // ---------------- guards: a red hooded suit ball (no flag), a black mask with a white symbol, boots; the sniper rifle in both hands
  function maskSym(c, sym, s) { c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .28; c.lineJoin = 'round'; c.beginPath();
    if (sym === 'circle') c.arc(0, 0, s * .8, 0, TAU); else if (sym === 'tri') { c.moveTo(0, -s * .95); c.lineTo(s * .9, s * .62); c.lineTo(-s * .9, s * .62); c.closePath(); } else c.rect(-s * .75, -s * .75, s * 1.5, s * 1.5);
    c.stroke(); }
  function rifle(c, L, o = {}) {   // along +x from the shoulder (0,0); L = total length; scope on top (−y). o.flash 0..1
    const u = L / 2.4, ink = (w) => { c.strokeStyle = INK; c.lineWidth = w * u; c.lineJoin = 'round'; c.stroke(); };
    // strap (drawn first, hangs below between the stock and the forend)
    c.strokeStyle = '#3A2A1E'; c.lineWidth = .07 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.35 * u, .12 * u); c.quadraticCurveTo(.3 * u, .62 * u + .04 * u * sin(o.t * 2 || 0), .95 * u, .12 * u); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .02 * u; c.stroke();
    // stock
    const S = new Path2D(); S.moveTo(-.62 * u, -.1 * u); S.lineTo(-.05 * u, -.08 * u); S.lineTo(.05 * u, .1 * u); S.lineTo(-.1 * u, .14 * u); S.quadraticCurveTo(-.3 * u, .1 * u, -.42 * u, .2 * u); S.lineTo(-.62 * u, .2 * u); S.closePath();
    c.fillStyle = grad(c, 0, -.1 * u, 0, .2 * u, [[0, '#4A505A'], [1, '#22262C']]); c.fill(S); c.save(); c.clip(S); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(-.64 * u, -.12 * u, .06 * u, .36 * u); c.restore(); c.stroke(S); c.strokeStyle = INK; c.lineWidth = .035 * u; c.stroke(S);
    // receiver / body + magazine + trigger guard + forend
    c.fillStyle = grad(c, 0, -.09 * u, 0, .09 * u, [[0, '#5A616C'], [.5, '#353A42'], [1, '#1E2126']]);
    c.beginPath(); c.roundRect(-.08 * u, -.09 * u, 1.08 * u, .17 * u, .03 * u); c.fill(); ink(.035);
    c.fillStyle = '#2A2E35'; c.beginPath(); c.moveTo(.22 * u, .08 * u); c.lineTo(.36 * u, .08 * u); c.lineTo(.34 * u, .3 * u); c.lineTo(.24 * u, .3 * u); c.closePath(); c.fill(); ink(.03);   // magazine
    c.beginPath(); c.arc(.08 * u, .12 * u, .06 * u, 0, PI); c.strokeStyle = INK; c.lineWidth = .025 * u; c.stroke();                               // trigger guard
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-.02 * u, -.07 * u, 1.0 * u, .025 * u);                                                   // highlight
    // barrel + muzzle brake
    c.fillStyle = grad(c, 0, -.04 * u, 0, .04 * u, [[0, '#6A717C'], [1, '#202328']]); c.beginPath(); c.rect(1.0 * u, -.035 * u, 1.25 * u, .07 * u); c.fill(); ink(.025);
    c.fillStyle = '#1E2126'; c.beginPath(); c.roundRect(2.18 * u, -.06 * u, .2 * u, .12 * u, .02 * u); c.fill(); ink(.025);
    for (const k of [2.23, 2.29]) { c.fillStyle = '#5A616C'; c.fillRect(k * u, -.05 * u, .025 * u, .1 * u); }
    // folded bipod under the barrel
    c.strokeStyle = '#2A2E35'; c.lineWidth = .035 * u; c.beginPath(); c.moveTo(1.1 * u, .05 * u); c.lineTo(1.55 * u, .07 * u); c.moveTo(1.12 * u, .06 * u); c.lineTo(1.5 * u, .1 * u); c.stroke();
    // scope: mounts + a long tube, bells at both ends, the front lens glints
    c.fillStyle = '#2A2E35'; for (const k of [.3, .72]) { c.fillRect(k * u, -.17 * u, .07 * u, .09 * u); }
    const T = new Path2D(); T.moveTo(.12 * u, -.25 * u); T.lineTo(.22 * u, -.21 * u); T.lineTo(.8 * u, -.21 * u); T.lineTo(.95 * u, -.27 * u); T.lineTo(.95 * u, -.11 * u); T.lineTo(.8 * u, -.15 * u); T.lineTo(.22 * u, -.15 * u); T.lineTo(.12 * u, -.11 * u); T.closePath();
    c.fillStyle = grad(c, 0, -.27 * u, 0, -.11 * u, [[0, '#4A505A'], [.4, '#1C1F24'], [1, '#0E1013']]); c.fill(T); c.strokeStyle = INK; c.lineWidth = .03 * u; c.stroke(T);
    c.fillStyle = '#3A3F48'; c.fillRect(.45 * u, -.24 * u, .06 * u, .03 * u);   // turret
    c.fillStyle = grad(c, 0, -.27 * u, 0, -.11 * u, [[0, '#9BE8FF'], [1, '#2B6FA0']]); c.beginPath(); c.ellipse(.95 * u, -.19 * u, .025 * u, .075 * u, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(.95 * u, -.22 * u, .01 * u, .02 * u, 0, 0, TAU); c.fill();
    return { muzzle: [2.38 * u, 0], grip: [.06 * u, .1 * u], fore: [.8 * u, .07 * u] };
  }
  const GLOVE = '#16181C';
  function fist(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = GLOVE; c.strokeStyle = INK; c.lineWidth = s * .1;
    c.beginPath(); c.ellipse(0, 0, s * .5, s * .42, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = s * .06;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .1, i * s * .17); c.lineTo(s * .38, i * s * .17); c.stroke(); } c.restore(); }
  // guard(c, x, y=feet, r, {sym, aim (rad, world), recoil 0..1, t, breath}) → muzzle in world coords
  function guard(c, x, y, r, o = {}) {
    const t = o.t || 0, br = sin(t * 2.2 + x) * .02, cy = y - r;
    c.save(); c.translate(x, cy);
    // boots
    for (const s of [-1, 1]) { c.fillStyle = '#111316'; c.strokeStyle = INK; c.lineWidth = .05 * r; c.beginPath(); c.ellipse(s * .36 * r, .93 * r, .26 * r, .11 * r, 0, 0, TAU); c.fill(); c.stroke(); }
    c.save(); c.scale(1 + br, 1 - br);
    // the suit ball: deep red, hood around the mask
    const body = new Path2D(); body.arc(0, 0, r, 0, TAU);
    c.fillStyle = rgrad(c, -.35 * r, -.4 * r, .1 * r, 1.2 * r, [[0, '#F0485A'], [.5, '#C81E32'], [1, '#7A0C1C']]); c.fill(body);
    c.save(); c.clip(body);
    c.strokeStyle = 'rgba(90,0,15,.5)'; c.lineWidth = .04 * r; for (const [a0, a1] of [[-2.6, -2.0], [-1.1, -.5], [.4, 1.0]]) { c.beginPath(); c.arc(0, -.06 * r, .8 * r, a0, a1); c.stroke(); }   // hood folds
    c.fillStyle = 'rgba(60,0,12,.55)'; c.beginPath(); c.ellipse(0, -.06 * r, .66 * r, .7 * r, 0, 0, TAU); c.fill();                           // hood opening shadow
    c.strokeStyle = '#151515'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(0, .62 * r); c.lineTo(0, r); c.stroke();                         // zip
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-.55 * r, -.62 * r, .16 * r, .07 * r, -.8, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r * 1.035, 0, TAU); c.arc(0, 0, r * .99, 0, TAU, true); c.fill();
    // the mask: black glossy oval + the symbol
    c.fillStyle = grad(c, 0, -.7 * r, 0, .55 * r, [[0, '#3A3D44'], [.35, '#121316'], [1, '#050506']]); c.beginPath(); c.ellipse(0, -.06 * r, .52 * r, .58 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-.22 * r, -.38 * r, .14 * r, .06 * r, -.6, 0, TAU); c.fill();
    c.save(); c.translate(0, -.24 * r); maskSym(c, o.sym || 'circle', .17 * r); c.restore();   // high on the mask: the rifle and sleeves never cover it
    c.restore();
    // the rifle in both hands, from the right shoulder, pointing at o.aim (world angle); flipped when aiming left so the scope stays on top
    const a = o.aim ?? .9, flip = cos(a) < 0, kick = (o.recoil || 0) * .12 * r, sh = [(.42 + .3 * Math.abs(sin(a))) * r * (flip ? -1 : 1), .42 * r];   // fix1: steep aim -> the shoulder goes out, the stock passes beside the symbol
    c.save(); c.translate(sh[0] - cos(a) * kick, sh[1] - sin(a) * kick); c.rotate(a); if (flip) c.scale(1, -1);
    const L = 2.5 * r, g = rifle(c, L, { t });
    // arms: red sleeves from the ball to the gloves on the grip and the forend
    c.restore();
    const toW = (px, py) => { const yy = flip ? -py : py; return [sh[0] - cos(a) * kick + cos(a) * px - sin(a) * yy, sh[1] - sin(a) * kick + sin(a) * px + cos(a) * yy]; };
    const hg = toW(...g.grip), hf = toW(...g.fore), mz = toW(...g.muzzle);
    for (const [hx, hy, ax, ay] of [[hg[0], hg[1], .55 * r * (flip ? -1 : 1), .45 * r], [hf[0], hf[1], -.6 * r * (flip ? -1 : 1), .35 * r]]) {
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .3 * r; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + hx) / 2, (ay + hy) / 2 + .15 * r, hx, hy); c.stroke();
      c.strokeStyle = '#B81A2C'; c.lineWidth = .2 * r; c.stroke(); }
    // redraw the rifle over the sleeves, then the gloves on it
    c.save(); c.translate(sh[0] - cos(a) * kick, sh[1] - sin(a) * kick); c.rotate(a); if (flip) c.scale(1, -1); rifle(c, L, { t }); c.restore();
    fist(c, hg[0], hg[1], .3 * r, a); fist(c, hf[0], hf[1], .3 * r, a + (flip ? .3 : -.3));
    c.restore();
    return [x + mz[0], cy + mz[1]];
  }
  // ---------------- shot effects
  function muzzleFlash(c, x, y, a, u, fire) {   // u 0..1 over ~0.12 s
    if (u <= 0 || u >= 1) return; const k = 1 - u, s = 34 * (1 + .6 * (1 - k));
    c.save(); c.translate(x, y); c.rotate(a); c.globalCompositeOperation = 'lighter';
    c.fillStyle = rgrad(c, 0, 0, 0, s * 2, [[0, `rgba(255,255,230,${k})`], [.3, fire ? `rgba(255,140,30,${.9 * k})` : `rgba(255,210,90,${.85 * k})`], [1, 'rgba(255,120,0,0)']]); c.fillRect(-s * 2, -s * 2, s * 4, s * 4);
    c.fillStyle = `rgba(255,250,210,${k})`; c.beginPath(); c.moveTo(0, -s * .35); c.lineTo(s * 2.2, 0); c.lineTo(0, s * .35); c.closePath(); c.fill();
    for (const q of [-.8, .8]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(q) * s * 1.2, sin(q) * s * 1.2); c.lineTo(cos(q + .2) * s * .4, sin(q + .2) * s * .4); c.closePath(); c.fill(); }
    c.restore();
  }
  function tracer(c, x0, y0, x1, y1, u, fire) {   // a light line from the barrel to the ball, 0.15 s (u 0..1)
    if (u < 0 || u > 1) return; const k = 1 - u * u, head = cl(u * 3);
    const hx = lerp(x0, x1, head), hy = lerp(y0, y1, head);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    c.strokeStyle = fire ? `rgba(255,110,20,${.45 * k})` : `rgba(255,230,150,${.4 * k})`; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, y0); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = fire ? `rgba(255,220,120,${k})` : `rgba(255,255,240,${k})`; c.lineWidth = 3.5; c.stroke(); c.restore();
  }
  function impact(c, x, y, u, fire) {   // a white flash ring on the ball (no blood)
    if (u < 0 || u > 1) return; c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = rgrad(c, x, y, 0, 40 + 30 * u, [[0, `rgba(255,255,255,${1 - u})`], [1, 'rgba(255,240,200,0)']]); c.fillRect(x - 80, y - 80, 160, 160);
    c.strokeStyle = fire ? `rgba(255,150,40,${1 - u})` : `rgba(255,255,255,${1 - u})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 14 + 50 * u, 0, TAU); c.stroke(); c.restore();
  }
  function fireBurst(c, x, y, r, u) {   // 0..1 over 0.3 s: a fireball that swallows the ball
    if (u < 0 || u > 1.25) return; const k = u < .25 ? ease.o(u / .25) : 1, f = 1 - seg(u, .7, 1.25);
    c.save();
    // flame tongues licking up (drawn first: the fireball covers their roots)
    for (let i = 0; i < 7; i++) { const bx = x + (i - 3) * r * .3, hgt = r * (1.4 + 1.0 * hash(i * 5.5)) * k * f, w = r * .3, y0 = y - r * .1;
      c.fillStyle = `rgba(255,${150 + 80 * hash(i)},40,${.85 * f})`; c.beginPath(); c.moveTo(bx - w, y0); c.quadraticCurveTo(bx - w * .5 + 6 * sin(u * 40 + i), y0 - hgt * .6, bx + 4 * sin(u * 30 + i), y0 - hgt); c.quadraticCurveTo(bx + w * .5, y0 - hgt * .5, bx + w, y0); c.quadraticCurveTo(bx, y0 + w * .6, bx - w, y0); c.fill(); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + hash(i) * .5, d = r * (.2 + .9 * k * hash(i * 3.1)), R = r * (.55 + .5 * hash(i * 7.3)) * (.6 + .6 * k), lift = 60 * u * u * hash(i);
      c.fillStyle = rgrad(c, x + cos(a) * d, y + sin(a) * d * .7 - lift, 0, R, [[0, `rgba(255,250,200,${.95 * f})`], [.35, `rgba(255,170,40,${.9 * f})`], [.75, `rgba(230,60,10,${.75 * f})`], [1, 'rgba(120,20,0,0)']]);
      c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d * .7 - lift, R, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, r * 3.2, [[0, `rgba(255,200,90,${.7 * f})`], [1, 'rgba(255,100,0,0)']]); c.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
    c.restore();
  }
  // fix1: the whole ball on fire — tongues all round the outline + flicker over the body (k 0..1 strength); drawn OVER the ball
  // fix2: layer 'back' — tall tongues rising from the whole outline BEHIND the ball; layer 'front' — flames licking the outline only
  // (clipped outside 0.8 r: the panicking face stays clear), rising up; a warm rim glow. No cores over the face.
  function ballFlames(c, x, y, r, t, k, layer = 'front') {
    if (k <= 0) return; c.save();
    const tongue = (bx, by, hgt, w, i, col, lean) => { const sway = 5 * sin(t * 17 + i * 1.7) + lean * hgt;
      c.fillStyle = col; c.beginPath(); c.moveTo(bx - w, by + w * .3); c.bezierCurveTo(bx - w * .9, by - hgt * .35, bx - w * .2 + sway * .5, by - hgt * .7, bx + sway, by - hgt);
      c.bezierCurveTo(bx + w * .3 + sway * .5, by - hgt * .6, bx + w * .9, by - hgt * .3, bx + w, by + w * .3); c.quadraticCurveTo(bx, by + w * .6, bx - w, by + w * .3); c.fill(); };
    if (layer === 'back') {
      for (let i = 0; i < 12; i++) { const a = PI + (i / 11) * PI, bx = x + cos(a) * r * .78, by = y + sin(a) * r * .55 - r * .1, fl = .75 + .25 * sin(t * 15 + i * 2.3),
          hgt = r * (1.3 + .9 * hash(i * 3.7)) * fl * k, w = r * (.34 + .1 * hash(i * 1.9));
        tongue(bx, by, hgt, w, i, `rgba(235,${70 + 50 * hash(i)},20,${.95 * k})`, cos(a) * .12);
        tongue(bx, by - r * .05, hgt * .72, w * .62, i + 9, `rgba(255,${170 + 60 * hash(i * 2)},60,${.95 * k})`, cos(a) * .12); }
    } else {
      const R0 = r * .8; c.beginPath(); c.rect(x - r * 4, y - r * 5, r * 8, r * 8); c.arc(x, y, R0, 0, TAU, true); c.clip();
      for (let i = 0; i < 16; i++) { const a = -PI / 2 + (i / 16 - .5) * 2 * 2.9, bx = x + cos(a) * r * .97, by = y + sin(a) * r * .97, fl = .7 + .3 * sin(t * 21 + i * 2.9),
          hgt = r * (.55 + .5 * hash(i * 5.3)) * fl * k * (1 - .5 * Math.max(0, sin(a))), w = r * (.2 + .07 * hash(i * 2.1));
        tongue(bx, by, hgt, w, i, `rgba(255,${110 + 70 * hash(i)},25,${.92 * k})`, cos(a) * .25);
        tongue(bx, by, hgt * .55, w * .5, i + 5, `rgba(255,${210 + 40 * hash(i * 3)},120,${.9 * k})`, cos(a) * .25); }
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgrad(c, x, y, r * .75, r * 1.9, [[0, `rgba(255,150,40,${.4 * k})`], [1, 'rgba(255,80,0,0)']]); c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
    c.restore();
  }  // the ash pile; g = how much has piled up (0..1, grows while the ball crumbles), u = time since the burst (embers)
  function ashPile(c, x, yG, r, t, u, g = ease.o(seg(u, .2, .45))) {
    const k = g; if (k <= 0) return;
    c.save(); c.translate(x, yG);
    c.fillStyle = 'rgba(20,12,8,.35)'; c.beginPath(); c.ellipse(0, 2, r * 1.0, r * .22, 0, 0, TAU); c.fill();   // scorch on the sand
    // fix1: full size ≈ 0.7 of the ball diameter wide (1.4 r), ≈ 0.6 r high
    const W = .62 * r * (.55 + .45 * k), H = .6 * r * k;
    const P = new Path2D(); P.moveTo(-W, 0); P.quadraticCurveTo(-W * .65, -H * .55, -W * .25, -H * .85); P.quadraticCurveTo(0, -H * 1.05, W * .28, -H * .8); P.quadraticCurveTo(W * .7, -H * .45, W, 0); P.closePath();
    c.fillStyle = grad(c, 0, -r * .7, 0, 0, [[0, '#8E8A86'], [.5, '#5E5A58'], [1, '#3A3634']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(P);
    c.save(); c.clip(P); for (let i = 0; i < 18; i++) { c.fillStyle = i % 3 ? 'rgba(40,36,34,.6)' : 'rgba(170,165,160,.55)'; c.beginPath(); c.arc((hash(i) - .5) * r * 1.5, -hash(i * 2.7) * r * .6, 1.5 + 2.5 * hash(i * 4.1), 0, TAU); c.fill(); }
    // embers glowing in the ash (die out over 2.5 s)
    const e = 1 - seg(u, .5, 3.0); if (e > 0) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const tw = .5 + .5 * sin(t * 9 + i * 2.1); c.fillStyle = `rgba(255,${110 + 60 * tw},30,${.9 * e * tw})`; c.beginPath(); c.arc((hash(i * 9.1) - .5) * r * 1.2, -hash(i * 3.9) * r * .45, 2 + 1.5 * tw, 0, TAU); c.fill(); } }
    c.restore(); c.restore();
  }
  function smoke(c, x, y, t, u, r) {   // thin wisps rising from the ash (u = time since the burst)
    const k = seg(u, .25, .6) * (1 - seg(u, 6, 9)); if (k <= 0) return;
    c.save(); for (let i = 0; i < 9; i++) { const ph = ((t * .45 + hash(i * 3.3)) % 1), sx = x + (hash(i * 7.7) - .5) * r * .8 + 14 * sin(t * 1.6 + i) * ph, sy = y - r * .4 - ph * r * 3.2;
      c.fillStyle = `rgba(${90 + 40 * ph | 0},${88 + 40 * ph | 0},${92 + 40 * ph | 0},${.42 * k * (1 - ph)})`; c.beginPath(); c.arc(sx, sy, r * (.18 + .45 * ph), 0, TAU); c.fill(); }
    c.restore();
  }
  function sneezeSpray(c, x, y, u, dir) {   // a cartoon sneeze cloud from the mouth (u 0..1 over 0.45 s)
    if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha = 1 - u;
    for (let i = 0; i < 10; i++) { const a = PI + dir * 0 + (hash(i * 2.3) - .5) * 1.0, d = 12 + 60 * ease.o(u) * (.5 + hash(i)), px = x + cos(a) * d, py = y + sin(a) * d * .6;
      c.fillStyle = i % 2 ? 'rgba(220,240,255,.9)' : 'rgba(255,255,255,.95)'; c.strokeStyle = 'rgba(80,110,140,.7)'; c.lineWidth = 1.2; c.beginPath(); c.arc(px, py, 3 + 5 * hash(i * 4.4) * (1 - u * .5), 0, TAU); c.fill(); c.stroke(); }
    c.restore(); }
  function dust(c, x, y, u, s = 1) {   // skid dust at the feet
    if (u <= 0 || u >= 1) return; c.save(); for (let i = 0; i < 6; i++) { const d = (10 + 40 * ease.o(u)) * s, a = PI * (.9 + .5 * hash(i)), px = x + cos(a) * d * (1 + hash(i * 3)), py = y + sin(a) * d * .25 - 10 * u * s;
      c.globalAlpha = .55 * (1 - u); c.fillStyle = i % 2 ? '#D9A55E' : '#C8904A'; c.beginPath(); c.arc(px, py, (6 + 10 * u) * s, 0, TAU); c.fill(); } c.restore(); }
  // ---------------- the board: strip y 0..90, LEFT: N, 60 flags (2 × 30), the 7-segment timer; inside 5 % of the edges (x 96..1824)
  const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function seven(c, x, y, h, str, col = '#FF3B30', off = 'rgba(255,59,48,.10)') {   // x,y = top-left; h = digit height
    const w = h * .52, th = h * .12; let cx = x;
    const seg1 = (s, on) => { c.fillStyle = on ? col : off; const L = [cx, y], m = th / 2;
      const hor = (yy) => { c.beginPath(); c.moveTo(cx + m, yy); c.lineTo(cx + m + th / 2, yy - m); c.lineTo(cx + w - m - th / 2, yy - m); c.lineTo(cx + w - m, yy); c.lineTo(cx + w - m - th / 2, yy + m); c.lineTo(cx + m + th / 2, yy + m); c.closePath(); c.fill(); };
      const ver = (xx, y0, y1) => { c.beginPath(); c.moveTo(xx, y0 + m); c.lineTo(xx + m, y0 + m + th / 2); c.lineTo(xx + m, y1 - m - th / 2); c.lineTo(xx, y1 - m); c.lineTo(xx - m, y1 - m - th / 2); c.lineTo(xx - m, y0 + m + th / 2); c.closePath(); c.fill(); };
      if (s === 'a') hor(y + m); if (s === 'g') hor(y + h / 2); if (s === 'd') hor(y + h - m);
      if (s === 'f') ver(cx + m, y + m, y + h / 2); if (s === 'b') ver(cx + w - m, y + m, y + h / 2); if (s === 'e') ver(cx + m, y + h / 2, y + h - m); if (s === 'c') ver(cx + w - m, y + h / 2, y + h - m); void L; };
    c.save(); c.transform(1, 0, -.08, 1, .08 * (y + h / 2), 0);   // italic digits, sheared around the row's middle (no drift with y)
    for (const ch of str) { if (ch === ':') { c.fillStyle = col; for (const k of [.3, .7]) { c.beginPath(); c.arc(cx + w * .25, y + h * k, th * .55, 0, TAU); c.fill(); } cx += w * .5; continue; }
      const on = SEGS[ch] || ''; for (const s of 'abcdefg') seg1(s, on.includes(s)); cx += w + h * .14; }
    c.restore(); return cx - x; }
  const T_GAME = 150;   // fix1: game 1 lasts 2:30, the timer starts at 02:30 (shows 02:00 from 30.0 s)
  const fmtTime = s => { s = Math.max(0, Math.ceil(s - 1e-6)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  // long_squid_g1 (13.12): the board 5 % from the top (y 54), 58 px high, THREE plates between the guard cabins (the roofs x 620–765 and
  // 1170–1315, y 74–115 stay free in the wide shot): [LEFT: N + 20 flags] [20 flags] [20 flags + the timer]. Flags 30×18 in 2 thin rows.
  // out = {id: time out}, safe = {id: time it crossed the line} (a green frame + tick).
  const PLATES = [[96, 616], [776, 1160], [1330, 1824]], BY = 54, BH = 58;
  function board(c, ids, out, t, o = {}) {
    c.save(); c.globalAlpha = o.alpha ?? 1; const safe = o.safe || {};
    for (const [a, b] of PLATES) { c.fillStyle = 'rgba(14,16,22,.9)'; c.beginPath(); c.roundRect(a, BY, b - a, BH, 10); c.fill(); c.strokeStyle = 'rgba(255,59,48,.55)'; c.lineWidth = 2; c.stroke();
      if (window.TL && TL.box && (o.alpha ?? 1) > .7) TL.box(c, 'opaque:board', a, BY, b, BY + BH); }
    const left = ids.filter(id => !(out[id] != null && t >= out[id])).length, last = Math.max(-9, ...ids.map(id => out[id] != null && t >= out[id] ? out[id] : -9)), pop = cl(1 - (t - last) / .5);
    const sc = 1 + .2 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(110, BY + BH / 2); c.scale(sc, sc); label(c, 'LEFT:', 0, 0, 26, { align: 'left', fill: '#FFFFFF' }); label(c, String(left), 88, 0, 32, { align: 'left', fill: pop > .3 ? '#FF3B30' : '#FFD21A' }); c.restore();
    const fw = 30, fh = 18, gx = 4, X0 = [278, 798, 1346], Y0 = [BY + 6, BY + 32];
    ids.forEach((id, i) => { const p = Math.floor(i / 20), k = i % 20, cx = X0[p] + (k % 10) * (fw + gx), cy = Y0[Math.floor(k / 10)], te = out[id], u = te != null ? cl((t - te) / .8) : 0, sf = safe[id] != null && t >= safe[id] ? cl((t - safe[id]) / .4) : 0;
      c.save(); c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, cy, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, cy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,16,${.45 * u})`; c.fillRect(cx, cy, fw, fh); }
      c.restore(); c.strokeStyle = sf > 0 ? `rgba(70,230,120,${.5 + .5 * sf})` : 'rgba(255,255,255,.8)'; c.lineWidth = sf > 0 ? 2.2 : 1.1; c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.stroke();
      if (sf > 0) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4; const tk = [[cx + fw - 11, cy + fh - 7], [cx + fw - 7, cy + fh - 3], [cx + fw - 1, cy + fh - 12]];
        for (const [col, lw] of [[INK, 4.2], ['#46E678', 2.4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(...tk[0]); c.lineTo(...tk[1]); c.lineTo(lerp(tk[1][0], tk[2][0], ease.o(sf)), lerp(tk[1][1], tk[2][1], ease.o(sf))); c.stroke(); } c.restore(); }
      if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 3.2; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 4;
        c.beginPath(); c.moveTo(cx - 2, cy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(cy - 2, cy + fh + 2, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, cy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(cy + fh + 2, cy - 2, s2)); c.stroke(); } c.restore(); }
      if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(cx - 3, cy - 3, fw + 6, fh + 6, 4); c.stroke(); } });
    if (!o.noTimer) { const px = 1692, py = BY + 7, pw = 122, ph = 44; c.fillStyle = '#0A0B0E'; c.beginPath(); c.roundRect(px, py, pw, ph, 6); c.fill(); c.strokeStyle = 'rgba(255,59,48,.55)'; c.lineWidth = 1.5; c.stroke();
      c.save(); c.shadowColor = 'rgba(255,40,30,.8)'; c.shadowBlur = 8; seven(c, px + 8, py + 6, 32, fmtTime(T_GAME - t)); c.restore();
      if (window.TL && TL.text) TL.text(c, fmtTime(T_GAME - t), px, py, px + pw, py + ph); }
    c.restore();
  }
  function boardProbe(c, ids, out, t, o = {}) {
    c.save(); c.globalAlpha = o.alpha ?? 1;
    // 13.12: all text ≥ 5 % (54 px) from the top edge (long stop-list p.5) → the band is 128 px, its content 54…120
    c.fillStyle = grad(c, 0, 0, 0, 128, [[0, 'rgba(14,16,22,.97)'], [1, 'rgba(14,16,22,.93)']]); c.fillRect(0, 0, 1920, 128); if (window.TL && TL.box && (o.alpha ?? 1) > .7) TL.box(c, 'opaque:board', 0, 0, 1920, 128);
    c.fillStyle = 'rgba(255,59,48,.65)'; c.fillRect(0, 126, 1920, 2);
    const left = ids.filter(id => !(out[id] != null && t >= out[id])).length, last = Math.max(-9, ...ids.map(id => out[id] != null && t >= out[id] ? out[id] : -9)), pop = cl(1 - (t - last) / .5);
    const sc = 1 + .22 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(100, 89); c.scale(sc, sc); label(c, 'LEFT:', 0, 0, 34, { align: 'left', fill: '#FFFFFF' }); label(c, String(left), 118, 0, 40, { align: 'left', fill: pop > .3 ? '#FF3B30' : '#FFD21A' }); c.restore();
    const fw = 33, fh = 22, gx = 6.2, x0 = 300, y0 = [56, 94];
    ids.forEach((id, i) => { const cx = x0 + (i % 30) * (fw + gx), cy = y0[Math.floor(i / 30)], te = out[id], u = te != null ? cl((t - te) / .8) : 0;
      c.save(); c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, cy, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, cy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,16,${.45 * u})`; c.fillRect(cx, cy, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(cx, cy, fw, fh, 3); c.stroke();
      if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 4; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 5;
        c.beginPath(); c.moveTo(cx - 2, cy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(cy - 2, cy + fh + 2, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, cy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(cy + fh + 2, cy - 2, s2)); c.stroke(); } c.restore(); }
      if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 3; c.beginPath(); c.roundRect(cx - 3, cy - 3, fw + 6, fh + 6, 4); c.stroke(); } });
    // the timer: a dark LED panel, red digits counting down from 04:00
    if (!o.noTimer) { const px = 1580, py = 56, pw = 244, ph = 64; c.fillStyle = '#0A0B0E'; c.beginPath(); c.roundRect(px, py, pw, ph, 8); c.fill(); c.strokeStyle = 'rgba(255,59,48,.55)'; c.lineWidth = 2; c.stroke();
      c.save(); c.shadowColor = 'rgba(255,40,30,.8)'; c.shadowBlur = 10; seven(c, px + 26, py + 7, 50, fmtTime(T_GAME - t)); c.restore();
      if (window.TL && TL.text) TL.text(c, fmtTime(T_GAME - t), px, py, px + pw, py + ph); }
    c.restore();
  }
  function bigTimer(c, t, k, cx = 340, cy = 539, hh = 78) {   // the timer large, k 0..1 = appear; (cx, cy) = its centre on the screen — on EMPTY sand, never over the doll or faces
    if (k <= 0) return; const h = hh * (.7 + .3 * ease.o(k)), str = fmtTime(T_GAME - t), w = h * .52 * 4 + h * .14 * 4 + h * .5, x = cx - w / 2, y = cy - h / 2;
    c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(8,9,12,.85)'; c.beginPath(); c.roundRect(x - 30, y - 18, w + 60, h + 36, 14); c.fill(); c.strokeStyle = 'rgba(255,59,48,.7)'; c.lineWidth = 3; c.stroke();
    c.shadowColor = 'rgba(255,40,30,.9)'; c.shadowBlur = 18; seven(c, x, y, h, str); c.restore();
    if (window.TL && TL.text) TL.text(c, str, x - 30, y - 18, x + w + 30, y + h + 18);
  }
  // ---------------- the scope: everything outside a circle black, a reticle, lens vignette; kick = the recoil jolt (px)
  function scope(c, t, o = {}) {
    const cx = 960, cy = 540 + (o.kick || 0), R = 470;
    c.save();
    c.fillStyle = rgrad(c, cx, cy, R * .55, R, [[0, 'rgba(0,10,20,0)'], [.8, 'rgba(0,10,20,.35)'], [1, 'rgba(0,0,0,.9)']]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.fillStyle = 'rgba(120,200,255,.06)'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.fillStyle = 'rgba(12,14,20,.86)'; c.beginPath(); c.rect(-10, -10, 1940, 1100); c.arc(cx, cy, R, 0, TAU, true); c.fill('evenodd');   /* 13.12: not pure black — the long stop-list p.6 (no black bands); the field shows dimly around the scope */
    c.strokeStyle = '#111'; c.lineWidth = 16; c.beginPath(); c.arc(cx, cy, R + 6, 0, TAU); c.stroke();
    // reticle: thick posts from the edge, thin cross in the middle, mil dots, a small open centre
    c.fillStyle = 'rgba(5,5,5,.92)'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dy, dx)); c.fillRect(R * .45, -5, R * .6, 10); c.restore(); }
    c.strokeStyle = 'rgba(5,5,5,.95)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx - R * .45, cy); c.lineTo(cx - 10, cy); c.moveTo(cx + 10, cy); c.lineTo(cx + R * .45, cy); c.moveTo(cx, cy - R * .45); c.lineTo(cx, cy - 10); c.moveTo(cx, cy + 10); c.lineTo(cx, cy + R * .45); c.stroke();
    c.fillStyle = 'rgba(5,5,5,.95)'; for (let k = 1; k <= 4; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.arc(cx + dx * k * 40, cy + dy * k * 40, 3.2, 0, TAU); c.fill(); }
    c.strokeStyle = `rgba(255,40,30,${.75 + .25 * sin(t * 8)})`; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 4, 0, TAU); c.stroke();   // the lit centre dot
    // glass glare
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, cx - R * .45, cy - R * .5, 0, R * .5, [[0, 'rgba(180,220,255,.10)'], [1, 'rgba(180,220,255,0)']]); c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    c.restore();
    if (o.flash > 0) { c.fillStyle = `rgba(255,250,235,${.75 * o.flash})`; c.fillRect(0, 0, 1920, 1080); }
  }
  function label(c, s, x, y, size, o = {}) {
    c.save(); c.font = `900 ${size}px "Arial Black"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(s).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x0 + w / 2, y, 0, w * .6, [[0, o.glow], [1, 'rgba(0,0,0,0)']]); c.fillRect(x0 - 80, y - size * 1.6, w + 160, size * 3.2); c.restore(); }
    c.lineWidth = size * .22; c.strokeStyle = o.stroke || '#14161C'; c.strokeText(s, x, y + size * .04);
    c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y + size * .04);
    if (window.TL && TL.text) TL.text(c, s, x0, y - size * .55, x0 + w, y + size * .55);
    c.restore(); return w;
  }
  return { IMG, load, FIELD, bg, lines, doll, DOLL_HEAD, guard, rifle, maskSym, fist, muzzleFlash, tracer, impact, fireBurst, ballFlames, ashPile, smoke, sneezeSpray, dust, board, boardProbe, bigTimer, seven, fmtTime, scope, label };
})();
