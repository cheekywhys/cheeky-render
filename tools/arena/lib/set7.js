// tools/arena/lib/set7.js — countries added for grew_shrank_remake_1 fix2 (14.12): ZW Zimbabwe (exact flag, name, idle face) + its
// 'national' outfit (a Great Zimbabwe stone crown with the soapstone Zimbabwe Bird on top).
// Additive only: nothing else in the library changes. Load after clib.js (+ d2/art.js, fr_art.js, fu_art.js, fu_face.js).
(() => {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, INK = ART.INK;
  const { grad, starN } = CLIB.U;
  // the Zimbabwe Bird (side view, facing the fly): body, long tail down, short legs on a plinth — drawn around (0,0), height ≈ 1·s
  function zBird(c, s, fill, ink, lw) {
    const P = new Path2D();
    P.moveTo(.30 * s, -.42 * s);                                   // beak tip
    P.lineTo(.16 * s, -.40 * s); P.quadraticCurveTo(.20 * s, -.50 * s, .10 * s, -.52 * s);   // head
    P.quadraticCurveTo(-.02 * s, -.52 * s, -.02 * s, -.38 * s);                              // back of the head
    P.quadraticCurveTo(-.18 * s, -.18 * s, -.26 * s, .06 * s);                               // back → tail
    P.lineTo(-.34 * s, .26 * s); P.lineTo(-.22 * s, .26 * s); P.lineTo(-.10 * s, .08 * s);    // tail
    P.lineTo(-.06 * s, .30 * s); P.lineTo(.02 * s, .30 * s); P.lineTo(.04 * s, .10 * s);      // legs
    P.quadraticCurveTo(.16 * s, -.04 * s, .14 * s, -.30 * s); P.closePath();                  // breast → neck
    c.fillStyle = fill; c.fill(P);
    if (ink) { c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = lw; c.stroke(P); }
    c.fillStyle = fill; c.fillRect(-.2 * s, .30 * s, .34 * s, .1 * s); if (ink) c.strokeRect(-.2 * s, .30 * s, .34 * s, .1 * s);   // plinth
  }
  // Zimbabwe 1:2: seven stripes green-yellow-red-black-red-yellow-green; a white hoist triangle (black edge), a red star, the yellow bird
  function ZW(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const cols = ['#319208', '#FFD200', '#DE2010', '#000000', '#DE2010', '#FFD200', '#319208'];
    cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 7, w, h / 7 + 1); });
    const tw = h * .866;   // the triangle's tip (equilateral, base = the hoist)
    c.fillStyle = '#000000'; c.beginPath(); c.moveTo(x, y - h * .02); c.lineTo(x + tw + h * .04, y + h / 2); c.lineTo(x, y + h * 1.02); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + tw, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill();
    const cx = x + tw * .36, cy = y + h / 2;
    c.fillStyle = '#DE2010'; starN(c, cx, cy, h * .21, 5, .4, -PI / 2); c.fill();
    c.save(); c.translate(cx + h * .01, cy + h * .01); zBird(c, h * .36, '#FFD200', '#000000', h * .012); c.restore();
    c.restore(); }
  CLIB.add('ZW', { flag: ZW, asp: 2, ballw: 1.2, name: 'ZIMBABWE', code: 'ZIM', mouth: 'grinT', brow: 'up', set: 7 });
  // outfit: a ring of dry-stone blocks (the walls of Great Zimbabwe) with the chevron band; the soapstone bird stands on top and sways
  const stoneCrown = t => (c, r) => { c.save(); c.translate(0, -.8 * r); c.rotate(.05 * sin(t * 2.1)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    const ring = new Path2D(); ring.moveTo(-.6 * r, .08 * r); ring.lineTo(-.54 * r, -.3 * r); ring.quadraticCurveTo(0, -.38 * r, .54 * r, -.3 * r); ring.lineTo(.6 * r, .08 * r); ring.quadraticCurveTo(0, .16 * r, -.6 * r, .08 * r); ring.closePath();
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#8C7A62'], [.45, '#CDBB9C'], [1, '#76644E']]); c.fill(ring); c.stroke(ring);
    c.save(); c.clip(ring); c.strokeStyle = 'rgba(60,45,30,.6)'; c.lineWidth = .016 * r;
    for (let row = 0; row < 4; row++) { const yy = -.3 * r + row * .1 * r; c.beginPath(); c.moveTo(-.7 * r, yy); c.quadraticCurveTo(0, yy - .06 * r, .7 * r, yy); c.stroke();
      for (let i = 0; i < 8; i++) { const xx = (-.62 + i * .17 + (row % 2) * .085) * r; c.beginPath(); c.moveTo(xx, yy - .03 * r); c.lineTo(xx, yy + .07 * r); c.stroke(); } }
    c.strokeStyle = '#3E3024'; c.lineWidth = .03 * r; c.beginPath(); for (let i = 0; i <= 12; i++) { const xx = (-.6 + i * .1) * r, yy = (i % 2 ? -.17 : -.1) * r - .02 * r * (1 - Math.abs(i - 6) / 6); c[i ? 'lineTo' : 'moveTo'](xx, yy); } c.stroke();   // the chevron band
    c.restore();
    c.save(); c.translate(.02 * r, -.52 * r); c.rotate(.08 * sin(t * 3.2)); zBird(c, .55 * r, '#7E9A86', INK, .03 * r);   // soapstone: grey-green
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(.02 * r, -.12 * r, .03 * r, .08 * r, .3, 0, 2 * PI); c.fill(); c.restore();
    c.restore(); };
  CLIB.wear('ZW', 'national', t => ({ over: [stoneCrown(t)] }));
})();
