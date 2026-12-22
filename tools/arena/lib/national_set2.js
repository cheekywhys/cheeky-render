// tools/arena/lib/national_set2.js — WARDROBE, theme 'national', for the 16 countries added in long_ring_1 (08.12) + two swaps so that
// no two countries share a hat: Argentina — gaucho hat (the beret goes to France; old boina kept as AR 'beret'), Canada — Mountie
// campaign hat (the ushanka goes to Russia; the old maple-leaf ushanka kept as CA 'winter').
// Ball-local: r = radius, origin = ball centre, top of the ball at y = −r.
(() => {
  const { INK } = ART, { TAU, star, hash } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const { grad, rgrad, stroke } = CLIB.U;
  const P2 = () => new Path2D();
  // ---------- USA: cowboy hat + red bandana ----------
  const bandana = (t, col = '#C8202E', dot = '#FFFFFF') => (c, r) => { c.save(); c.translate(0, .62 * r);
    const P = P2(); P.moveTo(-.78 * r, -.08 * r); P.quadraticCurveTo(0, .12 * r, .78 * r, -.08 * r); P.lineTo(.1 * r, .42 * r + .02 * r * sin(t * 4)); P.closePath();
    c.fillStyle = col; c.fill(P); c.save(); c.clip(P); c.fillStyle = dot; for (let i = 0; i < 14; i++) { const px = (hash(i * 2.3) - .5) * 1.4 * r, py = hash(i * 5.1) * .4 * r; c.beginPath(); c.ellipse(px, py, .035 * r, .02 * r, i, 0, TAU); c.fill(); } c.restore();
    stroke(c, .035 * r); c.fillStyle = col; c.beginPath(); c.ellipse(.62 * r, -.06 * r, .09 * r, .06 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r); c.restore(); };
  // ---------- China: guapi mao (six-panel black skullcap, red knot) + a red scarf with a golden dragon ----------
  const guapi = t => (c, r) => { c.save(); c.translate(0, -.66 * r);
    const P = P2(); P.moveTo(-.8 * r, .04 * r); P.bezierCurveTo(-.82 * r, -.5 * r, -.35 * r, -.6 * r, 0, -.6 * r); P.bezierCurveTo(.35 * r, -.6 * r, .82 * r, -.5 * r, .8 * r, .04 * r); P.quadraticCurveTo(0, .14 * r, -.8 * r, .04 * r);
    c.fillStyle = grad(c, -.8 * r, -.6 * r, .8 * r, .1 * r, [[0, '#3A3A44'], [.5, '#15151C'], [1, '#050508']]); c.fill(P); stroke(c, .045 * r);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .025 * r; for (const k of [-.55, -.2, .2, .55]) { c.beginPath(); c.moveTo(0, -.6 * r); c.quadraticCurveTo(k * .9 * r, -.45 * r, k * 1.35 * r, .1 * r); c.stroke(); }
    c.fillStyle = '#7A0E14'; c.beginPath(); c.moveTo(-.85 * r, -.06 * r); c.quadraticCurveTo(0, .06 * r, .85 * r, -.06 * r); c.lineTo(.85 * r, .2 * r); c.lineTo(-.85 * r, .2 * r); c.fill();
    c.strokeStyle = '#E8B90F'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.85 * r, -.04 * r); c.quadraticCurveTo(0, .08 * r, .85 * r, -.04 * r); c.stroke(); c.restore(); c.stroke(P);
    c.fillStyle = '#E0202A'; c.beginPath(); c.arc(0, -.66 * r, .1 * r, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.strokeStyle = '#E0202A'; c.lineWidth = .03 * r; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0, -.6 * r); c.quadraticCurveTo(i * .05 * r + .02 * r * sin(t * 3), -.5 * r, i * .08 * r + .03 * r * sin(t * 3 + i), -.42 * r); c.stroke(); }
    c.restore(); };
  const dragonScarf = t => (c, r) => { c.save();
    const P = P2(); P.moveTo(-.9 * r, .4 * r); P.quadraticCurveTo(0, .74 * r, .9 * r, .4 * r); P.lineTo(.8 * r, .62 * r); P.quadraticCurveTo(0, .96 * r, -.8 * r, .62 * r); P.closePath();
    c.fillStyle = grad(c, 0, .4 * r, 0, .9 * r, [[0, '#F0303A'], [1, '#A80F1A']]); c.fill(P);
    c.save(); c.clip(P);   // the golden dragon running along the scarf: a wavy body with scales and spines
    const body = u => [(-.95 + 1.9 * u) * r, (.56 + .2 * (1 - (2 * u - 1) ** 2) * .9 + .05 * sin(u * 14 + t * 3)) * r];
    c.strokeStyle = '#FFD24A'; c.lineWidth = .075 * r; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30; i++) { const [px, py] = body(i / 30); c[i ? 'lineTo' : 'moveTo'](px, py); } c.stroke();
    c.fillStyle = '#FFD24A'; for (let i = 1; i < 30; i += 2) { const [px, py] = body(i / 30); c.beginPath(); c.moveTo(px - .03 * r, py - .03 * r); c.lineTo(px, py - .1 * r); c.lineTo(px + .03 * r, py - .03 * r); c.fill(); }
    c.strokeStyle = '#B07800'; c.lineWidth = .015 * r; for (let i = 1; i < 30; i++) { const [px, py] = body(i / 30); c.beginPath(); c.arc(px, py, .025 * r, 0, PI); c.stroke(); }
    c.restore(); stroke(c, .04 * r);
    // the dragon's head at the knot (right) + two fluttering tails
    c.save(); c.translate(.72 * r, .52 * r); c.fillStyle = '#FFD24A'; c.beginPath(); c.ellipse(0, 0, .13 * r, .1 * r, -.2, 0, TAU); c.fill(); stroke(c, .025 * r);
    c.fillStyle = INK; c.beginPath(); c.arc(.03 * r, -.02 * r, .022 * r, 0, TAU); c.fill(); c.strokeStyle = '#FFD24A'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.05 * r, -.08 * r); c.quadraticCurveTo(-.1 * r, -.2 * r, -.02 * r, -.24 * r); c.stroke(); c.restore();
    for (let i = 0; i < 2; i++) { const f = sin(t * 6 + i * 1.4); c.save(); c.translate(.82 * r, .5 * r); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.25 * r, (.12 + i * .1) * r + f * .05 * r, .42 * r, (.3 + i * .16) * r + f * .08 * r); c.lineTo(.36 * r, (.4 + i * .16) * r + f * .08 * r); c.quadraticCurveTo(.18 * r, (.22 + i * .1) * r, -.05 * r, .1 * r); c.closePath();
      c.fillStyle = '#D01F2A'; c.fill(); stroke(c, .03 * r); c.restore(); }
    c.restore(); };
  // ---------- Russia: ushanka (no badge) + a red scarf with white snowflakes ----------
  const snowScarf = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.86 * r, .45 * r); P.quadraticCurveTo(0, .78 * r, .86 * r, .45 * r); P.lineTo(.76 * r, .66 * r); P.quadraticCurveTo(0, .98 * r, -.76 * r, .66 * r); P.closePath();
    c.fillStyle = '#C81E2A'; c.fill(P); c.save(); c.clip(P); c.strokeStyle = '#FFFFFF'; c.lineWidth = .02 * r; for (let i = -3; i <= 3; i++) { const px = i * .24 * r, py = (.66 + .14 * (1 - (i / 3.5) ** 2)) * r; for (let k = 0; k < 3; k++) { const a = k * PI / 3; c.beginPath(); c.moveTo(px - cos(a) * .06 * r, py - sin(a) * .06 * r); c.lineTo(px + cos(a) * .06 * r, py + sin(a) * .06 * r); c.stroke(); } } c.restore();
    stroke(c, .04 * r); const f = sin(t * 5); c.beginPath(); c.moveTo(-.6 * r, .7 * r); c.quadraticCurveTo(-.78 * r, .95 * r, -.7 * r + f * .03 * r, 1.12 * r); c.lineTo(-.52 * r + f * .03 * r, 1.1 * r); c.quadraticCurveTo(-.55 * r, .9 * r, -.42 * r, .76 * r); c.closePath(); c.fillStyle = '#C81E2A'; c.fill(); stroke(c, .035 * r);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .03 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.68 * r + i * .045 * r + f * .03 * r, 1.11 * r); c.lineTo(-.69 * r + i * .045 * r + f * .03 * r, 1.2 * r); c.stroke(); } c.restore(); };
  // ---------- Ukraine: vinok — a flower wreath (poppies, sunflowers, cornflowers, chamomile) with long ribbons ----------
  const vinokRibbons = t => (c, r) => { const cols = ['#E0202A', '#FFD21A', '#1E6FE0', '#2BAA4A', '#FF8A1E', '#9B4BD8'];
    cols.forEach((col, i) => { const s = i % 2 ? 1 : -1, x0 = s * (.35 + .08 * (i >> 1)) * r, L = (1.5 + .12 * (i % 3)) * r, f = sin(t * 3.2 + i * 1.1);
      c.save(); c.beginPath(); c.moveTo(x0 - .05 * r, -.7 * r); c.bezierCurveTo(x0 + s * .5 * r, -.1 * r, x0 + s * (.45 + .1 * f) * r, .4 * r, x0 + s * (.55 + .15 * f) * r, -.7 * r + L);
      c.lineTo(x0 + s * (.55 + .15 * f) * r + .1 * r, -.7 * r + L - .02 * r); c.bezierCurveTo(x0 + s * (.45 + .1 * f) * r + .1 * r, .4 * r, x0 + s * .5 * r + .1 * r, -.1 * r, x0 + .05 * r, -.7 * r); c.closePath();
      c.fillStyle = col; c.fill(); stroke(c, .02 * r); c.restore(); }); };
  const flower = (c, x, y, s, kind, t) => { c.save(); c.translate(x, y);
    if (kind === 'sun') { c.fillStyle = '#FFC81A'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU + .05 * sin(t)); c.beginPath(); c.ellipse(0, -s * .62, s * .16, s * .38, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .05; c.stroke(); c.restore(); }
      c.fillStyle = '#5A3412'; c.beginPath(); c.arc(0, 0, s * .4, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .06; c.stroke(); c.fillStyle = '#3A2008'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(cos(i) * s * .18, sin(i * 1.7) * s * .18, s * .05, 0, TAU); c.fill(); } }
    else if (kind === 'poppy') { c.fillStyle = '#E0202A'; for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU); c.beginPath(); c.arc(0, -s * .42, s * .42, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .05; c.stroke(); c.restore(); }
      c.fillStyle = '#E0202A'; c.beginPath(); c.arc(0, 0, s * .5, 0, TAU); c.fill(); c.fillStyle = '#1A1A1A'; c.beginPath(); c.arc(0, 0, s * .2, 0, TAU); c.fill(); }
    else if (kind === 'corn') { c.fillStyle = '#2E6BE8'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * .16, -s * .6); c.lineTo(0, -s * .5); c.lineTo(s * .16, -s * .6); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .04; c.stroke(); c.restore(); } c.fillStyle = '#1A2A8A'; c.beginPath(); c.arc(0, 0, s * .16, 0, TAU); c.fill(); }
    else { c.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { c.save(); c.rotate(i / 9 * TAU); c.beginPath(); c.ellipse(0, -s * .38, s * .1, s * .26, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .035; c.stroke(); c.restore(); } c.fillStyle = '#FFD21A'; c.beginPath(); c.arc(0, 0, s * .18, 0, TAU); c.fill(); }
    c.restore(); };
  const vinok = t => (c, r) => { c.save();
    c.strokeStyle = '#2B8A3A'; c.lineWidth = .1 * r; c.beginPath(); c.arc(0, .15 * r, 1.0 * r, -PI / 2 - 1.05, -PI / 2 + 1.05); c.stroke();
    c.fillStyle = '#3BAA4A'; for (let i = 0; i < 13; i++) { const a = -PI / 2 - 1.1 + i * 2.2 / 12; c.save(); c.translate(cos(a) * 1.02 * r, .15 * r + sin(a) * 1.02 * r); c.rotate(a + (i % 2 ? .9 : -.9)); c.beginPath(); c.ellipse(0, 0, .13 * r, .05 * r, 0, 0, TAU); c.fill(); stroke(c, .015 * r); c.restore(); }
    const seq = [['corn', .2], ['poppy', .28], ['cham', .19], ['sun', .3], ['poppy', .34], ['sun', .3], ['cham', .19], ['poppy', .28], ['corn', .2]];
    seq.forEach(([k, s], i) => { const a = -PI / 2 + (i - 4) * .27, rr = 1.0 * r + (k === 'poppy' && i === 4 ? .1 * r : 0); flower(c, cos(a) * rr, .15 * r + sin(a) * rr - (i === 4 ? .05 * r : 0), s * r, k, t + i); });
    c.restore(); };
  // ---------- Germany: Tyrolean hat (charcoal felt, cord, a big Gamsbart tuft) + Lederhosen braces with the cross strap ----------
  const tyrol = t => (c, r) => { c.save(); c.translate(-.04 * r, -.86 * r); c.rotate(.08);
    c.fillStyle = '#3E4048'; c.beginPath(); c.ellipse(0, .06 * r, .95 * r, .17 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.52 * r, .06 * r); P.lineTo(-.4 * r, -.52 * r); P.quadraticCurveTo(0, -.68 * r, .4 * r, -.52 * r); P.lineTo(.52 * r, .06 * r); P.quadraticCurveTo(0, .14 * r, -.52 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#6A6C76'], [1, '#2C2E36']]); c.fill(P); stroke(c, .04 * r);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.1 * r, -.6 * r); c.quadraticCurveTo(0, -.45 * r, .1 * r, -.6 * r); c.stroke();
    c.save(); c.clip(P); c.fillStyle = '#2E7A3A'; c.fillRect(-.6 * r, -.12 * r, 1.2 * r, .12 * r); c.strokeStyle = '#D8B040'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.6 * r, -.06 * r); c.lineTo(.6 * r, -.06 * r); c.stroke(); c.restore();
    // Gamsbart: a big shaving-brush tuft at the back-right, silver tips
    c.save(); c.translate(.42 * r, -.12 * r); c.rotate(.5 + .06 * sin(t * 3)); c.fillStyle = '#C8A04A'; c.fillRect(-.06 * r, -.08 * r, .12 * r, .14 * r); stroke(c, .02 * r);
    for (let i = 0; i < 15; i++) { const a = -PI / 2 + (i - 7) * .09, L = (.55 + .08 * hash(i)) * r; c.strokeStyle = i % 3 ? '#2A2018' : '#4A3828'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(0, -.06 * r); c.quadraticCurveTo(cos(a) * L * .5, -.06 * r + sin(a) * L * .5, cos(a) * L + .03 * r * sin(t * 4 + i), sin(a) * L); c.stroke();
      c.strokeStyle = '#E8E4D8'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(cos(a) * L * .85, sin(a) * L * .85); c.lineTo(cos(a) * L + .03 * r * sin(t * 4 + i), sin(a) * L); c.stroke(); }
    c.restore(); c.restore(); };
  const braces = t => (c, r) => { c.save(); c.lineCap = 'butt';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .62 * r, -.62 * r); c.quadraticCurveTo(s * .44 * r, .1 * r, s * .38 * r, 1.0 * r); c.strokeStyle = INK; c.lineWidth = .17 * r; c.stroke(); c.strokeStyle = '#5A3A1E'; c.lineWidth = .12 * r; c.stroke();
      c.strokeStyle = '#E8D8A8'; c.lineWidth = .012 * r; c.setLineDash([.04 * r, .03 * r]); c.stroke(); c.setLineDash([]); }
    // the cross strap («Brustlatz») with an edelweiss on it — below the mouth
    c.fillStyle = '#5A3A1E'; c.beginPath(); c.moveTo(-.48 * r, .62 * r); c.lineTo(.48 * r, .62 * r); c.lineTo(.46 * r, .78 * r); c.lineTo(-.46 * r, .78 * r); c.closePath(); c.fill(); stroke(c, .03 * r);
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.ellipse(cos(a) * .05 * r, .7 * r + sin(a) * .05 * r, .045 * r, .02 * r, a, 0, TAU); c.fill(); } c.fillStyle = '#F2C21A'; c.beginPath(); c.arc(0, .7 * r, .025 * r, 0, TAU); c.fill();
    c.restore(); };
  // ---------- France: black beret + navy/white striped scarf + a baguette ----------
  const beret = (t, col = '#1A1A22') => (c, r) => { c.save(); c.translate(.12 * r, -.86 * r); c.rotate(.22);
    c.fillStyle = rgrad(c, -.2 * r, -.15 * r, .05 * r, .8 * r, [[0, '#4A4A56'], [1, col]]); c.beginPath(); c.ellipse(0, 0, .8 * r, .3 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    c.strokeStyle = col; c.lineWidth = .06 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(.05 * r, -.28 * r); c.quadraticCurveTo(.1 * r, -.42 * r, .18 * r + .02 * r * sin(t * 4), -.44 * r); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-.3 * r, -.1 * r, .26 * r, .07 * r, -.15, 0, TAU); c.fill(); c.restore(); };
  const stripeScarf = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.86 * r, .44 * r); P.quadraticCurveTo(0, .78 * r, .86 * r, .44 * r); P.lineTo(.78 * r, .64 * r); P.quadraticCurveTo(0, .98 * r, -.78 * r, .64 * r); P.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#1B2A6B'; for (let i = -10; i <= 10; i++) { c.save(); c.translate(i * .1 * r, .7 * r); c.rotate(.15); c.fillRect(-.025 * r, -.3 * r, .05 * r, .6 * r); c.restore(); } c.restore(); stroke(c, .04 * r);
    const f = sin(t * 5); const T = P2(); T.moveTo(.45 * r, .74 * r); T.quadraticCurveTo(.62 * r, .95 * r, .55 * r + f * .03 * r, 1.18 * r); T.lineTo(.73 * r + f * .03 * r, 1.15 * r); T.quadraticCurveTo(.75 * r, .9 * r, .64 * r, .68 * r); T.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(T); c.save(); c.clip(T); c.fillStyle = '#1B2A6B'; for (let i = 0; i < 6; i++) c.fillRect(.4 * r, .72 * r + i * .09 * r, .5 * r, .045 * r); c.restore(); stroke(c, .035 * r);
    c.fillStyle = '#ED2939'; c.beginPath(); c.ellipse(.55 * r, .7 * r, .08 * r, .06 * r, 0, 0, TAU); c.fill(); stroke(c, .025 * r); c.restore(); };
  const baguette = t => (c, r) => { c.save(); c.translate(-.95 * r, .05 * r); c.rotate(-.42 + .03 * sin(t * 2));
    c.fillStyle = grad(c, -.12 * r, 0, .12 * r, 0, [[0, '#F2C070'], [.5, '#D8902E'], [1, '#A8621A']]); c.beginPath(); c.roundRect(-.12 * r, -.95 * r, .24 * r, 1.6 * r, .12 * r); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = '#F8E0A8'; c.lineWidth = .035 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.06 * r, -.75 * r + i * .35 * r); c.lineTo(.06 * r, -.6 * r + i * .35 * r); c.stroke(); } c.restore(); };
  // ---------- UK: bowler hat + a black umbrella hooked on the side ----------
  const bowler = t => (c, r) => { c.save(); c.translate(0, -.84 * r); c.rotate(-.04);
    c.fillStyle = '#121216'; c.beginPath(); c.moveTo(-.78 * r, .04 * r); c.quadraticCurveTo(-.8 * r, -.08 * r, -.6 * r, -.02 * r); c.quadraticCurveTo(0, .06 * r, .6 * r, -.02 * r); c.quadraticCurveTo(.8 * r, -.08 * r, .78 * r, .04 * r); c.quadraticCurveTo(0, .2 * r, -.78 * r, .04 * r); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.5 * r, 0); P.bezierCurveTo(-.55 * r, -.72 * r, .55 * r, -.72 * r, .5 * r, 0); P.quadraticCurveTo(0, .06 * r, -.5 * r, 0);
    c.fillStyle = rgrad(c, -.18 * r, -.45 * r, .03 * r, .7 * r, [[0, '#4A4A58'], [.5, '#1A1A22'], [1, '#08080C']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#2A2A30'; c.beginPath(); c.moveTo(-.5 * r, -.1 * r); c.quadraticCurveTo(0, -.04 * r, .5 * r, -.1 * r); c.lineTo(.5 * r, 0); c.quadraticCurveTo(0, .06 * r, -.5 * r, 0); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-.22 * r, -.38 * r, .07 * r, .14 * r, .4, 0, TAU); c.fill(); c.restore(); };
  const umbrella = t => (c, r) => { c.save(); c.translate(1.12 * r, -.05 * r); c.rotate(.12 + .02 * sin(t * 2));
    c.strokeStyle = INK; c.lineWidth = .14 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -.55 * r); c.arc(-.15 * r, -.55 * r, .15 * r, 0, -PI, true); c.stroke(); c.strokeStyle = '#8A5A2A'; c.lineWidth = .08 * r; c.stroke();
    const P = P2(); P.moveTo(-.02 * r, -.5 * r); P.quadraticCurveTo(-.17 * r, .1 * r, -.04 * r, .95 * r); P.lineTo(.04 * r, .95 * r); P.quadraticCurveTo(.17 * r, .1 * r, .02 * r, -.5 * r); P.closePath();
    c.fillStyle = grad(c, -.15 * r, 0, .15 * r, 0, [[0, '#3A3A44'], [1, '#0A0A10']]); c.fill(P); stroke(c, .03 * r);
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.05 * r, -.35 * r); c.quadraticCurveTo(-.1 * r, .2 * r, -.02 * r, .85 * r); c.stroke();
    c.fillStyle = '#C8C8D0'; c.fillRect(-.02 * r, .95 * r, .04 * r, .16 * r); c.restore();
    FUF.glove(c, .8 * r, -.05 * r, 1.0 * r, -.42 * r, .28 * r, .3, 'fist'); };
  // ---------- Spain: montera (matador's black two-lobed hat) + a red capote over the arm ----------
  const montera = t => (c, r) => { c.save(); c.translate(0, -.86 * r); c.scale(1.3, 1.3);
    const P = P2(); P.moveTo(-.62 * r, .1 * r); P.quadraticCurveTo(-.7 * r, -.3 * r, -.48 * r, -.42 * r); P.quadraticCurveTo(-.28 * r, -.5 * r, -.16 * r, -.3 * r); P.quadraticCurveTo(0, -.22 * r, .16 * r, -.3 * r);
    P.quadraticCurveTo(.28 * r, -.5 * r, .48 * r, -.42 * r); P.quadraticCurveTo(.7 * r, -.3 * r, .62 * r, .1 * r); P.quadraticCurveTo(0, .02 * r, -.62 * r, .1 * r);
    c.fillStyle = grad(c, 0, -.5 * r, 0, .1 * r, [[0, '#3A3A44'], [1, '#0A0A0E']]); c.fill(P); stroke(c, .045 * r);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = .02 * r; for (let i = -6; i <= 6; i++) { c.beginPath(); c.arc(i * .1 * r, -.1 * r, .06 * r, 0, TAU); c.stroke(); } c.restore();
    for (const s of [-1, 1]) { c.fillStyle = '#121216'; c.beginPath(); c.arc(s * .66 * r, .06 * r, .14 * r, 0, TAU); c.fill(); stroke(c, .035 * r); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .015 * r; c.beginPath(); c.arc(s * .66 * r, .06 * r, .08 * r, 0, TAU); c.stroke(); }
    c.fillStyle = '#E8B90F'; c.beginPath(); c.moveTo(-.55 * r, .02 * r); c.quadraticCurveTo(0, -.06 * r, .55 * r, .02 * r); c.lineTo(.55 * r, .09 * r); c.quadraticCurveTo(0, .01 * r, -.55 * r, .09 * r); c.fill(); c.restore(); };
  const capote = t => (c, r) => { c.save(); const f = sin(t * 2.4);
    const P = P2(); P.moveTo(-.85 * r, -.1 * r); P.quadraticCurveTo(-1.45 * r, .2 * r + f * .05 * r, -1.35 * r, 1.0 * r); P.quadraticCurveTo(-1.1 * r, 1.12 * r, -.85 * r, 1.0 * r + f * .04 * r); P.quadraticCurveTo(-.7 * r, .6 * r, -.85 * r, -.1 * r);
    c.fillStyle = grad(c, -1.4 * r, 0, -.8 * r, 0, [[0, '#8A0A16'], [.5, '#E0202E'], [1, '#B0101E']]); c.fill(P); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(80,0,10,.5)'; c.lineWidth = .025 * r; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo((-.95 - i * .12) * r, .05 * r); c.quadraticCurveTo((-1.15 - i * .08) * r, .5 * r, (-1.05 - i * .1) * r, .98 * r); c.stroke(); }
    c.fillStyle = '#F1BF00'; c.fillRect(-1.38 * r, .95 * r, .55 * r, .06 * r); c.restore();
    FUF.glove(c, -.8 * r, .05 * r, -.98 * r, -.08 * r, .28 * r, -.4, 'fist'); };
  // ---------- Turkey: tall red fez with a black tassel + a blue nazar bead hanging from it ----------
  const fez = (t, o = {}) => (c, r) => { c.save(); c.translate((o.dx ?? .06) * r, -.86 * r); c.rotate(o.rot ?? .08);
    const H = (o.h ?? .66) * r, top = (o.top ?? .34) * r, bot = (o.bot ?? .46) * r;
    const P = P2(); P.moveTo(-bot, .06 * r); P.lineTo(-top, -H); P.quadraticCurveTo(0, -H - .06 * r, top, -H); P.lineTo(bot, .06 * r); P.quadraticCurveTo(0, .14 * r, -bot, .06 * r);
    c.fillStyle = grad(c, -bot, 0, bot, 0, [[0, o.light || '#F0303A'], [.55, o.col || '#C8101E'], [1, o.dark || '#7A0610']]); c.fill(P); stroke(c, .04 * r);
    if (o.band) { c.save(); c.clip(P); o.band(c, r, bot, H); c.restore(); c.stroke(P); }
    c.fillStyle = o.top2 || '#9A0A16'; c.beginPath(); c.ellipse(0, -H, top, .07 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
    // tassel: cord from the top centre over the edge, swinging
    const sw = .12 * sin(t * 2.6), L = (o.tassel ?? .55) * r, tx = top + .08 * r + sin(sw) * L, ty = -H + cos(sw) * L * .9;
    c.strokeStyle = o.tcol || '#141414'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(0, -H - .02 * r); c.quadraticCurveTo(top, -H - .08 * r, tx, ty - .2 * r); c.stroke();
    c.save(); c.translate(tx, ty - .2 * r); c.rotate(-sw); c.fillStyle = o.tcol || '#141414'; c.beginPath(); c.moveTo(-.03 * r, 0); c.lineTo(.03 * r, 0); c.lineTo(.11 * r, .32 * r); c.lineTo(-.11 * r, .32 * r); c.closePath(); c.fill();
    c.strokeStyle = o.tcol2 || '#3A3A3A'; c.lineWidth = .015 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * .006 * r, .02 * r); c.lineTo(i * .033 * r, .31 * r); c.stroke(); } c.restore();
    if (o.nazar) { const nx = -bot + .02 * r, ny = -.05 * r, s2 = .1 * r; c.strokeStyle = '#2A2A2A'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(nx + .05 * r, ny - .15 * r); c.lineTo(nx, ny); c.stroke();
      c.fillStyle = '#1E50C8'; c.beginPath(); c.arc(nx, ny + s2, s2, 0, TAU); c.fill(); stroke(c, .02 * r); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(nx, ny + s2, s2 * .62, 0, TAU); c.fill(); c.fillStyle = '#5AB4F0'; c.beginPath(); c.arc(nx, ny + s2, s2 * .4, 0, TAU); c.fill(); c.fillStyle = '#101010'; c.beginPath(); c.arc(nx, ny + s2, s2 * .2, 0, TAU); c.fill(); }
    c.restore(); };
  // ---------- Morocco: shorter maroon tarbouche with a zellige band and a long golden tassel ----------
  const zellige = (c, r, bot, H) => { c.fillStyle = '#0E7A4A'; c.fillRect(-bot, -.2 * r, 2 * bot, .14 * r); c.fillStyle = '#E8B90F'; for (let i = -6; i <= 6; i++) { c.save(); c.translate(i * .09 * r, -.13 * r); c.rotate(PI / 4); c.fillRect(-.025 * r, -.025 * r, .05 * r, .05 * r); c.restore(); } };
  // ---------- Poland: konfederatka (rogatywka: crimson four-cornered top, black fur band, white plume with a red-white cockade) ----------
  const konfed = t => (c, r) => { c.save(); c.translate(0, -.86 * r); c.rotate(-.06);
    const top = P2(); top.moveTo(-.5 * r, -.05 * r); top.lineTo(-.82 * r, -.5 * r); top.lineTo(-.15 * r, -.72 * r); top.lineTo(.0, -.6 * r); top.lineTo(.62 * r, -.78 * r); top.lineTo(.82 * r, -.42 * r); top.lineTo(.5 * r, -.05 * r); top.closePath();
    c.fillStyle = grad(c, -.8 * r, -.7 * r, .8 * r, 0, [[0, '#E83848'], [.5, '#B8102A'], [1, '#7A0618']]); c.fill(top); stroke(c, .04 * r);
    c.strokeStyle = '#E8B90F'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.15 * r, -.72 * r); c.lineTo(-.2 * r, -.1 * r); c.moveTo(.62 * r, -.78 * r); c.lineTo(.25 * r, -.1 * r); c.stroke();
    const fur = []; for (let i = 0; i <= 10; i++) { const u = -1 + 2 * i / 10; fur.push([u * .6 * r, (-.18 + .05 * u * u) * r]); } for (let i = 10; i >= 0; i--) { const u = -1 + 2 * i / 10; fur.push([u * .62 * r, (.12 + .04 * u * u) * r]); }
    FUA.furBlob(c, fur, .06 * r, '#141418', '#4A4A54');
    c.save(); c.translate(-.36 * r, -.2 * r); c.rotate(-.35 + .08 * sin(t * 2.8));
    for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .12; c.fillStyle = i % 2 ? '#FFFFFF' : '#F2F2F4'; c.beginPath(); c.ellipse(cos(a) * .32 * r, sin(a) * .32 * r, .07 * r, .3 * r, a + PI / 2, 0, TAU); c.fill(); stroke(c, .015 * r); }
    c.restore();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-.36 * r, -.08 * r, .11 * r, 0, TAU); c.fill(); stroke(c, .025 * r); c.fillStyle = '#DC143C'; c.beginPath(); c.arc(-.36 * r, -.08 * r, .065 * r, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-.36 * r, -.08 * r, .025 * r, 0, TAU); c.fill();
    c.restore(); };
  // ---------- Indonesia: peci / songkok (black velvet, flat top, gold trim) + a batik sash ----------
  const peci = t => (c, r) => { c.save(); c.translate(0, -.9 * r); c.rotate(-.05);
    const P = P2(); P.moveTo(-.6 * r, .1 * r); P.lineTo(-.55 * r, -.22 * r); P.quadraticCurveTo(0, -.3 * r, .55 * r, -.22 * r); P.lineTo(.6 * r, .1 * r); P.quadraticCurveTo(0, .2 * r, -.6 * r, .1 * r);
    c.fillStyle = grad(c, -.55 * r, 0, .55 * r, 0, [[0, '#3A3A46'], [.4, '#16161C'], [1, '#050507']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#1E1E26'; c.beginPath(); c.ellipse(0, -.24 * r, .55 * r, .08 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.strokeStyle = '#D8B040'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.55 * r, .04 * r); c.quadraticCurveTo(0, .14 * r, .55 * r, .04 * r); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-.38 * r, -.18 * r, .07 * r, .22 * r); c.restore(); };
  const batik = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.88 * r, .2 * r); P.quadraticCurveTo(-.2 * r, .5 * r, .7 * r, .9 * r); P.lineTo(.52 * r, 1.0 * r); P.quadraticCurveTo(-.3 * r, .72 * r, -.92 * r, .42 * r); P.closePath();
    c.fillStyle = '#8A4A1A'; c.fill(P); c.save(); c.clip(P); c.strokeStyle = '#F2D9A0'; c.lineWidth = .02 * r; for (let i = 0; i < 9; i++) { const px = -.8 * r + i * .18 * r, py = .3 * r + i * .08 * r; c.beginPath(); c.arc(px, py, .06 * r, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(px - .06 * r, py); c.lineTo(px + .06 * r, py); c.stroke(); }
    c.fillStyle = '#2A1408'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-.71 * r + i * .18 * r, .38 * r + i * .08 * r, .02 * r, 0, TAU); c.fill(); } c.restore(); stroke(c, .035 * r); c.restore(); };
  // ---------- Philippines: salakot (domed rattan hat with a brass spike finial) + a barong collar ----------
  const salakot = t => (c, r) => { c.save(); c.translate(0, -.78 * r); c.rotate(.05 * sin(t * 1.7));
    const P = P2(); P.moveTo(-1.08 * r, .12 * r); P.bezierCurveTo(-1.0 * r, -.42 * r, -.45 * r, -.66 * r, 0, -.66 * r); P.bezierCurveTo(.45 * r, -.66 * r, 1.0 * r, -.42 * r, 1.08 * r, .12 * r); P.quadraticCurveTo(0, .26 * r, -1.08 * r, .12 * r);
    c.fillStyle = grad(c, -r, -.6 * r, r, .2 * r, [[0, '#E8C07A'], [.5, '#B98A3E'], [1, '#7A5420']]); c.fill(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(90,55,15,.55)'; c.lineWidth = .025 * r; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(0, .14 * r, (1.05 - i * .14) * r, (.78 - i * .11) * r, 0, PI, TAU); c.stroke(); }
    for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(0, -.66 * r); c.lineTo(i * .11 * r, .2 * r); c.stroke(); } c.restore(); stroke(c, .045 * r);
    c.fillStyle = '#5A3A14'; c.beginPath(); c.moveTo(-1.08 * r, .12 * r); c.quadraticCurveTo(0, .26 * r, 1.08 * r, .12 * r); c.lineTo(1.04 * r, .2 * r); c.quadraticCurveTo(0, .34 * r, -1.04 * r, .2 * r); c.closePath(); c.fill(); stroke(c, .03 * r);
    c.fillStyle = grad(c, -.08 * r, 0, .08 * r, 0, [[0, '#FFE08A'], [1, '#A87A10']]); c.beginPath(); c.moveTo(-.1 * r, -.62 * r); c.lineTo(0, -1.02 * r); c.lineTo(.1 * r, -.62 * r); c.closePath(); c.fill(); stroke(c, .025 * r);
    c.beginPath(); c.arc(0, -.64 * r, .1 * r, PI, TAU); c.fill(); stroke(c, .025 * r); c.restore(); };
  const barong = t => (c, r) => { c.save(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, .56 * r); c.lineTo(s * .34 * r, .5 * r); c.lineTo(s * .24 * r, .76 * r); c.closePath(); c.fillStyle = 'rgba(250,244,226,.95)'; c.fill(); stroke(c, .025 * r);
      c.strokeStyle = 'rgba(160,130,80,.7)'; c.lineWidth = .012 * r; c.beginPath(); c.moveTo(s * .08 * r, .58 * r); c.lineTo(s * .24 * r, .6 * r); c.stroke(); }
    c.fillStyle = 'rgba(250,244,226,.95)'; c.fillRect(-.05 * r, .56 * r, .1 * r, .44 * r); c.strokeStyle = INK; c.lineWidth = .02 * r; c.strokeRect(-.05 * r, .56 * r, .1 * r, .44 * r);
    c.fillStyle = '#C8A44A'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, .66 * r + i * .12 * r, .025 * r, 0, TAU); c.fill(); } c.restore(); };
  // ---------- Vietnam: nón lá (pale palm-leaf cone) with a red chin ribbon ----------
  const nonLa = t => (c, r) => { c.save(); c.translate(0, -.72 * r); c.rotate(-.05 + .03 * sin(t * 1.9));
    for (const s of [-1, 1]) { c.strokeStyle = '#D4202C'; c.lineWidth = .06 * r; c.beginPath(); c.moveTo(s * .62 * r, .06 * r); c.quadraticCurveTo(s * .82 * r, .9 * r, s * .2 * r, 1.42 * r); c.stroke(); }
    const P = P2(); P.moveTo(-1.18 * r, .14 * r); P.lineTo(0, -.98 * r); P.lineTo(1.18 * r, .14 * r); P.quadraticCurveTo(0, .32 * r, -1.18 * r, .14 * r);
    c.fillStyle = grad(c, -1.1 * r, -.5 * r, 1.1 * r, .2 * r, [[0, '#F6E8B8'], [.55, '#E2C880'], [1, '#B8984E']]); c.fill(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(150,120,60,.55)'; c.lineWidth = .02 * r; for (let i = 1; i < 9; i++) { const k = i / 9; c.beginPath(); c.moveTo(-1.18 * r * k, -.98 * r + 1.12 * r * k); c.quadraticCurveTo(0, -.98 * r + 1.3 * r * k, 1.18 * r * k, -.98 * r + 1.12 * r * k); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(0, -.98 * r); c.lineTo(i * .2 * r, .3 * r); c.stroke(); } c.restore(); stroke(c, .045 * r);
    c.fillStyle = '#D4202C'; c.beginPath(); c.ellipse(-.62 * r, .06 * r, .06 * r, .04 * r, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(.62 * r, .06 * r, .06 * r, .04 * r, 0, 0, TAU); c.fill(); c.restore(); };
  // ---------- Saudi Arabia: ghutra (red-and-white shemagh) draped over the head and shoulders + black igal (double cord) ----------
  const ghutraBack = t => (c, r) => { c.save(); const f = .03 * r * sin(t * 2.2);
    const P = P2(); P.moveTo(-.88 * r, -.55 * r); P.quadraticCurveTo(-1.24 * r, .2 * r, -1.08 * r + f, 1.0 * r); P.lineTo(-.5 * r, .98 * r); P.quadraticCurveTo(-.9 * r, .3 * r, -.72 * r, -.4 * r); P.closePath();
    const Q = P2(); Q.moveTo(.88 * r, -.55 * r); Q.quadraticCurveTo(1.24 * r, .2 * r, 1.08 * r - f, 1.0 * r); Q.lineTo(.5 * r, .98 * r); Q.quadraticCurveTo(.9 * r, .3 * r, .72 * r, -.4 * r); Q.closePath();
    for (const S of [P, Q]) { c.fillStyle = '#FBFBF8'; c.fill(S); c.save(); c.clip(S); checks(c, r); c.restore(); stroke(c, .035 * r); }
    c.restore(); };
  const checks = (c, r) => { c.fillStyle = '#D0202E'; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) if ((i + j) % 2 === 0) { c.save(); c.translate(i * .09 * r, j * .09 * r); c.rotate(PI / 4); c.fillRect(-.028 * r, -.028 * r, .056 * r, .056 * r); c.restore(); } };
  const ghutra = t => (c, r) => { c.save();
    const P = P2(); P.moveTo(-.98 * r, -.02 * r); P.bezierCurveTo(-1.02 * r, -.95 * r, -.4 * r, -1.2 * r, 0, -1.18 * r); P.bezierCurveTo(.4 * r, -1.2 * r, 1.02 * r, -.95 * r, .98 * r, -.02 * r);
    P.lineTo(.8 * r, -.2 * r); P.quadraticCurveTo(.66 * r, -.62 * r, 0, -.66 * r); P.quadraticCurveTo(-.66 * r, -.62 * r, -.8 * r, -.2 * r); P.closePath();
    c.fillStyle = '#FBFBF8'; c.fill(P); c.save(); c.clip(P); checks(c, r); c.restore(); stroke(c, .04 * r);
    c.strokeStyle = 'rgba(120,20,30,.3)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.7 * r, -.66 * r); c.quadraticCurveTo(0, -.9 * r, .7 * r, -.66 * r); c.stroke();
    for (const k of [0, 1]) { c.strokeStyle = INK; c.lineWidth = .14 * r; c.beginPath(); c.ellipse(0, (-.9 + k * .13) * r, .66 * r, .14 * r, 0, PI * 1.04, PI * 1.96); c.stroke(); c.strokeStyle = '#2A2A30'; c.lineWidth = .08 * r; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = .02 * r; c.stroke(); }
    c.restore(); };
  // ---------- Portugal: green stocking cap (barrete) with a red band, the tip flopping to the side with a tassel ----------
  const barrete = t => (c, r) => { c.save(); c.translate(0, -.8 * r);
    const f = .05 * sin(t * 2.6), tip = [.95 * r + f * r, -.25 * r + f * .5 * r];
    const P = P2(); P.moveTo(-.6 * r, .05 * r); P.bezierCurveTo(-.7 * r, -.55 * r, -.1 * r, -.78 * r, .3 * r, -.66 * r); P.quadraticCurveTo(.8 * r, -.55 * r, tip[0], tip[1]); P.quadraticCurveTo(.66 * r, -.36 * r, .6 * r, .05 * r); P.quadraticCurveTo(0, .14 * r, -.6 * r, .05 * r);
    c.fillStyle = grad(c, -.6 * r, -.6 * r, .9 * r, 0, [[0, '#3CB45A'], [.6, '#167A36'], [1, '#0A4A1E']]); c.fill(P); stroke(c, .04 * r);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .02 * r; for (let i = -6; i < 9; i++) { c.beginPath(); c.moveTo(i * .1 * r, .1 * r); c.lineTo(i * .1 * r + .1 * r, -.7 * r); c.stroke(); } c.restore();
    c.fillStyle = '#D4202C'; c.beginPath(); c.moveTo(-.62 * r, -.1 * r); c.quadraticCurveTo(0, -.02 * r, .62 * r, -.1 * r); c.lineTo(.6 * r, .06 * r); c.quadraticCurveTo(0, .15 * r, -.6 * r, .06 * r); c.closePath(); c.fill(); stroke(c, .03 * r);
    c.save(); c.translate(tip[0], tip[1]); c.rotate(.4 + f); c.fillStyle = '#D4202C'; c.beginPath(); c.moveTo(-.03 * r, 0); c.lineTo(.03 * r, 0); c.lineTo(.1 * r, .3 * r); c.lineTo(-.1 * r, .3 * r); c.closePath(); c.fill(); stroke(c, .02 * r); c.restore();
    c.restore(); };
  // ---------- Argentina: gaucho hat (black, flat crown, wide flat brim, chin strap) ----------
  const gauchoHat = t => (c, r) => { c.save(); c.translate(0, -.84 * r); c.rotate(-.05 + .02 * sin(t * 2));
    for (const s of [-1, 1]) { c.strokeStyle = '#3A2A1A'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(s * .5 * r, .08 * r); c.quadraticCurveTo(s * .95 * r, .9 * r, s * .1 * r, 1.62 * r); c.stroke(); }
    c.fillStyle = '#121216'; c.beginPath(); c.ellipse(0, .06 * r, 1.12 * r, .16 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.5 * r, .06 * r); P.lineTo(-.46 * r, -.42 * r); P.lineTo(.46 * r, -.42 * r); P.lineTo(.5 * r, .06 * r); P.quadraticCurveTo(0, .12 * r, -.5 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#4A4A54'], [.5, '#1A1A20'], [1, '#08080C']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#1E1E24'; c.beginPath(); c.ellipse(0, -.42 * r, .46 * r, .07 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.fillStyle = '#74ACDF'; c.fillRect(-.49 * r, -.08 * r, .98 * r, .08 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-.49 * r, -.05 * r, .98 * r, .025 * r);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-.34 * r, -.38 * r, .07 * r, .3 * r); c.restore(); };
  // ---------- Canada: Mountie campaign hat (brown felt, «Montana peak» four dents, band) + the red serge collar ----------
  const mountie = t => (c, r) => { c.save(); c.translate(0, -.86 * r); c.rotate(.03 * sin(t * 2.2));
    c.fillStyle = '#6E4A22'; c.beginPath(); c.ellipse(0, .06 * r, 1.15 * r, .2 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.5 * r, .06 * r); P.lineTo(-.3 * r, -.5 * r); P.quadraticCurveTo(-.15 * r, -.42 * r, 0, -.72 * r); P.quadraticCurveTo(.15 * r, -.42 * r, .3 * r, -.5 * r); P.lineTo(.5 * r, .06 * r); P.quadraticCurveTo(0, .14 * r, -.5 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#B88A4C'], [.5, '#8A6230'], [1, '#5A3A18']]); c.fill(P); stroke(c, .04 * r);
    c.strokeStyle = 'rgba(50,30,10,.55)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(0, -.7 * r); c.lineTo(0, -.2 * r); c.moveTo(-.28 * r, -.46 * r); c.lineTo(-.18 * r, -.12 * r); c.moveTo(.28 * r, -.46 * r); c.lineTo(.18 * r, -.12 * r); c.stroke();
    c.fillStyle = '#3A2410'; c.beginPath(); c.moveTo(-.47 * r, -.06 * r); c.quadraticCurveTo(0, .0, .47 * r, -.06 * r); c.lineTo(.5 * r, .06 * r); c.quadraticCurveTo(0, .12 * r, -.5 * r, .06 * r); c.closePath(); c.fill(); c.restore(); };
  const serge = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.86 * r, .5 * r); P.quadraticCurveTo(0, .86 * r, .86 * r, .5 * r); P.lineTo(.72 * r, .72 * r); P.quadraticCurveTo(0, 1.04 * r, -.72 * r, .72 * r); P.closePath();
    c.fillStyle = '#C8202E'; c.fill(P); stroke(c, .035 * r); c.fillStyle = '#1A2050'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .1 * r, .72 * r); c.lineTo(s * .4 * r, .66 * r); c.lineTo(s * .3 * r, .84 * r); c.closePath(); c.fill(); stroke(c, .02 * r); }
    c.fillStyle = '#E8B90F'; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(0, .8 * r + i * .1 * r, .03 * r, 0, TAU); c.fill(); } c.restore(); };

  const W = {
    US: t => ({ over: [FUA.cowboyHat(t), bandana(t)] }),
    CN: t => ({ over: [guapi(t), dragonScarf(t)] }),
    RU: t => ({ over: [FUA.ushanka(t, false), snowScarf(t)] }),
    UA: t => ({ under: [vinokRibbons(t)], over: [vinok(t)] }),
    DE: t => ({ over: [braces(t), tyrol(t)] }),
    FR: t => ({ under: [baguette(t)], over: [beret(t), stripeScarf(t)] }),
    GB: t => ({ over: [bowler(t)], props: [umbrella(t)] }),
    ES: t => ({ under: [capote(t)], over: [montera(t)] }),
    TR: t => ({ over: [fez(t, { nazar: true })] }),
    PL: t => ({ over: [konfed(t)] }),
    ID: t => ({ over: [peci(t), batik(t)] }),
    PH: t => ({ over: [salakot(t), barong(t)] }),
    VN: t => ({ over: [nonLa(t)] }),
    SA: t => ({ under: [ghutraBack(t)], over: [ghutra(t)] }),
    PT: t => ({ over: [barrete(t)] }),
    MA: t => ({ over: [fez(t, { h: .5, top: .36, bot: .44, col: '#8A1020', light: '#B8283A', dark: '#4A0610', top2: '#6A0A16', tcol: '#E8B90F', tcol2: '#A87A10', tassel: .75, band: zellige, rot: -.06, dx: -.04 })] }),
    AR: t => ({ over: [gauchoHat(t), CLIB.U.panuelo(t)] }),
    CA: t => ({ over: [mountie(t), serge(t)] }),
  };
  // keep the old looks in the wardrobe before replacing them
  CLIB.wear('AR', 'beret', CLIB.ward.AR.national); CLIB.wear('CA', 'winter', CLIB.ward.CA.national);
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'national', fn);
  Object.assign(CLIB.U, { fez, beret, bowler, umbrella, nonLa, salakot, flower });
})();
