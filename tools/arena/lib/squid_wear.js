// tools/arena/lib/squid_wear.js — WARDROBE theme 'squid' (long_squid_probe, «ИГРА В КАЛЬМАРА»): the same green tracksuit for every player.
// A jacket over the lower part of the ball: deep green body, a turquoise-green collar band along a U neckline and a turquoise hem, both with
// white piping, a zip down the middle, a white chest patch with the black player number (window.SQUID_NUM[id] = 1..456 → '001').
// The flag stays open ≥ 70 % (the neckline sits under the mouth). No national outfits in this video. Sneakers are drawn by the scene
// (CLIB.U.sqShoes — they step while walking). Ball-local: r = radius, origin = centre, the ground y = +r. Load after lib/set5.js.
(() => {
  const { INK } = ART, { TAU } = FRA, U = CLIB.U, { grad } = U;
  const SUIT = '#1E7E62', SUIT_D = '#0F5240', TURQ = '#3FC4A2', TURQ_D = '#22957A';
  // the neckline: a U from the sides (y = .30 r at |x| = .97 r) down to y = .62 r in the middle
  const neckY = (u) => .62 - .32 * Math.pow(Math.abs(u), 1.7);   // u = x / r in −1..1 → y / r
  function jacket(c, r, b, num) {
    c.save(); c.beginPath(); c.arc(0, 0, r * .995, 0, TAU); c.clip();
    const P = new Path2D(); P.moveTo(-r * 1.05, neckY(-1) * r); for (let i = -20; i <= 20; i++) { const u = i / 20; P.lineTo(u * r, neckY(u) * r); } P.lineTo(r * 1.05, neckY(1) * r); P.lineTo(r * 1.05, r * 1.1); P.lineTo(-r * 1.05, r * 1.1); P.closePath();
    c.fillStyle = grad(c, -r, .3 * r, r, r, [[0, '#2A9474'], [.45, SUIT], [1, SUIT_D]]); c.fill(P);
    // folds (soft darker strokes) + the side seams
    c.save(); c.clip(P); c.strokeStyle = 'rgba(8,50,38,.45)'; c.lineWidth = .035 * r; c.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-.62, .62, -.48, .9], [.55, .66, .44, .92], [-.2, .78, -.3, .98]]) { c.beginPath(); c.moveTo(x0 * r, y0 * r); c.quadraticCurveTo((x0 + x1) / 2 * r + .05 * r, (y0 + y1) / 2 * r, x1 * r, y1 * r); c.stroke(); }
    // the volume of the ball on the jacket: light upper left, dark lower right
    const sh = c.createRadialGradient(-.42 * r, -.48 * r, .1 * r, -.12 * r, -.12 * r, 1.25 * r); sh.addColorStop(0, 'rgba(255,250,240,.10)'); sh.addColorStop(.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(5,20,15,.45)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    // the hem band at the bottom (turquoise, white piping on its top edge)
    c.fillStyle = TURQ_D; c.fillRect(-r, .86 * r, 2 * r, .2 * r); c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(-r, .855 * r, 2 * r, .035 * r);
    // the zip: a dark line from the neckline down, a small white pull
    c.strokeStyle = 'rgba(6,40,30,.9)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(0, neckY(0) * r + .1 * r); c.lineTo(0, r); c.stroke();
    c.fillStyle = '#F4F4F4'; c.strokeStyle = INK; c.lineWidth = .015 * r; c.beginPath(); c.roundRect(-.03 * r, neckY(0) * r + .11 * r, .06 * r, .1 * r, .02 * r); c.fill(); c.stroke();
    c.restore();
    // the collar band along the neckline: turquoise, white piping on both edges, ink edge
    const band = (off) => { c.beginPath(); for (let i = -20; i <= 20; i++) { const u = i / 20 * 1.02; c[i === -20 ? 'moveTo' : 'lineTo'](u * r, (neckY(u) + off) * r); } };
    c.lineCap = 'butt'; c.lineJoin = 'round';
    band(.06); c.strokeStyle = TURQ_D; c.lineWidth = .15 * r; c.stroke();
    band(.055); c.strokeStyle = TURQ; c.lineWidth = .11 * r; c.stroke();
    band(-.005); c.strokeStyle = '#FFFFFF'; c.lineWidth = .028 * r; c.stroke();
    band(.125); c.strokeStyle = '#FFFFFF'; c.lineWidth = .022 * r; c.stroke();
    band(-.03); c.strokeStyle = INK; c.lineWidth = .03 * r; c.stroke();
    // the chest patch with the number (viewer's right side of the chest)
    const px = .43 * r, py = .73 * r, pw = .44 * r, ph = .24 * r;
    c.save(); c.translate(px, py); c.rotate(-.12);
    c.fillStyle = '#FAFAF4'; c.strokeStyle = 'rgba(20,20,20,.85)'; c.lineWidth = .02 * r; c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, .03 * r); c.fill(); c.stroke();
    c.fillStyle = '#111111'; c.font = `900 ${(.19 * r).toFixed(2)}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(num).padStart(3, '0'), 0, .012 * r); c.restore();
    c.restore();
    // re-ink the ball outline over the jacket part (the jacket was clipped inside, the outline must stay crisp)
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r * 1.035, -.1, Math.PI + .1); c.arc(-.012 * r, -.014 * r, r * .992, Math.PI + .1, -.1, true); c.closePath(); c.fill();
  }
  // sneakers: white slip-ons with a grey sole; phase = walk phase (radians), lift 0..1 = how much a step lifts the foot; squash = the ball's sy
  function sqShoes(c, r, phase = 0, lift = 0, o = {}) {
    for (const s of o.only ? [o.only] : [-1, 1]) { const ph = phase + (s > 0 ? Math.PI : 0), up = lift * Math.max(0, Math.sin(ph)) * .22 * r, fw = Math.cos(ph) * lift * .14 * r;
      const x = s * .36 * r - fw, y = .96 * r - up;
      c.save(); c.translate(x, y); c.rotate(-lift * Math.max(0, Math.sin(ph)) * .25);
      c.fillStyle = '#9AA0A6'; c.beginPath(); c.ellipse(-.02 * r, .06 * r, .25 * r, .07 * r, 0, 0, TAU); c.fill();   // sole
      c.fillStyle = o.ash ? '#D8D2C4' : '#FFFFFF'; c.beginPath(); c.moveTo(-.25 * r, .06 * r); c.quadraticCurveTo(-.26 * r, -.1 * r, -.05 * r, -.11 * r); c.quadraticCurveTo(.2 * r, -.1 * r, .22 * r, .05 * r); c.closePath(); c.fill();
      c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(); c.beginPath(); c.ellipse(-.02 * r, .06 * r, .25 * r, .07 * r, 0, 0, Math.PI); c.stroke();
      c.strokeStyle = 'rgba(30,126,98,.9)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.18 * r, -.03 * r); c.lineTo(.12 * r, -.04 * r); c.stroke();   // a green band
      if (o.ash) { c.fillStyle = 'rgba(40,30,30,.55)'; c.beginPath(); c.ellipse(.02 * r, -.05 * r, .12 * r, .05 * r, 0, 0, TAU); c.fill(); }
      c.restore(); }
  }
  U.sqShoes = sqShoes; U.sqJacket = jacket;
  window.SQUID_WEAR = (ids) => { for (const id of ids) CLIB.wear(id, 'squid', () => ({ props: [(c, r, b) => jacket(c, r, b, (window.SQUID_NUM || {})[id] || 0)] })); };
})();
