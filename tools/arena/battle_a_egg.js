// tools/arena/battle_a_egg.js — ARTIFACT MODULE «Яйцо второй жизни» (Australia). Passive, once: health 0 → knocked down for REVIVE_T s (a golden egg glows), back with REVIVE_HP.
(() => {
  const { INK, TAU, lin, rad, ink, glow, GOLD } = BART, sin = Math.sin, cos = Math.cos;
  const REVIVE_T = 1.6, REVIVE_HP = 500;
  function egg(c, s, t) { glow(c, 0, 0, s * .55, '#FFE27A', .7 + .2 * sin(t * 4));
    const P = new Path2D(); P.moveTo(0, -.4 * s); P.bezierCurveTo(.28 * s, -.4 * s, .32 * s, .05 * s, .3 * s, .15 * s); P.bezierCurveTo(.28 * s, .38 * s, -.28 * s, .38 * s, -.3 * s, .15 * s); P.bezierCurveTo(-.32 * s, .05 * s, -.28 * s, -.4 * s, 0, -.4 * s); P.closePath();
    c.fillStyle = rad(c, -.1 * s, -.18 * s, .02 * s, .45 * s, [[0, '#FFFBE0'], [.35, '#FFD84A'], [1, '#B37A0A']]); c.fill(P); ink(c, .04 * s, P);
    c.strokeStyle = '#B37A0A'; c.lineWidth = .025 * s; c.beginPath(); c.moveTo(-.28 * s, 0); for (let i = 0; i <= 8; i++) c.lineTo((-.28 + i * .07) * s, (i % 2 ? -.05 : .03) * s); c.stroke();
    for (const k of [-1, 1]) { c.save(); c.translate(k * .3 * s, -.02 * s); c.scale(k, 1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.2 * s, -.3 * s, .34 * s, -.14 * s); c.quadraticCurveTo(.22 * s, -.1 * s, .3 * s, .0); c.quadraticCurveTo(.15 * s, .02 * s, 0, .06 * s); c.closePath();
      c.fillStyle = '#FFFFFF'; c.fill(); ink(c, .03 * s); c.restore(); }
    BART.sparkle(c, -.1 * s, -.2 * s, .06 * s, 1); }
  BCORE.artifact('egg', { name: 'Second-Life Egg', rar: 'gold', T: REVIVE_T, hp: REVIVE_HP,
    use() {},
    onDeath(S, f) { if (f.eggUsed) return false; f.eggUsed = true; f.artUsed.push(S.t); f.hp = 0; f.ctl = { vx: 0, vy: 0 }; f.act = null; S.say('egg', { who: f.id, mod: 'egg' });
      const I = { kind: 'art', mod: 'egg', who: f.id }; I.step = (S, I, t) => { if (t - I.t0 >= REVIVE_T) { f.hp = REVIVE_HP; f.ctl = null; S.say('revive', { who: f.id, mod: 'egg', hp: REVIVE_HP }); return false; } return true; };
      I.snap = (I, t) => ({ mod: 'egg', who: I.who, u: (t - I.t0) / REVIVE_T }); S.add(I); return true; },
    icon(c, s, t) { egg(c, s * .95, t); },
    fx(c, I, t, V) { const f = V.at(I.who, t), P = V.p(f.x, f.y, 70 + 20 * I.u); c.save(); c.translate(P.x, P.y); egg(c, 60, t); c.restore(); } });
})();
