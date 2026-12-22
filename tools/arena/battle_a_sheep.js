// tools/arena/battle_a_sheep.js — ARTIFACT MODULE «Превращение в овцу» (France). Use on one enemy within SHEEP_RANGE: SHEEP_T s a sheep — cannot attack, walks at 55 %.
(() => {
  const { INK, TAU, lin, rad, ink, glow } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const SHEEP_RANGE = 320, SHEEP_T = 3;
  // the sheep, centred, size s (used for the icon and for the transformed ball in the scene)
  function sheep(c, s, t) { c.save();
    for (const k of [-1, 1]) for (const j of [0, 1]) { c.beginPath(); c.roundRect((k * .18 + j * .06 - .04) * s, .18 * s, .08 * s, .22 * s, .03 * s); c.fillStyle = '#2A2233'; c.fill(); }
    const P = new Path2D(); for (let i = 0; i < 11; i++) { const an = i * TAU / 11, rr = .32 * s; P.moveTo(cos(an) * rr * 1.05 + .12 * s, sin(an) * rr * .78); P.arc(cos(an) * rr + 0, sin(an) * rr * .75, .13 * s, 0, TAU); }
    c.fillStyle = '#FFFFFF'; c.fill(P); ink(c, .03 * s, P); c.beginPath(); c.ellipse(0, 0, .34 * s, .26 * s, 0, 0, TAU); c.fillStyle = rad(c, -.1 * s, -.1 * s, .02 * s, .4 * s, [[0, '#FFFFFF'], [1, '#D9D6E2']]); c.fill();
    c.save(); c.translate(.36 * s, -.06 * s + .02 * s * sin(t * 6)); c.beginPath(); c.ellipse(0, 0, .16 * s, .13 * s, .2, 0, TAU); c.fillStyle = '#3A3046'; c.fill(); ink(c, .03 * s);
    c.beginPath(); c.ellipse(-.06 * s, -.12 * s, .09 * s, .04 * s, -.5, 0, TAU); c.fillStyle = '#3A3046'; c.fill(); ink(c, .02 * s);
    c.beginPath(); c.arc(.04 * s, -.03 * s, .035 * s, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.arc(.05 * s, -.03 * s, .018 * s, 0, TAU); c.fillStyle = INK; c.fill(); c.restore();
    c.restore(); }
  BCORE.artifact('sheep', { name: 'Sheep Spell', rar: 'green', R: SHEEP_RANGE, T: SHEEP_T, sheep,
    use(S, f, s) { const g = S.F[s.tgt]; if (g && g.alive && hyp(g.x - f.x, g.y - f.y) <= SHEEP_RANGE) { g.sheepUntil = S.t + SHEEP_T; g.act = null; S.say('sheep', { who: f.id, dst: g.id, mod: 'sheep', until: +(S.t + SHEEP_T).toFixed(3) }); }
      else S.say('miss', { src: f.id, mod: 'sheep' }); },
    icon(c, s, t) { sheep(c, s * .95, t); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) BART.sparkle(c, cos(i * 1.3 + t) * s * .38, sin(i * 1.3 + t) * s * .3 - s * .1, s * .05, .8); c.restore(); } });
})();
