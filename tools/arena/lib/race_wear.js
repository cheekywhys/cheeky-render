// tools/arena/lib/race_wear.js — WARDROBE theme 'race' («ГОНКА ЧЕРЕЗ МИР», ENGINE_race.md): the drivers' outfits «на максимум»,
// nothing held in the hands (the hands are on the wheel). Countries not listed fall back to 'national' (CLIB.outfit).
// NEW in the library (13.12): MX luchador mask (U.luchaMask) — a band over the eyes drawn INSIDE the ball (fit.inside → FUF.ball inside, under the eyes),
// green with red flame edges and white trim around the eye holes, the ties fluttering behind; the flag stays ≥ 70 % visible. Load after lib/set4.js.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin;
  const nat = (id, t) => (CLIB.ward[id] && CLIB.ward[id].national ? CLIB.ward[id].national(t) : {});
  // the mask: ball-local, r = the ball radius; drawn inside the ball's clip (eyes come on top)
  U.luchaMask = t => (c, r) => {
    c.save();
    const top = -.52 * r, bot = .1 * r;
    const P = new Path2D(); P.moveTo(-1.1 * r, top + .05 * r); P.quadraticCurveTo(0, top - .12 * r, 1.1 * r, top + .05 * r); P.lineTo(1.1 * r, bot - .02 * r);
    P.quadraticCurveTo(.55 * r, bot + .06 * r, .2 * r, bot - .04 * r); P.quadraticCurveTo(0, bot - .14 * r, -.2 * r, bot - .04 * r); P.quadraticCurveTo(-.55 * r, bot + .06 * r, -1.1 * r, bot - .02 * r); P.closePath();
    const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#1FA85A'); g.addColorStop(1, '#0B6A34'); c.fillStyle = g; c.fill(P);
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P);
    // red flames licking up from the band's lower edge toward the eye holes, a white centre stripe up the forehead
    c.save(); c.clip(P);
    c.fillStyle = '#E8322B'; for (let i = 0; i < 9; i++) { const x = -1.0 * r + i * .25 * r, h = (.16 + .08 * (i % 3)) * r; c.beginPath(); c.moveTo(x - .1 * r, bot + .05 * r); c.quadraticCurveTo(x - .02 * r, bot - h * .5, x + .02 * r, bot - h); c.quadraticCurveTo(x + .06 * r, bot - h * .45, x + .12 * r, bot + .05 * r); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-.07 * r, top - .1 * r); c.lineTo(.07 * r, top - .1 * r); c.lineTo(.04 * r, -.22 * r); c.lineTo(-.04 * r, -.22 * r); c.closePath(); c.fill();
    c.restore();
    // white trim rings around the eye holes (the eyes are drawn on top of the mask)
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .3 * r, -.13 * r, .25 * r, .29 * r, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = .035 * r; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.ellipse(s * .3 * r, -.13 * r, .2 * r, .24 * r, 0, 0, TAU); c.fillStyle = '#E8322B'; c.fill(); }
    c.restore(); };
  // the ties at the back of the head: two red ribbons fluttering (drawn as 'under' — behind the ball)
  U.luchaTies = t => (c, r) => { c.save(); c.translate(-.95 * r, -.25 * r);
    for (const k of [0, 1]) { const w = sin(t * 9 + k * 1.7); c.beginPath(); c.moveTo(0, k * .1 * r); c.quadraticCurveTo(-.4 * r, (k * .1 + .1 * w) * r, -.75 * r, (k * .18 + .22 * w) * r);
      c.lineWidth = .11 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .07 * r; c.strokeStyle = k ? '#FFFFFF' : '#E8322B'; c.stroke(); }
    c.restore(); };
  // fix1 14.12 (owner): MX — a narrow superhero half-mask over the eyes only (flag ≥ 70 % open, the stripes and the eagle read)
  U.halfMask = t => (c, r) => {
    c.save(); const y0 = -.13 * r;   // the eye line of FUF.ball
    const P = new Path2D(); P.moveTo(-.66 * r, y0 - .08 * r); P.quadraticCurveTo(-.5 * r, y0 - .3 * r, -.15 * r, y0 - .24 * r); P.quadraticCurveTo(0, y0 - .2 * r, .15 * r, y0 - .24 * r);
    P.quadraticCurveTo(.5 * r, y0 - .3 * r, .66 * r, y0 - .08 * r); P.quadraticCurveTo(.6 * r, y0 + .22 * r, .3 * r, y0 + .2 * r); P.quadraticCurveTo(.1 * r, y0 + .18 * r, 0, y0 + .06 * r);
    P.quadraticCurveTo(-.1 * r, y0 + .18 * r, -.3 * r, y0 + .2 * r); P.quadraticCurveTo(-.6 * r, y0 + .22 * r, -.66 * r, y0 - .08 * r); P.closePath();
    const g = c.createLinearGradient(0, y0 - .3 * r, 0, y0 + .22 * r); g.addColorStop(0, '#E8322B'); g.addColorStop(1, '#A8141B'); c.fillStyle = g; c.fill(P);
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.55 * r, y0 - .16 * r); c.quadraticCurveTo(-.4 * r, y0 - .25 * r, -.18 * r, y0 - .2 * r); c.moveTo(.18 * r, y0 - .2 * r); c.quadraticCurveTo(.4 * r, y0 - .25 * r, .55 * r, y0 - .16 * r); c.stroke(); c.restore();
    c.restore(); };
  // fix1 14.12 (owner): DE — the Tyrolean hat smaller and higher (sits on the crown), all three stripes visible in every shot
  const perch = (pr, k = .7, lift = .14) => (c, r, b) => { c.save(); c.translate(0, -r - lift * r); c.scale(k, k); c.translate(0, r); pr(c, r, b); c.restore(); };
  const W = {
    MX: t => ({ inside: [U.halfMask(t)], under: [U.luchaTies(t)] }),             // half-mask (fix1; the full luchador band U.luchaMask stays in the library)
    DE: t => { const o = nat('DE', t).over || []; return { over: o.map((pr, i) => i === o.length - 1 ? perch(pr) : pr) }; },   // braces as they are, the hat perched
    GB: t => ({ over: [...(nat('GB', t).over || [])] }) };                       // bowler (no umbrella: the hands are on the wheel / the teacup)
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'race', fn);
})();
