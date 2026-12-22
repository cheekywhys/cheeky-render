// d2/fu_props2.js — fusion_1 fix1: props after the drop. USA (bald eagle, fighter jets, dollars, burger), Germany (pickelhaube,
// monocle, supercar 3/4, beer mug), USSR (white fur ushanka, coat with shoulders, cigar, heavy missile, tank 3/4, distant blast),
// China (smaller dǒulì, serpent dragon, money hand, fireworks). Ball props take (c, r, b) in ball coordinates; world props take px.
window.FUQ = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, grad = FUF.grad;
  const ol = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };

  // ================= USA =================
  // a bald eagle perched (white head, dark brown body, yellow beak & talons), wings half open and beating (flap = phase), landing k
  function baldEagle(c, x, y, s, flap, o = {}) {
    c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); c.lineJoin = 'round'; c.lineCap = 'round';
    const lw = s * .02, f = sin(flap);
    const wing = (sd) => { c.save(); c.translate(sd * s * .12, -s * .25); c.rotate(sd * (-.5 - .55 * f)); c.scale(sd, 1);
      for (let i = 0; i < 6; i++) { const L = s * (.62 - i * .05); c.save(); c.rotate(-.9 + i * .16); c.beginPath(); c.moveTo(0, -s * .03); c.quadraticCurveTo(L * .6, -s * .06, L, 0); c.quadraticCurveTo(L * .6, s * .05, 0, s * .04); c.closePath(); c.fillStyle = i < 3 ? '#2A170C' : '#3E2512'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.restore(); }
      c.beginPath(); c.moveTo(0, s * .06); c.quadraticCurveTo(s * .25, -s * .2, s * .42, -s * .28); c.quadraticCurveTo(s * .3, -s * .02, s * .05, s * .12); c.closePath(); c.fillStyle = grad(c, 0, 0, s * .4, -s * .25, [[0, '#5A3418'], [1, '#2E1A0C']]); c.fill(); c.lineWidth = lw * 1.2; c.stroke();
      c.restore(); };
    wing(-1);
    c.beginPath(); c.ellipse(0, -s * .12, s * .17, s * .27, 0, 0, TAU); c.fillStyle = grad(c, -s * .15, 0, s * .15, 0, [[0, '#5E3A1C'], [1, '#2A170C']]); c.fill(); ol(c, lw * 1.2);
    c.beginPath(); c.moveTo(-s * .1, s * .1); c.lineTo(-s * .16, s * .3); c.lineTo(0, s * .22); c.lineTo(s * .16, s * .3); c.lineTo(s * .1, s * .1); c.closePath(); c.fillStyle = '#F4F1EA'; c.fill(); ol(c, lw);   // white tail
    for (const lx of [-s * .07, s * .07]) { c.strokeStyle = INK; c.lineWidth = s * .05; c.beginPath(); c.moveTo(lx, s * .1); c.lineTo(lx, s * .2); c.stroke(); c.strokeStyle = '#F2B630'; c.lineWidth = s * .03; c.stroke();
      for (const a of [-.7, 0, .7]) { c.strokeStyle = INK; c.lineWidth = s * .022; c.beginPath(); c.moveTo(lx, s * .2); c.lineTo(lx + Math.sin(a) * s * .07, s * .25); c.stroke(); } }
    wing(1);
    // white head, heavy brow, hooked yellow beak (turned toward the camera-right)
    c.beginPath(); c.ellipse(s * .03, -s * .43, s * .15, s * .13, 0, 0, TAU); c.fillStyle = grad(c, 0, -s * .55, 0, -s * .3, [[0, '#FFFFFF'], [1, '#D8D6D0']]); c.fill(); ol(c, lw * 1.2);
    c.beginPath(); c.moveTo(s * .12, -s * .46); c.quadraticCurveTo(s * .3, -s * .48, s * .28, -s * .36); c.quadraticCurveTo(s * .25, -s * .4, s * .2, -s * .38); c.lineTo(s * .12, -s * .38); c.closePath(); c.fillStyle = grad(c, s * .12, -s * .48, s * .28, -s * .36, [[0, '#FFD23A'], [1, '#D99A10']]); c.fill(); ol(c, lw);
    c.fillStyle = '#FFE070'; c.beginPath(); c.ellipse(s * .06, -s * .45, s * .028, s * .022, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * .065, -s * .45, s * .013, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = s * .025; c.beginPath(); c.moveTo(-s * .01, -s * .5); c.lineTo(s * .1, -s * .47); c.stroke();
    c.restore();
  }
  // an F-16-like fighter seen from above at an angle; flies along `ang` (rad, 0 = right); contrail of length `trail`
  function jet(c, x, y, s, ang, t, trail = 600) {
    c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
    // contrails (two lines from the wingtips) + afterburner
    c.save(); c.globalCompositeOperation = 'lighter'; for (const wy of [-.36, .36]) { const g = c.createLinearGradient(-s * .5, 0, -s * .5 - trail, 0); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = s * .05; c.beginPath(); c.moveTo(-s * .2, wy * s); c.lineTo(-s * .2 - trail, wy * s * 1.2); c.stroke(); }
    const fl = 1 + .3 * sin(t * 50); c.fillStyle = 'rgba(255,170,60,.9)'; c.beginPath(); c.moveTo(-s * .5, -s * .05); c.lineTo(-s * (.5 + .35 * fl), 0); c.lineTo(-s * .5, s * .05); c.fill(); c.fillStyle = 'rgba(150,200,255,.9)'; c.beginPath(); c.moveTo(-s * .5, -s * .03); c.lineTo(-s * (.5 + .18 * fl), 0); c.lineTo(-s * .5, s * .03); c.fill(); c.restore();
    const body = grad(c, 0, -s * .1, 0, s * .1, [[0, '#C9D0DA'], [.5, '#8E98A6'], [1, '#5A6370']]);
    c.beginPath(); c.moveTo(s * .1, -s * .06); c.lineTo(-s * .2, -s * .42); c.lineTo(-s * .3, -s * .42); c.lineTo(-s * .2, -s * .06); c.closePath(); c.fillStyle = body; c.fill(); ol(c, s * .015);
    c.beginPath(); c.moveTo(s * .1, s * .06); c.lineTo(-s * .2, s * .42); c.lineTo(-s * .3, s * .42); c.lineTo(-s * .2, s * .06); c.closePath(); c.fill(); ol(c, s * .015);
    c.beginPath(); c.moveTo(-s * .35, -s * .05); c.lineTo(-s * .5, -s * .2); c.lineTo(-s * .52, -s * .05); c.closePath(); c.fill(); ol(c, s * .012); c.beginPath(); c.moveTo(-s * .35, s * .05); c.lineTo(-s * .5, s * .2); c.lineTo(-s * .52, s * .05); c.closePath(); c.fill(); ol(c, s * .012);
    c.beginPath(); c.moveTo(s * .55, 0); c.quadraticCurveTo(s * .3, -s * .08, -s * .5, -s * .055); c.lineTo(-s * .5, s * .055); c.quadraticCurveTo(s * .3, s * .08, s * .55, 0); c.closePath(); c.fillStyle = body; c.fill(); ol(c, s * .018);
    c.beginPath(); c.ellipse(s * .22, 0, s * .12, s * .035, 0, 0, TAU); c.fillStyle = grad(c, s * .1, -s * .03, s * .3, s * .03, [[0, '#FFE7A0'], [.5, '#C78A2A'], [1, '#5A3A10']]); c.fill(); ol(c, s * .01);
    c.fillStyle = '#B22234'; c.fillRect(-s * .26, -s * .3, s * .04, s * .06); c.fillStyle = '#3C3B6E'; c.fillRect(-s * .26, s * .24, s * .04, s * .06);
    c.restore();
  }
  // a 100-dollar bill (tumbling: flipK = squash)
  function dollar(c, x, y, s, rot, flipK = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, flipK); const w = s, h = s * .43;
    c.fillStyle = grad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, '#CFE3C0'], [.5, '#9CC28A'], [1, '#6E9A5E']]); c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = '#2E5A2A'; c.lineWidth = s * .025; c.strokeRect(-w / 2 + s * .03, -h / 2 + s * .03, w - s * .06, h - s * .06);
    c.fillStyle = '#E8F2DD'; c.beginPath(); c.ellipse(0, 0, h * .32, h * .38, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4A7A42'; c.beginPath(); c.arc(0, -h * .05, h * .12, 0, TAU); c.fill(); c.fillRect(-h * .14, h * .07, h * .28, h * .2);
    c.fillStyle = '#2E5A2A'; c.font = `900 ${s * .13}px "Arial Black", Arial`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('100', -w * .36, -h * .12); c.fillText('100', w * .36, h * .32);
    c.lineWidth = s * .015; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
    c.restore();
  }
  // a classic burger seen from the side (fix2): sesame top bun, lettuce, a cheese slice with corners hanging down, a juicy patty,
  // tomato, bottom bun. (x, y) = centre, s = width; bite = 0..1 → a bitten notch on the RIGHT edge (toward the mouth)
  function burger(c, x, y, s, bite, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
    if (bite > 0) { const P = new Path2D(); P.rect(-s * 2, -s * 2, s * 4, s * 4); for (const [bx, by, br] of [[.52, -.24, .14], [.57, -.04, .15], [.53, .17, .14]]) P.arc(bx * s, by * s, br * s * bite, 0, TAU); c.clip(P, 'evenodd'); }
    const lw = s * .026, w = s * .5;
    // bottom bun
    c.beginPath(); c.moveTo(-w * .95, s * .13); c.lineTo(w * .95, s * .13); c.quadraticCurveTo(w, s * .3, w * .8, s * .32); c.lineTo(-w * .8, s * .32); c.quadraticCurveTo(-w, s * .3, -w * .95, s * .13); c.closePath();
    c.fillStyle = grad(c, 0, s * .13, 0, s * .32, [[0, '#F0B060'], [1, '#B86A26']]); c.fill(); ol(c, lw);
    // tomato
    c.beginPath(); c.moveTo(-w * .9, s * .07); c.quadraticCurveTo(0, s * .04, w * .9, s * .07); c.quadraticCurveTo(w * .96, s * .11, w * .9, s * .14); c.lineTo(-w * .9, s * .14); c.quadraticCurveTo(-w * .96, s * .11, -w * .9, s * .07); c.closePath();
    c.fillStyle = '#E33A2A'; c.fill(); ol(c, lw * .7);
    // patty
    c.beginPath(); c.moveTo(-w * .98, -s * .05); c.quadraticCurveTo(-w * 1.04, s * .02, -w * .98, s * .08); c.lineTo(w * .98, s * .08); c.quadraticCurveTo(w * 1.04, s * .02, w * .98, -s * .05); c.closePath();
    c.fillStyle = grad(c, 0, -s * .05, 0, s * .08, [[0, '#7A3A18'], [.5, '#55240C'], [1, '#2E1206']]); c.fill(); ol(c, lw);
    c.fillStyle = 'rgba(180,100,50,.6)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-w * .9 + hash(i * 3) * w * 1.8, -s * .03 + hash(i * 7) * s * .09, s * .01, 0, TAU); c.fill(); }
    // cheese slice: a band with the corners hanging down over the patty
    c.beginPath(); c.moveTo(-w * 1.02, -s * .1); c.lineTo(w * 1.02, -s * .1); c.lineTo(w * 1.0, -s * .05); c.lineTo(w * .78, s * .07); c.lineTo(w * .6, -s * .05); c.lineTo(-w * .55, -s * .05); c.lineTo(-w * .75, s * .09); c.lineTo(-w * .98, -s * .05); c.closePath();
    c.fillStyle = grad(c, 0, -s * .1, 0, s * .08, [[0, '#FFD54A'], [1, '#F2A41A']]); c.fill(); ol(c, lw * .8);
    // lettuce: a wavy green frill
    c.beginPath(); c.moveTo(-w * 1.05, -s * .1); for (let i = 0; i <= 12; i++) { const xx = -w * 1.05 + i * w * 2.1 / 12; c.quadraticCurveTo(xx - w * .09, -s * (.05 + .04 * (i % 2)), xx, -s * .1); } c.lineTo(w * .95, -s * .17); c.lineTo(-w * .95, -s * .17); c.closePath();
    c.fillStyle = '#5DBE3A'; c.fill(); ol(c, lw * .8);
    // top bun dome + sesame
    c.beginPath(); c.moveTo(-w * .98, -s * .13); c.bezierCurveTo(-w * 1.0, -s * .52, w * 1.0, -s * .52, w * .98, -s * .13); c.quadraticCurveTo(0, -s * .1, -w * .98, -s * .13); c.closePath();
    c.fillStyle = grad(c, -w, -s * .45, w, -s * .1, [[0, '#F8C878'], [.5, '#E3923C'], [1, '#B05E1E']]); c.fill(); ol(c, lw);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-w * .35, -s * .36, w * .3, s * .05, -.25, 0, TAU); c.fill();
    c.fillStyle = '#FFF4D8'; c.strokeStyle = 'rgba(120,70,20,.5)'; c.lineWidth = s * .004;
    for (let i = 0; i < 13; i++) { const sx = -w * .75 + hash(i * 2 + 1) * w * 1.5, sy = -s * (.2 + .18 * hash(i * 5 + 2)) * (1 - Math.abs(sx) / w * .5); c.beginPath(); c.ellipse(sx, sy, s * .022, s * .011, hash(i) * 3, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }

  // ================= GERMANY =================
  // pickelhaube: glossy black leather dome, gold spike, gold front plate (eagle), visor brim; small, on the crown
  const pickelhaube = (t, k = 1) => (c, r) => {
    if (k <= 0) return; c.save(); c.translate(0, -.9 * r); c.rotate(-.05 + .015 * sin(t * 3)); c.scale(k * .85, k * .85); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-.5 * r, .05 * r); c.quadraticCurveTo(-.55 * r, -.52 * r, 0, -.55 * r); c.quadraticCurveTo(.55 * r, -.52 * r, .5 * r, .05 * r); c.closePath();
    c.fillStyle = grad(c, -.5 * r, -.5 * r, .5 * r, .1 * r, [[0, '#4A4A52'], [.35, '#141418'], [1, '#050506']]); c.fill(); ol(c, .045 * r);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-.22 * r, -.36 * r, .08 * r, .2 * r, -.5, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-.62 * r, .06 * r); c.quadraticCurveTo(-.5 * r, .2 * r, -.2 * r, .14 * r); c.lineTo(-.2 * r, .04 * r); c.closePath(); c.fillStyle = '#0B0B0E'; c.fill(); ol(c, .035 * r);   // visor
    const gold = grad(c, -.1 * r, -1.0 * r, .1 * r, -.5 * r, [[0, '#FFF0A8'], [.5, '#E2A92C'], [1, '#8A5A10']]);
    c.beginPath(); c.moveTo(-.12 * r, -.52 * r); c.lineTo(.12 * r, -.52 * r); c.lineTo(.08 * r, -.62 * r); c.lineTo(0, -1.0 * r); c.lineTo(-.08 * r, -.62 * r); c.closePath(); c.fillStyle = gold; c.fill(); ol(c, .03 * r);
    c.beginPath(); c.ellipse(0, -.53 * r, .16 * r, .05 * r, 0, 0, TAU); c.fill(); ol(c, .025 * r);
    c.beginPath(); c.moveTo(0, -.42 * r); c.quadraticCurveTo(.2 * r, -.38 * r, .18 * r, -.12 * r); c.quadraticCurveTo(.1 * r, .02 * r, 0, .04 * r); c.quadraticCurveTo(-.1 * r, .02 * r, -.18 * r, -.12 * r); c.quadraticCurveTo(-.2 * r, -.38 * r, 0, -.42 * r); c.closePath();
    c.fillStyle = grad(c, -.2 * r, -.4 * r, .2 * r, 0, [[0, '#FFF0A8'], [.5, '#E2A92C'], [1, '#9A6A14']]); c.fill(); ol(c, .025 * r);
    c.fillStyle = 'rgba(90,50,5,.7)'; c.beginPath(); c.moveTo(0, -.32 * r); c.lineTo(.1 * r, -.22 * r); c.lineTo(.04 * r, -.18 * r); c.lineTo(0, -.06 * r); c.lineTo(-.04 * r, -.18 * r); c.lineTo(-.1 * r, -.22 * r); c.closePath(); c.fill();
    c.restore();
  };
  // monocle over the ball's left eye (screen right): gold rim, glass glint, a chain swinging down
  const monocle = (t) => (c, r) => {
    const ex = .3 * r, ey = -.12 * r; c.save(); c.lineCap = 'round';
    c.strokeStyle = '#C8961E'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(ex + .2 * r, ey + .1 * r); c.quadraticCurveTo(ex + .3 * r + .05 * r * sin(t * 3), ey + .5 * r, ex + .45 * r, ey + .62 * r); c.stroke();
    c.fillStyle = 'rgba(200,230,255,.22)'; c.beginPath(); c.arc(ex, ey, .24 * r, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .06 * r; c.stroke(); c.strokeStyle = grad(c, ex - .2 * r, ey - .2 * r, ex + .2 * r, ey + .2 * r, [[0, '#FFF0A8'], [1, '#9A6A14']]); c.lineWidth = .035 * r; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .025 * r; c.beginPath(); c.arc(ex, ey, .17 * r, 3.6, 4.4); c.stroke();
    c.restore();
  };
  // a supercar in 3/4 front view (towards the camera, slightly left): (x, y) = ground centre under the front, s = width.
  // drift = 0..1 (body turned sideways), spin = wheel phase, smoke/fire from the tyres
  function supercar(c, x, y, s, o = {}) {
    const t = o.t || 0, dr = o.drift || 0;
    c.save(); c.translate(x, y); c.rotate(-.04 + dr * .12); c.lineJoin = 'round';
    const lw = s * .012;
    c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, 0, s * .6, s * .08, 0, 0, TAU); c.fill();
    // rear wheels (behind), side body (right), hood, windscreen, front fascia
    const wheel = (wx, wy, ww, wh) => { c.beginPath(); c.ellipse(wx, wy, ww, wh, 0, 0, TAU); c.fillStyle = '#111114'; c.fill(); ol(c, lw);
      c.save(); c.translate(wx, wy); c.scale(ww / wh, 1); c.rotate(o.spin || 0); c.strokeStyle = '#B8BEC8'; c.lineWidth = wh * .12; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -wh * .62); c.stroke(); } c.fillStyle = '#D8DDE5'; c.beginPath(); c.arc(0, 0, wh * .15, 0, TAU); c.fill(); c.restore(); };
    wheel(s * .42, -s * .07, s * .05, s * .1);
    const side = new Path2D(); side.moveTo(s * .28, -s * .02); side.lineTo(s * .62, -s * .1); side.lineTo(s * .64, -s * .2); side.lineTo(s * .45, -s * .26); side.lineTo(s * .24, -s * .2); side.closePath();
    c.fillStyle = grad(c, s * .3, -s * .25, s * .6, 0, [[0, '#B8121E'], [1, '#5A060C']]); c.fill(side); c.stroke(side);
    const hood = new Path2D(); hood.moveTo(-s * .5, -s * .14); hood.lineTo(s * .3, -s * .18); hood.lineTo(s * .45, -s * .26); hood.lineTo(-s * .2, -s * .3); hood.closePath();
    c.fillStyle = grad(c, -s * .4, -s * .3, s * .3, -s * .14, [[0, '#FF4A4A'], [.5, '#D8141E'], [1, '#8A0A12']]); c.fill(hood); c.stroke(hood);
    const wsP = new Path2D(); wsP.moveTo(-s * .2, -s * .3); wsP.lineTo(s * .45, -s * .26); wsP.lineTo(s * .36, -s * .36); wsP.lineTo(-s * .1, -s * .39); wsP.closePath();
    c.fillStyle = grad(c, 0, -s * .39, 0, -s * .26, [[0, '#30384A'], [1, '#0A0E18']]); c.fill(wsP); c.stroke(wsP);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-s * .1, -s * .37); c.lineTo(0, -s * .37); c.lineTo(-s * .1, -s * .29); c.lineTo(-s * .17, -s * .3); c.closePath(); c.fill();
    const fr = new Path2D(); fr.moveTo(-s * .58, -s * .02); fr.lineTo(s * .28, -s * .02); fr.lineTo(s * .3, -s * .18); fr.lineTo(-s * .5, -s * .14); fr.closePath();
    c.fillStyle = grad(c, 0, -s * .18, 0, 0, [[0, '#C8101C'], [1, '#6A060C']]); c.fill(fr); c.stroke(fr);
    c.fillStyle = '#0B0B10'; c.beginPath(); c.moveTo(-s * .4, -s * .03); c.lineTo(s * .15, -s * .04); c.lineTo(s * .13, -s * .09); c.lineTo(-s * .36, -s * .08); c.closePath(); c.fill(); ol(c, lw * .8);
    c.strokeStyle = 'rgba(120,120,130,.6)'; c.lineWidth = lw; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(-s * .4 + i * s * .07, -s * .03); c.lineTo(-s * .36 + i * s * .065, -s * .08); c.stroke(); }
    for (const [hx, w] of [[-s * .46, s * .12], [s * .14, s * .1]]) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(hx + w / 2, -s * .12, 2, hx + w / 2, -s * .12, s * .2); g.addColorStop(0, 'rgba(255,255,230,.9)'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.fillRect(hx - s * .2, -s * .32, w + s * .4, s * .4); c.restore();
      c.fillStyle = '#FFFFF0'; c.beginPath(); c.moveTo(hx, -s * .1); c.lineTo(hx + w, -s * .12); c.lineTo(hx + w * .9, -s * .14); c.lineTo(hx + w * .05, -s * .12); c.closePath(); c.fill(); ol(c, lw * .7); }
    // front wheels (towards us)
    wheel(-s * .5, -s * .01, s * .08, s * .11); wheel(s * .26, -s * .02, s * .07, s * .1);
    // tyre smoke + fire
    if (o.smoke > 0) for (let i = 0; i < 12; i++) { const ph = (t * 1.4 + i / 12) % 1, wx = (i % 2 ? s * .3 : -s * .55) + (i % 2 ? 1 : -1) * ph * s * .5, wy = -ph * s * .3; c.fillStyle = `rgba(215,215,225,${.55 * (1 - ph) * o.smoke})`; c.beginPath(); c.arc(wx, wy, s * (.06 + ph * .16), 0, TAU); c.fill(); }
    if (o.sparks > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const ph = (t * 3.2 + hash(i)) % 1, wx = i % 2 ? s * .3 : -s * .5, a = -.35 - .5 * hash(i * 3), d = ph * s * (.4 + .4 * hash(i * 5)); c.strokeStyle = `rgba(255,${200 + 50 * hash(i) | 0},120,${o.sparks * (1 - ph)})`; c.lineWidth = s * .008; c.beginPath(); c.moveTo(wx + cos(a) * d, s * .01 + sin(a) * d + ph * ph * s * .2); c.lineTo(wx + cos(a) * (d + s * .06), s * .01 + sin(a) * (d + s * .06) + ph * ph * s * .2); c.stroke(); } c.restore(); }
    c.restore();
  }
  // a big beer mug (glass, golden beer, rising bubbles, a foam head running over); tilt; foam blobs flying at the camera (fly 0..1)
  function beerMug(c, x, y, s, tilt, t, fly = 0) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.lineJoin = 'round';
    const w = s * .5, h = s;
    c.beginPath(); c.moveTo(w * .5, -h * .3); c.bezierCurveTo(w * 1.05, -h * .32, w * 1.05, h * .25, w * .5, h * .22); c.lineWidth = s * .1; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * .06; c.strokeStyle = 'rgba(220,235,245,.85)'; c.stroke();
    c.beginPath(); c.moveTo(-w / 2, -h * .42); c.lineTo(w / 2, -h * .42); c.lineTo(w * .46, h * .42); c.quadraticCurveTo(0, h * .48, -w * .46, h * .42); c.closePath();
    c.save(); c.clip(); c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, [[0, '#FFD34A'], [.5, '#F2A51A'], [1, '#B86A08']]); c.fillRect(-w, -h, 2 * w, 2 * h);
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 14; i++) { const ph = (t * .8 + hash(i)) % 1; c.beginPath(); c.arc(-w * .4 + hash(i * 3) * w * .8, h * .4 - ph * h * .8, s * .01 * (1 + hash(i * 7)), 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-w * .38, -h * .4, w * .12, h * .8); c.restore();
    c.lineWidth = s * .03; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = s * .012; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * .2, -h * .38); c.lineTo(i * w * .19, h * .38); c.stroke(); }
    // foam head
    c.fillStyle = '#FFFBF0'; c.strokeStyle = INK; c.lineWidth = s * .025;
    const bumps = [[-.42, -.46, .14], [-.2, -.53, .16], [.05, -.55, .17], [.28, -.52, .15], [.46, -.45, .12], [.52, -.35, .09], [-.5, -.36, .08]];
    for (const [bx, by, br] of bumps) { c.beginPath(); c.arc(bx * w * 1.0, by * h * 1.0, br * s * .5 * (1 + .05 * sin(t * 6 + bx * 9)), 0, TAU); c.stroke(); }
    for (const [bx, by, br] of bumps) { c.beginPath(); c.arc(bx * w * 1.0, by * h * 1.0, br * s * .5 * (1 + .05 * sin(t * 6 + bx * 9)), 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(w * .4, -h * .42); c.quadraticCurveTo(w * .55, -h * .2, w * .48, -h * .05); c.lineTo(w * .4, -h * .1); c.closePath(); c.fill();   // foam running down
    c.restore();
    if (fly > 0) for (let i = 0; i < 7; i++) { const p = cl(fly - i * .05); if (p <= 0 || p >= 1) continue; const a = -1.4 + hash(i) * 1.2, d = p * s * (1.4 + hash(i * 3)), sc = 1 + p * 3.5;
      const bx = x + cos(a) * d * .5, by = y - s * .5 + sin(a) * d * .6 + p * p * s * .6; c.save(); c.globalAlpha = 1 - p * .6; c.fillStyle = '#FFFBF0'; c.strokeStyle = 'rgba(30,20,40,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, s * .05 * sc, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  }

  // ================= USSR =================
  // ragged fur outline: a closed polygon with small jagged tufts (white/cream fur like the reference)
  function furPath(pts, amp, seed = 0) {
    const P = new Path2D(), n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, m = Math.max(2, Math.round(d / (amp * 1.3)));
      for (let j = 0; j < m; j++) { const u = j / m, x = a[0] + dx * u, y = a[1] + dy * u, h = amp * (.4 + .9 * hash(i * 31 + j * 7 + seed)); if (!i && !j) P.moveTo(x, y); else P.lineTo(x + dy / d * h * .4, y - dx / d * h * .4);
        P.lineTo(x + dx / m * .5 + dy / d * h, y + dy / m * .5 - dx / d * h); } }
    P.closePath(); return P;
  }
  // white fur ushanka (the reference): fluffy ragged crown and front flap, a seam, a red enamel star; sits on the crown, small
  const ushanka = (t) => (c, r) => {
    c.save(); c.translate(0, -1.0 * r); c.scale(.9, .9); c.rotate(.04 * sin(t * 1.8));
    const fur = (pts, a, seed) => { const P = furPath(pts, a, seed); c.fillStyle = grad(c, 0, -.7 * r, .2 * r, .3 * r, [[0, '#FFFDF6'], [.6, '#E6DCCB'], [1, '#B3A58E']]); c.fill(P); c.lineWidth = .03 * r; c.strokeStyle = '#4A3E30'; c.stroke(P);
      c.save(); c.clip(P); c.strokeStyle = 'rgba(140,120,95,.45)'; c.lineWidth = .018 * r; for (let i = 0; i < 26; i++) { const x = (hash(i + seed) - .5) * 1.8 * r, y = -.7 * r + hash(i * 3 + seed) * r; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + .04 * r, y + .04 * r, x + .02 * r, y + .09 * r); c.stroke(); } c.restore(); };
    for (const s of [-1, 1]) fur([[s * .62 * r, -.1 * r], [s * .98 * r, -.16 * r + .02 * r * sin(t * 3 + s)], [s * 1.02 * r, .14 * r], [s * .72 * r, .2 * r]], .05 * r, s > 0 ? 3 : 9);
    fur([[-.66 * r, .02 * r], [-.7 * r, -.4 * r], [-.4 * r, -.7 * r], [0, -.76 * r], [.4 * r, -.7 * r], [.7 * r, -.4 * r], [.66 * r, .02 * r]], .055 * r, 1);
    c.strokeStyle = 'rgba(90,75,55,.6)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.5 * r, -.3 * r); c.quadraticCurveTo(0, -.5 * r, .5 * r, -.3 * r); c.stroke();
    const fp = []; for (let i = 0; i <= 8; i++) { const u = -1 + 2 * i / 8; fp.push([u * .82 * r, (-.36 + .1 * u * u) * r]); } for (let i = 8; i >= 0; i--) { const u = -1 + 2 * i / 8; fp.push([u * .86 * r, (.16 + .04 * u * u) * r]); }
    fur(fp, .06 * r, 5);
    c.fillStyle = grad(c, 0, -.3 * r, 0, 0, [[0, '#E8352A'], [1, '#9A0E0A']]); star(c, 0, -.11 * r, .16 * r); c.fill(); c.lineWidth = .022 * r; c.strokeStyle = '#5A0A06'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; star(c, -.03 * r, -.14 * r, .06 * r); c.fill();
    c.restore();
  };
  // a heavy greatcoat UNDER the ball: shoulders wider than the ball, lapels, buttons, medals; a fur collar hugging the ball's base (front)
  let coatCv = null;
  const coatUnder = (t) => (c0, r) => {
    // drawn on its own canvas, then faded out downward (a bust that melts into the smoke above the bottom zone)
    const W = Math.ceil(3.4 * r), H = Math.ceil(1.1 * r); if (!coatCv || coatCv.width !== W || coatCv.height !== H) { coatCv = document.createElement('canvas'); coatCv.width = W; coatCv.height = H; }
    const c = coatCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.translate(1.7 * r, -.5 * r);
    c.save(); c.lineJoin = 'round';
    const P = new Path2D(); P.moveTo(-1.32 * r, 1.2 * r); P.quadraticCurveTo(-1.38 * r, .8 * r, -.85 * r, .62 * r); P.quadraticCurveTo(0, .5 * r, .85 * r, .62 * r); P.quadraticCurveTo(1.38 * r, .8 * r, 1.32 * r, 1.2 * r); P.lineTo(1.4 * r, 2.4 * r); P.lineTo(-1.4 * r, 2.4 * r); P.closePath();
    c.fillStyle = grad(c, -1.4 * r, .6 * r, 1.4 * r, 2 * r, [[0, '#6E6248'], [.5, '#4A412E'], [1, '#2A2418']]); c.fill(P); c.lineWidth = .05 * r; c.strokeStyle = INK; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(20,15,8,.5)'; c.lineWidth = .025 * r; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .2 * r, .9 * r); c.quadraticCurveTo(s * .45 * r, 1.3 * r, s * .25 * r, 2.3 * r); c.stroke(); c.beginPath(); c.moveTo(s * 1.1 * r, .85 * r); c.quadraticCurveTo(s * 1.2 * r, 1.5 * r, s * 1.05 * r, 2.3 * r); c.stroke(); }
    c.fillStyle = 'rgba(255,200,140,.12)'; c.fillRect(-1.6 * r, .6 * r, .6 * r, 1.8 * r); c.restore();
    c.fillStyle = '#C9A030'; for (const y of [1.15, 1.45, 1.75]) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .3 * r, y * r, .045 * r, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke(); }
    for (let i = 0; i < 5; i++) { const mx = (-1.0 + i * .14) * r, my = (.84 + (i % 2) * .05) * r; c.save(); c.translate(mx, my); c.rotate(.04 * sin(t * 5 + i));
      c.fillStyle = ['#C21818', '#2A62C9', '#F2B630', '#1E8A3A', '#C21818'][i]; c.fillRect(-.045 * r, 0, .09 * r, .07 * r); c.lineWidth = .012 * r; c.strokeStyle = INK; c.strokeRect(-.045 * r, 0, .09 * r, .07 * r);
      c.fillStyle = i % 2 ? '#E6E6E6' : '#F2C230'; star(c, 0, .14 * r, .06 * r); c.fill(); c.stroke(); c.restore(); }
    c.restore();
    c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, 1.12 * r, 0, 1.5 * r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(-1.7 * r, .5 * r, W, H); c.globalCompositeOperation = 'source-over';
    c0.drawImage(coatCv, -1.7 * r, .5 * r, W, H);
  };
  const furCollar = () => (c, r) => {
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (.12 + .76 * i / 14); pts.push([cos(a) * 1.04 * r, sin(a) * 1.04 * r]); } for (let i = 14; i >= 0; i--) { const a = Math.PI * (.12 + .76 * i / 14); pts.push([cos(a) * 1.2 * r, sin(a) * 1.16 * r]); }
    const P = furPath(pts, .05 * r, 11); c.fillStyle = grad(c, 0, .7 * r, 0, 1.2 * r, [[0, '#7A6248'], [1, '#3E2E1E']]); c.fill(P); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(P);
  };
  // a fat Cuban cigar in the corner of the grin: band, glowing tip with ash, thick smoke
  const cigar = (t) => (c, r) => {
    const x0 = .3 * r, y0 = .34 * r, a = -.3; c.save(); c.translate(x0, y0); c.rotate(a); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -.055 * r); c.lineTo(.5 * r, -.065 * r); c.quadraticCurveTo(.54 * r, 0, .5 * r, .065 * r); c.lineTo(0, .055 * r); c.quadraticCurveTo(-.03 * r, 0, 0, -.055 * r); c.closePath();
    c.fillStyle = grad(c, 0, -.06 * r, 0, .06 * r, [[0, '#A0622E'], [.4, '#6E3C16'], [1, '#3A1E08']]); c.fill(); ol(c, .025 * r);
    c.strokeStyle = 'rgba(40,20,5,.5)'; c.lineWidth = .01 * r; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * .08 * r, -.06 * r); c.lineTo(i * .08 * r + .03 * r, .06 * r); c.stroke(); }
    c.fillStyle = '#C21818'; c.fillRect(.08 * r, -.062 * r, .07 * r, .124 * r); c.fillStyle = '#F2C230'; c.fillRect(.1 * r, -.04 * r, .03 * r, .08 * r);
    c.fillStyle = '#9A9A9A'; c.fillRect(.47 * r, -.064 * r, .05 * r, .128 * r); const g = .6 + .4 * sin(t * 6);
    c.fillStyle = `rgb(255,${Math.round(70 + 90 * g)},30)`; c.beginPath(); c.ellipse(.53 * r, 0, .025 * r, .06 * r, 0, 0, TAU); c.fill();
    c.restore();
    const tx = x0 + cos(a) * .55 * r, ty = y0 + sin(a) * .55 * r;
    for (let i = 0; i < 9; i++) { const ph = (t * .5 + i / 9) % 1, x = tx + sin(ph * 5 + i) * .14 * r * ph + ph * .1 * r, y = ty - ph * 1.1 * r, rr = (.05 + ph * .16) * r;
      c.fillStyle = `rgba(200,200,210,${.6 * (1 - ph)})`; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
  };
  // a heavy ballistic missile rising (nose up): riveted metal body with panel lines and shading, a black-white roll band, red star,
  // big fins, a fat exhaust plume and billowing smoke below
  function missile(c, x, y, s, t, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.lineJoin = 'round';
    const W = s * .13;
    for (let i = 0; i < 18; i++) { const k = i / 18, yy = s * (.55 + k * 1.6); c.fillStyle = `rgba(${200 - 60 * k},${190 - 60 * k},${185 - 60 * k},${.75 * (1 - k)})`; c.beginPath(); c.arc(sin(i * 1.9 + t * 5) * s * .05 * (1 + k * 3), yy, s * (.1 + k * .3), 0, TAU); c.fill(); }
    c.save(); c.globalCompositeOperation = 'lighter'; const fl = 1 + .2 * sin(t * 45) + .1 * sin(t * 71);
    for (const [col, k] of [['rgba(255,80,20,.9)', 1], ['rgba(255,170,40,.9)', .7], ['rgba(255,250,200,.95)', .4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-W * k, s * .5); c.quadraticCurveTo(0, s * (.5 + .9 * k * fl), W * k, s * .5); c.closePath(); c.fill(); }
    const g = c.createRadialGradient(0, s * .65, 5, 0, s * .65, s * .5); g.addColorStop(0, 'rgba(255,180,80,.6)'); g.addColorStop(1, 'rgba(255,100,30,0)'); c.fillStyle = g; c.fillRect(-s * .5, s * .2, s, s * .9); c.restore();
    c.fillStyle = '#5A6050';
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * W, s * .18); c.lineTo(sd * W * 2.6, s * .48); c.lineTo(sd * W * 2.4, s * .55); c.lineTo(sd * W, s * .5); c.closePath(); c.fill(); ol(c, s * .012); }
    c.fillStyle = '#2A2A24'; c.fillRect(-W * .8, s * .48, W * 1.6, s * .06); c.strokeRect(-W * .8, s * .48, W * 1.6, s * .06);
    const body = new Path2D(); body.moveTo(-W, s * .5); body.lineTo(-W, -s * .2); body.quadraticCurveTo(-W * .9, -s * .5, 0, -s * .62); body.quadraticCurveTo(W * .9, -s * .5, W, -s * .2); body.lineTo(W, s * .5); body.closePath();
    c.fillStyle = grad(c, -W, 0, W, 0, [[0, '#E8EAE2'], [.35, '#C2C6B8'], [.75, '#7E8474'], [1, '#4A4E42']]); c.fill(body);
    c.save(); c.clip(body);
    c.fillStyle = '#7A8A5A'; c.fillRect(-W, -s * .05, W * 2, s * .55); c.fillStyle = grad(c, -W, 0, W, 0, [[0, 'rgba(255,255,255,.2)'], [.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(-W, -s * .05, W * 2, s * .55);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#111' : '#EEE'; c.fillRect(-W + i * W / 2, -s * .12, W / 2, s * .07); }
    c.strokeStyle = 'rgba(20,20,15,.6)'; c.lineWidth = s * .008; for (const yy of [-.3, -.05, .2, .42]) { c.beginPath(); c.moveTo(-W, yy * s); c.lineTo(W, yy * s); c.stroke(); }
    c.fillStyle = 'rgba(30,30,25,.7)'; for (const yy of [-.28, -.03, .22, .44]) for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * W * .27, yy * s + s * .015, s * .006, 0, TAU); c.fill(); }
    c.fillStyle = '#C21818'; star(c, 0, s * .1, W * .55); c.fill(); c.strokeStyle = '#F2C230'; c.lineWidth = s * .006; c.stroke();
    c.fillStyle = '#B01010'; c.fillRect(-W, -s * .65, W * 2, s * .16);
    c.restore(); c.lineWidth = s * .016; c.strokeStyle = INK; c.stroke(body);
    c.restore();
  }
  // a heavy tank in 3/4 (front towards the camera, the barrel at us): oblique box projection, rolling tracks, mud, shadows.
  // (x, y) = ground point under the hull centre, s = scale; side = +1 barrel to the lower left, −1 mirrored
  function tank(c, x, y, s, side, roll, o = {}) {
    c.save(); c.translate(x, y); c.scale(side * s, s); c.lineJoin = 'round';
    const P = (X, Y, Z) => [X - Z * .42, -Y + Z * .22], lw = .012;
    const poly = (pts, fill) => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(...p))); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); };
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(-.05, .1, .75, .14, -.25, 0, TAU); c.fill();
    if (o.dust > 0) for (let i = 0; i < 7; i++) { const ph = (roll * .5 + i / 7) % 1; c.fillStyle = `rgba(150,130,105,${.5 * (1 - ph) * o.dust})`; c.beginPath(); c.arc(.35 + ph * .5, -.05 - ph * .3, .06 + ph * .14, 0, TAU); c.fill(); }
    const ol2 = '#4E5A2C', olD = '#2E3618', olL = '#7C8C4A';
    // tracks (left x∈[-.44,-.3], right x∈[.3,.44]) — right side face visible with wheels, fronts with moving treads
    for (const [x0, x1] of [[-.44, -.3], [.3, .44]]) {
      poly([[x0, .15, -.56], [x1, .15, -.56], [x1, .15, .56], [x0, .15, .56]], '#2A2A22');   // top of the track
      poly([[x0, 0, .62], [x1, 0, .62], [x1, .15, .56], [x0, .15, .56]], '#33332A');   // front (curved) of the track
      c.save(); c.beginPath(); [[x0, 0, .62], [x1, 0, .62], [x1, .15, .56], [x0, .15, .56]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(...p))); c.clip();
      c.strokeStyle = '#6A6A5A'; c.lineWidth = .014; for (let i = 0; i < 6; i++) { const yy = ((i / 6 + roll * .3) % 1) * .15; c.beginPath(); c.moveTo(...P(x0, yy, .62 - yy * .4)); c.lineTo(...P(x1, yy, .62 - yy * .4)); c.stroke(); } c.restore();
    }
    poly([[.44, 0, -.56], [.44, 0, .62], [.44, .15, .56], [.44, .15, -.56]], '#3A3A30');   // right track side
    for (let i = 0; i < 5; i++) { const z = -.45 + i * .22, [wx, wy] = P(.44, .07, z); c.beginPath(); c.ellipse(wx, wy, .045, .06, 0, 0, TAU); c.fillStyle = '#4A5228'; c.fill(); c.lineWidth = lw; c.stroke();
      c.save(); c.translate(wx, wy); c.rotate(-roll * 4); c.strokeStyle = '#22261A'; c.lineWidth = .01; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(.035, 0); c.stroke(); } c.restore(); }
    // hull: glacis (front, sloped), top deck, right side
    poly([[-.3, .05, .58], [.3, .05, .58], [.3, .2, .42], [-.3, .2, .42]], ol2);
    poly([[-.3, .2, .42], [.3, .2, .42], [.3, .22, -.5], [-.3, .22, -.5]], olL);
    poly([[.3, .05, .58], [.3, .22, .42], [.3, .22, -.5], [.3, .05, -.55]], olD);
    c.fillStyle = 'rgba(90,60,30,.55)'; for (let i = 0; i < 9; i++) { const [mx, my] = P(-.3 + hash(i) * .6, .06 + hash(i * 3) * .05, .55); c.beginPath(); c.arc(mx, my, .012 + .02 * hash(i * 5), 0, TAU); c.fill(); }   // mud
    c.fillStyle = '#F2D070'; for (const xx of [-.22, .22]) { const [lx, ly] = P(xx, .14, .5); c.beginPath(); c.arc(lx, ly, .025, 0, TAU); c.fill(); c.lineWidth = lw * .7; c.strokeStyle = INK; c.stroke(); }
    // turret dome + red star
    const [tx, ty] = P(0, .22, -.08);
    c.beginPath(); c.ellipse(tx, ty - .02, .24, .1, 0, Math.PI, 0); c.quadraticCurveTo(tx + .24, ty + .03, tx, ty + .05); c.quadraticCurveTo(tx - .24, ty + .03, tx - .24, ty - .02); c.closePath();
    c.fillStyle = grad(c, tx - .2, ty - .12, tx + .2, ty + .05, [[0, olL], [.6, ol2], [1, olD]]); c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#C21818'; star(c, tx + .1, ty - .04, .03); c.fill(); c.lineWidth = lw * .6; c.stroke();
    c.fillStyle = olD; c.beginPath(); c.ellipse(tx - .06, ty - .1, .06, .025, 0, 0, TAU); c.fill(); c.lineWidth = lw; c.stroke();
    // barrel at the camera: from the mantlet forward (z → +1), foreshortened, big muzzle
    const m0 = P(0, .27, .08), m1 = P(0, .25, .95 - (o.recoil || 0) * .15);
    c.strokeStyle = INK; c.lineWidth = .085; c.lineCap = 'butt'; c.beginPath(); c.moveTo(...m0); c.lineTo(...m1); c.stroke(); c.strokeStyle = ol2; c.lineWidth = .06; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .015; c.beginPath(); c.moveTo(m0[0], m0[1] - .015); c.lineTo(m1[0], m1[1] - .015); c.stroke();
    c.beginPath(); c.ellipse(m1[0], m1[1], .05, .055, 0, 0, TAU); c.fillStyle = '#2E3618'; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#050505'; c.beginPath(); c.ellipse(m1[0], m1[1], .028, .032, 0, 0, TAU); c.fill();
    if (o.flash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(m1[0], m1[1], 0, m1[0], m1[1], .3); g.addColorStop(0, `rgba(255,240,180,${o.flash})`); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(m1[0], m1[1], .3, 0, TAU); c.fill(); c.restore(); }
    c.restore();
  }
  // a distant blast over the city (bg): flash, fireball rising on a stem, a ring; u = age (s)
  function blast(c, x, y, u, s) {
    if (u < 0 || u > 1.6) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const fl = Math.exp(-u * 4); const g = c.createRadialGradient(x, y, 0, x, y, s * 3); g.addColorStop(0, `rgba(255,250,220,${fl})`); g.addColorStop(.3, `rgba(255,180,80,${.7 * fl})`); g.addColorStop(1, 'rgba(255,100,30,0)'); c.fillStyle = g; c.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
    c.restore();
    const up = ease.o(cl(u / 1.2)) * s * 1.1, R = s * (.25 + .35 * ease.o(cl(u / .8)));
    c.save(); c.fillStyle = grad(c, x, y - up, x, y, [[0, 'rgba(255,170,70,.85)'], [1, 'rgba(120,40,20,.6)']]); c.beginPath(); c.moveTo(x - R * .25, y); c.lineTo(x - R * .15, y - up); c.lineTo(x + R * .15, y - up); c.lineTo(x + R * .25, y); c.closePath(); c.fill();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = R * (.55 + .2 * hash(i)); c.fillStyle = `rgba(${255 - i * 8},${150 + i * 10},${60 + i * 5},.9)`; c.beginPath(); c.arc(x + cos(a) * R * .45, y - up + sin(a) * R * .22, rr, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,240,190,.9)'; c.beginPath(); c.arc(x, y - up, R * .45, 0, TAU); c.fill();
    c.restore();
  }

  // ================= CHINA =================
  // a smaller dǒulì set back on the crown (the stars stay free)
  const douli = (t, k = 1) => (c, r) => { if (k <= 0) return; c.save(); c.translate(.08 * r, -.24 * r); c.scale(.78, .78); FUA.douli(t, k)(c, r); c.restore(); };
  // a Chinese serpent dragon along a polyline (head first): segmented scaly body with volume, cream belly plates, a flame crest along
  // the back, 4 clawed legs paddling, a big horned head with open jaws and long whiskers, a tail tuft. W = body half-width.
  function dragon(c, pts, W, t, o = {}) {
    const N = pts.length - 1, gold = o.col || '#F6C02E', dk = o.dark || '#B8700E', lt = o.light || '#FFF0A0', crest = o.crest || '#E8341C', ink = '#3A1A05';
    const wid = s => W * (s < .06 ? lerp(.8, 1, s / .06) : s < .85 ? lerp(1, .55, (s - .06) / .79) : lerp(.55, .18, (s - .85) / .15));
    const T = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };   // toward the head
    const sgn = o.flip ? -1 : 1, Nn = i => { const [tx, ty] = T(i); return [-ty * sgn, tx * sgn]; };   // +N = the back
    const BK = [], BL = []; for (let i = 0; i <= N; i++) { const [nx, ny] = Nn(i), w = wid(i / N); BK.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); BL.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // crest along the back (behind the body)
    for (let i = 3; i < N - 2; i += 2) { const s = i / N, [nx, ny] = Nn(i), [tx, ty] = T(i), w = wid(s), h = W * (.75 + .3 * sin(t * 9 + i * .7)) * (1 - s * .5), b0 = BK[i];
      c.beginPath(); c.moveTo(b0[0] + tx * w * .5, b0[1] + ty * w * .5); c.quadraticCurveTo(b0[0] + nx * h * .7 + tx * w * .3, b0[1] + ny * h * .7 + ty * w * .3, b0[0] + nx * h - tx * h * .55, b0[1] + ny * h - ty * h * .55); c.lineTo(b0[0] - tx * w * .5, b0[1] - ty * w * .5); c.closePath();
      c.fillStyle = grad(c, b0[0], b0[1], b0[0] + nx * h, b0[1] + ny * h, [[0, crest], [1, '#FFB030']]); c.fill(); c.lineWidth = 2.5; c.strokeStyle = ink; c.stroke(); }
    const leg = (s, far) => { const i = Math.round(s * N), [nx, ny] = Nn(i), [tx, ty] = T(i), w = wid(s), hip = [pts[i][0] - nx * w * .6, pts[i][1] - ny * w * .6], ph = sin(t * 7 + s * 12);
      const knee = [hip[0] - nx * W * 1.1 + tx * W * (.4 + .4 * ph), hip[1] - ny * W * 1.1 + ty * W * (.4 + .4 * ph)], foot = [knee[0] - nx * W * .5 + tx * W * (.8 + .3 * ph), knee[1] - ny * W * .5 + ty * W * (.8 + .3 * ph)];
      for (const [lw2, col] of [[W * .62, ink], [W * .45, far ? dk : gold]]) { c.strokeStyle = col; c.lineWidth = lw2; c.beginPath(); c.moveTo(...hip); c.quadraticCurveTo(...knee, ...foot); c.stroke(); }
      for (let k = -1; k <= 1; k++) { const a = Math.atan2(ty, tx) + k * .5; c.strokeStyle = ink; c.lineWidth = W * .16; c.beginPath(); c.moveTo(...foot); c.lineTo(foot[0] + cos(a) * W * .5, foot[1] + sin(a) * W * .5); c.stroke(); c.strokeStyle = '#FFF4D0'; c.lineWidth = W * .08; c.stroke(); } };
    leg(.24, true); leg(.62, true);
    // body
    const body = new Path2D(); BK.forEach((p, i) => i ? body.lineTo(...p) : body.moveTo(...p)); for (let i = N; i >= 0; i--) body.lineTo(...BL[i]); body.closePath();
    c.fillStyle = gold; c.fill(body);
    c.save(); c.clip(body);
    // volume: a lit stripe near the back, a dark band near the belly
    const strip = (off, wk, col) => { c.strokeStyle = col; c.lineWidth = W * wk; c.beginPath(); pts.forEach((p, i) => { const [nx, ny] = Nn(i), w = wid(i / N); c[i ? 'lineTo' : 'moveTo'](p[0] + nx * w * off, p[1] + ny * w * off); }); c.stroke(); };
    strip(.45, .55, 'rgba(255,250,200,.45)'); strip(-.55, .7, 'rgba(150,70,0,.45)');
    // belly plates (cream, segmented)
    c.fillStyle = '#FFF2C4'; for (let i = 1; i < N; i++) { const [nx, ny] = Nn(i), w = wid(i / N), a = pts[i], q = [a[0] - nx * w, a[1] - ny * w], m = [a[0] - nx * w * .45, a[1] - ny * w * .45], [nx2, ny2] = Nn(i + 1), w2 = wid((i + 1) / N), b = pts[i + 1];
      c.beginPath(); c.moveTo(...q); c.lineTo(...m); c.lineTo(b[0] - nx2 * w2 * .45, b[1] - ny2 * w2 * .45); c.lineTo(b[0] - nx2 * w2, b[1] - ny2 * w2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(170,110,30,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(...q); c.lineTo(...m); c.stroke(); }
    // scales: rows of small arcs pointing to the tail
    c.strokeStyle = 'rgba(140,70,0,.6)'; c.lineWidth = 2;
    for (let i = 2; i < N - 1; i++) for (const off of [.05, .5]) { const s = i / N, [nx, ny] = Nn(i), [tx, ty] = T(i), w = wid(s), cx = pts[i][0] + nx * w * (off + (i % 2) * .15), cy = pts[i][1] + ny * w * (off + (i % 2) * .15), rr = w * .28, a = Math.atan2(ty, tx);
      c.beginPath(); c.arc(cx, cy, rr, a + Math.PI - 1.2, a + Math.PI + 1.2); c.stroke(); }
    c.restore();
    c.lineWidth = 4; c.strokeStyle = ink; c.stroke(body);
    leg(.18, false); leg(.56, false);
    // tail tuft
    { const p = pts[N], [tx, ty] = T(N); for (let k = -2; k <= 2; k++) { const a = Math.atan2(-ty, -tx) + k * .3 + .2 * sin(t * 6 + k); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + cos(a) * W * .9, p[1] + sin(a) * W * .9 - W * .3, p[0] + cos(a) * W * 1.6, p[1] + sin(a) * W * 1.6); c.lineWidth = W * .25; c.strokeStyle = ink; c.stroke(); c.lineWidth = W * .15; c.strokeStyle = crest; c.stroke(); } }
    // head
    { const p = pts[0], [tx, ty] = T(0), a = Math.atan2(ty, tx), H = W * 2.1;
      c.save(); c.translate(p[0], p[1]); c.rotate(a); if (cos(a) < 0) c.scale(1, -1);
      const jaw = .25 + .12 * sin(t * 5);
      // mane behind the head
      for (let k = 0; k < 7; k++) { const aa = Math.PI * (.55 + k * .14); c.beginPath(); c.moveTo(-H * .1, 0); c.quadraticCurveTo(cos(aa) * H * .7, sin(aa) * H * .7 - H * .2, cos(aa) * H * 1.1 + sin(t * 6 + k) * H * .05, sin(aa) * H * 1.0 - H * .3); c.quadraticCurveTo(cos(aa) * H * .5, sin(aa) * H * .5, -H * .1, H * .1); c.closePath();
        c.fillStyle = grad(c, 0, 0, cos(aa) * H, sin(aa) * H, [[0, crest], [1, '#FFB030']]); c.fill(); c.lineWidth = 2.5; c.strokeStyle = ink; c.stroke(); }
      // lower jaw
      c.save(); c.rotate(jaw); c.beginPath(); c.moveTo(-H * .1, H * .12); c.quadraticCurveTo(H * .5, H * .2, H * .95, H * .1); c.lineTo(H * .9, H * .02); c.quadraticCurveTo(H * .45, H * .08, -H * .05, H * .02); c.closePath(); c.fillStyle = gold; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke();
      c.fillStyle = '#FFFFFF'; for (let k = 0; k < 5; k++) { const xx = H * (.25 + k * .14); c.beginPath(); c.moveTo(xx, H * .05); c.lineTo(xx + H * .04, -H * .04); c.lineTo(xx + H * .08, H * .05); c.fill(); } c.restore();
      c.fillStyle = '#7A0E16'; c.beginPath(); c.moveTo(-H * .05, H * .02); c.lineTo(H * .9, 0); c.lineTo(H * .9 * cos(jaw), H * .9 * sin(jaw)); c.closePath(); c.fill();
      // skull + upper jaw (snout)
      c.beginPath(); c.moveTo(-H * .25, -H * .25); c.quadraticCurveTo(H * .05, -H * .42, H * .35, -H * .3); c.quadraticCurveTo(H * .7, -H * .25, H * 1.02, -H * .12); c.quadraticCurveTo(H * 1.08, 0, H * .95, H * .03); c.lineTo(-H * .05, H * .04); c.quadraticCurveTo(-H * .3, 0, -H * .25, -H * .25); c.closePath();
      c.fillStyle = grad(c, 0, -H * .4, 0, H * .05, [[0, lt], [.5, gold], [1, dk]]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.stroke();
      c.fillStyle = '#FFFFFF'; for (let k = 0; k < 5; k++) { const xx = H * (.3 + k * .13); c.beginPath(); c.moveTo(xx, H * .03); c.lineTo(xx + H * .04, H * .12); c.lineTo(xx + H * .08, H * .03); c.fill(); }
      c.fillStyle = ink; c.beginPath(); c.ellipse(H * .95, -H * .1, H * .04, H * .025, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(150,70,0,.7)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(H * (.45 + k * .12), -H * .26 + k * H * .03); c.quadraticCurveTo(H * (.5 + k * .12), -H * .2, H * (.47 + k * .12), -H * .14); c.stroke(); }
      // eye with a heavy brow
      c.fillStyle = '#FFE24A'; c.beginPath(); c.ellipse(H * .28, -H * .2, H * .1, H * .065, -.15, 0, TAU); c.fill(); c.lineWidth = 2.5; c.strokeStyle = ink; c.stroke();
      c.fillStyle = ink; c.beginPath(); c.ellipse(H * .3, -H * .2, H * .02, H * .055, 0, 0, TAU); c.fill();
      c.fillStyle = dk; c.beginPath(); c.moveTo(H * .12, -H * .3); c.quadraticCurveTo(H * .3, -H * .38, H * .45, -H * .25); c.lineTo(H * .4, -H * .22); c.quadraticCurveTo(H * .28, -H * .3, H * .14, -H * .25); c.closePath(); c.fill(); c.stroke();
      // antler horns
      for (const [hx, hl] of [[.0, 1], [.1, .8]]) { c.strokeStyle = ink; c.lineWidth = H * .1; c.beginPath(); c.moveTo(H * hx, -H * .32); c.quadraticCurveTo(-H * .2, -H * .7 * hl, -H * .55 * hl, -H * .85 * hl); c.stroke();
        c.strokeStyle = '#F6E7C0'; c.lineWidth = H * .065; c.stroke(); c.beginPath(); c.moveTo(-H * .2 * hl, -H * .62 * hl); c.lineTo(-H * .05 * hl, -H * .85 * hl); c.strokeStyle = ink; c.lineWidth = H * .07; c.stroke(); c.strokeStyle = '#F6E7C0'; c.lineWidth = H * .04; c.stroke(); }
      // whiskers + beard
      for (const [y0, sd] of [[-H * .05, -1], [H * .02, 1]]) { c.beginPath(); c.moveTo(H * .9, y0); c.bezierCurveTo(H * 1.3, y0 + sd * H * .3, H * 1.1 + sin(t * 4 + sd) * H * .3, y0 + sd * H * .8, H * 1.5 + sin(t * 3 + sd) * H * .35, y0 + sd * H * 1.1);
        c.lineWidth = H * .05; c.strokeStyle = ink; c.stroke(); c.lineWidth = H * .025; c.strokeStyle = '#FFD040'; c.stroke(); }
      for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(H * (.1 + k * .1), H * .14); c.quadraticCurveTo(H * (.05 + k * .1), H * .35, H * (.0 + k * .1) + sin(t * 5 + k) * H * .05, H * .45); c.lineWidth = H * .05; c.strokeStyle = crest; c.stroke(); }
      c.restore(); }
    c.restore();
  }
  // a 100-yuan note (red)
  function yuanNote(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); const w = s, h = s * .5;
    c.fillStyle = grad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, '#F57A84'], [.6, '#DA3A4E'], [1, '#A81E30']]); c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = 'rgba(255,230,230,.8)'; c.lineWidth = s * .02; c.strokeRect(-w / 2 + s * .04, -h / 2 + s * .04, w - s * .08, h - s * .08);
    c.fillStyle = 'rgba(120,10,25,.55)'; c.beginPath(); c.ellipse(w * .2, 0, h * .28, h * .34, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFF4E8'; c.font = `900 ${s * .16}px "Arial Black", Arial`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('100', -w * .44, -h * .08);
    c.lineWidth = s * .015; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h); c.restore();
  }
  // the money hand (fix2): a red silk sleeve with a gold cuff attached to the ball's side, the fist gripping a fan of 100-yuan notes
  // (pivoting at the grip, clearly spread), one or two notes slip out after tRel and flutter down. side −1 = screen left. Ball coords.
  const moneyHand = (k, t, side = -1, tRel = 99) => (c, r) => {
    if (k <= 0) return; const sd = side, ax = sd * .84 * r, ay = .1 * r, hx = sd * lerp(.95, 1.05, k) * r, hy = lerp(.15, -.32, k) * r + .02 * r * sin(t * 9);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // a bell sleeve: from a wide base on the ball's side out to the cuff at the wrist (no bulge — reads as an arm, not a blob)
    const cx = hx, cy = hy + .14 * r, dx = cx - ax, dy = cy - ay, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, cw = .17 * r * k, bw = .14 * r;
    const SL = new Path2D(); SL.moveTo(ax + nx * bw, ay + ny * bw); SL.lineTo(cx + nx * cw, cy + ny * cw); SL.lineTo(cx - nx * cw, cy - ny * cw); SL.lineTo(ax - nx * bw, ay - ny * bw); SL.closePath();
    c.fillStyle = grad(c, ax + nx * bw, ay + ny * bw, ax - nx * bw, ay - ny * bw, [[0, '#E8303E'], [1, '#8A0A16']]); c.fill(SL); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(SL);
    c.strokeStyle = 'rgba(80,0,10,.5)'; c.lineWidth = .015 * r; for (const f2 of [-.4, .3]) { c.beginPath(); c.moveTo(ax + nx * bw * f2, ay + ny * bw * f2); c.lineTo(cx + nx * cw * f2, cy + ny * cw * f2); c.stroke(); }
    c.save(); c.translate(cx, cy); c.rotate(Math.atan2(ny, nx)); c.beginPath(); c.ellipse(0, 0, cw * 1.05, .05 * r * k, 0, 0, TAU); c.fillStyle = '#E8B830'; c.fill(); c.lineWidth = .025 * r; c.strokeStyle = INK; c.stroke(); c.restore();
    // the fan
    const n = 6, NS = .44 * r * k;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + sd * (.3 + (i - 2.5) * .2) + .03 * sin(t * 6 + i); c.save(); c.translate(hx, hy - .04 * r); c.rotate(a); yuanNote(c, NS * .52, 0, NS, sd < 0 ? Math.PI : 0); c.restore(); }
    // two notes slip out and flutter down
    for (let j = 0; j < 2; j++) { const v = t - tRel - j * .22; if (v <= 0) continue; const x = hx + sd * (.15 + .5 * v) * r + sin(v * 9 + j) * .08 * r, y = hy - .3 * r + 1.4 * r * v * v + .3 * r * v;
      c.save(); c.translate(x, y); c.scale(1, .55 + .45 * cos(v * 8 + j)); yuanNote(c, 0, 0, NS * .9, .6 * sin(v * 5 + j) + sd * .3); c.restore(); }
    c.save(); c.translate(hx, hy); if (sd < 0) c.scale(-1, 1); FUF.glove(c, 0, 0, 0, 0, .3 * r * k, -.4, 'fist', { noArm: true }); c.restore();
    c.restore();
  };
  // ================= POLAND =================
  // winged-hussar wings behind the ball (under layer): on each side a curved wooden arc rising over the shoulder with a row of long
  // white feathers (rusty tips) on its outer side; open 0 (folded down behind the ball) → 1 (spread up and out); feathers sway
  const hussarWings = (open, t) => (c, r) => {
    if (open <= 0) return; const e = open;
    for (const sd of [-1, 1]) {
      c.save(); c.translate(sd * .42 * r, .4 * r); c.rotate(sd * lerp(-.2, .38, e)); c.lineCap = 'round'; c.lineJoin = 'round';
      const L = lerp(.7, 1.95, e) * r, C = [sd * .42 * r, -L * .55], P2p = [sd * .02 * r, -L];
      const at = u => [2 * u * (1 - u) * C[0] + u * u * P2p[0], 2 * u * (1 - u) * C[1] + u * u * P2p[1]];
      const tan = u => [2 * (1 - u) * C[0] + 2 * u * (P2p[0] - C[0]), 2 * (1 - u) * C[1] + 2 * u * (P2p[1] - C[1])];
      for (let i = 14; i >= 0; i--) { const u = .12 + .88 * i / 14, [px, py] = at(u), [tx, ty] = tan(u); let nx = -ty, ny = tx; if (Math.sign(nx) !== sd) { nx = -nx; ny = -ny; }
        const fl = .42 * r * (1 - .35 * Math.abs(u - .55)) * (.4 + .6 * e), ang = Math.atan2(ny, nx) - sd * .55 + .07 * sin(t * 6 + i * .7);
        c.save(); c.translate(px, py); c.rotate(ang);
        const F = new Path2D(); F.ellipse(fl / 2, 0, fl / 2, .055 * r, 0, 0, TAU);
        c.fillStyle = grad(c, 0, -.05 * r, 0, .05 * r, [[0, '#FFFFFF'], [1, '#C9CED8']]); c.fill(F);
        c.save(); c.clip(F); c.fillStyle = '#C8602A'; c.fillRect(fl * .8, -.1 * r, fl, .2 * r); c.restore();
        c.lineWidth = .014 * r; c.strokeStyle = INK; c.stroke(F); c.strokeStyle = 'rgba(90,90,100,.6)'; c.lineWidth = .008 * r; c.beginPath(); c.moveTo(0, 0); c.lineTo(fl * .9, 0); c.stroke();
        c.restore(); }
      const arc = () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(C[0], C[1], P2p[0], P2p[1]); };
      arc(); c.lineWidth = .075 * r; c.strokeStyle = INK; c.stroke(); arc(); c.lineWidth = .045 * r; c.strokeStyle = '#8A4E1E'; c.stroke();
      c.fillStyle = '#F2C230'; for (let i = 1; i < 6; i++) { const [px, py] = at(i / 6); c.beginPath(); c.arc(px, py, .018 * r, 0, TAU); c.fill(); }
      c.restore();
    }
  };
  // szyszak: the hussar's steel helmet on the crown — a ribbed dome with a gold finial, a brim with rivets, the nose bar, a flared
  // laminated neck guard at the sides
  const szyszak = (t, k = 1) => (c, r) => {
    if (k <= 0) return; c.save(); c.translate(0, -.93 * r); c.scale(.8 * k, .8 * k); c.rotate(.03 * sin(t * 2.5)); c.lineJoin = 'round';
    const steel = grad(c, -.6 * r, -.6 * r, .6 * r, .3 * r, [[0, '#F2F5F8'], [.45, '#A8B2BE'], [1, '#56606C']]);
    c.beginPath(); c.moveTo(-.6 * r, .02 * r); c.lineTo(-.8 * r, .36 * r); c.quadraticCurveTo(0, .5 * r, .8 * r, .36 * r); c.lineTo(.6 * r, .02 * r); c.closePath(); c.fillStyle = steel; c.fill(); ol(c, .04 * r);
    c.strokeStyle = 'rgba(30,35,45,.6)'; c.lineWidth = .02 * r; for (const k2 of [.12, .24]) { c.beginPath(); c.moveTo(-.62 * r - k2 * .5 * r, (.02 + k2) * r); c.quadraticCurveTo(0, (.14 + k2) * r, .62 * r + k2 * .5 * r, (.02 + k2) * r); c.stroke(); }
    c.beginPath(); c.moveTo(-.62 * r, .06 * r); c.quadraticCurveTo(-.66 * r, -.56 * r, 0, -.6 * r); c.quadraticCurveTo(.66 * r, -.56 * r, .62 * r, .06 * r); c.closePath(); c.fillStyle = steel; c.fill(); ol(c, .045 * r);
    c.strokeStyle = 'rgba(40,45,55,.55)'; c.lineWidth = .018 * r; for (let i = -3; i <= 3; i++) { if (!i) continue; c.beginPath(); c.moveTo(i * .03 * r, -.58 * r); c.quadraticCurveTo(i * .16 * r, -.3 * r, i * .17 * r, .04 * r); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.25 * r, -.32 * r, .07 * r, .18 * r, -.4, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-.66 * r, .02 * r); c.quadraticCurveTo(0, .12 * r, .66 * r, .02 * r); c.lineTo(.66 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, -.66 * r, .1 * r); c.closePath(); c.fillStyle = '#7A8490'; c.fill(); ol(c, .03 * r);
    c.fillStyle = '#F2C230'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * .14 * r, .1 * r + .05 * r * (1 - (i / 4) ** 2), .018 * r, 0, TAU); c.fill(); }
    c.fillStyle = '#9AA4B0'; c.fillRect(-.03 * r, .1 * r, .06 * r, .3 * r); c.lineWidth = .02 * r; c.strokeStyle = INK; c.strokeRect(-.03 * r, .1 * r, .06 * r, .3 * r);
    const gold = grad(c, -.06 * r, -.85 * r, .06 * r, -.6 * r, [[0, '#FFF0A8'], [1, '#B07A14']]); c.fillStyle = gold;
    c.beginPath(); c.moveTo(-.05 * r, -.58 * r); c.lineTo(0, -.82 * r); c.lineTo(.05 * r, -.58 * r); c.closePath(); c.fill(); ol(c, .02 * r); c.beginPath(); c.arc(0, -.84 * r, .05 * r, 0, TAU); c.fill(); ol(c, .02 * r);
    c.restore();
  };
  // bright fireworks: a glowing core, 2 colour rings with trails, glitter that falls and twinkles (tb = burst time)
  function firework(c, x, y, tb, t, hues = [45, 330], R = 300) {
    if (t < tb - .35) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    if (t < tb) { const k = 1 - (tb - t) / .35, yy = lerp(y + 700, y, ease.o(k)); c.fillStyle = `hsla(${hues[0]},100%,80%,1)`; c.beginPath(); c.arc(x, yy, 7, 0, TAU); c.fill(); c.fillStyle = `hsla(${hues[0]},100%,60%,.4)`; c.fillRect(x - 3, yy, 6, 120); c.restore(); return; }
    const u = t - tb; if (u > 1.4) { c.restore(); return; }
    const a = cl(1 - u / 1.4), Rr = R * ease.o(cl(u / .55));
    const g = c.createRadialGradient(x, y, 0, x, y, Rr * 1.2); g.addColorStop(0, `hsla(${hues[0]},100%,85%,${.8 * cl(1 - u * 3)})`); g.addColorStop(1, `hsla(${hues[0]},100%,60%,0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, Rr * 1.2, 0, TAU); c.fill();
    hues.forEach((h, ring) => { const n = 22 + ring * 8, RR = Rr * (1 - ring * .35);
      for (let i = 0; i < n; i++) { const an = i / n * TAU + ring * .3, px = x + cos(an) * RR, py = y + sin(an) * RR + u * u * 140, L = 70 * a;
        c.strokeStyle = `hsla(${h},100%,62%,${a})`; c.lineWidth = 7; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(an) * L, py - sin(an) * L - 12 * u); c.stroke();
        c.fillStyle = `hsla(${h},100%,92%,${a})`; c.beginPath(); c.arc(px, py, 5.5, 0, TAU); c.fill(); } });
    for (let i = 0; i < 30; i++) { const an = hash(i * 7 + tb) * TAU, d = Rr * hash(i * 3 + tb), tw = .5 + .5 * sin(t * 30 + i); c.fillStyle = `rgba(255,250,220,${a * tw})`; c.beginPath(); c.arc(x + cos(an) * d, y + sin(an) * d + u * u * 220, 3, 0, TAU); c.fill(); }
    c.restore();
  }
  return { baldEagle, jet, dollar, burger, pickelhaube, monocle, supercar, beerMug, furPath, ushanka, coatUnder, furCollar, cigar, missile, tank, blast, douli, dragon, yuanNote, moneyHand, firework, hussarWings, szyszak };
})();
