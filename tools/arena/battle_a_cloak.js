// tools/arena/battle_a_cloak.js — ARTIFACT MODULE «Плащ-невидимка» (Japan). Use: invisible for up to CLOAK_T s — nobody can target or hit an invisible ball;
// the first attack out of invisibility is a CRIT (×BCORE.CRIT, in battle_core S.damage) and ends it.
(() => {
  const { INK, TAU, lin, rad, ink, glow } = BART, sin = Math.sin;
  const CLOAK_T = 6;
  function cloak(c, s, t) { const w = sin(t * 2.4) * .05 * s;
    const P = new Path2D(); P.moveTo(0, -.42 * s); P.quadraticCurveTo(.3 * s, -.42 * s, .32 * s, -.1 * s); P.quadraticCurveTo(.36 * s + w, .25 * s, .42 * s + w, .44 * s); P.quadraticCurveTo(.1 * s, .36 * s, 0, .46 * s);
    P.quadraticCurveTo(-.1 * s, .36 * s, -.42 * s - w, .44 * s); P.quadraticCurveTo(-.36 * s - w, .25 * s, -.32 * s, -.1 * s); P.quadraticCurveTo(-.3 * s, -.42 * s, 0, -.42 * s); P.closePath();
    c.fillStyle = lin(c, 0, -.42 * s, 0, .46 * s, [[0, '#7E6BD8'], [.6, '#3A2B86'], [1, '#1B1240']]); c.fill(P); ink(c, .04 * s, P);
    c.beginPath(); c.ellipse(0, -.12 * s, .2 * s, .2 * s, 0, 0, TAU); c.fillStyle = '#0B0620'; c.fill(); ink(c, .03 * s);
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * .075 * s, -.13 * s, .035 * s, .022 * s, 0, 0, TAU); c.fillStyle = '#9FF5FF'; c.fill(); }
    c.save(); c.clip(P); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) BART.sparkle(c, (-.3 + .12 * i) * s, (.1 + .1 * sin(t * 3 + i)) * s, .045 * s, .5 + .5 * sin(t * 4 + i)); c.restore(); }
  BCORE.artifact('cloak', { name: 'Shadow Cloak', rar: 'purple', T: CLOAK_T,
    use(S, f) { f.invis = { t0: S.t }; f.act = null; const I = { kind: 'art', mod: 'cloak', who: f.id }; I.step = (S, I, t) => { if (f.invis && t - f.invis.t0 >= CLOAK_T) { f.invis = null; S.say('reveal', { who: f.id, mod: 'cloak', timeout: true }); } return !!f.invis; };
      I.snap = () => null; S.add(I); },
    icon(c, s, t) { cloak(c, s * .95, t); } });
})();
