// tools/arena/scenes_art.js — long_squid_scenes («ИГРА В КАЛЬМАРА»: 3 scenes + the award): the props, drawn in WORLD px (1920×1080), all with an ink
// outline, volume and texture: the food box, the boiled egg (bitten), the baguette (bitten), the guard handing out boxes (no rifle), the flat-pack box with
// the bed picture, the hex key, the bunk bed in stages, the spare bolt, the teacup + saucer, the golden piggy bank on a cable, the banknotes.
window.SCA = (() => {
  const { cl, lerp, INK } = ART, { TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x0, y0, r0, r1, st) => { const g = c.createRadialGradient(x0, y0, r0, x0, y0, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const line = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
  const IMG = {}, load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });

  // ---------------- the food box: a kraft takeaway box (w wide), lid hinged at the back: lid 0 shut … 1 open (flipped back)
  function foodBox(c, x, y, w, o = {}) {
    const h = w * .42, lid = o.lid || 0, d = w * .22;
    c.save(); c.translate(x, y);
    // the tray (front face + top rim)
    const front = new Path2D(); front.moveTo(-w / 2, -h); front.lineTo(w / 2, -h); front.lineTo(w * .46, 0); front.lineTo(-w * .46, 0); front.closePath();
    c.fillStyle = grad(c, 0, -h, 0, 0, [[0, '#D9A869'], [1, '#B07C3E']]); c.fill(front); line(c, w * .035); c.stroke(front);
    c.strokeStyle = 'rgba(90,55,20,.35)'; c.lineWidth = w * .015; for (const k of [-.25, 0, .25]) { c.beginPath(); c.moveTo(k * w, -h * .85); c.lineTo(k * w * .95, -h * .1); c.stroke(); }   // corrugation
    // the inside (seen when open): dark top opening
    const top = new Path2D(); top.moveTo(-w / 2, -h); top.lineTo(-w / 2 + d * .6, -h - d * .5); top.lineTo(w / 2 - d * .6, -h - d * .5); top.lineTo(w / 2, -h); top.closePath();
    c.fillStyle = '#6E4620'; c.fill(top); line(c, w * .03); c.stroke(top);
    if (o.egg) egg(c, 0, -h - d * .05, w * .2, 0, { bite: 0 });            // the egg sitting in the box
    // the lid: a flap of depth d·1.6 hinged at the back edge, rotating from shut (over the opening) to open (standing up behind)
    const a = lerp(0, 1, lid), ly = -h - d * .5, len = d * 1.7, tipY = ly + lerp(d * .5, -len, a), tipW = lerp(w / 2, w / 2 - d * .4, a);
    const L = new Path2D(); L.moveTo(-w / 2 + d * .6, ly); L.lineTo(w / 2 - d * .6, ly); L.lineTo(tipW, tipY); L.lineTo(-tipW, tipY); L.closePath();
    c.fillStyle = grad(c, 0, ly, 0, tipY, [[0, '#C8955A'], [1, a > .5 ? '#E2B57A' : '#A87536']]); c.fill(L); line(c, w * .03); c.stroke(L);
    // the guards' symbol stamped on the box (○ △ □)
    c.strokeStyle = 'rgba(70,40,15,.7)'; c.lineWidth = w * .02; const sy = -h * .52, ss = w * .06;
    c.beginPath(); c.arc(-ss * 2.4, sy, ss * .8, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, sy - ss); c.lineTo(ss, sy + ss * .8); c.lineTo(-ss, sy + ss * .8); c.closePath(); c.stroke(); c.strokeRect(ss * 1.6, sy - ss * .8, ss * 1.6, ss * 1.6);
    c.restore(); }

  // ---------------- a peeled boiled egg: s = half height; bite 0..1 = a bite out of the top (the yolk shows); a = angle
  function egg(c, x, y, s, a = 0, o = {}) {
    c.save(); c.translate(x, y); c.rotate(a);
    const E = new Path2D(); E.moveTo(0, -s); E.bezierCurveTo(s * .78, -s, s * .82, s * .9, 0, s * .9); E.bezierCurveTo(-s * .82, s * .9, -s * .78, -s, 0, -s); E.closePath();
    const bite = o.bite || 0;
    c.save(); if (bite > 0) { const B = new Path2D(); B.rect(-s * 2, -s * 2, s * 4, s * 4); for (const [bx, by, br] of [[-.25, -1.05, .42], [.2, -1.1, .4], [0, -1.25, .5]]) { B.moveTo(bx * s + br * s * (.4 + .8 * bite), (by + .55 * bite) * s); B.arc(bx * s, (by + .55 * bite) * s, br * s * (.4 + .8 * bite), 0, TAU); } c.clip(B, 'evenodd'); }
    c.fillStyle = rgrad(c, -s * .3, -s * .35, s * .1, s * 1.2, [[0, '#FFFFFF'], [.6, '#F4F1EA'], [1, '#D8D1C2']]); c.fill(E);
    if (bite > 0) { c.fillStyle = '#F7B52C'; c.beginPath(); c.ellipse(0, s * .12, s * .4, s * .42, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(180,110,10,.6)'; c.lineWidth = s * .05; c.stroke(); }
    line(c, s * .1); c.stroke(E);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-s * .28, -s * .42, s * .12, s * .22, -.4, 0, TAU); c.fill();
    c.restore(); c.restore(); }

  // ---------------- the baguette: from (x, y) along angle a, length L; bite 0..1 bites the far end (the crumb shows)
  function baguette(c, x, y, L, a, o = {}) {
    const w = L * .16, bite = o.bite || 0, cut = L * .18 * bite;
    c.save(); c.translate(x, y); c.rotate(a);
    const B = new Path2D(); B.moveTo(0, -w * .45); B.quadraticCurveTo(L * .5, -w * .62, L - cut, -w * .45); B.quadraticCurveTo(L + w * .45 - cut * 1.4, 0, L - cut, w * .45); B.quadraticCurveTo(L * .5, w * .6, 0, w * .45); B.quadraticCurveTo(-w * .55, 0, 0, -w * .45); B.closePath();
    c.fillStyle = grad(c, 0, -w * .6, 0, w * .6, [[0, '#F4C36B'], [.45, '#D98F2E'], [1, '#A65E18']]); c.fill(B);
    if (bite > 0) { c.fillStyle = '#FBEBC4'; c.beginPath(); c.ellipse(L - cut, 0, w * .2 + cut * .15, w * .42, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,160,90,.5)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(L - cut + (i % 2 - .5) * w * .12, (i / 4 - .5) * w * .6, w * .04, 0, TAU); c.fill(); } }
    line(c, w * .14); c.stroke(B);
    c.strokeStyle = '#FBE3A8'; c.lineWidth = w * .12; for (let i = 0; i < 4; i++) { const sx = L * (.14 + i * .2); if (sx > L - cut - w * .5) break; c.beginPath(); c.moveTo(sx, w * .22); c.quadraticCurveTo(sx + L * .06, 0, sx + L * .12, -w * .28); c.stroke(); }   // the slashes
    c.strokeStyle = 'rgba(120,60,10,.6)'; c.lineWidth = w * .05; for (let i = 0; i < 4; i++) { const sx = L * (.14 + i * .2); if (sx > L - cut - w * .5) break; c.beginPath(); c.moveTo(sx + w * .1, w * .26); c.quadraticCurveTo(sx + L * .07, w * .04, sx + L * .13, -w * .22); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(L * .45, -w * .28, L * .3, w * .07, 0, 0, TAU); c.fill();
    c.restore(); }

  // ---------------- the guard without a rifle, a stack of food boxes on both arms (n boxes); the same suit + mask as game 1 (SQA.guard)
  function guardCarry(c, x, y, r, o = {}) {
    const t = o.t || 0, br = sin(t * 2.2 + x * .01) * .02, cy = y - r, step = o.walk ? sin(t * 9) : 0;
    c.save(); c.translate(x, cy);
    for (const s of [-1, 1]) { c.fillStyle = '#111316'; c.strokeStyle = INK; c.lineWidth = .05 * r; c.beginPath(); c.ellipse(s * .36 * r + s * step * .08 * r, .93 * r - Math.max(0, s * step) * .08 * r, .26 * r, .11 * r, 0, 0, TAU); c.fill(); c.stroke(); }
    c.save(); c.translate(0, -Math.abs(step) * .04 * r); c.scale(1 + br, 1 - br);
    const body = new Path2D(); body.arc(0, 0, r, 0, TAU);
    c.fillStyle = rgrad(c, -.35 * r, -.4 * r, .1 * r, 1.2 * r, [[0, '#F0485A'], [.5, '#C81E32'], [1, '#7A0C1C']]); c.fill(body);
    c.save(); c.clip(body); c.strokeStyle = 'rgba(90,0,15,.5)'; c.lineWidth = .04 * r; for (const [a0, a1] of [[-2.6, -2.0], [-1.1, -.5], [.4, 1.0]]) { c.beginPath(); c.arc(0, -.06 * r, .8 * r, a0, a1); c.stroke(); }
    c.fillStyle = 'rgba(60,0,12,.55)'; c.beginPath(); c.ellipse(0, -.06 * r, .66 * r, .7 * r, 0, 0, TAU); c.fill(); c.restore();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r * 1.035, 0, TAU); c.arc(0, 0, r * .99, 0, TAU, true); c.fill();
    c.fillStyle = grad(c, 0, -.7 * r, 0, .55 * r, [[0, '#3A3D44'], [.35, '#121316'], [1, '#050506']]); c.beginPath(); c.ellipse(0, -.06 * r, .52 * r, .58 * r, 0, 0, TAU); c.fill(); line(c, .04 * r); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-.22 * r, -.38 * r, .14 * r, .06 * r, -.6, 0, TAU); c.fill();
    c.strokeStyle = '#F2F2F2'; c.lineWidth = .05 * r; c.beginPath(); c.arc(0, -.24 * r, .15 * r, 0, TAU); c.stroke();   // ○ on the mask (the box carriers wear the circle)
    c.restore();
    // the stack held in front of the belly: n boxes, the arms around it; o.give 0..1 = the top box moves to o.to (world), carried by the right arm
    const n = o.n || 0, bw = .95 * r, bh = bw * .42 + bw * .11, sx0 = 0, sy0 = .62 * r;
    for (let i = 0; i < n; i++) foodBox(c, sx0, sy0 - i * bh, bw, {});
    for (const s of [-1, 1]) { const hx = s * .55 * r, hy = sy0 - .1 * r; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .3 * r; c.beginPath(); c.moveTo(s * .7 * r, .2 * r); c.quadraticCurveTo(s * .85 * r, .5 * r, hx, hy); c.stroke(); c.strokeStyle = '#B81A2C'; c.lineWidth = .2 * r; c.stroke(); glove(c, hx, hy, .26 * r); }
    c.restore(); }
  const glove = (c, x, y, s) => { c.fillStyle = '#16181C'; line(c, s * .12); c.beginPath(); c.ellipse(x, y, s * .5, s * .42, 0, 0, TAU); c.fill(); c.stroke(); };
  // the guard's arm reaching from the body (world) to a hand point (world), red sleeve + black glove
  function guardArm(c, sx, sy, hx, hy, r) { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .3 * r; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + hx) / 2, (sy + hy) / 2 + .2 * r, hx, hy); c.stroke(); c.strokeStyle = '#B81A2C'; c.lineWidth = .2 * r; c.stroke(); glove(c, hx, hy, .28 * r); c.restore(); }

  // ---------------- the flat-pack box (w × h, lying on its long side, front face), the bunk bed picture on it; open 0..1 = the top flap folds back
  function flatBox(c, x, y, w, h, o = {}) {
    const open = o.open || 0, d = h * .25; c.save(); c.translate(x, y);
    const F = new Path2D(); F.rect(-w / 2, -h, w, h);
    c.fillStyle = grad(c, 0, -h, 0, 0, [[0, '#D7AC70'], [1, '#B7843F']]); c.fill(F); line(c, h * .03); c.stroke(F);
    // the picture: a little bunk bed + «2» people icons, a blue band
    c.fillStyle = '#1D4E9E'; c.fillRect(-w / 2 + w * .05, -h * .22, w * .9, h * .12);
    c.fillStyle = '#FFE14A'; c.fillRect(-w / 2 + w * .05, -h * .22, w * .2, h * .12);
    const px = -w * .2, py = -h * .32, pw = w * .4, ph = h * .55; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(px - pw * .08, py - ph, pw * 1.16, ph * 1.05);
    bunkIcon(c, px, py, pw, ph);
    c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = h * .015; c.strokeRect(px - pw * .08, py - ph, pw * 1.16, ph * 1.05);
    c.fillStyle = '#1D4E9E'; c.font = `900 ${h * .13}px "Arial Black"`; c.textAlign = 'left'; c.fillText('1×', w * .28, -h * .45); c.fillStyle = INK; c.beginPath(); c.arc(w * .4, -h * .68, h * .07, 0, TAU); c.fill(); c.fillRect(w * .36, -h * .62, h * .08, h * .14);   // the «1 person, a hex key» hint
    // the top: the depth band + the flap
    const T = new Path2D(); T.moveTo(-w / 2, -h); T.lineTo(-w / 2 + d, -h - d * .6); T.lineTo(w / 2 + d, -h - d * .6); T.lineTo(w / 2, -h); T.closePath();
    c.fillStyle = open > .05 ? '#5C3A18' : '#C9975A'; c.fill(T); line(c, h * .025); c.stroke(T);
    if (open > .05) { const fy = -h - d * .6 - lerp(0, h * .55, open); const Fl = new Path2D(); Fl.moveTo(-w / 2 + d, -h - d * .6); Fl.lineTo(w / 2 + d, -h - d * .6); Fl.lineTo(w / 2 + d * .6, fy); Fl.lineTo(-w / 2 + d * .6, fy); Fl.closePath(); c.fillStyle = '#E0B47A'; c.fill(Fl); line(c, h * .025); c.stroke(Fl); }
    c.restore(); }
  function bunkIcon(c, x, y, w, h) { c.save(); c.strokeStyle = '#3E4652'; c.lineWidth = w * .06; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.moveTo(x + w, y); c.lineTo(x + w, y - h); c.moveTo(x, y - h * .25); c.lineTo(x + w, y - h * .25); c.moveTo(x, y - h * .7); c.lineTo(x + w, y - h * .7); c.stroke();
    c.fillStyle = '#9AA3B0'; c.fillRect(x, y - h * .36, w, h * .1); c.fillRect(x, y - h * .81, w, h * .1); c.restore(); }

  // ---------------- the hex key: an L, long arm L along angle a from the grip point
  function hexKey(c, x, y, L, a) { c.save(); c.translate(x, y); c.rotate(a); const w = L * .12;
    const K = new Path2D(); K.moveTo(-w / 2, -L * .28); K.lineTo(w / 2, -L * .28); K.lineTo(w / 2, -w / 2); K.lineTo(L, -w / 2); K.lineTo(L, w / 2); K.lineTo(-w / 2, w / 2); K.closePath();
    c.fillStyle = grad(c, 0, -w, 0, w, [[0, '#E8ECF2'], [.5, '#8E96A3'], [1, '#4A505B']]); c.fill(K); line(c, w * .3); c.stroke(K); c.restore(); }
  // the spare bolt: s = length
  function bolt(c, x, y, s, a = 0) { c.save(); c.translate(x, y); c.rotate(a); const w = s * .28;
    c.fillStyle = grad(c, 0, -w, 0, w, [[0, '#F2F4F8'], [.5, '#A4ACB8'], [1, '#5A616D']]);
    const Sh = new Path2D(); Sh.rect(0, -w * .32, s, w * .64); c.fill(Sh); line(c, w * .16); c.stroke(Sh);
    c.strokeStyle = 'rgba(40,45,55,.7)'; c.lineWidth = w * .1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(s * (.25 + i * .12), -w * .32); c.lineTo(s * (.2 + i * .12), w * .32); c.stroke(); }
    const H = new Path2D(); H.rect(-w * .55, -w * .62, w * .6, w * 1.24); c.fillStyle = grad(c, 0, -w, 0, w, [[0, '#FFFFFF'], [1, '#6B7380']]); c.fill(H); line(c, w * .16); c.stroke(H);
    c.restore(); }

  // ---------------- the bunk bed being built — the SAME style as the dorm's beds (fix1): square brushed-steel posts with caps, flat beams with bolt heads,
  // a white sheet + a grey blanket + a white pillow on each bunk, the ladder (one rail + rungs to the right post). Feet at (x, y), width W, height H; st = 0..3:
  // stage 1: the two posts + the top rail; stage 2: the lower beam + mattress + pillow; stage 3: the upper beam + mattress + pillow + the ladder.
  function steel(c, x, y, w, h, vert) {   // one square tube: flat face, a light edge, a dark edge, ink outline
    c.fillStyle = vert ? grad(c, x, 0, x + w, 0, [[0, '#F4F6F8'], [.3, '#D9DDE2'], [.75, '#B3B9C1'], [1, '#868D97']]) : grad(c, 0, y, 0, y + h, [[0, '#F4F6F8'], [.35, '#D6DADF'], [1, '#8E959F']]);
    c.beginPath(); c.roundRect(x, y, w, h, Math.min(w, h) * .18); c.fill(); line(c, 2.6); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); if (vert) { c.moveTo(x + w * .22, y + 4); c.lineTo(x + w * .22, y + h - 4); } else { c.moveTo(x + 4, y + h * .25); c.lineTo(x + w - 4, y + h * .25); } c.stroke(); }
  const boltHead = (c, x, y, s) => { c.fillStyle = grad(c, x - s, y - s, x + s, y + s, [[0, '#FFFFFF'], [1, '#6E7580']]); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); line(c, 1.4); c.stroke(); };
  function bunkMat(c, x0, x1, yTop, H) {   // the mattress on a beam: white sheet (left third) + grey blanket (rest) + the pillow
    const th = H * .065, w = x1 - x0;
    c.fillStyle = grad(c, 0, yTop - th, 0, yTop, [[0, '#FFFFFF'], [1, '#D5D9DF']]); c.beginPath(); c.roundRect(x0, yTop - th, w, th, th * .35); c.fill(); line(c, 2.4); c.stroke();
    const bx = x0 + w * .3; c.fillStyle = grad(c, 0, yTop - th * 1.15, 0, yTop, [[0, '#9EA3AB'], [.5, '#7C828B'], [1, '#5E646D']]);
    c.beginPath(); c.moveTo(bx, yTop + 2); c.quadraticCurveTo(bx - th * .3, yTop - th * .6, bx + th * .2, yTop - th * 1.12); c.lineTo(x1 - th * .2, yTop - th * 1.08); c.quadraticCurveTo(x1 + th * .15, yTop - th * .5, x1, yTop + 2); c.closePath(); c.fill(); line(c, 2.4); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + th * .4, yTop - th * .85); c.lineTo(x1 - th * .5, yTop - th * .85); c.stroke();
    const px = x0 + w * .15, py = yTop - th * 1.35; c.fillStyle = rgrad(c, px - w * .04, py - th * .3, th * .1, w * .14, [[0, '#FFFFFF'], [.7, '#EEF0F3'], [1, '#C9CED5']]);
    c.beginPath(); c.moveTo(px - w * .12, py + th * .4); c.quadraticCurveTo(px - w * .13, py - th * .55, px - w * .02, py - th * .5); c.quadraticCurveTo(px + w * .1, py - th * .6, px + w * .12, py + th * .1); c.quadraticCurveTo(px + w * .1, py + th * .55, px - w * .12, py + th * .4); c.closePath(); c.fill(); line(c, 2.2); c.stroke(); }
  function bunk(c, x, y, W, H, st, o = {}) {
    const tw = W * .06, k = (n) => cl(st - (n - 1)), fly = (u) => (1 - u) * (1 - u), beamH = H * .045;
    c.save(); c.translate(x, y);
    const u1 = k(1); if (u1 > 0) { const dy = fly(u1) * H * .35; c.globalAlpha = cl(u1 * 3);
      steel(c, -tw / 2 - fly(u1) * W * .25, -H + dy, tw, H, 1); steel(c, W - tw / 2 + fly(u1) * W * .25, -H + dy, tw, H, 1);
      steel(c, -tw / 2, -H * .93 + dy, W + tw, beamH * .8, 0);                                                              // the top rail
      for (const px of [-tw / 2, W - tw / 2]) { c.fillStyle = '#C9CED5'; c.beginPath(); c.roundRect(px - 2, -H - 6 + dy, tw + 4, 8, 3); c.fill(); line(c, 2); c.stroke(); }   // the caps
      boltHead(c, 0, -H * .9 + dy, 3.2); boltHead(c, W, -H * .9 + dy, 3.2); boltHead(c, W, -H * .22 + dy, 3.6); c.globalAlpha = 1; }
    const deck = (yy, u) => { const dy = fly(u) * H * .45; c.globalAlpha = cl(u * 3); const yb = -H * yy + dy;
      bunkMat(c, tw / 2, W - tw / 2, yb, H); steel(c, -tw / 2, yb, W + tw, beamH, 0); boltHead(c, tw * .2, yb + beamH / 2, 3.4); boltHead(c, W - tw * .2, yb + beamH / 2, 3.4); c.globalAlpha = 1; };
    const u2 = k(2); if (u2 > 0) deck(.13, u2);
    const u3 = k(3); if (u3 > 0) { deck(.68, u3); const dx = fly(u3) * W * .4; c.globalAlpha = cl(u3 * 3);
      steel(c, W * .76 + dx, -H * .68, tw * .55, H * .68, 1);
      for (let i = 1; i <= 5; i++) steel(c, W * .76 + dx, -H * .68 * i / 6 - 4, W * .24 - tw * .5, 8, 0);
      boltHead(c, W, -H * .27, 3.6); c.globalAlpha = 1; }
    c.restore(); }  // the pile of parts on the floor before they fly in (stage n not started yet): tubes + planks lying flat
  function partsPile(c, x, y, W, st) { c.save(); c.translate(x, y); const n = 3 - Math.ceil(cl(st, 0, 3) - 1e-6);
    for (let i = 0; i < n; i++) { c.fillStyle = grad(c, 0, -8 - i * 12, 0, -i * 12, [[0, '#C9CED5'], [1, '#7D838D']]); c.beginPath(); c.roundRect(-W * .3 + i * 6, -12 - i * 12, W * .6, 11, 4); c.fill(); line(c, 3); c.stroke(); }
    c.restore(); }

  // ---------------- the teacup with its saucer: (x, y) = the saucer's centre on the table; s = the cup radius; o.lift: the cup is drawn elsewhere (in a hand)
  function saucer(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = grad(c, 0, -s * .2, 0, s * .2, [[0, '#FFFFFF'], [1, '#D9DEE8']]); c.beginPath(); c.ellipse(0, 0, s * 1.45, s * .3, 0, 0, TAU); c.fill(); line(c, s * .08); c.stroke();
    c.strokeStyle = '#3B5BAA'; c.lineWidth = s * .05; c.beginPath(); c.ellipse(0, 0, s * 1.15, s * .22, 0, 0, TAU); c.stroke(); c.restore(); }
  function cup(c, x, y, s, o = {}) {   // (x, y) = the bottom centre of the cup; o.tilt rad (drinking), o.tea 0..1 level, o.steam t
    c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
    const B = new Path2D(); B.moveTo(-s, -s * 1.15); B.quadraticCurveTo(-s * .98, -s * .05, -s * .45, 0); B.lineTo(s * .45, 0); B.quadraticCurveTo(s * .98, -s * .05, s, -s * 1.15); B.closePath();
    // the handle (right)
    c.strokeStyle = INK; c.lineWidth = s * .32; c.beginPath(); c.arc(s * 1.02, -s * .65, s * .3, -1.6, 1.3); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .16; c.stroke();
    c.fillStyle = grad(c, -s, 0, s, 0, [[0, '#E7EBF3'], [.35, '#FFFFFF'], [1, '#C4CAD6']]); c.fill(B); line(c, s * .09); c.stroke(B);
    c.strokeStyle = '#3B5BAA'; c.lineWidth = s * .09; c.beginPath(); c.moveTo(-s * .97, -s * .92); c.quadraticCurveTo(0, -s * .78, s * .97, -s * .92); c.stroke();   // blue band
    c.fillStyle = '#3B5BAA'; for (const k of [-.5, 0, .5]) { c.beginPath(); c.arc(k * s, -s * .45, s * .07, 0, TAU); c.fill(); }
    // the rim + the tea
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -s * 1.15, s, s * .22, 0, 0, TAU); c.fill(); line(c, s * .08); c.stroke();
    if ((o.tea ?? 1) > 0) { c.fillStyle = grad(c, 0, -s * 1.3, 0, -s, [[0, '#B46A2A'], [1, '#7A3E12']]); c.beginPath(); c.ellipse(0, -s * 1.13, s * .84, s * .15, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,230,190,.5)'; c.beginPath(); c.ellipse(-s * .3, -s * 1.16, s * .25, s * .04, 0, 0, TAU); c.fill(); }
    c.restore();
    if (o.steam != null) { const t = o.steam; c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = s * .1; c.lineCap = 'round';
      for (let i = 0; i < 2; i++) { const u = (t * .7 + i * .5) % 1, sx = x + (i - .5) * s * .6; c.globalAlpha = sin(u * PI) * .8; c.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - s * 1.3 - u * s * 1.2 - k * s * .14; c[k ? 'lineTo' : 'moveTo'](sx + sin(k * .7 + t * 3 + i) * s * .15, yy); } c.stroke(); }
      c.restore(); } }

  // ---------------- the golden piggy bank: (x, y) = the feet line, s = the body half-length; slot on the back; o.tilt
  function piggy(c, x, y, s, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.tilt || 0); const h = s * .78, by = -s * .2 - h;
    const gold = (y0, y1) => grad(c, 0, y0, 0, y1, [[0, '#FFF1A8'], [.25, '#FFD23E'], [.65, '#E09A12'], [1, '#9A5C06']]);
    // legs
    for (const lx of [-.55, -.2, .25, .6]) { c.fillStyle = gold(-s * .3, 0); c.beginPath(); c.roundRect(lx * s - s * .12, -s * .34, s * .24, s * .34, s * .06); c.fill(); line(c, s * .05); c.stroke(); }
    // the body
    const B = new Path2D(); B.ellipse(0, by + h * .1, s, h, 0, 0, TAU); c.fillStyle = gold(by - h, by + h); c.fill(B); line(c, s * .06); c.stroke(B);
    c.save(); c.clip(B); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-s * .3, by - h * .45, s * .45, h * .16, -.15, 0, TAU); c.fill();
    c.fillStyle = 'rgba(120,60,0,.25)'; c.beginPath(); c.ellipse(s * .2, by + h * .85, s * .95, h * .35, 0, 0, TAU); c.fill(); c.restore();
    // the ear, the snout, the eye, the tail (the head on the right)
    c.fillStyle = gold(by - h * 1.2, by - h * .4); c.beginPath(); c.moveTo(s * .45, by - h * .6); c.lineTo(s * .62, by - h * 1.15); c.lineTo(s * .8, by - h * .5); c.closePath(); c.fill(); line(c, s * .05); c.stroke();
    c.fillStyle = gold(by - h * .3, by + h * .4); c.beginPath(); c.ellipse(s * 1.02, by + h * .12, s * .2, h * .3, 0, 0, TAU); c.fill(); line(c, s * .05); c.stroke();
    c.fillStyle = '#7A4600'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(s * 1.05, by + h * .12 + k * h * .1, s * .04, h * .06, 0, 0, TAU); c.fill(); }
    c.fillStyle = INK; c.beginPath(); c.arc(s * .66, by - h * .12, s * .065, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(s * .64, by - h * .15, s * .02, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = s * .09; c.beginPath(); c.moveTo(-s * .98, by); c.bezierCurveTo(-s * 1.25, by - h * .2, -s * 1.05, by - h * .55, -s * 1.22, by - h * .55); c.stroke(); c.strokeStyle = '#E8A817'; c.lineWidth = s * .05; c.stroke();
    // the slot on the back + the ring for the cable
    c.fillStyle = '#4A2A00'; c.beginPath(); c.roundRect(-s * .3, by - h * .98, s * .5, s * .07, s * .03); c.fill();
    c.strokeStyle = INK; c.lineWidth = s * .1; c.beginPath(); c.arc(0, by - h * 1.12, s * .12, 0, TAU); c.stroke(); c.strokeStyle = '#D9A21C'; c.lineWidth = s * .05; c.stroke();
    // sparkles
    if (o.t != null) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const u = (o.t * .9 + i * .27) % 1, a = sin(u * PI); const px = (-.7 + i * .45) * s, py = by - h * (.3 + .25 * (i % 2)); c.fillStyle = `rgba(255,250,210,${.9 * a})`; c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? s * .03 : s * .14 * a; c.lineTo(px + cos(k * PI / 4) * rr, py + sin(k * PI / 4) * rr); } c.closePath(); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    c.restore();
    return { top: [x, y + by - h * 1.24] }; }
  // a banknote (green, with a ring): centre, size, angle, flip 0..1 (its width shrinks as it turns)
  function note(c, x, y, s, a, flip = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(Math.max(.08, Math.abs(flip)), 1); const w = s * 2.1, h = s;
    c.fillStyle = grad(c, 0, -h / 2, 0, h / 2, [[0, '#B9E6A6'], [1, '#5FA65A']]); c.fillRect(-w / 2, -h / 2, w, h); line(c, s * .08); c.strokeRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = '#2F6B33'; c.lineWidth = s * .07; c.strokeRect(-w * .42, -h * .36, w * .84, h * .72); c.beginPath(); c.arc(0, 0, h * .24, 0, TAU); c.stroke(); c.restore(); }

  // ---------------- fix1: the dining room with a SHORTER table, for a medium shot: squid_dinner_ai.png (2048×1152) without its middle — left [0, A] + right [B, 2048]
  // joined at the two green pilasters (a 40 px cross-fade), rows Y0..Y0+630 → 1120×630 → 1920×1080 (×1.714). World x = xi·S (xi ≤ A) or (xi − B + A)·S; y = (yi − Y0)·S.
  const DM = { A: 560, B: 1488, Y0: 330, BL: 40 };
  let dmCanvas = null;
  function dinnerMid() { if (dmCanvas) return dmCanvas; const im = IMG.dinner, { A, B, Y0, BL } = DM, Wc = A + (im.width - B), Hc = Wc * 9 / 16, S = 1920 / Wc;
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const g = cv.getContext('2d');
    g.drawImage(im, 0, Y0, A, Hc, 0, 0, A * S, 1080);
    const tv = document.createElement('canvas'); tv.width = 1920; tv.height = 1080; const h = tv.getContext('2d'); const x0 = (A - BL) * S;
    h.drawImage(im, B - BL, Y0, im.width - B + BL, Hc, x0, 0, (im.width - B + BL) * S, 1080);
    h.globalCompositeOperation = 'destination-in'; const m = h.createLinearGradient(x0, 0, x0 + BL * S, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); h.fillStyle = m; h.fillRect(x0, 0, 1920 - x0, 1080);
    g.drawImage(tv, 0, 0); return dmCanvas = cv; }

  return { IMG, load, dinnerMid, DM, foodBox, egg, baguette, guardCarry, guardArm, flatBox, hexKey, bolt, bunk, partsPile, saucer, cup, piggy, note, grad, rgrad };
})();
